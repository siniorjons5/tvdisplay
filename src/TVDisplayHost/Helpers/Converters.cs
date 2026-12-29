using System;
using System.Globalization;
using System.Windows;
using System.Windows.Data;
using System.Windows.Media;
using TVDisplayHost.Models;

namespace TVDisplayHost.Helpers
{
    public sealed class BoolToVisibilityConverter : IValueConverter
    {
        public bool Invert { get; set; }

        public object Convert(object value, Type targetType, object parameter, CultureInfo culture)
        {
            var flag = value is bool b && b;
            if (Invert) flag = !flag;
            return flag ? Visibility.Visible : Visibility.Collapsed;
        }

        public object ConvertBack(object value, Type targetType, object parameter, CultureInfo culture)
        {
            var isVisible = value is Visibility v && v == Visibility.Visible;
            return Invert ? !isVisible : isVisible;
        }
    }

    public sealed class InverseBoolConverter : IValueConverter
    {
        public object Convert(object value, Type targetType, object parameter, CultureInfo culture) =>
            !(value is bool b && b);

        public object ConvertBack(object value, Type targetType, object parameter, CultureInfo culture) =>
            !(value is bool b && b);
    }

    public sealed class HostStateToBrushConverter : IValueConverter
    {
        private static readonly SolidColorBrush ConnectedBrush = CreateBrush("#10B981");
        private static readonly SolidColorBrush FullscreenBrush = CreateBrush("#3B82F6");
        private static readonly SolidColorBrush WarningBrush = CreateBrush("#F59E0B");
        private static readonly SolidColorBrush ErrorBrush = CreateBrush("#EF4444");
        private static readonly SolidColorBrush IdleBrush = CreateBrush("#64748B");

        public object Convert(object value, Type targetType, object parameter, CultureInfo culture)
        {
            if (value is DisplayHostState state)
            {
                return state switch
                {
                    DisplayHostState.Connected => ConnectedBrush,
                    DisplayHostState.Fullscreen => FullscreenBrush,
                    DisplayHostState.Connecting => WarningBrush,
                    DisplayHostState.Cleared => WarningBrush,
                    DisplayHostState.Disconnected => ErrorBrush,
                    DisplayHostState.Error => ErrorBrush,
                    _ => IdleBrush
                };
            }
            return IdleBrush;
        }

        public object ConvertBack(object value, Type targetType, object parameter, CultureInfo culture) =>
            Binding.DoNothing;

        private static SolidColorBrush CreateBrush(string hex)
        {
            var brush = (SolidColorBrush)new BrushConverter().ConvertFromString(hex)!;
            brush.Freeze();
            return brush;
        }
    }
}
