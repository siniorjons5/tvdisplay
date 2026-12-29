using TVDisplayHost.Helpers;
using TVDisplayHost.Interfaces;
using TVDisplayHost.Models;

namespace TVDisplayHost.ViewModels
{
    public sealed class DisplayWindowViewModel : ObservableObject
    {
        private IDisplayContent? _currentContent;
        private MonitorInfo? _targetMonitor;
        private bool _isFullscreen;
        private bool _isCleared;
        private bool _isCursorHidden;

        public IDisplayContent? CurrentContent
        {
            get => _currentContent;
            set => SetProperty(ref _currentContent, value);
        }

        public MonitorInfo? TargetMonitor
        {
            get => _targetMonitor;
            set => SetProperty(ref _targetMonitor, value);
        }

        public bool IsFullscreen
        {
            get => _isFullscreen;
            set => SetProperty(ref _isFullscreen, value);
        }

        public bool IsCleared
        {
            get => _isCleared;
            set => SetProperty(ref _isCleared, value);
        }

        public bool IsCursorHidden
        {
            get => _isCursorHidden;
            set => SetProperty(ref _isCursorHidden, value);
        }
    }
}
