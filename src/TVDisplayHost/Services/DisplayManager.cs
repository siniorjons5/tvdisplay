using System;
using System.Collections.Generic;
using System.Linq;
using System.Runtime.InteropServices;
using System.Windows.Interop;
using TVDisplayHost.Helpers;
using TVDisplayHost.Interfaces;
using TVDisplayHost.Models;

namespace TVDisplayHost.Services
{
    /// <summary>
    /// Enumerates connected displays strictly via read-only Win32 APIs and observes
    /// <c>WM_DISPLAYCHANGE</c> notifications for resolution and hot-plug updates.
    /// Never modifies Windows display topology, primary monitor, or resolution.
    /// </summary>
    public sealed class DisplayManager : IDisplayManager
    {
        private readonly List<MonitorInfo> _monitors = new();
        private readonly object _syncLock = new();
        private HwndSource? _hwndSource;
        private bool _disposed;

        public IReadOnlyList<MonitorInfo> ConnectedMonitors
        {
            get
            {
                lock (_syncLock)
                {
                    return _monitors.ToList().AsReadOnly();
                }
            }
        }

        public MonitorInfo? PrimaryMonitor
        {
            get
            {
                lock (_syncLock)
                {
                    return _monitors.FirstOrDefault(m => m.IsPrimary);
                }
            }
        }

        public event EventHandler? DisplaysChanged;
        public event EventHandler<MonitorInfo>? MonitorDisconnected;
        public event EventHandler<MonitorInfo>? MonitorReconnected;

        public DisplayManager()
        {
            RefreshDisplaysInternal(raiseEvents: false);
        }

        public void AttachWindowHook(IntPtr windowHandle)
        {
            if (windowHandle == IntPtr.Zero || _hwndSource is not null)
            {
                return;
            }

            try
            {
                _hwndSource = HwndSource.FromHwnd(windowHandle);
                _hwndSource?.AddHook(WndProc);
            }
            catch (Exception ex)
            {
                System.Diagnostics.Trace.TraceWarning($"Failed to attach WM_DISPLAYCHANGE hook: {ex.Message}");
            }
        }

        private IntPtr WndProc(IntPtr hwnd, int msg, IntPtr wParam, IntPtr lParam, ref bool handled)
        {
            if (msg == NativeMethods.WM_DISPLAYCHANGE)
            {
                DispatcherHelper.PostOnUI(() => RefreshDisplays());
            }

            return IntPtr.Zero;
        }

        public IReadOnlyList<MonitorInfo> RefreshDisplays() =>
            RefreshDisplaysInternal(raiseEvents: true);

        private IReadOnlyList<MonitorInfo> RefreshDisplaysInternal(bool raiseEvents)
        {
            List<MonitorInfo> previousSnapshot;
            List<MonitorInfo> discovered;

            lock (_syncLock)
            {
                previousSnapshot = _monitors.ToList();
            }

            discovered = EnumerateMonitorsSafe();

            List<MonitorInfo> disconnected;
            List<MonitorInfo> reconnected;

            lock (_syncLock)
            {
                var prevSet = new HashSet<string>(
                    previousSnapshot.Select(m => m.DeviceName),
                    StringComparer.OrdinalIgnoreCase);
                var nextSet = new HashSet<string>(
                    discovered.Select(m => m.DeviceName),
                    StringComparer.OrdinalIgnoreCase);

                disconnected = previousSnapshot
                    .Where(m => !nextSet.Contains(m.DeviceName))
                    .ToList();
                reconnected = discovered
                    .Where(m => !prevSet.Contains(m.DeviceName))
                    .ToList();

                _monitors.Clear();
                _monitors.AddRange(discovered
                    .OrderByDescending(m => m.IsPrimary)
                    .ThenBy(m => m.Left)
                    .ThenBy(m => m.Top));
            }

            if (raiseEvents)
            {
                foreach (var removed in disconnected)
                {
                    var offline = new MonitorInfo
                    {
                        DeviceName = removed.DeviceName,
                        FriendlyName = removed.FriendlyName,
                        DeviceId = removed.DeviceId,
                        AdapterName = removed.AdapterName,
                        IsPrimary = removed.IsPrimary,
                        IsConnected = false,
                        Left = removed.Left,
                        Top = removed.Top,
                        Width = removed.Width,
                        Height = removed.Height,
                        RefreshRateHz = removed.RefreshRateHz,
                        DpiX = removed.DpiX,
                        DpiY = removed.DpiY
                    };
                    MonitorDisconnected?.Invoke(this, offline);
                }

                foreach (var added in reconnected)
                {
                    MonitorReconnected?.Invoke(this, added);
                }

                DisplaysChanged?.Invoke(this, EventArgs.Empty);
            }

            return ConnectedMonitors;
        }

        public MonitorInfo? FindMonitorByDeviceName(string? deviceName)
        {
            if (string.IsNullOrWhiteSpace(deviceName)) return null;

            lock (_syncLock)
            {
                return _monitors.FirstOrDefault(m =>
                    string.Equals(m.DeviceName, deviceName, StringComparison.OrdinalIgnoreCase));
            }
        }

