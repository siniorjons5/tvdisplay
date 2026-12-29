using System;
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
