using System;
using System.Collections.Generic;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Media;
using System.Windows.Media.Imaging;
using TVDisplayHost.Interfaces;
using TVDisplayHost.Models;

namespace TVDisplayHost.Services
{
    /// <summary>
    /// Maps each <see cref="DisplayContentType"/> to a WPF visual builder.
    /// Phase 2 HTTP API or IPC plugins can register richer renderers via <see cref="Register"/>.
    /// </summary>
    public sealed class ContentRendererRegistry : IContentRendererRegistry
    {
        private readonly Dictionary<DisplayContentType, Func<IDisplayContent, MonitorInfo?, UIElement>> _renderers = new();

        public ContentRendererRegistry()
        {
            Register(DisplayContentType.Blank, RenderBlank);
            Register(DisplayContentType.Welcome, RenderWelcome);
            Register(DisplayContentType.Text, RenderText);
            Register(DisplayContentType.Image, RenderImage);
            Register(DisplayContentType.Video, RenderPlaceholder("Video Renderer Ready", "Video playback module is reserved for Phase 2."));
            Register(DisplayContentType.Html, RenderPlaceholder("HTML Renderer Ready", "Embedded browser/HTML host slot is reserved for Phase 2."));
            Register(DisplayContentType.Dashboard, RenderPlaceholder("Dashboard Renderer Ready", "Live telemetry dashboard widgets are reserved for Phase 2."));
            Register(DisplayContentType.Custom, RenderPlaceholder("Custom Interactive Host Ready", "Plug-in interactive content adapter is reserved for Phase 2."));
        }

        public void Register(DisplayContentType contentType, Func<IDisplayContent, MonitorInfo?, UIElement> renderer)
        {
            _renderers[contentType] = renderer ?? throw new ArgumentNullException(nameof(renderer));
        }

        public bool CanRender(DisplayContentType contentType) =>
            _renderers.ContainsKey(contentType);

        public UIElement Render(IDisplayContent content, MonitorInfo? targetMonitor)
        {
            if (content is null)
            {
                return RenderBlank(WelcomeContentFactory.CreateBlank(), targetMonitor);
            }

            if (_renderers.TryGetValue(content.ContentType, out var renderer))
            {
                return renderer(content, targetMonitor);
            }

            return RenderWelcome(content, targetMonitor);
        }

        private static UIElement RenderBlank(IDisplayContent content, MonitorInfo? monitor) =>
            new Grid
            {
                Background = Brushes.Black
            };

        private static UIElement RenderWelcome(IDisplayContent content, MonitorInfo? monitor)
        {
            var root = new Grid
            {
                Background = CreateBrush(content.BackgroundHex ?? "#080C14")
            };

            var contentStack = new StackPanel
            {
                VerticalAlignment = VerticalAlignment.Center,
                HorizontalAlignment = HorizontalAlignment.Center,
                MaxWidth = 960,
                Margin = new Thickness(64)
            };

            var eyebrow = new TextBlock
            {
                Text = "EXTERNAL DISPLAY HOST  ·  PHASE 1",
                Foreground = CreateBrush("#60A5FA"),
                FontSize = 16,
                FontWeight = FontWeights.SemiBold,
                HorizontalAlignment = HorizontalAlignment.Center,
                Margin = new Thickness(0, 0, 0, 20)
            };

            var title = new TextBlock
            {
                Text = string.IsNullOrWhiteSpace(content.Title) ? "TV Display Host" : content.Title,
                Foreground = CreateBrush("#F1F5F9"),
                FontSize = 68,
                FontWeight = FontWeights.SemiBold,
                HorizontalAlignment = HorizontalAlignment.Center,
                TextAlignment = TextAlignment.Center,
                Margin = new Thickness(0, 0, 0, 18)
            };

            var subtitle = new TextBlock
            {
                Text = content.Subtitle ?? "External HDMI output is active and ready to receive content.",
                Foreground = CreateBrush("#CBD5E1"),
                FontSize = 24,
                FontWeight = FontWeights.Normal,
                HorizontalAlignment = HorizontalAlignment.Center,
                TextAlignment = TextAlignment.Center,
                TextWrapping = TextWrapping.Wrap,
                Margin = new Thickness(0, 0, 0, 28)
            };

            var divider = new Border
            {
                Width = 120,
                Height = 1,
                Background = CreateBrush("#2A3A52"),
                HorizontalAlignment = HorizontalAlignment.Center,
                Margin = new Thickness(0, 0, 0, 28)
            };

            var description = new TextBlock
            {
                Text = content.Payload ?? string.Empty,
                Foreground = CreateBrush("#8FA3BE"),
                FontSize = 17,
                HorizontalAlignment = HorizontalAlignment.Center,
                TextAlignment = TextAlignment.Center,
                TextWrapping = TextWrapping.Wrap,
                MaxWidth = 760,
                LineHeight = 28
            };

            contentStack.Children.Add(eyebrow);
            contentStack.Children.Add(title);
            contentStack.Children.Add(subtitle);
            contentStack.Children.Add(divider);
            contentStack.Children.Add(description);

            if (monitor is not null)
            {
                var specs = new TextBlock
                {
                    Text = $"{monitor.DisplayTitle}   ·   {monitor.ResolutionText}   ·   {monitor.RefreshRateText}   ·   DPI {monitor.DpiPercentText}",
                    Foreground = CreateBrush("#64748B"),
                    FontFamily = new FontFamily("Consolas"),
                    FontSize = 14,
                    HorizontalAlignment = HorizontalAlignment.Center,
                    Margin = new Thickness(0, 48, 0, 0)
                };
                contentStack.Children.Add(specs);
            }

            root.Children.Add(contentStack);
            return root;
        }

