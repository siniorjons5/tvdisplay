using System;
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
