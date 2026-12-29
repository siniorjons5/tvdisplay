import type { WpfProjectFile } from './types';

export const controlAndViewModelFiles: WpfProjectFile[] = [
  {
    path: 'src/TVDisplayHost/Controls/DisplayContentHost.xaml',
    folder: 'Controls',
    name: 'DisplayContentHost.xaml',
    language: 'xaml',
    descriptionFa: 'کنترل قابل استفاده مجدد برای رندر محتوای تلویزیون (هم در پنجره DisplayWindow و هم در بخش پیش‌نمایش Control Center).',
    descriptionEn: 'Reusable content host UserControl used in both DisplayWindow and the Control Center preview.',
    content: `<UserControl x:Class="TVDisplayHost.Controls.DisplayContentHost"
             xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"
             xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml"
             Background="#080C14"
             ClipToBounds="True">
    <Grid x:Name="HostRoot">
        <ContentPresenter x:Name="ActiveContentPresenter" />
    </Grid>
</UserControl>
`,
  },
  {
    path: 'src/TVDisplayHost/Controls/DisplayContentHost.xaml.cs',
    folder: 'Controls',
    name: 'DisplayContentHost.xaml.cs',
    language: 'csharp',
    descriptionFa: 'کد-بهایند کنترل DisplayContentHost با DependencyPropertyهای DisplayContent و TargetMonitor و پشتیبانی از رندر ایمن روی Dispatcher.',
    descriptionEn: 'Code-behind managing DependencyProperties and safe ContentRendererRegistry dispatch.',
    content: `using System.Windows;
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
`,
  },
  {
    path: 'src/TVDisplayHost/ViewModels/DisplayWindowViewModel.cs',
    folder: 'ViewModels',
    name: 'DisplayWindowViewModel.cs',
    language: 'csharp',
    descriptionFa: 'ViewModel مستقل برای پنجره خارجی DisplayWindow.',
    descriptionEn: 'Independent ViewModel driving the external TV DisplayWindow.',
    content: `using TVDisplayHost.Helpers;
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
`,
  },
  {
    path: 'src/TVDisplayHost/ViewModels/MainViewModel.cs',
    folder: 'ViewModels',
    name: 'MainViewModel.cs',
    language: 'csharp',
    descriptionFa: 'ViewModel اصلی Control Center با لیست نمایشگرها، دستورات اتصال/قطع اتصال، تمام‌صفحه، پاک‌کردن صفحه، پیش‌نمایش زنده و مدیریت امن قطع HDMI.',
    descriptionEn: 'Main Control Center ViewModel managing displays, commands, preview content, and hot-plug recovery.',
    content: `using System;
using System.Collections.Generic;
using System.Collections.ObjectModel;
using System.Linq;
using TVDisplayHost.Helpers;
using TVDisplayHost.Interfaces;
using TVDisplayHost.Models;
using TVDisplayHost.Services;

namespace TVDisplayHost.ViewModels
{
    public sealed class MainViewModel : ObservableObject, IDisposable
    {
        private readonly IDisplayManager _displayManager;
        private readonly IDisplayWindowService _windowService;
        private readonly AppSettings _settings;

        private MonitorInfo? _selectedMonitor;
        private DisplayHostState _hostState = DisplayHostState.Idle;
        private string _statusMessage = "Ready. Select an external display and click Connect.";
        private IDisplayContent _previewContent;
        private int _cursorIdleTimeoutSeconds;
        private bool _isConnected;
        private bool _isFullscreen;
        private bool _isScreenCleared;

        public ObservableCollection<MonitorInfo> ConnectedMonitors { get; } = new();
        public ObservableCollection<string> ActivityLog { get; } = new();
        public IReadOnlyList<int> CursorTimeoutOptions { get; } = new[] { 0, 2, 3, 5, 10, 30 };

        public MonitorInfo? SelectedMonitor
        {
            get => _selectedMonitor;
            set
            {
                if (SetProperty(ref _selectedMonitor, value))
                {
                    RaiseCommandStates();
                    if (!IsConnected)
                    {
                        PreviewContent = WelcomeContentFactory.CreateWelcome(value);
                    }
                }
            }
        }

        public DisplayHostState HostState
        {
            get => _hostState;
            private set
            {
                if (SetProperty(ref _hostState, value))
                {
                    OnPropertyChanged(nameof(HostStateLabel));
                }
            }
        }

        public string HostStateLabel => HostState switch
        {
            DisplayHostState.Connecting => "Connecting",
            DisplayHostState.Connected => "Connected (Windowed)",
            DisplayHostState.Fullscreen => "Fullscreen Active",
            DisplayHostState.Cleared => "Screen Cleared",
            DisplayHostState.Disconnected => "Disconnected",
            DisplayHostState.Error => "Error",
            _ => "Ready"
        };

        public string StatusMessage
        {
            get => _statusMessage;
            private set => SetProperty(ref _statusMessage, value);
        }

        public IDisplayContent PreviewContent
        {
            get => _previewContent;
            private set => SetProperty(ref _previewContent, value);
        }

        public int CursorIdleTimeoutSeconds
        {
            get => _cursorIdleTimeoutSeconds;
            set
            {
                if (SetProperty(ref _cursorIdleTimeoutSeconds, value))
                {
                    _windowService.SetCursorIdleTimeout(value);
                    AppendLog(value == 0
                        ? "Cursor auto-hide disabled."
                        : $"Cursor auto-hide set to {value}s idle.");
                }
            }
        }

        public bool IsConnected
        {
            get => _isConnected;
            private set
            {
                if (SetProperty(ref _isConnected, value))
                {
                    OnPropertyChanged(nameof(ConnectButtonLabel));
                    OnPropertyChanged(nameof(ConnectionSummary));
                    RaiseCommandStates();
                }
            }
        }

        public bool IsFullscreen
        {
            get => _isFullscreen;
            private set
            {
                if (SetProperty(ref _isFullscreen, value))
                {
                    OnPropertyChanged(nameof(ConnectionSummary));
                    RaiseCommandStates();
                }
            }
        }

        public bool IsScreenCleared
        {
            get => _isScreenCleared;
            private set
            {
                if (SetProperty(ref _isScreenCleared, value))
                {
                    RaiseCommandStates();
                }
            }
        }

        public string ConnectButtonLabel => IsConnected ? "Disconnect" : "Connect";

        public string ConnectionSummary
        {
            get
            {
                if (!IsConnected || _windowService.ActiveMonitor is null)
                {
                    return "No external display connected.";
                }

                var mon = _windowService.ActiveMonitor;
                var mode = IsFullscreen ? "Borderless Fullscreen" : "Windowed";
                return $"{mon.DisplayTitle} ({mon.ResolutionText} @ {mon.RefreshRateText}) · {mode}";
            }
        }

        public string DisplayCountSummary =>
            ConnectedMonitors.Count == 1
                ? "1 display detected (Extended TV not detected yet)"
                : $"{ConnectedMonitors.Count} displays detected";

        public RelayCommand RefreshDisplaysCommand { get; }
        public RelayCommand ToggleConnectionCommand { get; }
        public RelayCommand ConnectCommand { get; }
        public RelayCommand DisconnectCommand { get; }
        public RelayCommand EnterFullscreenCommand { get; }
        public RelayCommand ExitFullscreenCommand { get; }
        public RelayCommand ClearScreenCommand { get; }
        public RelayCommand ShowWelcomeCommand { get; }

        public MainViewModel(
            IDisplayManager displayManager,
            IDisplayWindowService windowService,
            AppSettings settings)
        {
            _displayManager = displayManager ?? throw new ArgumentNullException(nameof(displayManager));
            _windowService = windowService ?? throw new ArgumentNullException(nameof(windowService));
            _settings = settings ?? throw new ArgumentNullException(nameof(settings));

            _cursorIdleTimeoutSeconds = _settings.CursorIdleTimeoutSeconds;
            _previewContent = WelcomeContentFactory.CreateWelcome(null);

            RefreshDisplaysCommand = new RelayCommand(ExecuteRefreshDisplays);
            ToggleConnectionCommand = new RelayCommand(ExecuteToggleConnection, CanToggleConnection);
            ConnectCommand = new RelayCommand(ExecuteConnect, () => SelectedMonitor is not null && !IsConnected);
            DisconnectCommand = new RelayCommand(ExecuteDisconnect, () => IsConnected);
            EnterFullscreenCommand = new RelayCommand(ExecuteEnterFullscreen, () => IsConnected && !IsFullscreen);
            ExitFullscreenCommand = new RelayCommand(ExecuteExitFullscreen, () => IsConnected && IsFullscreen);
            ClearScreenCommand = new RelayCommand(ExecuteClearScreen, () => IsConnected);
            ShowWelcomeCommand = new RelayCommand(ExecuteShowWelcome, () => IsConnected || SelectedMonitor is not null);

            _displayManager.DisplaysChanged += OnDisplaysChanged;
            _displayManager.MonitorDisconnected += OnMonitorDisconnected;
            _displayManager.MonitorReconnected += OnMonitorReconnected;

            _windowService.StateChanged += OnWindowStateChanged;
            _windowService.StatusMessage += OnWindowStatusMessage;
            _windowService.DisplayWindowClosedByUser += OnDisplayWindowClosedByUser;

            SyncMonitorCollection(_displayManager.ConnectedMonitors);
            AppendLog("Control Center initialized on primary monitor.");
        }

        public void InitializeDisplayHook(IntPtr mainWindowHandle)
        {
            _displayManager.AttachWindowHook(mainWindowHandle);
        }

        public void ReportError(string message)
        {
            DispatcherHelper.RunOnUI(() =>
            {
                HostState = DisplayHostState.Error;
                StatusMessage = message;
                AppendLog(message);
            });
        }

        private void ExecuteRefreshDisplays()
        {
            var monitors = _displayManager.RefreshDisplays();
            SyncMonitorCollection(monitors);
            StatusMessage = $"Refreshed. {DisplayCountSummary}.";
            AppendLog(StatusMessage);
        }

        private bool CanToggleConnection() => IsConnected || SelectedMonitor is not null;

        private void ExecuteToggleConnection()
        {
            if (IsConnected)
            {
                ExecuteDisconnect();
            }
            else
            {
                ExecuteConnect();
            }
        }

        private void ExecuteConnect()
        {
            if (SelectedMonitor is null)
            {
                StatusMessage = "Please select a target display first.";
                return;
            }

            if (!_displayManager.IsMonitorAvailable(SelectedMonitor))
            {
                StatusMessage = "Selected display is no longer available. Refreshing list.";
                ExecuteRefreshDisplays();
                return;
            }

            HostState = DisplayHostState.Connecting;
            var welcome = WelcomeContentFactory.CreateWelcome(SelectedMonitor);
            PreviewContent = welcome;

            if (_windowService.Connect(SelectedMonitor, welcome))
            {
                IsConnected = true;
                IsFullscreen = _windowService.IsFullscreen;
                IsScreenCleared = false;
                OnPropertyChanged(nameof(ConnectionSummary));
                AppendLog($"Opened DisplayWindow on {SelectedMonitor.DisplayTitle}.");
            }
            else
            {
                IsConnected = false;
                IsFullscreen = false;
            }
        }

        private void ExecuteDisconnect()
        {
            _windowService.Disconnect();
            IsConnected = false;
            IsFullscreen = false;
            IsScreenCleared = false;
            PreviewContent = WelcomeContentFactory.CreateWelcome(SelectedMonitor);
            OnPropertyChanged(nameof(ConnectionSummary));
            AppendLog("Disconnected DisplayWindow.");
        }

        private void ExecuteEnterFullscreen()
        {
            _windowService.EnterFullscreen();
            IsFullscreen = _windowService.IsFullscreen;
            OnPropertyChanged(nameof(ConnectionSummary));
        }

        private void ExecuteExitFullscreen()
        {
            _windowService.ExitFullscreen();
            IsFullscreen = _windowService.IsFullscreen;
            OnPropertyChanged(nameof(ConnectionSummary));
        }

        private void ExecuteClearScreen()
        {
            var blank = WelcomeContentFactory.CreateBlank();
            _windowService.ClearScreen();
            PreviewContent = blank;
            IsScreenCleared = true;
            AppendLog("TV screen cleared.");
        }

        private void ExecuteShowWelcome()
        {
            var welcome = WelcomeContentFactory.CreateWelcome(_windowService.ActiveMonitor ?? SelectedMonitor);
            PreviewContent = welcome;
            IsScreenCleared = false;

            if (IsConnected)
            {
                _windowService.ShowContent(welcome);
                AppendLog("Welcome screen restored on TV.");
            }
        }

        private void OnDisplaysChanged(object? sender, EventArgs e)
        {
            DispatcherHelper.RunOnUI(() =>
            {
                var monitors = _displayManager.ConnectedMonitors;
                SyncMonitorCollection(monitors);

                // Keep active DisplayWindow aligned if resolution/bounds changed.
                if (IsConnected && _windowService.ActiveMonitor is not null)
                {
                    var updated = _displayManager.FindMonitorByDeviceName(_windowService.ActiveMonitor.DeviceName);
                    if (updated is not null)
                    {
                        _windowService.RepositionToMonitor(updated);
                        OnPropertyChanged(nameof(ConnectionSummary));
                    }
                }
            });
        }

        private void OnMonitorDisconnected(object? sender, MonitorInfo removed)
        {
            DispatcherHelper.RunOnUI(() =>
            {
                AppendLog($"Display disconnected: {removed.DisplayTitle} ({removed.DeviceName}).");

                if (IsConnected &&
                    _windowService.ActiveMonitor is not null &&
                    string.Equals(_windowService.ActiveMonitor.DeviceName, removed.DeviceName, StringComparison.OrdinalIgnoreCase))
                {
                    _windowService.Disconnect();
                    IsConnected = false;
                    IsFullscreen = false;
                    HostState = DisplayHostState.Disconnected;
                    StatusMessage = $"Active TV ({removed.DisplayTitle}) disconnected safely.";
                    OnPropertyChanged(nameof(ConnectionSummary));
                }
            });
        }

        private void OnMonitorReconnected(object? sender, MonitorInfo added)
        {
            DispatcherHelper.RunOnUI(() =>
            {
                AppendLog($"Display detected: {added.DisplayTitle} ({added.ResolutionText}).");
            });
        }

        private void OnWindowStateChanged(object? sender, DisplayHostState state)
        {
            DispatcherHelper.RunOnUI(() =>
            {
                HostState = state;
                IsConnected = _windowService.IsConnected;
                IsFullscreen = _windowService.IsFullscreen;
                IsScreenCleared = _windowService.IsScreenCleared;
                OnPropertyChanged(nameof(ConnectionSummary));
            });
        }

        private void OnWindowStatusMessage(object? sender, string message)
        {
            DispatcherHelper.RunOnUI(() =>
            {
                StatusMessage = message;
            });
        }

        private void OnDisplayWindowClosedByUser(object? sender, EventArgs e)
        {
            DispatcherHelper.RunOnUI(() =>
            {
                IsConnected = false;
                IsFullscreen = false;
                HostState = DisplayHostState.Disconnected;
                StatusMessage = "TV DisplayWindow closed. Control Center stayed open.";
                AppendLog(StatusMessage);
                OnPropertyChanged(nameof(ConnectionSummary));
            });
        }

        private void SyncMonitorCollection(IReadOnlyList<MonitorInfo> monitors)
        {
            var previousSelectedDevice = SelectedMonitor?.DeviceName;

            ConnectedMonitors.Clear();
            foreach (var mon in monitors)
            {
                ConnectedMonitors.Add(mon);
            }

            OnPropertyChanged(nameof(DisplayCountSummary));

            var restored = !string.IsNullOrWhiteSpace(previousSelectedDevice)
                ? ConnectedMonitors.FirstOrDefault(m =>
                    string.Equals(m.DeviceName, previousSelectedDevice, StringComparison.OrdinalIgnoreCase))
                : null;

            SelectedMonitor = restored ?? _displayManager.GetSafeDefaultExternalMonitor();
            RaiseCommandStates();
        }

        private void RaiseCommandStates()
        {
            ToggleConnectionCommand.RaiseCanExecuteChanged();
            ConnectCommand.RaiseCanExecuteChanged();
            DisconnectCommand.RaiseCanExecuteChanged();
            EnterFullscreenCommand.RaiseCanExecuteChanged();
            ExitFullscreenCommand.RaiseCanExecuteChanged();
            ClearScreenCommand.RaiseCanExecuteChanged();
            ShowWelcomeCommand.RaiseCanExecuteChanged();
        }

        private void AppendLog(string message)
        {
            var entry = $"[{DateTime.Now:HH:mm:ss}] {message}";
            ActivityLog.Insert(0, entry);
            while (ActivityLog.Count > 25)
            {
                ActivityLog.RemoveAt(ActivityLog.Count - 1);
            }
        }

        public void Dispose()
        {
            _displayManager.DisplaysChanged -= OnDisplaysChanged;
            _displayManager.MonitorDisconnected -= OnMonitorDisconnected;
            _displayManager.MonitorReconnected -= OnMonitorReconnected;

            _windowService.StateChanged -= OnWindowStateChanged;
            _windowService.StatusMessage -= OnWindowStatusMessage;
            _windowService.DisplayWindowClosedByUser -= OnDisplayWindowClosedByUser;
        }
    }
}
`,
  },
];
