using System;
using System.Windows;
using System.Windows.Input;
using TVDisplayHost.Helpers;
using TVDisplayHost.Interfaces;
using TVDisplayHost.ViewModels;

namespace TVDisplayHost.Views
{
    /// <summary>
    /// Borderless external display host window positioned strictly on the selected TV monitor.
    /// Completely decoupled from MainWindow; closing this window never exits the app.
    /// </summary>
    public partial class DisplayWindow : Window
    {
        private readonly DisplayWindowViewModel _viewModel;
        private readonly CursorIdleHelper _cursorIdleHelper;

        public event EventHandler? FullscreenExitRequested;

        public DisplayWindow(
            DisplayWindowViewModel viewModel,
            IContentRendererRegistry rendererRegistry,
            int cursorIdleTimeoutSeconds)
        {
            InitializeComponent();
            _viewModel = viewModel ?? throw new ArgumentNullException(nameof(viewModel));
            DataContext = _viewModel;

            ContentHost.SetRendererRegistry(rendererRegistry);

            _cursorIdleHelper = new CursorIdleHelper(this, cursorIdleTimeoutSeconds);
            _cursorIdleHelper.CursorHiddenChanged += (_, hidden) =>
            {
                _viewModel.IsCursorHidden = hidden;
            };

            Closed += (_, _) => _cursorIdleHelper.Dispose();
        }

        public void StartCursorIdleMonitor() => _cursorIdleHelper.Start();

        public void StopCursorIdleMonitor() => _cursorIdleHelper.Stop();

        public void UpdateCursorIdleTimeout(int seconds) => _cursorIdleHelper.SetTimeout(seconds);

        private void OnWindowKeyDown(object sender, KeyEventArgs e)
        {
            if (e.Key == Key.Escape && _viewModel.IsFullscreen)
            {
                FullscreenExitRequested?.Invoke(this, EventArgs.Empty);
                e.Handled = true;
            }
        }

        private void OnWindowMouseDoubleClick(object sender, MouseButtonEventArgs e)
        {
            if (_viewModel.IsFullscreen)
            {
                FullscreenExitRequested?.Invoke(this, EventArgs.Empty);
                e.Handled = true;
            }
        }
    }
}