        public MonitorInfo? GetSafeDefaultExternalMonitor()
        {
            lock (_syncLock)
            {
                return _monitors.FirstOrDefault(m => !m.IsPrimary)
                       ?? _monitors.FirstOrDefault();
            }
        }

        public bool IsMonitorAvailable(MonitorInfo? monitor)
        {
            if (monitor is null) return false;
            return FindMonitorByDeviceName(monitor.DeviceName) is not null;
        }

        private static List<MonitorInfo> EnumerateMonitorsSafe()
        {
            var results = new List<MonitorInfo>();
            var friendlyNameMap = TryGetFriendlyNamesByGdiDevice();

            bool Callback(IntPtr hMonitor, IntPtr hdcMonitor, ref NativeMethods.RECT lprcMonitor, IntPtr dwData)
            {
                try
                {
                    var mi = new NativeMethods.MONITORINFOEXW
                    {
                        cbSize = Marshal.SizeOf<NativeMethods.MONITORINFOEXW>()
                    };

                    if (!NativeMethods.GetMonitorInfoW(hMonitor, ref mi))
                    {
                        return true;
                    }

                    var deviceName = mi.szDevice?.Trim() ?? string.Empty;
                    var isPrimary = (mi.dwFlags & NativeMethods.MONITORINFOF_PRIMARY) != 0;

                    // Current resolution, refresh rate, and bit depth (read-only query).
                    var devMode = new NativeMethods.DEVMODEW
                    {
                        dmSize = (ushort)Marshal.SizeOf<NativeMethods.DEVMODEW>()
                    };

                    var width = mi.rcMonitor.Width;
                    var height = mi.rcMonitor.Height;
                    var refreshHz = 0;
                    var bpp = 32;

                    if (NativeMethods.EnumDisplaySettingsW(deviceName, NativeMethods.ENUM_CURRENT_SETTINGS, ref devMode))
                    {
                        if (devMode.dmPelsWidth > 0 && devMode.dmPelsHeight > 0)
                        {
                            width = (int)devMode.dmPelsWidth;
                            height = (int)devMode.dmPelsHeight;
                        }
                        if (devMode.dmDisplayFrequency > 1)
                        {
                            refreshHz = (int)devMode.dmDisplayFrequency;
                        }
                        if (devMode.dmBitsPerPel > 0)
                        {
                            bpp = (int)devMode.dmBitsPerPel;
                        }
                    }

                    // Adapter & fallback monitor friendly description.
                    var (adapterName, deviceId, fallbackFriendly) = QueryDisplayDeviceMetadata(deviceName);

                    friendlyNameMap.TryGetValue(deviceName, out var configFriendly);
                    var friendlyName = !string.IsNullOrWhiteSpace(configFriendly)
                        ? configFriendly
                        : (!string.IsNullOrWhiteSpace(fallbackFriendly)
                            ? fallbackFriendly
                            : (isPrimary ? "Primary Monitor" : "External Display"));

                    // Per-monitor effective DPI.
                    uint dpiX = 96;
                    uint dpiY = 96;
                    try
                    {
                        var hr = NativeMethods.GetDpiForMonitor(
                            hMonitor,
                            NativeMethods.MonitorDpiType.MDT_EFFECTIVE_DPI,
                            out var dx,
                            out var dy);
                        if (hr == 0 && dx > 0 && dy > 0)
                        {
                            dpiX = dx;
                            dpiY = dy;
                        }
                    }
                    catch (DllNotFoundException)
                    {
                        // Older OS fallback: keep 96 DPI default.
                    }
                    catch (EntryPointNotFoundException)
                    {
                        // Fallback: keep 96 DPI default.
                    }

                    results.Add(new MonitorInfo
                    {
                        DeviceName = deviceName,
                        FriendlyName = friendlyName,
                        DeviceId = deviceId,
                        AdapterName = adapterName,
                        IsPrimary = isPrimary,
                        IsConnected = true,
                        Left = mi.rcMonitor.Left,
                        Top = mi.rcMonitor.Top,
                        Width = width,
                        Height = height,
                        WorkLeft = mi.rcWork.Left,
                        WorkTop = mi.rcWork.Top,
                        WorkWidth = mi.rcWork.Width,
                        WorkHeight = mi.rcWork.Height,
                        RefreshRateHz = refreshHz,
                        BitsPerPixel = bpp,
                        DpiX = dpiX,
                        DpiY = dpiY
                    });
                }
                catch (Exception ex)
                {
                    System.Diagnostics.Trace.TraceWarning($"Skipping monitor entry due to error: {ex.Message}");
                }

                return true;
            }

            try
            {
                NativeMethods.EnumDisplayMonitors(IntPtr.Zero, IntPtr.Zero, Callback, IntPtr.Zero);
            }
            catch (Exception ex)
            {
                System.Diagnostics.Trace.TraceError($"EnumDisplayMonitors failed: {ex.Message}");
            }

            return results;
        }

