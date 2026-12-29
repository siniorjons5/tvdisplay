using System;
using System.Windows;
using System.Windows.Input;
using System.Windows.Threading;

namespace TVDisplayHost.Helpers
{
    /// <summary>
    /// Tracks mouse activity specifically over the external DisplayWindow so normal
    /// mouse work on the primary monitor does not keep the TV cursor visible.
    /// </summary>
    public sealed class CursorIdleHelper : IDisposable
    {
        private readonly Window _targetWindow;
        private readonly DispatcherTimer _timer;
        private DateTime _lastActivityUtc;
        private bool _isCursorHidden;
        private int _timeoutSeconds = 3;

        public event EventHandler<bool>? CursorHiddenChanged;

        public bool IsCursorHidden => _isCursorHidden;

        public CursorIdleHelper(Window targetWindow, int timeoutSeconds = 3)
        {
            _targetWindow = targetWindow ?? throw new ArgumentNullException(nameof(targetWindow));
            _timeoutSeconds = Math.Max(0, timeoutSeconds);
            _lastActivityUtc = DateTime.UtcNow;

            _timer = new DispatcherTimer(DispatcherPriority.Background, targetWindow.Dispatcher)
            {
                Interval = TimeSpan.FromMilliseconds(250)
            };
            _timer.Tick += OnTick;

            _targetWindow.PreviewMouseMove += OnMouseActivity;
            _targetWindow.PreviewMouseDown += OnMouseActivity;
            _targetWindow.PreviewMouseWheel += OnMouseActivity;
            _targetWindow.MouseLeave += OnMouseLeave;
        }

        public void SetTimeout(int seconds)
        {
            _timeoutSeconds = Math.Max(0, seconds);
            if (_timeoutSeconds == 0)
            {
                SetHidden(false);
            }
            else
            {
                _lastActivityUtc = DateTime.UtcNow;
            }
        }

        public void Start()
        {
            _lastActivityUtc = DateTime.UtcNow;
            _timer.Start();
        }

        public void Stop()
        {
            _timer.Stop();
            SetHidden(false);
        }

        private void OnMouseActivity(object sender, InputEventArgs e)
        {
            _lastActivityUtc = DateTime.UtcNow;
            if (_isCursorHidden)
            {
                SetHidden(false);
            }
        }

        private void OnMouseLeave(object sender, MouseEventArgs e)
        {
            // Keep cursor hidden only when actually hovering the TV surface.
            if (_isCursorHidden)
            {
                SetHidden(false);
            }
        }

        private void OnTick(object? sender, EventArgs e)
        {
            if (_timeoutSeconds <= 0 || !_targetWindow.IsVisible)
            {
                return;
            }

            if (!_targetWindow.IsMouseOver)
            {
                return;
            }

            var elapsed = (DateTime.UtcNow - _lastActivityUtc).TotalSeconds;
            if (elapsed >= _timeoutSeconds && !_isCursorHidden)
            {
                SetHidden(true);
            }
        }

        private void SetHidden(bool hide)
        {
            if (_isCursorHidden == hide) return;
            _isCursorHidden = hide;

            DispatcherHelper.RunOnUI(() =>
            {
                _targetWindow.Cursor = hide ? Cursors.None : Cursors.Arrow;
            });

            CursorHiddenChanged?.Invoke(this, hide);
        }

        public void Dispose()
        {
            _timer.Stop();
            _timer.Tick -= OnTick;
            _targetWindow.PreviewMouseMove -= OnMouseActivity;
            _targetWindow.PreviewMouseDown -= OnMouseActivity;
            _targetWindow.PreviewMouseWheel -= OnMouseActivity;
            _targetWindow.MouseLeave -= OnMouseLeave;
            SetHidden(false);
        }
    }
}
