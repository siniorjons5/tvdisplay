using System;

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