        private static (string adapterName, string deviceId, string monitorName) QueryDisplayDeviceMetadata(string gdiDeviceName)
        {
            var adapterName = string.Empty;
            var deviceId = string.Empty;
            var monitorName = string.Empty;

            try
            {
                var adapter = new NativeMethods.DISPLAY_DEVICEW
                {
                    cb = Marshal.SizeOf<NativeMethods.DISPLAY_DEVICEW>()
                };

                for (uint i = 0; NativeMethods.EnumDisplayDevicesW(null, i, ref adapter, 0); i++)
                {
                    if (string.Equals(adapter.DeviceName, gdiDeviceName, StringComparison.OrdinalIgnoreCase))
                    {
                        adapterName = adapter.DeviceString?.Trim() ?? string.Empty;

                        var mon = new NativeMethods.DISPLAY_DEVICEW
                        {
                            cb = Marshal.SizeOf<NativeMethods.DISPLAY_DEVICEW>()
                        };

                        if (NativeMethods.EnumDisplayDevicesW(adapter.DeviceName, 0, ref mon, 0))
                        {
                            deviceId = mon.DeviceID?.Trim() ?? string.Empty;
                            monitorName = mon.DeviceString?.Trim() ?? string.Empty;
                        }
                        break;
                    }

                    adapter = new NativeMethods.DISPLAY_DEVICEW
                    {
                        cb = Marshal.SizeOf<NativeMethods.DISPLAY_DEVICEW>()
                    };
                }
            }
            catch (Exception ex)
            {
                System.Diagnostics.Trace.TraceWarning($"EnumDisplayDevicesW failed for {gdiDeviceName}: {ex.Message}");
            }

            return (adapterName, deviceId, monitorName);
        }

        private static Dictionary<string, string> TryGetFriendlyNamesByGdiDevice()
        {
            var map = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase);

            try
            {
                var err = NativeMethods.GetDisplayConfigBufferSizes(
                    NativeMethods.QDC_ONLY_ACTIVE_PATHS,
                    out var pathCount,
                    out var modeCount);

                if (err != NativeMethods.ERROR_SUCCESS || pathCount == 0)
                {
                    return map;
                }

                var paths = new NativeMethods.DISPLAYCONFIG_PATH_INFO[pathCount];
                var modes = new NativeMethods.DISPLAYCONFIG_MODE_INFO[modeCount];

                err = NativeMethods.QueryDisplayConfig(
                    NativeMethods.QDC_ONLY_ACTIVE_PATHS,
                    ref pathCount,
                    paths,
                    ref modeCount,
                    modes,
                    IntPtr.Zero);

                if (err != NativeMethods.ERROR_SUCCESS)
                {
                    return map;
                }

                for (var i = 0; i < pathCount; i++)
                {
                    var sourceName = new NativeMethods.DISPLAYCONFIG_SOURCE_DEVICE_NAME
                    {
                        header = new NativeMethods.DISPLAYCONFIG_DEVICE_INFO_HEADER
                        {
                            type = NativeMethods.DisplayConfigDeviceInfoType.DISPLAYCONFIG_DEVICE_INFO_GET_SOURCE_NAME,
                            size = (uint)Marshal.SizeOf<NativeMethods.DISPLAYCONFIG_SOURCE_DEVICE_NAME>(),
                            adapterId = paths[i].sourceInfo.adapterId,
                            id = paths[i].sourceInfo.id
                        }
                    };

                    if (NativeMethods.DisplayConfigGetDeviceInfo(ref sourceName) != NativeMethods.ERROR_SUCCESS)
                    {
                        continue;
                    }

                    var targetName = new NativeMethods.DISPLAYCONFIG_TARGET_DEVICE_NAME
                    {
                        header = new NativeMethods.DISPLAYCONFIG_DEVICE_INFO_HEADER
                        {
                            type = NativeMethods.DisplayConfigDeviceInfoType.DISPLAYCONFIG_DEVICE_INFO_GET_TARGET_NAME,
                            size = (uint)Marshal.SizeOf<NativeMethods.DISPLAYCONFIG_TARGET_DEVICE_NAME>(),
                            adapterId = paths[i].targetInfo.adapterId,
                            id = paths[i].targetInfo.id
                        }
                    };

                    if (NativeMethods.DisplayConfigGetDeviceInfo(ref targetName) != NativeMethods.ERROR_SUCCESS)
                    {
                        continue;
                    }

                    var gdi = sourceName.viewGdiDeviceName?.Trim();
                    var friendly = targetName.monitorFriendlyDeviceName?.Trim();

                    if (!string.IsNullOrWhiteSpace(gdi) && !string.IsNullOrWhiteSpace(friendly))
                    {
                        map[gdi] = friendly;
                    }
                }
            }
            catch (Exception ex)
            {
                System.Diagnostics.Trace.TraceWarning($"QueryDisplayConfig friendly name lookup failed: {ex.Message}");
            }

            return map;
        }

        public void Dispose()
        {
            if (_disposed) return;
            _disposed = true;

            try
            {
                _hwndSource?.RemoveHook(WndProc);
                _hwndSource = null;
            }
            catch
            {
                // Ignore cleanup error during shutdown.
            }
        }
    }
}
