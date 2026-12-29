using System;
using System.Windows;
using System.Windows.Interop;
using TVDisplayHost.Interfaces;
using TVDisplayHost.ViewModels;

namespace TVDisplayHost.Views
{
    public partial class MainWindow : Window
    {
        private readonly MainViewModel _viewModel;

        public MainWindow(MainViewModel viewModel, IContentRendererRegistry rendererRegistry)
        {
            InitializeComponent();
            _viewModel = viewModel ?? throw new ArgumentNullException(nameof(viewModel));
            DataContext = _viewModel;

            PreviewContentHost.SetRendererRegistry(rendererRegistry);
            SourceInitialized += OnSourceInitialized;
            Closed += OnWindowClosed;
        }

        private void OnSourceInitialized(object? sender, EventArgs e)
        {
            var handle = new WindowInteropHelper(this).Handle;
            _viewModel.InitializeDisplayHook(handle);
        }

        private void OnWindowClosed(object? sender, EventArgs e)
        {
            SourceInitialized -= OnSourceInitialized;
            Closed -= OnWindowClosed;
            _viewModel.Dispose();
        }
    }
}
