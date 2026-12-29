using System;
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
