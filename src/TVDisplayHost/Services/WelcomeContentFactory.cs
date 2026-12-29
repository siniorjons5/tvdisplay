using System.Collections.Generic;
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
