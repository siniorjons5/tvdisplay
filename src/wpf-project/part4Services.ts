import type { WpfProjectFile } from './types';

export const serviceFiles: WpfProjectFile[] = [
  {
    path: 'src/TVDisplayHost/Services/DisplayManager.cs',
    folder: 'Services',
    name: 'DisplayManager.cs',
    language: 'csharp',
    descriptionFa: 'سرویس تخصصی کشف نمایشگرها با APIهای فقط-خواندنی Win32، خواندن نام واقعی تلویزیون از EDID/QueryDisplayConfig، تشخیص DPI هر مانیتور و ردیابی WM_DISPLAYCHANGE.',
    descriptionEn: 'Read-only Win32 display discovery, EDID friendly name lookup, per-monitor DPI retrieval, and WM_DISPLAYCHANGE hot-plug handling.',
    content: `using System;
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
`,
  },
  {
    path: 'src/TVDisplayHost/Services/WelcomeContentFactory.cs',
    folder: 'Services',
    name: 'WelcomeContentFactory.cs',
    language: 'csharp',
    descriptionFa: 'کارخانه ساخت محتوای صفحه خوش‌آمدگویی فاز ۱ و صفحه خالی (Clear TV Screen).',
    descriptionEn: 'Factory building Phase 1 Welcome and Blank DisplayContent instances.',
    content: `using System.Collections.Generic;
using TVDisplayHost.Interfaces;
using TVDisplayHost.Models;

namespace TVDisplayHost.Services
{
    public static class WelcomeContentFactory
    {
        public static IDisplayContent CreateWelcome(MonitorInfo? targetMonitor)
        {
            var meta = new Dictionary<string, string>
            {
                ["Phase"] = "Phase 1",
                ["Mode"] = "Dedicated External Output",
                ["Host"] = "TV Display Host"
            };

            if (targetMonitor is not null)
            {
                meta["Display"] = targetMonitor.DisplayTitle;
                meta["Resolution"] = targetMonitor.ResolutionText;
                meta["RefreshRate"] = targetMonitor.RefreshRateText;
                meta["DPI"] = targetMonitor.DpiPercentText;
                meta["Bounds"] = targetMonitor.BoundsText;
            }

            return new DisplayContent
            {
                ContentType = DisplayContentType.Welcome,
                Title = "TV Display Host",
                Subtitle = "External HDMI output is active and ready to receive content.",
                Payload = "This display is isolated from your primary Windows desktop. Future phases will push HTML, Text, Image, Video, Dashboard, and Custom interactive content directly to this screen.",
                BackgroundHex = "#080C14",
                Metadata = meta
            };
        }

        public static IDisplayContent CreateBlank() =>
            new DisplayContent
            {
                ContentType = DisplayContentType.Blank,
                Title = string.Empty,
                Subtitle = string.Empty,
                Payload = string.Empty,
                BackgroundHex = "#000000"
            };
    }
}
`,
  },
  {
    path: 'src/TVDisplayHost/Services/ContentRendererRegistry.cs',
    folder: 'Services',
    name: 'ContentRendererRegistry.cs',
    language: 'csharp',
    descriptionFa: 'رجیستری ماژولار رندررها. در فاز ۱ صفحه خوش‌آمدگویی و صفحه خالی فعال است و اسکلت توسعه‌پذیر برای Text/Image/Video/HTML/Dashboard/Custom آماده است.',
    descriptionEn: 'Pluggable renderer factory mapping DisplayContentType values to WPF UIElements.',
    content: `using System;
using System.Collections.Generic;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Media;
using System.Windows.Media.Imaging;
using TVDisplayHost.Interfaces;
using TVDisplayHost.Models;

namespace TVDisplayHost.Services
{
    /// <summary>
    /// Maps each <see cref="DisplayContentType"/> to a WPF visual builder.
    /// Phase 2 HTTP API or IPC plugins can register richer renderers via <see cref="Register"/>.
    /// </summary>
    public sealed class ContentRendererRegistry : IContentRendererRegistry
    {
        private readonly Dictionary<DisplayContentType, Func<IDisplayContent, MonitorInfo?, UIElement>> _renderers = new();

        public ContentRendererRegistry()
        {
            Register(DisplayContentType.Blank, RenderBlank);
            Register(DisplayContentType.Welcome, RenderWelcome);
            Register(DisplayContentType.Text, RenderText);
            Register(DisplayContentType.Image, RenderImage);
            Register(DisplayContentType.Video, RenderPlaceholder("Video Renderer Ready", "Video playback module is reserved for Phase 2."));
            Register(DisplayContentType.Html, RenderPlaceholder("HTML Renderer Ready", "Embedded browser/HTML host slot is reserved for Phase 2."));
            Register(DisplayContentType.Dashboard, RenderPlaceholder("Dashboard Renderer Ready", "Live telemetry dashboard widgets are reserved for Phase 2."));
            Register(DisplayContentType.Custom, RenderPlaceholder("Custom Interactive Host Ready", "Plug-in interactive content adapter is reserved for Phase 2."));
        }

        public void Register(DisplayContentType contentType, Func<IDisplayContent, MonitorInfo?, UIElement> renderer)
        {
            _renderers[contentType] = renderer ?? throw new ArgumentNullException(nameof(renderer));
        }

        public bool CanRender(DisplayContentType contentType) =>
            _renderers.ContainsKey(contentType);

        public UIElement Render(IDisplayContent content, MonitorInfo? targetMonitor)
        {
            if (content is null)
            {
                return RenderBlank(WelcomeContentFactory.CreateBlank(), targetMonitor);
            }

            if (_renderers.TryGetValue(content.ContentType, out var renderer))
            {
                return renderer(content, targetMonitor);
            }

            return RenderWelcome(content, targetMonitor);
        }

        private static UIElement RenderBlank(IDisplayContent content, MonitorInfo? monitor) =>
            new Grid
            {
                Background = Brushes.Black
            };

        private static UIElement RenderWelcome(IDisplayContent content, MonitorInfo? monitor)
        {
            var root = new Grid
            {
                Background = CreateBrush(content.BackgroundHex ?? "#080C14")
            };

            var contentStack = new StackPanel
            {
                VerticalAlignment = VerticalAlignment.Center,
                HorizontalAlignment = HorizontalAlignment.Center,
                MaxWidth = 960,
                Margin = new Thickness(64)
            };

            var eyebrow = new TextBlock
            {
                Text = "EXTERNAL DISPLAY HOST  ·  PHASE 1",
                Foreground = CreateBrush("#60A5FA"),
                FontSize = 16,
                FontWeight = FontWeights.SemiBold,
                HorizontalAlignment = HorizontalAlignment.Center,
                Margin = new Thickness(0, 0, 0, 20)
            };

            var title = new TextBlock
            {
                Text = string.IsNullOrWhiteSpace(content.Title) ? "TV Display Host" : content.Title,
                Foreground = CreateBrush("#F1F5F9"),
                FontSize = 68,
                FontWeight = FontWeights.SemiBold,
                HorizontalAlignment = HorizontalAlignment.Center,
                TextAlignment = TextAlignment.Center,
                Margin = new Thickness(0, 0, 0, 18)
            };

            var subtitle = new TextBlock
            {
                Text = content.Subtitle ?? "External HDMI output is active and ready to receive content.",
                Foreground = CreateBrush("#CBD5E1"),
                FontSize = 24,
                FontWeight = FontWeights.Normal,
                HorizontalAlignment = HorizontalAlignment.Center,
                TextAlignment = TextAlignment.Center,
                TextWrapping = TextWrapping.Wrap,
                Margin = new Thickness(0, 0, 0, 28)
            };

            var divider = new Border
            {
                Width = 120,
                Height = 1,
                Background = CreateBrush("#2A3A52"),
                HorizontalAlignment = HorizontalAlignment.Center,
                Margin = new Thickness(0, 0, 0, 28)
            };

            var description = new TextBlock
            {
                Text = content.Payload ?? string.Empty,
                Foreground = CreateBrush("#8FA3BE"),
                FontSize = 17,
                HorizontalAlignment = HorizontalAlignment.Center,
                TextAlignment = TextAlignment.Center,
                TextWrapping = TextWrapping.Wrap,
                MaxWidth = 760,
                LineHeight = 28
            };

            contentStack.Children.Add(eyebrow);
            contentStack.Children.Add(title);
            contentStack.Children.Add(subtitle);
            contentStack.Children.Add(divider);
            contentStack.Children.Add(description);

            if (monitor is not null)
            {
                var specs = new TextBlock
                {
                    Text = $"{monitor.DisplayTitle}   ·   {monitor.ResolutionText}   ·   {monitor.RefreshRateText}   ·   DPI {monitor.DpiPercentText}",
                    Foreground = CreateBrush("#64748B"),
                    FontFamily = new FontFamily("Consolas"),
                    FontSize = 14,
                    HorizontalAlignment = HorizontalAlignment.Center,
                    Margin = new Thickness(0, 48, 0, 0)
                };
                contentStack.Children.Add(specs);
            }

            root.Children.Add(contentStack);
            return root;
        }

        private static UIElement RenderText(IDisplayContent content, MonitorInfo? monitor)
        {
            var root = new Grid
            {
                Background = CreateBrush(content.BackgroundHex ?? "#080C14")
            };

            var stack = new StackPanel
            {
                VerticalAlignment = VerticalAlignment.Center,
                HorizontalAlignment = HorizontalAlignment.Center,
                MaxWidth = 1100,
                Margin = new Thickness(80)
            };

            if (!string.IsNullOrWhiteSpace(content.Title))
            {
                stack.Children.Add(new TextBlock
                {
                    Text = content.Title,
                    Foreground = CreateBrush("#F8FAFC"),
                    FontSize = 48,
                    FontWeight = FontWeights.SemiBold,
                    TextAlignment = TextAlignment.Center,
                    TextWrapping = TextWrapping.Wrap,
                    Margin = new Thickness(0, 0, 0, 20)
                });
            }

            stack.Children.Add(new TextBlock
            {
                Text = content.Payload ?? string.Empty,
                Foreground = CreateBrush("#CBD5E1"),
                FontSize = 26,
                TextAlignment = TextAlignment.Center,
                TextWrapping = TextWrapping.Wrap,
                LineHeight = 40
            });

            root.Children.Add(stack);
            return root;
        }

        private static UIElement RenderImage(IDisplayContent content, MonitorInfo? monitor)
        {
            var root = new Grid
            {
                Background = CreateBrush(content.BackgroundHex ?? "#000000")
            };

            if (!string.IsNullOrWhiteSpace(content.SourceUri) &&
                Uri.TryCreate(content.SourceUri, UriKind.Absolute, out var uri))
            {
                try
                {
                    var bitmap = new BitmapImage();
                    bitmap.BeginInit();
                    bitmap.UriSource = uri;
                    bitmap.CacheOption = BitmapCacheOption.OnLoad;
                    bitmap.EndInit();

                    root.Children.Add(new Image
                    {
                        Source = bitmap,
                        Stretch = Stretch.Uniform,
                        HorizontalAlignment = HorizontalAlignment.Center,
                        VerticalAlignment = VerticalAlignment.Center
                    });
                    return root;
                }
                catch (Exception ex)
                {
                    return RenderPlaceholder("Image Failed to Load", ex.Message)(content, monitor);
                }
            }

            return RenderPlaceholder("Image Renderer Ready", "Provide a valid SourceUri to display an image.")(content, monitor);
        }

        private static Func<IDisplayContent, MonitorInfo?, UIElement> RenderPlaceholder(string heading, string detail) =>
            (content, monitor) =>
            {
                var root = new Grid
                {
                    Background = CreateBrush(content.BackgroundHex ?? "#080C14")
                };

                var stack = new StackPanel
                {
                    VerticalAlignment = VerticalAlignment.Center,
                    HorizontalAlignment = HorizontalAlignment.Center,
                    Margin = new Thickness(64)
                };

                stack.Children.Add(new TextBlock
                {
                    Text = string.IsNullOrWhiteSpace(content.Title) ? heading : content.Title,
                    Foreground = CreateBrush("#E2E8F0"),
                    FontSize = 40,
                    FontWeight = FontWeights.SemiBold,
                    TextAlignment = TextAlignment.Center,
                    Margin = new Thickness(0, 0, 0, 14)
                });

                stack.Children.Add(new TextBlock
                {
                    Text = string.IsNullOrWhiteSpace(content.Payload) ? detail : content.Payload,
                    Foreground = CreateBrush("#94A3B8"),
                    FontSize = 18,
                    TextAlignment = TextAlignment.Center,
                    TextWrapping = TextWrapping.Wrap,
                    MaxWidth = 720
                });

                root.Children.Add(stack);
                return root;
            };

        private static SolidColorBrush CreateBrush(string hex)
        {
            try
            {
                var brush = (SolidColorBrush)new BrushConverter().ConvertFromString(hex)!;
                brush.Freeze();
                return brush;
            }
            catch
            {
                return Brushes.Black;
            }
        }
    }
}
`,
  },
  {
    path: 'src/TVDisplayHost/Services/DisplayWindowService.cs',
    folder: 'Services',
    name: 'DisplayWindowService.cs',
    language: 'csharp',
    descriptionFa: 'مدیریت کامل پنجره خارجی DisplayWindow شامل اتصال، قرارگیری پیکسل‌به‌پیکسل با SetWindowPos، تمام‌صفحه بدون کادر، پاک‌کردن صفحه و بازیابی امن.',
    descriptionEn: 'Manages DisplayWindow creation, exact physical-pixel positioning, borderless fullscreen, clear, and graceful close.',
    content: `using System;
using System.Windows;
using System.Windows.Interop;
using TVDisplayHost.Helpers;
using TVDisplayHost.Interfaces;
using TVDisplayHost.Models;
using TVDisplayHost.ViewModels;
using TVDisplayHost.Views;

namespace TVDisplayHost.Services
{
    /// <summary>
    /// Controls the external <see cref="DisplayWindow"/> independently from the Control Center.
    /// Ensures exact monitor placement in physical pixels via <c>SetWindowPos</c>.
    /// </summary>
    public sealed class DisplayWindowService : IDisplayWindowService
    {
        private readonly DisplayWindowViewModel _viewModel;
        private readonly IContentRendererRegistry _rendererRegistry;
        private readonly AppSettings _settings;
        private DisplayWindow? _window;
        private bool _closingProgrammatically;

        public bool IsConnected => _window is not null && _window.IsVisible;
        public bool IsFullscreen => _viewModel.IsFullscreen;
        public bool IsScreenCleared => _viewModel.IsCleared;
        public MonitorInfo? ActiveMonitor { get; private set; }
        public IDisplayContent? CurrentContent => _viewModel.CurrentContent;

        public event EventHandler<DisplayHostState>? StateChanged;
        public event EventHandler? DisplayWindowClosedByUser;
        public event EventHandler<string>? StatusMessage;

        public DisplayWindowService(
            DisplayWindowViewModel viewModel,
            IContentRendererRegistry rendererRegistry,
            AppSettings settings)
        {
            _viewModel = viewModel ?? throw new ArgumentNullException(nameof(viewModel));
            _rendererRegistry = rendererRegistry ?? throw new ArgumentNullException(nameof(rendererRegistry));
            _settings = settings ?? throw new ArgumentNullException(nameof(settings));
        }

        public bool Connect(MonitorInfo monitor, IDisplayContent initialContent)
        {
            if (monitor is null)
            {
                EmitStatus("No display selected.");
                return false;
            }

            var success = false;
            DispatcherHelper.RunOnUI(() =>
            {
                try
                {
                    ActiveMonitor = monitor;
                    _viewModel.TargetMonitor = monitor;
                    _viewModel.IsCleared = false;
                    _viewModel.CurrentContent = initialContent;
                    _viewModel.IsFullscreen = _settings.AutoFullscreenOnConnect;

                    if (_window is null)
                    {
                        _window = new DisplayWindow(_viewModel, _rendererRegistry, _settings.CursorIdleTimeoutSeconds);
                        _window.Closed += OnDisplayWindowClosed;
                        _window.FullscreenExitRequested += OnFullscreenExitRequested;
                    }

                    // Show first so Win32 HWND is initialized, then move to exact physical bounds.
                    if (!_window.IsVisible)
                    {
                        _window.Show();
                    }

                    ApplyWindowBounds(monitor, _viewModel.IsFullscreen);
                    _window.StartCursorIdleMonitor();

                    EmitState(_viewModel.IsFullscreen ? DisplayHostState.Fullscreen : DisplayHostState.Connected);
                    EmitStatus($"Connected to {monitor.DisplayTitle} ({monitor.ResolutionText}).");
                    success = true;
                }
                catch (Exception ex)
                {
                    EmitState(DisplayHostState.Error);
                    EmitStatus($"Failed to open external display window: {ex.Message}");
                    success = false;
                }
            });

            return success;
        }

        public void Disconnect()
        {
            DispatcherHelper.RunOnUI(() =>
            {
                if (_window is null)
                {
                    ActiveMonitor = null;
                    EmitState(DisplayHostState.Disconnected);
                    return;
                }

                try
                {
                    _closingProgrammatically = true;
                    _window.StopCursorIdleMonitor();
                    _window.Closed -= OnDisplayWindowClosed;
                    _window.FullscreenExitRequested -= OnFullscreenExitRequested;
                    _window.Close();
                }
                catch (Exception ex)
                {
                    System.Diagnostics.Trace.TraceWarning($"DisplayWindow close warning: {ex.Message}");
                }
                finally
                {
                    _window = null;
                    _closingProgrammatically = false;
                    ActiveMonitor = null;
                    _viewModel.IsFullscreen = false;
                    _viewModel.TargetMonitor = null;
                    EmitState(DisplayHostState.Disconnected);
                    EmitStatus("Disconnected from external display.");
                }
            });
        }

        public void EnterFullscreen()
        {
            if (_window is null || ActiveMonitor is null)
            {
                EmitStatus("Connect to a display before entering fullscreen.");
                return;
            }

            DispatcherHelper.RunOnUI(() =>
            {
                _viewModel.IsFullscreen = true;
                ApplyWindowBounds(ActiveMonitor, fullscreen: true);
                EmitState(DisplayHostState.Fullscreen);
                EmitStatus($"Fullscreen active on {ActiveMonitor.DisplayTitle}.");
            });
        }

        public void ExitFullscreen()
        {
            if (_window is null || ActiveMonitor is null)
            {
                return;
            }

            DispatcherHelper.RunOnUI(() =>
            {
                _viewModel.IsFullscreen = false;
                ApplyWindowBounds(ActiveMonitor, fullscreen: false);
                EmitState(DisplayHostState.Connected);
                EmitStatus($"Exited fullscreen on {ActiveMonitor.DisplayTitle}.");
            });
        }

        public void RepositionToMonitor(MonitorInfo monitor)
        {
            if (_window is null || monitor is null) return;

            DispatcherHelper.RunOnUI(() =>
            {
                ActiveMonitor = monitor;
                _viewModel.TargetMonitor = monitor;
                ApplyWindowBounds(monitor, _viewModel.IsFullscreen);
                EmitStatus($"Updated placement for {monitor.DisplayTitle} ({monitor.ResolutionText}).");
            });
        }

        public void ShowContent(IDisplayContent content)
        {
            DispatcherHelper.RunOnUI(() =>
            {
                _viewModel.IsCleared = content.ContentType == DisplayContentType.Blank;
                _viewModel.CurrentContent = content;

                if (IsConnected)
                {
                    var state = _viewModel.IsCleared
                        ? DisplayHostState.Cleared
                        : (_viewModel.IsFullscreen ? DisplayHostState.Fullscreen : DisplayHostState.Connected);
                    EmitState(state);
                }
            });
        }

        public void ClearScreen()
        {
            ShowContent(WelcomeContentFactory.CreateBlank());
            EmitStatus("External TV screen cleared.");
        }

        public void SetCursorIdleTimeout(int seconds)
        {
            _settings.CursorIdleTimeoutSeconds = Math.Max(0, seconds);
            DispatcherHelper.RunOnUI(() =>
            {
                _window?.UpdateCursorIdleTimeout(_settings.CursorIdleTimeoutSeconds);
            });
        }

        private void ApplyWindowBounds(MonitorInfo monitor, bool fullscreen)
        {
            if (_window is null) return;

            var hwnd = new WindowInteropHelper(_window).EnsureHandle();
            if (hwnd == IntPtr.Zero) return;

            int x, y, width, height;
            if (fullscreen)
            {
                x = monitor.Left;
                y = monitor.Top;
                width = Math.Max(1, monitor.Width);
                height = Math.Max(1, monitor.Height);
                _window.Topmost = _settings.TopmostWhenFullscreen;
            }
            else
            {
                // Clean centered windowed preview sized to 80% of the target monitor work area.
                width = Math.Max(640, (int)(monitor.WorkWidth * 0.80));
                height = Math.Max(360, (int)(monitor.WorkHeight * 0.80));
                x = monitor.WorkLeft + (monitor.WorkWidth - width) / 2;
                y = monitor.WorkTop + (monitor.WorkHeight - height) / 2;
                _window.Topmost = false;
            }

            var insertAfter = (fullscreen && _settings.TopmostWhenFullscreen)
                ? NativeMethods.HWND_TOPMOST
                : NativeMethods.HWND_NOTOPMOST;

            NativeMethods.SetWindowPos(
                hwnd,
                insertAfter,
                x,
                y,
                width,
                height,
                NativeMethods.SWP_NOACTIVATE | NativeMethods.SWP_SHOWWINDOW);
        }

        private void OnFullscreenExitRequested(object? sender, EventArgs e)
        {
            ExitFullscreen();
        }

        private void OnDisplayWindowClosed(object? sender, EventArgs e)
        {
            if (_closingProgrammatically) return;

            if (_window is not null)
            {
                _window.StopCursorIdleMonitor();
                _window.Closed -= OnDisplayWindowClosed;
                _window.FullscreenExitRequested -= OnFullscreenExitRequested;
                _window = null;
            }

            ActiveMonitor = null;
            _viewModel.IsFullscreen = false;
            _viewModel.TargetMonitor = null;

            EmitState(DisplayHostState.Disconnected);
            EmitStatus("External display window was closed. Control Center remains active.");
            DisplayWindowClosedByUser?.Invoke(this, EventArgs.Empty);
        }

        private void EmitState(DisplayHostState state) => StateChanged?.Invoke(this, state);
        private void EmitStatus(string message) => StatusMessage?.Invoke(this, message);
    }
}
`,
  },
];
