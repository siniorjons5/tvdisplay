using System.Windows;
using System.Windows.Controls;
using TVDisplayHost.Helpers;
using TVDisplayHost.Interfaces;
using TVDisplayHost.Models;
using TVDisplayHost.Services;

namespace TVDisplayHost.Controls
{
    public partial class DisplayContentHost : UserControl
    {
        private IContentRendererRegistry _rendererRegistry = new ContentRendererRegistry();

        public static readonly DependencyProperty ContentItemProperty =
            DependencyProperty.Register(
                nameof(ContentItem),
                typeof(IDisplayContent),
                typeof(DisplayContentHost),
                new PropertyMetadata(null, OnVisualStatePropertyChanged));

        public static readonly DependencyProperty TargetMonitorProperty =
            DependencyProperty.Register(
                nameof(TargetMonitor),
                typeof(MonitorInfo),
                typeof(DisplayContentHost),
                new PropertyMetadata(null, OnVisualStatePropertyChanged));

        public IDisplayContent? ContentItem
        {
            get => (IDisplayContent?)GetValue(ContentItemProperty);
            set => SetValue(ContentItemProperty, value);
        }

        public MonitorInfo? TargetMonitor
        {
            get => (MonitorInfo?)GetValue(TargetMonitorProperty);
            set => SetValue(TargetMonitorProperty, value);
        }

        public DisplayContentHost()
        {
            InitializeComponent();
            Loaded += (_, _) => RenderCurrentContent();
        }

        public void SetRendererRegistry(IContentRendererRegistry registry)
        {
            _rendererRegistry = registry ?? new ContentRendererRegistry();
            RenderCurrentContent();
        }

        private static void OnVisualStatePropertyChanged(DependencyObject d, DependencyPropertyChangedEventArgs e)
        {
            if (d is DisplayContentHost host)
            {
                host.RenderCurrentContent();
            }
        }

        private void RenderCurrentContent()
        {
            DispatcherHelper.RunOnUI(() =>
            {
                var content = ContentItem ?? WelcomeContentFactory.CreateWelcome(TargetMonitor);
                ActiveContentPresenter.Content = _rendererRegistry.Render(content, TargetMonitor);
            });
        }
    }
}
