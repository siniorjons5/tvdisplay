using System;
using System.Windows;
using System.Windows.Interop;
using TVDisplayHost.Helpers;
using TVDisplayHost.Interfaces;
using TVDisplayHost.Models;
using TVDisplayHost.ViewModels;
using TVDisplayHost.Views;

namespace TVDisplayHost.Services
{
    /// <summary>
    /// Controls the external <see cref="DisplayWindow"/> independently from the Control Center.
    /// Ensures exact monitor placement in physical pixels via <c>SetWindowPos</c>.
    /// </summary>
    public sealed class DisplayWindowService : IDisplayWindowService
    {
        private readonly DisplayWindowViewModel _viewModel;
        private readonly IContentRendererRegistry _rendererRegistry;
        private readonly AppSettings _settings;
        private DisplayWindow? _window;
        private bool _closingProgrammatically;

        public bool IsConnected => _window is not null && _window.IsVisible;
        public bool IsFullscreen => _viewModel.IsFullscreen;
        public bool IsScreenCleared => _viewModel.IsCleared;
        public MonitorInfo? ActiveMonitor { get; private set; }
        public IDisplayContent? CurrentContent => _viewModel.CurrentContent;

        public event EventHandler<DisplayHostState>? StateChanged;
        public event EventHandler? DisplayWindowClosedByUser;
        public event EventHandler<string>? StatusMessage;

        public DisplayWindowService(
            DisplayWindowViewModel viewModel,
            IContentRendererRegistry rendererRegistry,
            AppSettings settings)
        {
            _viewModel = viewModel ?? throw new ArgumentNullException(nameof(viewModel));
            _rendererRegistry = rendererRegistry ?? throw new ArgumentNullException(nameof(rendererRegistry));
            _settings = settings ?? throw new ArgumentNullException(nameof(settings));
        }

        public bool Connect(MonitorInfo monitor, IDisplayContent initialContent)
        {
            if (monitor is null)
            {
                EmitStatus("No display selected.");
                return false;
            }

            var success = false;
            DispatcherHelper.RunOnUI(() =>
            {
                try
                {
                    ActiveMonitor = monitor;
                    _viewModel.TargetMonitor = monitor;
                    _viewModel.IsCleared = false;
                    _viewModel.CurrentContent = initialContent;
                    _viewModel.IsFullscreen = _settings.AutoFullscreenOnConnect;

                    if (_window is null)
                    {
                        _window = new DisplayWindow(_viewModel, _rendererRegistry, _settings.CursorIdleTimeoutSeconds);
                        _window.Closed += OnDisplayWindowClosed;
                        _window.FullscreenExitRequested += OnFullscreenExitRequested;
                    }

                    // Show first so Win32 HWND is initialized, then move to exact physical bounds.
                    if (!_window.IsVisible)
                    {
                        _window.Show();
                    }

                    ApplyWindowBounds(monitor, _viewModel.IsFullscreen);
                    _window.StartCursorIdleMonitor();

                    EmitState(_viewModel.IsFullscreen ? DisplayHostState.Fullscreen : DisplayHostState.Connected);
                    EmitStatus($"Connected to {monitor.DisplayTitle} ({monitor.ResolutionText}).");
                    success = true;
                }
                catch (Exception ex)
                {
                    EmitState(DisplayHostState.Error);
                    EmitStatus($"Failed to open external display window: {ex.Message}");
                    success = false;
                }
            });

            return success;
        }

        public void Disconnect()
        {
            DispatcherHelper.RunOnUI(() =>
            {
                if (_window is null)
                {
                    ActiveMonitor = null;
                    EmitState(DisplayHostState.Disconnected);
                    return;
                }

                try
                {
                    _closingProgrammatically = true;
                    _window.StopCursorIdleMonitor();
                    _window.Closed -= OnDisplayWindowClosed;
                    _window.FullscreenExitRequested -= OnFullscreenExitRequested;
                    _window.Close();
                }
                catch (Exception ex)
                {
                    System.Diagnostics.Trace.TraceWarning($"DisplayWindow close warning: {ex.Message}");
                }
                finally
                {
                    _window = null;
                    _closingProgrammatically = false;
                    ActiveMonitor = null;
                    _viewModel.IsFullscreen = false;
                    _viewModel.TargetMonitor = null;
                    EmitState(DisplayHostState.Disconnected);
                    EmitStatus("Disconnected from external display.");
                }
            });
        }

