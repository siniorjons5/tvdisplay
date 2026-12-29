using System;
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
