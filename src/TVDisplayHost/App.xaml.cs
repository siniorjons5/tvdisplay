using System;
using System.Threading.Tasks;
using System.Windows;
using System.Windows.Threading;
using Microsoft.Extensions.DependencyInjection;
using TVDisplayHost.Interfaces;
using TVDisplayHost.Models;
using TVDisplayHost.Services;
using TVDisplayHost.ViewModels;
using TVDisplayHost.Views;

namespace TVDisplayHost
{
    /// <summary>
    /// Application bootstrapper configuring Dependency Injection, global safety guards,
    /// and isolated lifecycle management for Control Center and external DisplayWindow.
    /// </summary>
    public partial class App : Application
    {
        private ServiceProvider? _serviceProvider;

        protected override void OnStartup(StartupEventArgs e)
        {
            base.OnStartup(e);
            RegisterGlobalExceptionHandlers();

            try
            {
                var services = new ServiceCollection();
                ConfigureServices(services);
                _serviceProvider = services.BuildServiceProvider();

                var mainWindow = _serviceProvider.GetRequiredService<MainWindow>();
                MainWindow = mainWindow;

                // Closing Control Center cleanly shuts down the host; closing DisplayWindow never does.
                mainWindow.Closed += OnControlCenterClosed;
                mainWindow.Show();
            }
            catch (Exception ex)
            {
                MessageBox.Show(
                    $"TV Display Host failed to start:\n\n{ex.Message}",
                    "TV Display Host — Startup Error",
                    MessageBoxButton.OK,
                    MessageBoxImage.Error);
                Shutdown(1);
            }
        }

        private static void ConfigureServices(IServiceCollection services)
        {
            services.AddSingleton<AppSettings>();
            services.AddSingleton<IDisplayManager, DisplayManager>();
            services.AddSingleton<IContentRendererRegistry, ContentRendererRegistry>();
            services.AddSingleton<IDisplayWindowService, DisplayWindowService>();

            services.AddSingleton<DisplayWindowViewModel>();
            services.AddSingleton<MainViewModel>();

            services.AddSingleton<MainWindow>();
        }

        private void OnControlCenterClosed(object? sender, EventArgs e)
        {
            try
            {
                var windowService = _serviceProvider?.GetService<IDisplayWindowService>();
                windowService?.Disconnect();
            }
            catch
            {
                // Suppress cleanup errors during application exit.
            }
            finally
            {
                Shutdown(0);
            }
        }

        protected override void OnExit(ExitEventArgs e)
        {
            try
            {
                _serviceProvider?.Dispose();
                _serviceProvider = null;
            }
            catch
            {
                // Suppress disposal exceptions on shutdown.
            }

            base.OnExit(e);
        }

        private void RegisterGlobalExceptionHandlers()
        {
            DispatcherUnhandledException += OnDispatcherUnhandledException;
            AppDomain.CurrentDomain.UnhandledException += OnDomainUnhandledException;
            TaskScheduler.UnobservedTaskException += OnUnobservedTaskException;
        }

        private void OnDispatcherUnhandledException(object sender, DispatcherUnhandledExceptionEventArgs e)
        {
            e.Handled = true;
            try
            {
                var vm = _serviceProvider?.GetService<MainViewModel>();
                vm?.ReportError($"Recovered from UI error: {e.Exception.Message}");
            }
            catch
            {
                MessageBox.Show(
                    $"Unexpected UI error (handled safely):\n{e.Exception.Message}",
                    "TV Display Host",
                    MessageBoxButton.OK,
                    MessageBoxImage.Warning);
            }
        }

        private static void OnDomainUnhandledException(object sender, UnhandledExceptionEventArgs e)
        {
            if (e.ExceptionObject is Exception ex)
            {
                System.Diagnostics.Trace.TraceError($"Unhandled domain exception: {ex}");
            }
        }

        private static void OnUnobservedTaskException(object? sender, UnobservedTaskExceptionEventArgs e)
        {
            e.SetObserved();
            System.Diagnostics.Trace.TraceError($"Unobserved task exception: {e.Exception}");
        }
    }
}