        public void EnterFullscreen()
        {
            if (_window is null || ActiveMonitor is null)
            {
                EmitStatus("Connect to a display before entering fullscreen.");
                return;
            }

            DispatcherHelper.RunOnUI(() =>
            {
                _viewModel.IsFullscreen = true;
                ApplyWindowBounds(ActiveMonitor, fullscreen: true);
                EmitState(DisplayHostState.Fullscreen);
                EmitStatus($"Fullscreen active on {ActiveMonitor.DisplayTitle}.");
            });
        }

        public void ExitFullscreen()
        {
            if (_window is null || ActiveMonitor is null)
            {
                return;
            }

            DispatcherHelper.RunOnUI(() =>
            {
                _viewModel.IsFullscreen = false;
                ApplyWindowBounds(ActiveMonitor, fullscreen: false);
                EmitState(DisplayHostState.Connected);
                EmitStatus($"Exited fullscreen on {ActiveMonitor.DisplayTitle}.");
            });
        }

        public void RepositionToMonitor(MonitorInfo monitor)
        {
            if (_window is null || monitor is null) return;

            DispatcherHelper.RunOnUI(() =>
            {
                ActiveMonitor = monitor;
                _viewModel.TargetMonitor = monitor;
                ApplyWindowBounds(monitor, _viewModel.IsFullscreen);
                EmitStatus($"Updated placement for {monitor.DisplayTitle} ({monitor.ResolutionText}).");
            });
        }

        public void ShowContent(IDisplayContent content)
        {
            DispatcherHelper.RunOnUI(() =>
            {
                _viewModel.IsCleared = content.ContentType == DisplayContentType.Blank;
                _viewModel.CurrentContent = content;

                if (IsConnected)
                {
                    var state = _viewModel.IsCleared
                        ? DisplayHostState.Cleared
                        : (_viewModel.IsFullscreen ? DisplayHostState.Fullscreen : DisplayHostState.Connected);
                    EmitState(state);
                }
            });
        }

        public void ClearScreen()
        {
            ShowContent(WelcomeContentFactory.CreateBlank());
            EmitStatus("External TV screen cleared.");
        }

        public void SetCursorIdleTimeout(int seconds)
        {
            _settings.CursorIdleTimeoutSeconds = Math.Max(0, seconds);
            DispatcherHelper.RunOnUI(() =>
            {
                _window?.UpdateCursorIdleTimeout(_settings.CursorIdleTimeoutSeconds);
            });
        }

        private void ApplyWindowBounds(MonitorInfo monitor, bool fullscreen)
        {
            if (_window is null) return;

            var hwnd = new WindowInteropHelper(_window).EnsureHandle();
            if (hwnd == IntPtr.Zero) return;

            int x, y, width, height;
            if (fullscreen)
            {
                x = monitor.Left;
                y = monitor.Top;
                width = Math.Max(1, monitor.Width);
                height = Math.Max(1, monitor.Height);
                _window.Topmost = _settings.TopmostWhenFullscreen;
            }
            else
            {
                // Clean centered windowed preview sized to 80% of the target monitor work area.
                width = Math.Max(640, (int)(monitor.WorkWidth * 0.80));
                height = Math.Max(360, (int)(monitor.WorkHeight * 0.80));
                x = monitor.WorkLeft + (monitor.WorkWidth - width) / 2;
                y = monitor.WorkTop + (monitor.WorkHeight - height) / 2;
                _window.Topmost = false;
            }

            var insertAfter = (fullscreen && _settings.TopmostWhenFullscreen)
                ? NativeMethods.HWND_TOPMOST
                : NativeMethods.HWND_NOTOPMOST;

            NativeMethods.SetWindowPos(
                hwnd,
                insertAfter,
                x,
                y,
                width,
                height,
                NativeMethods.SWP_NOACTIVATE | NativeMethods.SWP_SHOWWINDOW);
        }

        private void OnFullscreenExitRequested(object? sender, EventArgs e)
        {
            ExitFullscreen();
        }

        private void OnDisplayWindowClosed(object? sender, EventArgs e)
        {
            if (_closingProgrammatically) return;

            if (_window is not null)
            {
                _window.StopCursorIdleMonitor();
                _window.Closed -= OnDisplayWindowClosed;
                _window.FullscreenExitRequested -= OnFullscreenExitRequested;
                _window = null;
            }

            ActiveMonitor = null;
            _viewModel.IsFullscreen = false;
            _viewModel.TargetMonitor = null;

            EmitState(DisplayHostState.Disconnected);
            EmitStatus("External display window was closed. Control Center remains active.");
            DisplayWindowClosedByUser?.Invoke(this, EventArgs.Empty);
        }

        private void EmitState(DisplayHostState state) => StateChanged?.Invoke(this, state);
        private void EmitStatus(string message) => StatusMessage?.Invoke(this, message);
    }
}
