using System;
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
