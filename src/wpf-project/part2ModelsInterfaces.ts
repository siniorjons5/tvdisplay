import type { WpfProjectFile } from './types';

export const modelAndInterfaceFiles: WpfProjectFile[] = [
  {
    path: 'src/TVDisplayHost/Models/DisplayContentType.cs',
    folder: 'Models',
    name: 'DisplayContentType.cs',
    language: 'csharp',
    descriptionFa: 'انواع محتوای قابل پشتیبانی در موتور رندر (خوش‌آمدگویی برای فاز ۱ و انواع توسعه‌پذیر برای فازهای بعدی).',
    descriptionEn: 'Enumeration of supported display content types for Phase 1 and future phases.',
    content: `namespace TVDisplayHost.Models
{
    /// <summary>
    /// Supported content categories rendered inside <c>DisplayContentHost</c>.
    /// Phase 1 ships with <see cref="Welcome"/> and <see cref="Blank"/> active;
    /// remaining values define the contract for Phase 2+ external producers.
    /// </summary>
    public enum DisplayContentType
    {
        Blank = 0,
        Welcome = 1,
        Text = 2,
        Image = 3,
        Video = 4,
        Html = 5,
        Dashboard = 6,
        Custom = 7
    }
}
`,
  },
  {
    path: 'src/TVDisplayHost/Models/DisplayHostState.cs',
    folder: 'Models',
    name: 'DisplayHostState.cs',
    language: 'csharp',
    descriptionFa: 'وضعیت‌های چرخه حیات اتصال به نمایشگر خارجی.',
    descriptionEn: 'Lifecycle states for the external HDMI display host connection.',
    content: `namespace TVDisplayHost.Models
{
    public enum DisplayHostState
    {
        Idle = 0,
        Connecting = 1,
        Connected = 2,
        Fullscreen = 3,
        Cleared = 4,
        Disconnected = 5,
        Error = 6
    }
}
`,
  },
  {
    path: 'src/TVDisplayHost/Models/DisplayContent.cs',
    folder: 'Models',
    name: 'DisplayContent.cs',
    language: 'csharp',
    descriptionFa: 'مدل استاندارد محتوای نمایشی با پیاده‌سازی IDisplayContent و پشتیبانی از Payload و Metadata.',
    descriptionEn: 'Immutable/mutable content model implementing IDisplayContent for the TV rendering pipeline.',
    content: `using System;
using System.Collections.Generic;
using TVDisplayHost.Interfaces;

namespace TVDisplayHost.Models
{
    /// <summary>
    /// Concrete content envelope passed to the TV rendering engine.
    /// </summary>
    public sealed class DisplayContent : IDisplayContent
    {
        public string ContentId { get; init; } = Guid.NewGuid().ToString("N");
        public DisplayContentType ContentType { get; init; } = DisplayContentType.Welcome;
        public string Title { get; init; } = "TV Display Host";
        public string? Subtitle { get; init; }
        public string? Payload { get; init; }
        public string? SourceUri { get; init; }
        public string? BackgroundHex { get; init; } = "#080C14";
        public DateTimeOffset CreatedAtUtc { get; init; } = DateTimeOffset.UtcNow;
        public IReadOnlyDictionary<string, string> Metadata { get; init; } =
            new Dictionary<string, string>();
    }
}
`,
  },
  {
    path: 'src/TVDisplayHost/Models/MonitorInfo.cs',
    folder: 'Models',
    name: 'MonitorInfo.cs',
    language: 'csharp',
    descriptionFa: 'اطلاعات کامل هر نمایشگر متصل شامل مختصات فیزیکی پیکسل، WorkArea، رزولوشن، نرخ تازه‌سازی و DPI.',
    descriptionEn: 'Complete physical and logical monitor descriptor retrieved via read-only Win32 APIs.',
    content: `using System;

namespace TVDisplayHost.Models
{
    /// <summary>
    /// Immutable snapshot of a physical monitor or television connected to Windows.
    /// Bounds are expressed in physical pixels as reported by Win32.
    /// </summary>
    public sealed class MonitorInfo : IEquatable<MonitorInfo>
    {
        public string DeviceName { get; init; } = string.Empty;
        public string FriendlyName { get; init; } = string.Empty;
        public string DeviceId { get; init; } = string.Empty;
        public string AdapterName { get; init; } = string.Empty;

        public bool IsPrimary { get; init; }
        public bool IsConnected { get; init; } = true;

        // Physical screen bounds (pixels)
        public int Left { get; init; }
        public int Top { get; init; }
        public int Width { get; init; }
        public int Height { get; init; }

        // Usable work area excluding taskbar (pixels)
        public int WorkLeft { get; init; }
        public int WorkTop { get; init; }
        public int WorkWidth { get; init; }
        public int WorkHeight { get; init; }

        // Refresh rate & color info
        public int RefreshRateHz { get; init; }
        public int BitsPerPixel { get; init; } = 32;

        // Per-monitor DPI scaling
        public uint DpiX { get; init; } = 96;
        public uint DpiY { get; init; } = 96;
        public double ScaleFactorX => DpiX > 0 ? DpiX / 96.0 : 1.0;
        public double ScaleFactorY => DpiY > 0 ? DpiY / 96.0 : 1.0;

        public string RoleLabel => IsPrimary ? "Primary Display" : "External Display";

        public string ResolutionText =>
            Width > 0 && Height > 0 ? $"{Width} × {Height}" : "Unknown";

        public string RefreshRateText =>
            RefreshRateHz > 0 ? $"{RefreshRateHz} Hz" : "N/A";

        public string DpiPercentText =>
            $"{Math.Round(ScaleFactorX * 100)}%";

        public string BoundsText =>
            $"X:{Left}, Y:{Top}  ({Width}×{Height} px)";

        public string DisplayTitle =>
            string.IsNullOrWhiteSpace(FriendlyName) ? DeviceName : FriendlyName;

        public string DropdownLabel =>
            $"{DisplayTitle} — {ResolutionText}" +
            (RefreshRateHz > 0 ? $" @ {RefreshRateHz}Hz" : string.Empty) +
            (IsPrimary ? " (Primary)" : " (External)");

        public bool Equals(MonitorInfo? other)
        {
            if (other is null) return false;
            if (ReferenceEquals(this, other)) return true;
            return string.Equals(DeviceName, other.DeviceName, StringComparison.OrdinalIgnoreCase);
        }

        public override bool Equals(object? obj) => Equals(obj as MonitorInfo);

        public override int GetHashCode() =>
            StringComparer.OrdinalIgnoreCase.GetHashCode(DeviceName);

        public override string ToString() => DropdownLabel;
    }
}
`,
  },
  {
    path: 'src/TVDisplayHost/Models/AppSettings.cs',
    folder: 'Models',
    name: 'AppSettings.cs',
    language: 'csharp',
    descriptionFa: 'تنظیمات زمان مخفی‌سازی خودکار نشانگر ماوس روی تلویزیون و رفتار پنجره خارجی.',
    descriptionEn: 'Configurable runtime settings for idle cursor auto-hide and display window behavior.',
    content: `namespace TVDisplayHost.Models
{
    public sealed class AppSettings
    {
        /// <summary>
        /// Seconds of inactivity before the mouse cursor hides over the TV window.
        /// Set to 0 to keep cursor always visible.
        /// </summary>
        public int CursorIdleTimeoutSeconds { get; set; } = 3;

        /// <summary>
        /// Keeps the external TV window topmost when in fullscreen mode.
        /// </summary>
        public bool TopmostWhenFullscreen { get; set; } = true;

        /// <summary>
        /// Automatically enters borderless fullscreen upon connecting to an external monitor.
        /// </summary>
        public bool AutoFullscreenOnConnect { get; set; } = true;
    }
}
`,
  },
  {
    path: 'src/TVDisplayHost/Interfaces/IDisplayContent.cs',
    folder: 'Interfaces',
    name: 'IDisplayContent.cs',
    language: 'csharp',
    descriptionFa: 'قرارداد پایه برای همه محتواهایی که می‌توانند در صفحه تلویزیون نمایش داده شوند.',
    descriptionEn: 'Core abstraction implemented by all renderable TV display content items.',
    content: `using System;
using System.Collections.Generic;
using TVDisplayHost.Models;

namespace TVDisplayHost.Interfaces
{
    public interface IDisplayContent
    {
        string ContentId { get; }
        DisplayContentType ContentType { get; }
        string Title { get; }
        string? Subtitle { get; }
        string? Payload { get; }
        string? SourceUri { get; }
        string? BackgroundHex { get; }
        DateTimeOffset CreatedAtUtc { get; }
        IReadOnlyDictionary<string, string> Metadata { get; }
    }
}
`,
  },
  {
    path: 'src/TVDisplayHost/Interfaces/IContentRendererRegistry.cs',
    folder: 'Interfaces',
    name: 'IContentRendererRegistry.cs',
    language: 'csharp',
    descriptionFa: 'اینترفیس رجیستری رندررها جهت افزودن رندررهای آینده (HTML، تصویر، ویدیو، داشبورد) بدون تغییر پنجره اصلی.',
    descriptionEn: 'Extensible renderer registry interface allowing pluggable content type renderers.',
    content: `using System;
using System.Windows;
using TVDisplayHost.Models;

namespace TVDisplayHost.Interfaces
{
    public interface IContentRendererRegistry
    {
        void Register(DisplayContentType contentType, Func<IDisplayContent, MonitorInfo?, UIElement> renderer);
        bool CanRender(DisplayContentType contentType);
        UIElement Render(IDisplayContent content, MonitorInfo? targetMonitor);
    }
}
`,
  },
  {
    path: 'src/TVDisplayHost/Interfaces/IDisplayManager.cs',
    folder: 'Interfaces',
    name: 'IDisplayManager.cs',
    language: 'csharp',
    descriptionFa: 'قرارداد سرویس مدیریت نمایشگرها شامل شناسایی مانیتورها، رویداد تغییر رزولوشن و قطع/وصل کابل HDMI.',
    descriptionEn: 'Contract for the read-only display enumeration and hot-plug monitoring service.',
    content: `using System;
using System.Collections.Generic;
using TVDisplayHost.Models;

namespace TVDisplayHost.Interfaces
{
    public interface IDisplayManager : IDisposable
    {
        IReadOnlyList<MonitorInfo> ConnectedMonitors { get; }
        MonitorInfo? PrimaryMonitor { get; }

        event EventHandler? DisplaysChanged;
        event EventHandler<MonitorInfo>? MonitorDisconnected;
        event EventHandler<MonitorInfo>? MonitorReconnected;

        void AttachWindowHook(IntPtr windowHandle);
        IReadOnlyList<MonitorInfo> RefreshDisplays();
        MonitorInfo? FindMonitorByDeviceName(string? deviceName);
        MonitorInfo? GetSafeDefaultExternalMonitor();
        bool IsMonitorAvailable(MonitorInfo? monitor);
    }
}
`,
  },
  {
    path: 'src/TVDisplayHost/Interfaces/IDisplayWindowService.cs',
    folder: 'Interfaces',
    name: 'IDisplayWindowService.cs',
    language: 'csharp',
    descriptionFa: 'سرویس کنترل چرخه حیات پنجره خارجی DisplayWindow کاملاً مستقل از Control Center.',
    descriptionEn: 'Service contract controlling the independent DisplayWindow lifecycle and state.',
    content: `using System;
using TVDisplayHost.Models;

namespace TVDisplayHost.Interfaces
{
    public interface IDisplayWindowService
    {
        bool IsConnected { get; }
        bool IsFullscreen { get; }
        bool IsScreenCleared { get; }
        MonitorInfo? ActiveMonitor { get; }
        IDisplayContent? CurrentContent { get; }

        event EventHandler<DisplayHostState>? StateChanged;
        event EventHandler? DisplayWindowClosedByUser;
        event EventHandler<string>? StatusMessage;

        bool Connect(MonitorInfo monitor, IDisplayContent initialContent);
        void Disconnect();
        void EnterFullscreen();
        void ExitFullscreen();
        void RepositionToMonitor(MonitorInfo monitor);
        void ShowContent(IDisplayContent content);
        void ClearScreen();
        void SetCursorIdleTimeout(int seconds);
    }
}
`,
  },
];
