using System;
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
