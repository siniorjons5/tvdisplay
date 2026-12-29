namespace TVDisplayHost.Models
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