        private static UIElement RenderText(IDisplayContent content, MonitorInfo? monitor)
        {
            var root = new Grid
            {
                Background = CreateBrush(content.BackgroundHex ?? "#080C14")
            };

            var stack = new StackPanel
            {
                VerticalAlignment = VerticalAlignment.Center,
                HorizontalAlignment = HorizontalAlignment.Center,
                MaxWidth = 1100,
                Margin = new Thickness(80)
            };

            if (!string.IsNullOrWhiteSpace(content.Title))
            {
                stack.Children.Add(new TextBlock
                {
                    Text = content.Title,
                    Foreground = CreateBrush("#F8FAFC"),
                    FontSize = 48,
                    FontWeight = FontWeights.SemiBold,
                    TextAlignment = TextAlignment.Center,
                    TextWrapping = TextWrapping.Wrap,
                    Margin = new Thickness(0, 0, 0, 20)
                });
            }

            stack.Children.Add(new TextBlock
            {
                Text = content.Payload ?? string.Empty,
                Foreground = CreateBrush("#CBD5E1"),
                FontSize = 26,
                TextAlignment = TextAlignment.Center,
                TextWrapping = TextWrapping.Wrap,
                LineHeight = 40
            });

            root.Children.Add(stack);
            return root;
        }

        private static UIElement RenderImage(IDisplayContent content, MonitorInfo? monitor)
        {
            var root = new Grid
            {
                Background = CreateBrush(content.BackgroundHex ?? "#000000")
            };

            if (!string.IsNullOrWhiteSpace(content.SourceUri) &&
                Uri.TryCreate(content.SourceUri, UriKind.Absolute, out var uri))
            {
                try
                {
                    var bitmap = new BitmapImage();
                    bitmap.BeginInit();
                    bitmap.UriSource = uri;
                    bitmap.CacheOption = BitmapCacheOption.OnLoad;
                    bitmap.EndInit();

                    root.Children.Add(new Image
                    {
                        Source = bitmap,
                        Stretch = Stretch.Uniform,
                        HorizontalAlignment = HorizontalAlignment.Center,
                        VerticalAlignment = VerticalAlignment.Center
                    });
                    return root;
                }
                catch (Exception ex)
                {
                    return RenderPlaceholder("Image Failed to Load", ex.Message)(content, monitor);
                }
            }

            return RenderPlaceholder("Image Renderer Ready", "Provide a valid SourceUri to display an image.")(content, monitor);
        }

        private static Func<IDisplayContent, MonitorInfo?, UIElement> RenderPlaceholder(string heading, string detail) =>
            (content, monitor) =>
            {
                var root = new Grid
                {
                    Background = CreateBrush(content.BackgroundHex ?? "#080C14")
                };

                var stack = new StackPanel
                {
                    VerticalAlignment = VerticalAlignment.Center,
                    HorizontalAlignment = HorizontalAlignment.Center,
                    Margin = new Thickness(64)
                };

                stack.Children.Add(new TextBlock
                {
                    Text = string.IsNullOrWhiteSpace(content.Title) ? heading : content.Title,
                    Foreground = CreateBrush("#E2E8F0"),
                    FontSize = 40,
                    FontWeight = FontWeights.SemiBold,
                    TextAlignment = TextAlignment.Center,
                    Margin = new Thickness(0, 0, 0, 14)
                });

                stack.Children.Add(new TextBlock
                {
                    Text = string.IsNullOrWhiteSpace(content.Payload) ? detail : content.Payload,
                    Foreground = CreateBrush("#94A3B8"),
                    FontSize = 18,
                    TextAlignment = TextAlignment.Center,
                    TextWrapping = TextWrapping.Wrap,
                    MaxWidth = 720
                });

                root.Children.Add(stack);
                return root;
            };

        private static SolidColorBrush CreateBrush(string hex)
        {
            try
            {
                var brush = (SolidColorBrush)new BrushConverter().ConvertFromString(hex)!;
                brush.Freeze();
                return brush;
            }
            catch
            {
                return Brushes.Black;
            }
        }
    }
}
