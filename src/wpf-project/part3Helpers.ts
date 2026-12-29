import type { WpfProjectFile } from './types';

export const helperFiles: WpfProjectFile[] = [
  {
    path: 'src/TVDisplayHost/Helpers/NativeMethods.cs',
    folder: 'Helpers',
    name: 'NativeMethods.cs',
    language: 'csharp',
    descriptionFa: 'توابع فقط-خواندنی Win32 P/Invoke برای شناسایی مانیتورها، رزولوشن، نرخ تازه‌سازی، DPI و جابه‌جایی دقیق پنجره. هیچ تابعی برای تغییر تنظیمات ویندوز وجود ندارد.',
    descriptionEn: 'Strictly read-only Win32 P/Invoke bindings for monitor enumeration, DPI, refresh rate, and window placement.',
    content: `using System;
using System.Runtime.InteropServices;

namespace TVDisplayHost.Helpers
{
    /// <summary>
    /// Safe, read-only Win32 interop declarations for display discovery, DPI retrieval,
    /// idle input checks, and exact physical-pixel window placement.
    /// Intentionally excludes any API that modifies Windows display topology or resolution.
    /// </summary>
    internal static class NativeMethods
    {
        internal const int WM_DISPLAYCHANGE = 0x007E;
        internal const int ENUM_CURRENT_SETTINGS = -1;
        internal const uint MONITORINFOF_PRIMARY = 0x00000001;
        internal const uint DISPLAY_DEVICE_ATTACHED_TO_DESKTOP = 0x00000001;

        internal const uint QDC_ONLY_ACTIVE_PATHS = 0x00000002;
        internal const int ERROR_SUCCESS = 0;
        internal const int ERROR_INSUFFICIENT_BUFFER = 122;

        internal static readonly IntPtr HWND_TOPMOST = new(-1);
        internal static readonly IntPtr HWND_NOTOPMOST = new(-2);

        internal const uint SWP_NOACTIVATE = 0x0010;
        internal const uint SWP_SHOWWINDOW = 0x0040;
        internal const uint SWP_NOZORDER = 0x0004;

        internal delegate bool MonitorEnumProc(IntPtr hMonitor, IntPtr hdcMonitor, ref RECT lprcMonitor, IntPtr dwData);

        internal enum MonitorDpiType
        {
            MDT_EFFECTIVE_DPI = 0,
            MDT_ANGULAR_DPI = 1,
            MDT_RAW_DPI = 2
        }

        internal enum DisplayConfigDeviceInfoType : uint
        {
            DISPLAYCONFIG_DEVICE_INFO_GET_SOURCE_NAME = 1,
            DISPLAYCONFIG_DEVICE_INFO_GET_TARGET_NAME = 2
        }

        [StructLayout(LayoutKind.Sequential)]
        internal struct RECT
        {
            public int Left;
            public int Top;
            public int Right;
            public int Bottom;

            public int Width => Right - Left;
            public int Height => Bottom - Top;
        }

        [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)]
        internal struct MONITORINFOEXW
        {
            public int cbSize;
            public RECT rcMonitor;
            public RECT rcWork;
            public uint dwFlags;

            [MarshalAs(UnmanagedType.ByValTStr, SizeConst = 32)]
            public string szDevice;
        }

        [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)]
        internal struct DEVMODEW
        {
            [MarshalAs(UnmanagedType.ByValTStr, SizeConst = 32)]
            public string dmDeviceName;
            public ushort dmSpecVersion;
            public ushort dmDriverVersion;
            public ushort dmSize;
            public ushort dmDriverExtra;
            public uint dmFields;
            public int dmPositionX;
            public int dmPositionY;
            public uint dmDisplayOrientation;
            public uint dmDisplayFixedOutput;
            public short dmColor;
            public short dmDuplex;
            public short dmYResolution;
            public short dmTTOption;
            public short dmCollate;

            [MarshalAs(UnmanagedType.ByValTStr, SizeConst = 32)]
            public string dmFormName;
            public ushort dmLogPixels;
            public uint dmBitsPerPel;
            public uint dmPelsWidth;
            public uint dmPelsHeight;
            public uint dmDisplayFlags;
            public uint dmDisplayFrequency;
            public uint dmICMMethod;
            public uint dmICMIntent;
            public uint dmMediaType;
            public uint dmDitherType;
            public uint dmReserved1;
            public uint dmReserved2;
            public uint dmPanningWidth;
            public uint dmPanningHeight;
        }

        [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)]
        internal struct DISPLAY_DEVICEW
        {
            public int cb;

            [MarshalAs(UnmanagedType.ByValTStr, SizeConst = 32)]
            public string DeviceName;

            [MarshalAs(UnmanagedType.ByValTStr, SizeConst = 128)]
            public string DeviceString;

            public uint StateFlags;

            [MarshalAs(UnmanagedType.ByValTStr, SizeConst = 128)]
            public string DeviceID;

            [MarshalAs(UnmanagedType.ByValTStr, SizeConst = 128)]
            public string DeviceKey;
        }

        [StructLayout(LayoutKind.Sequential)]
        internal struct LUID
        {
            public uint LowPart;
            public int HighPart;
        }

        [StructLayout(LayoutKind.Sequential)]
        internal struct DISPLAYCONFIG_RATIONAL
        {
            public uint Numerator;
            public uint Denominator;
        }

        [StructLayout(LayoutKind.Sequential)]
        internal struct DISPLAYCONFIG_PATH_SOURCE_INFO
        {
            public LUID adapterId;
            public uint id;
            public uint modeInfoIdx;
            public uint statusFlags;
        }

        [StructLayout(LayoutKind.Sequential)]
        internal struct DISPLAYCONFIG_PATH_TARGET_INFO
        {
            public LUID adapterId;
            public uint id;
            public uint modeInfoIdx;
            public uint outputTechnology;
            public uint rotation;
            public uint scaling;
            public DISPLAYCONFIG_RATIONAL refreshRate;
            public uint scanLineOrdering;
            public int targetAvailable;
            public uint statusFlags;
        }

        [StructLayout(LayoutKind.Sequential)]
        internal struct DISPLAYCONFIG_PATH_INFO
        {
            public DISPLAYCONFIG_PATH_SOURCE_INFO sourceInfo;
            public DISPLAYCONFIG_PATH_TARGET_INFO targetInfo;
            public uint flags;
        }

        [StructLayout(LayoutKind.Explicit, Size = 64)]
        internal struct DISPLAYCONFIG_MODE_INFO
        {
            [FieldOffset(0)]
            public uint infoType;
            [FieldOffset(4)]
            public uint id;
            [FieldOffset(8)]
            public LUID adapterId;
        }

        [StructLayout(LayoutKind.Sequential)]
        internal struct DISPLAYCONFIG_DEVICE_INFO_HEADER
        {
            public DisplayConfigDeviceInfoType type;
            public uint size;
            public LUID adapterId;
            public uint id;
        }

        [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)]
        internal struct DISPLAYCONFIG_SOURCE_DEVICE_NAME
        {
            public DISPLAYCONFIG_DEVICE_INFO_HEADER header;

            [MarshalAs(UnmanagedType.ByValTStr, SizeConst = 32)]
            public string viewGdiDeviceName;
        }

        [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)]
        internal struct DISPLAYCONFIG_TARGET_DEVICE_NAME
        {
            public DISPLAYCONFIG_DEVICE_INFO_HEADER header;
            public uint flags;
            public uint outputTechnology;
            public ushort edidManufactureId;
            public ushort edidProductCodeId;
            public uint connectorInstance;

            [MarshalAs(UnmanagedType.ByValTStr, SizeConst = 64)]
            public string monitorFriendlyDeviceName;

            [MarshalAs(UnmanagedType.ByValTStr, SizeConst = 128)]
            public string monitorDevicePath;
        }

        [StructLayout(LayoutKind.Sequential)]
        internal struct LASTINPUTINFO
        {
            public uint cbSize;
            public uint dwTime;
        }

        [DllImport("user32.dll", SetLastError = true)]
        [return: MarshalAs(UnmanagedType.Bool)]
        internal static extern bool EnumDisplayMonitors(
            IntPtr hdc,
            IntPtr lprcClip,
            MonitorEnumProc lpfnEnum,
            IntPtr dwData);

        [DllImport("user32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
        [return: MarshalAs(UnmanagedType.Bool)]
        internal static extern bool GetMonitorInfoW(IntPtr hMonitor, ref MONITORINFOEXW lpmi);

        [DllImport("user32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
        [return: MarshalAs(UnmanagedType.Bool)]
        internal static extern bool EnumDisplaySettingsW(
            string lpszDeviceName,
            int iModeNum,
            ref DEVMODEW lpDevMode);

        [DllImport("user32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
        [return: MarshalAs(UnmanagedType.Bool)]
        internal static extern bool EnumDisplayDevicesW(
            string? lpDevice,
            uint iDevNum,
            ref DISPLAY_DEVICEW lpDisplayDevice,
            uint dwFlags);

        [DllImport("user32.dll")]
        internal static extern int GetDisplayConfigBufferSizes(
            uint flags,
            out uint numPathArrayElements,
            out uint numModeInfoArrayElements);

        [DllImport("user32.dll")]
        internal static extern int QueryDisplayConfig(
            uint flags,
            ref uint numPathArrayElements,
            [Out] DISPLAYCONFIG_PATH_INFO[] pathArray,
            ref uint numModeInfoArrayElements,
            [Out] DISPLAYCONFIG_MODE_INFO[] modeInfoArray,
            IntPtr currentTopologyId);

        [DllImport("user32.dll")]
        internal static extern int DisplayConfigGetDeviceInfo(ref DISPLAYCONFIG_SOURCE_DEVICE_NAME requestPacket);

        [DllImport("user32.dll")]
        internal static extern int DisplayConfigGetDeviceInfo(ref DISPLAYCONFIG_TARGET_DEVICE_NAME requestPacket);

        [DllImport("shcore.dll")]
        internal static extern int GetDpiForMonitor(
            IntPtr hmonitor,
            MonitorDpiType dpiType,
            out uint dpiX,
            out uint dpiY);

        [DllImport("user32.dll", SetLastError = true)]
        [return: MarshalAs(UnmanagedType.Bool)]
        internal static extern bool SetWindowPos(
            IntPtr hWnd,
            IntPtr hWndInsertAfter,
            int X,
            int Y,
            int cx,
            int cy,
            uint uFlags);

        [DllImport("user32.dll")]
        [return: MarshalAs(UnmanagedType.Bool)]
        internal static extern bool GetLastInputInfo(ref LASTINPUTINFO plii);
    }
}
`,
  },
  {
    path: 'src/TVDisplayHost/Helpers/ObservableObject.cs',
    folder: 'Helpers',
    name: 'ObservableObject.cs',
    language: 'csharp',
    descriptionFa: 'کلاس پایه MVVM با پیاده‌سازی INotifyPropertyChanged.',
    descriptionEn: 'Lightweight INotifyPropertyChanged base class for ViewModels.',
    content: `using System.Collections.Generic;
using System.ComponentModel;
using System.Runtime.CompilerServices;

namespace TVDisplayHost.Helpers
{
    public abstract class ObservableObject : INotifyPropertyChanged
    {
        public event PropertyChangedEventHandler? PropertyChanged;

        protected bool SetProperty<T>(
            ref T storage,
            T value,
            [CallerMemberName] string? propertyName = null)
        {
            if (EqualityComparer<T>.Default.Equals(storage, value))
            {
                return false;
            }

            storage = value;
            OnPropertyChanged(propertyName);
            return true;
        }

        protected void OnPropertyChanged([CallerMemberName] string? propertyName = null)
        {
            PropertyChanged?.Invoke(this, new PropertyChangedEventArgs(propertyName));
        }
    }
}
`,
  },
  {
    path: 'src/TVDisplayHost/Helpers/RelayCommand.cs',
    folder: 'Helpers',
    name: 'RelayCommand.cs',
    language: 'csharp',
    descriptionFa: 'پیاده‌سازی استاندارد ICommand برای بایندینگ دکمه‌ها بدون نیاز به پکیج خارجی.',
    descriptionEn: 'Standard ICommand implementation with manual CanExecute re-evaluation.',
    content: `using System;
using System.Windows.Input;

namespace TVDisplayHost.Helpers
{
    public sealed class RelayCommand : ICommand
    {
        private readonly Action _execute;
        private readonly Func<bool>? _canExecute;

        public RelayCommand(Action execute, Func<bool>? canExecute = null)
        {
            _execute = execute ?? throw new ArgumentNullException(nameof(execute));
            _canExecute = canExecute;
        }

        public event EventHandler? CanExecuteChanged;

        public bool CanExecute(object? parameter) => _canExecute?.Invoke() ?? true;

        public void Execute(object? parameter) => _execute();

        public void RaiseCanExecuteChanged() => CanExecuteChanged?.Invoke(this, EventArgs.Empty);
    }

    public sealed class RelayCommand<T> : ICommand
    {
        private readonly Action<T?> _execute;
        private readonly Predicate<T?>? _canExecute;

        public RelayCommand(Action<T?> execute, Predicate<T?>? canExecute = null)
        {
            _execute = execute ?? throw new ArgumentNullException(nameof(execute));
            _canExecute = canExecute;
        }

        public event EventHandler? CanExecuteChanged;

        public bool CanExecute(object? parameter)
        {
            if (_canExecute is null) return true;
            return parameter is T typed ? _canExecute(typed) : _canExecute(default);
        }

        public void Execute(object? parameter)
        {
            if (parameter is T typed)
            {
                _execute(typed);
            }
            else
            {
                _execute(default);
            }
        }

        public void RaiseCanExecuteChanged() => CanExecuteChanged?.Invoke(this, EventArgs.Empty);
    }
}
`,
  },
  {
    path: 'src/TVDisplayHost/Helpers/DispatcherHelper.cs',
    folder: 'Helpers',
    name: 'DispatcherHelper.cs',
    language: 'csharp',
    descriptionFa: 'اجرای ایمن عملیات UI روی WPF Dispatcher از هر تردی.',
    descriptionEn: 'Thread-safe helper ensuring all UI updates run on the WPF Dispatcher.',
    content: `using System;
using System.Windows;
using System.Windows.Threading;

namespace TVDisplayHost.Helpers
{
    public static class DispatcherHelper
    {
        public static void RunOnUI(Action action, DispatcherPriority priority = DispatcherPriority.Normal)
        {
            if (action is null) return;

            var dispatcher = Application.Current?.Dispatcher;
            if (dispatcher is null || dispatcher.HasShutdownStarted || dispatcher.HasShutdownFinished)
            {
                return;
            }

            if (dispatcher.CheckAccess())
            {
                action();
            }
            else
            {
                dispatcher.Invoke(action, priority);
            }
        }

        public static void PostOnUI(Action action, DispatcherPriority priority = DispatcherPriority.Normal)
        {
            if (action is null) return;

            var dispatcher = Application.Current?.Dispatcher;
            if (dispatcher is null || dispatcher.HasShutdownStarted || dispatcher.HasShutdownFinished)
            {
                return;
            }

            dispatcher.BeginInvoke(action, priority);
        }
    }
}
`,
  },
  {
    path: 'src/TVDisplayHost/Helpers/CursorIdleHelper.cs',
    folder: 'Helpers',
    name: 'CursorIdleHelper.cs',
    language: 'csharp',
    descriptionFa: 'کنترل‌کننده هوشمند مخفی‌کردن نشانگر ماوس روی پنجره تلویزیون پس از مدت بی‌تحرکی قابل تنظیم.',
    descriptionEn: 'Monitors window pointer activity and triggers idle cursor hide after a configurable timeout.',
    content: `using System;
using System.Windows;
using System.Windows.Input;
using System.Windows.Threading;

namespace TVDisplayHost.Helpers
{
    /// <summary>
    /// Tracks mouse activity specifically over the external DisplayWindow so normal
    /// mouse work on the primary monitor does not keep the TV cursor visible.
    /// </summary>
    public sealed class CursorIdleHelper : IDisposable
    {
        private readonly Window _targetWindow;
        private readonly DispatcherTimer _timer;
        private DateTime _lastActivityUtc;
        private bool _isCursorHidden;
        private int _timeoutSeconds = 3;

        public event EventHandler<bool>? CursorHiddenChanged;

        public bool IsCursorHidden => _isCursorHidden;

        public CursorIdleHelper(Window targetWindow, int timeoutSeconds = 3)
        {
            _targetWindow = targetWindow ?? throw new ArgumentNullException(nameof(targetWindow));
            _timeoutSeconds = Math.Max(0, timeoutSeconds);
            _lastActivityUtc = DateTime.UtcNow;

            _timer = new DispatcherTimer(DispatcherPriority.Background, targetWindow.Dispatcher)
            {
                Interval = TimeSpan.FromMilliseconds(250)
            };
            _timer.Tick += OnTick;

            _targetWindow.PreviewMouseMove += OnMouseActivity;
            _targetWindow.PreviewMouseDown += OnMouseActivity;
            _targetWindow.PreviewMouseWheel += OnMouseActivity;
            _targetWindow.MouseLeave += OnMouseLeave;
        }

        public void SetTimeout(int seconds)
        {
            _timeoutSeconds = Math.Max(0, seconds);
            if (_timeoutSeconds == 0)
            {
                SetHidden(false);
            }
            else
            {
                _lastActivityUtc = DateTime.UtcNow;
            }
        }

        public void Start()
        {
            _lastActivityUtc = DateTime.UtcNow;
            _timer.Start();
        }

        public void Stop()
        {
            _timer.Stop();
            SetHidden(false);
        }

        private void OnMouseActivity(object sender, InputEventArgs e)
        {
            _lastActivityUtc = DateTime.UtcNow;
            if (_isCursorHidden)
            {
                SetHidden(false);
            }
        }

        private void OnMouseLeave(object sender, MouseEventArgs e)
        {
            // Keep cursor hidden only when actually hovering the TV surface.
            if (_isCursorHidden)
            {
                SetHidden(false);
            }
        }

        private void OnTick(object? sender, EventArgs e)
        {
            if (_timeoutSeconds <= 0 || !_targetWindow.IsVisible)
            {
                return;
            }

            if (!_targetWindow.IsMouseOver)
            {
                return;
            }

            var elapsed = (DateTime.UtcNow - _lastActivityUtc).TotalSeconds;
            if (elapsed >= _timeoutSeconds && !_isCursorHidden)
            {
                SetHidden(true);
            }
        }

        private void SetHidden(bool hide)
        {
            if (_isCursorHidden == hide) return;
            _isCursorHidden = hide;

            DispatcherHelper.RunOnUI(() =>
            {
                _targetWindow.Cursor = hide ? Cursors.None : Cursors.Arrow;
            });

            CursorHiddenChanged?.Invoke(this, hide);
        }

        public void Dispose()
        {
            _timer.Stop();
            _timer.Tick -= OnTick;
            _targetWindow.PreviewMouseMove -= OnMouseActivity;
            _targetWindow.PreviewMouseDown -= OnMouseActivity;
            _targetWindow.PreviewMouseWheel -= OnMouseActivity;
            _targetWindow.MouseLeave -= OnMouseLeave;
            SetHidden(false);
        }
    }
}
`,
  },
  {
    path: 'src/TVDisplayHost/Helpers/Converters.cs',
    folder: 'Helpers',
    name: 'Converters.cs',
    language: 'csharp',
    descriptionFa: 'مبدل‌های WPF برای نمایش شرطی کنترل‌ها و ترجمه وضعیت اتصال به متن/رنگ.',
    descriptionEn: 'WPF value converters for boolean visibility and semantic host state indicators.',
    content: `using System;
using System.Globalization;
using System.Windows;
using System.Windows.Data;
using System.Windows.Media;
using TVDisplayHost.Models;

namespace TVDisplayHost.Helpers
{
    public sealed class BoolToVisibilityConverter : IValueConverter
    {
        public bool Invert { get; set; }

        public object Convert(object value, Type targetType, object parameter, CultureInfo culture)
        {
            var flag = value is bool b && b;
            if (Invert) flag = !flag;
            return flag ? Visibility.Visible : Visibility.Collapsed;
        }

        public object ConvertBack(object value, Type targetType, object parameter, CultureInfo culture)
        {
            var isVisible = value is Visibility v && v == Visibility.Visible;
            return Invert ? !isVisible : isVisible;
        }
    }

    public sealed class InverseBoolConverter : IValueConverter
    {
        public object Convert(object value, Type targetType, object parameter, CultureInfo culture) =>
            !(value is bool b && b);

        public object ConvertBack(object value, Type targetType, object parameter, CultureInfo culture) =>
            !(value is bool b && b);
    }

    public sealed class HostStateToBrushConverter : IValueConverter
    {
        private static readonly SolidColorBrush ConnectedBrush = CreateBrush("#10B981");
        private static readonly SolidColorBrush FullscreenBrush = CreateBrush("#3B82F6");
        private static readonly SolidColorBrush WarningBrush = CreateBrush("#F59E0B");
        private static readonly SolidColorBrush ErrorBrush = CreateBrush("#EF4444");
        private static readonly SolidColorBrush IdleBrush = CreateBrush("#64748B");

        public object Convert(object value, Type targetType, object parameter, CultureInfo culture)
        {
            if (value is DisplayHostState state)
            {
                return state switch
                {
                    DisplayHostState.Connected => ConnectedBrush,
                    DisplayHostState.Fullscreen => FullscreenBrush,
                    DisplayHostState.Connecting => WarningBrush,
                    DisplayHostState.Cleared => WarningBrush,
                    DisplayHostState.Disconnected => ErrorBrush,
                    DisplayHostState.Error => ErrorBrush,
                    _ => IdleBrush
                };
            }
            return IdleBrush;
        }

        public object ConvertBack(object value, Type targetType, object parameter, CultureInfo culture) =>
            Binding.DoNothing;

        private static SolidColorBrush CreateBrush(string hex)
        {
            var brush = (SolidColorBrush)new BrushConverter().ConvertFromString(hex)!;
            brush.Freeze();
            return brush;
        }
    }
}
`,
  },
];
