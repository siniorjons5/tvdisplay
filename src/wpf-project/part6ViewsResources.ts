import type { WpfProjectFile } from './types';

export const viewAndResourceFiles: WpfProjectFile[] = [
  {
    path: 'src/TVDisplayHost/Resources/Theme.xaml',
    folder: 'Resources',
    name: 'Theme.xaml',
    language: 'xaml',
    descriptionFa: 'پالت رنگی تیره حرفه‌ای (Broadcast Dark) و استایل دکمه‌ها، لیست نمایشگرها و ComboBox.',
    descriptionEn: 'Clean dark professional WPF ResourceDictionary with colors, brushes, and control styles.',
    content: `<ResourceDictionary xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"
                    xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml"
                    xmlns:helpers="clr-namespace:TVDisplayHost.Helpers">

    <!-- Palette -->
    <SolidColorBrush x:Key="BgCanvas" Color="#0B0F17" />
    <SolidColorBrush x:Key="BgSurface" Color="#111827" />
    <SolidColorBrush x:Key="BgElevated" Color="#161F30" />
    <SolidColorBrush x:Key="BorderHairline" Color="#243146" />
    <SolidColorBrush x:Key="TextPrimary" Color="#E5ECF5" />
    <SolidColorBrush x:Key="TextSecondary" Color="#9FB0C7" />
    <SolidColorBrush x:Key="TextMuted" Color="#64748B" />
    <SolidColorBrush x:Key="AccentBlue" Color="#3B82F6" />
    <SolidColorBrush x:Key="AccentBlueHover" Color="#2563EB" />
    <SolidColorBrush x:Key="AccentRed" Color="#DC2626" />
    <SolidColorBrush x:Key="AccentRedHover" Color="#B91C1C" />

    <!-- Value Converters -->
    <helpers:BoolToVisibilityConverter x:Key="BoolToVisibility" />
    <helpers:InverseBoolConverter x:Key="InverseBool" />
    <helpers:HostStateToBrushConverter x:Key="HostStateToBrush" />

    <!-- Primary Action Button -->
    <Style x:Key="PrimaryButtonStyle" TargetType="Button">
        <Setter Property="Background" Value="{StaticResource AccentBlue}" />
        <Setter Property="Foreground" Value="#FFFFFF" />
        <Setter Property="BorderThickness" Value="0" />
        <Setter Property="Padding" Value="18,10" />
        <Setter Property="FontSize" Value="13" />
        <Setter Property="FontWeight" Value="SemiBold" />
        <Setter Property="Cursor" Value="Hand" />
        <Setter Property="Template">
            <Setter.Value>
                <ControlTemplate TargetType="Button">
                    <Border x:Name="Root"
                            Background="{TemplateBinding Background}"
                            CornerRadius="6"
                            Padding="{TemplateBinding Padding}">
                        <ContentPresenter HorizontalAlignment="Center" VerticalAlignment="Center" />
                    </Border>
                    <ControlTemplate.Triggers>
                        <Trigger Property="IsMouseOver" Value="True">
                            <Setter TargetName="Root" Property="Background" Value="{StaticResource AccentBlueHover}" />
                        </Trigger>
                        <Trigger Property="IsEnabled" Value="False">
                            <Setter TargetName="Root" Property="Opacity" Value="0.45" />
                            <Setter Property="Cursor" Value="Arrow" />
                        </Trigger>
                    </ControlTemplate.Triggers>
                </ControlTemplate>
            </Setter.Value>
        </Setter>
    </Style>

    <!-- Secondary Action Button -->
    <Style x:Key="SecondaryButtonStyle" TargetType="Button">
        <Setter Property="Background" Value="{StaticResource BgElevated}" />
        <Setter Property="Foreground" Value="{StaticResource TextPrimary}" />
        <Setter Property="BorderBrush" Value="{StaticResource BorderHairline}" />
        <Setter Property="BorderThickness" Value="1" />
        <Setter Property="Padding" Value="14,9" />
        <Setter Property="FontSize" Value="13" />
        <Setter Property="FontWeight" Value="Medium" />
        <Setter Property="Cursor" Value="Hand" />
        <Setter Property="Template">
            <Setter.Value>
                <ControlTemplate TargetType="Button">
                    <Border x:Name="Root"
                            Background="{TemplateBinding Background}"
                            BorderBrush="{TemplateBinding BorderBrush}"
                            BorderThickness="{TemplateBinding BorderThickness}"
                            CornerRadius="6"
                            Padding="{TemplateBinding Padding}">
                        <ContentPresenter HorizontalAlignment="Center" VerticalAlignment="Center" />
                    </Border>
                    <ControlTemplate.Triggers>
                        <Trigger Property="IsMouseOver" Value="True">
                            <Setter TargetName="Root" Property="Background" Value="#1E293D" />
                        </Trigger>
                        <Trigger Property="IsEnabled" Value="False">
                            <Setter TargetName="Root" Property="Opacity" Value="0.42" />
                            <Setter Property="Cursor" Value="Arrow" />
                        </Trigger>
                    </ControlTemplate.Triggers>
                </ControlTemplate>
            </Setter.Value>
        </Setter>
    </Style>

    <!-- Danger Action Button -->
    <Style x:Key="DangerButtonStyle" TargetType="Button" BasedOn="{StaticResource PrimaryButtonStyle}">
        <Setter Property="Background" Value="{StaticResource AccentRed}" />
        <Setter Property="Template">
            <Setter.Value>
                <ControlTemplate TargetType="Button">
                    <Border x:Name="Root"
                            Background="{TemplateBinding Background}"
                            CornerRadius="6"
                            Padding="{TemplateBinding Padding}">
                        <ContentPresenter HorizontalAlignment="Center" VerticalAlignment="Center" />
                    </Border>
                    <ControlTemplate.Triggers>
                        <Trigger Property="IsMouseOver" Value="True">
                            <Setter TargetName="Root" Property="Background" Value="{StaticResource AccentRedHover}" />
                        </Trigger>
                        <Trigger Property="IsEnabled" Value="False">
                            <Setter TargetName="Root" Property="Opacity" Value="0.45" />
                        </Trigger>
                    </ControlTemplate.Triggers>
                </ControlTemplate>
            </Setter.Value>
        </Setter>
    </Style>

    <!-- Dark ComboBox -->
    <Style x:Key="DarkComboBoxStyle" TargetType="ComboBox">
        <Setter Property="Background" Value="{StaticResource BgElevated}" />
        <Setter Property="Foreground" Value="{StaticResource TextPrimary}" />
        <Setter Property="BorderBrush" Value="{StaticResource BorderHairline}" />
        <Setter Property="BorderThickness" Value="1" />
        <Setter Property="Padding" Value="10,7" />
        <Setter Property="FontSize" Value="13" />
    </Style>

</ResourceDictionary>
`,
  },
  {
    path: 'src/TVDisplayHost/Views/DisplayWindow.xaml',
    folder: 'Views',
    name: 'DisplayWindow.xaml',
    language: 'xaml',
    descriptionFa: 'پنجره خارجی تلویزیون بدون نوار عنوان، بدون حاشیه، بدون آیکون Taskbar و تماماً ایزوله از دسکتاپ ویندوز.',
    descriptionEn: 'Borderless, taskbar-free external TV window hosting DisplayContentHost exclusively.',
    content: `<Window x:Class="TVDisplayHost.Views.DisplayWindow"
        xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"
        xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml"
        xmlns:controls="clr-namespace:TVDisplayHost.Controls"
        Title="TV Display Host — Output"
        WindowStyle="None"
        ResizeMode="NoResize"
        ShowInTaskbar="False"
        WindowStartupLocation="Manual"
        Background="#080C14"
        AllowsTransparency="False"
        UseLayoutRounding="True"
        SnapsToDevicePixels="True"
        KeyDown="OnWindowKeyDown"
        MouseDoubleClick="OnWindowMouseDoubleClick">
    <Grid Background="#080C14">
        <controls:DisplayContentHost x:Name="ContentHost"
                                     ContentItem="{Binding CurrentContent}"
                                     TargetMonitor="{Binding TargetMonitor}" />
    </Grid>
</Window>
`,
  },
  {
    path: 'src/TVDisplayHost/Views/DisplayWindow.xaml.cs',
    folder: 'Views',
    name: 'DisplayWindow.xaml.cs',
    language: 'csharp',
    descriptionFa: 'منطق پنجره DisplayWindow شامل مخفی‌سازی خودکار نشانگر ماوس در حالت بی‌تحرکی و خروج از حالت Fullscreen با کلید Esc.',
    descriptionEn: 'DisplayWindow code-behind wiring renderer registry, CursorIdleHelper, and safe Escape handling.',
    content: `using System;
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
`,
  },
  {
    path: 'src/TVDisplayHost/Views/MainWindow.xaml',
    folder: 'Views',
    name: 'MainWindow.xaml',
    language: 'xaml',
    descriptionFa: 'رابط کاربری مدرن و تیره Control Center روی مانیتور اصلی با تمام کنترل‌های درخواستی و پیش‌نمایش زنده خروجی تلویزیون.',
    descriptionEn: 'Primary-monitor dark professional Control Center window with displays list, controls, and live TV preview.',
    content: `<Window x:Class="TVDisplayHost.Views.MainWindow"
        xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"
        xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml"
        xmlns:controls="clr-namespace:TVDisplayHost.Controls"
        Title="TV Display Host — Control Center"
        Width="1220"
        Height="760"
        MinWidth="980"
        MinHeight="640"
        WindowStartupLocation="CenterScreen"
        Background="{StaticResource BgCanvas}"
        Foreground="{StaticResource TextPrimary}"
        UseLayoutRounding="True">

    <Grid>
        <Grid.RowDefinitions>
            <RowDefinition Height="64" />
            <RowDefinition Height="*" />
            <RowDefinition Height="36" />
        </Grid.RowDefinitions>

        <!-- Header -->
        <Border Grid.Row="0"
                Background="{StaticResource BgSurface}"
                BorderBrush="{StaticResource BorderHairline}"
                BorderThickness="0,0,0,1"
                Padding="24,0">
            <Grid>
                <StackPanel Orientation="Horizontal" VerticalAlignment="Center">
                    <TextBlock Text="TV Display Host"
                               FontSize="19"
                               FontWeight="SemiBold"
                               Foreground="{StaticResource TextPrimary}"
                               VerticalAlignment="Center" />
                    <TextBlock Text="  ·  Control Center"
                               FontSize="13"
                               Foreground="{StaticResource TextMuted}"
                               VerticalAlignment="Center"
                               Margin="4,2,0,0" />
                </StackPanel>

                <StackPanel Orientation="Horizontal"
                            HorizontalAlignment="Right"
                            VerticalAlignment="Center">
                    <Ellipse Width="8"
                             Height="8"
                             Fill="{Binding HostState, Converter={StaticResource HostStateToBrush}}"
                             Margin="0,0,8,0"
                             VerticalAlignment="Center" />
                    <TextBlock Text="{Binding HostStateLabel}"
                               FontSize="13"
                               FontWeight="Medium"
                               Foreground="{StaticResource TextSecondary}"
                               VerticalAlignment="Center" />
                </StackPanel>
            </Grid>
        </Border>

        <!-- Workspace Body -->
        <Grid Grid.Row="1" Margin="24">
            <Grid.ColumnDefinitions>
                <ColumnDefinition Width="420" />
                <ColumnDefinition Width="24" />
                <ColumnDefinition Width="*" />
            </Grid.ColumnDefinitions>

            <!-- Left Control Column -->
            <ScrollViewer Grid.Column="0" VerticalScrollBarVisibility="Auto">
                <StackPanel>

                    <!-- Target Selection -->
                    <Border Background="{StaticResource BgSurface}"
                            BorderBrush="{StaticResource BorderHairline}"
                            BorderThickness="1"
                            CornerRadius="8"
                            Padding="18"
                            Margin="0,0,0,16">
                        <StackPanel>
                            <Grid Margin="0,0,0,12">
                                <TextBlock Text="Target Display"
                                           FontSize="14"
                                           FontWeight="SemiBold"
                                           Foreground="{StaticResource TextPrimary}" />
                                <TextBlock Text="{Binding DisplayCountSummary}"
                                           FontSize="12"
                                           Foreground="{StaticResource TextMuted}"
                                           HorizontalAlignment="Right"
                                           VerticalAlignment="Center" />
                            </Grid>

                            <ComboBox ItemsSource="{Binding ConnectedMonitors}"
                                      SelectedItem="{Binding SelectedMonitor}"
                                      DisplayMemberPath="DropdownLabel"
                                      Style="{StaticResource DarkComboBoxStyle}"
                                      Margin="0,0,0,12" />

                            <Grid>
                                <Grid.ColumnDefinitions>
                                    <ColumnDefinition Width="*" />
                                    <ColumnDefinition Width="10" />
                                    <ColumnDefinition Width="Auto" />
                                </Grid.ColumnDefinitions>

                                <Button Grid.Column="0"
                                        Content="{Binding ConnectButtonLabel}"
                                        Command="{Binding ToggleConnectionCommand}"
                                        Height="40">
                                    <Button.Style>
                                        <Style TargetType="Button" BasedOn="{StaticResource PrimaryButtonStyle}">
                                            <Style.Triggers>
                                                <DataTrigger Binding="{Binding IsConnected}" Value="True">
                                                    <Setter Property="Background" Value="{StaticResource AccentRed}" />
                                                </DataTrigger>
                                            </Style.Triggers>
                                        </Style>
                                    </Button.Style>
                                </Button>

                                <Button Grid.Column="2"
                                        Content="Refresh Displays"
                                        Command="{Binding RefreshDisplaysCommand}"
                                        Style="{StaticResource SecondaryButtonStyle}"
                                        Height="40" />
                            </Grid>
                        </StackPanel>
                    </Border>

                    <!-- TV Output Controls -->
                    <Border Background="{StaticResource BgSurface}"
                            BorderBrush="{StaticResource BorderHairline}"
                            BorderThickness="1"
                            CornerRadius="8"
                            Padding="18"
                            Margin="0,0,0,16">
                        <StackPanel>
                            <TextBlock Text="Output Controls"
                                       FontSize="14"
                                       FontWeight="SemiBold"
                                       Foreground="{StaticResource TextPrimary}"
                                       Margin="0,0,0,12" />

                            <UniformGrid Columns="2" Margin="0,0,0,10">
                                <Button Content="Enter Fullscreen"
                                        Command="{Binding EnterFullscreenCommand}"
                                        Style="{StaticResource SecondaryButtonStyle}"
                                        Margin="0,0,5,0" />
                                <Button Content="Exit Fullscreen"
                                        Command="{Binding ExitFullscreenCommand}"
                                        Style="{StaticResource SecondaryButtonStyle}"
                                        Margin="5,0,0,0" />
                            </UniformGrid>

                            <UniformGrid Columns="2" Margin="0,0,0,14">
                                <Button Content="Clear TV Screen"
                                        Command="{Binding ClearScreenCommand}"
                                        Style="{StaticResource SecondaryButtonStyle}"
                                        Margin="0,0,5,0" />
                                <Button Content="Show Welcome"
                                        Command="{Binding ShowWelcomeCommand}"
                                        Style="{StaticResource SecondaryButtonStyle}"
                                        Margin="5,0,0,0" />
                            </UniformGrid>

                            <Border BorderBrush="{StaticResource BorderHairline}"
                                    BorderThickness="0,1,0,0"
                                    Padding="0,12,0,0">
                                <Grid>
                                    <TextBlock Text="Hide TV cursor after idle (seconds)"
                                               FontSize="12"
                                               Foreground="{StaticResource TextSecondary}"
                                               VerticalAlignment="Center" />
                                    <ComboBox Width="84"
                                              HorizontalAlignment="Right"
                                              ItemsSource="{Binding CursorTimeoutOptions}"
                                              SelectedItem="{Binding CursorIdleTimeoutSeconds}"
                                              Style="{StaticResource DarkComboBoxStyle}" />
                                </Grid>
                            </Border>
                        </StackPanel>
                    </Border>

                    <!-- Connected Displays List -->
                    <Border Background="{StaticResource BgSurface}"
                            BorderBrush="{StaticResource BorderHairline}"
                            BorderThickness="1"
                            CornerRadius="8"
                            Padding="18">
                        <StackPanel>
                            <TextBlock Text="Connected Displays"
                                       FontSize="14"
                                       FontWeight="SemiBold"
                                       Foreground="{StaticResource TextPrimary}"
                                       Margin="0,0,0,12" />

                            <ItemsControl ItemsSource="{Binding ConnectedMonitors}">
                                <ItemsControl.ItemTemplate>
                                    <DataTemplate>
                                        <Border Background="{StaticResource BgElevated}"
                                                BorderBrush="{StaticResource BorderHairline}"
                                                BorderThickness="1"
                                                CornerRadius="6"
                                                Padding="12"
                                                Margin="0,0,0,8">
                                            <StackPanel>
                                                <Grid>
                                                    <TextBlock Text="{Binding DisplayTitle}"
                                                               FontSize="13"
                                                               FontWeight="SemiBold"
                                                               Foreground="{StaticResource TextPrimary}" />
                                                    <TextBlock Text="{Binding RoleLabel}"
                                                               FontSize="11"
                                                               Foreground="{StaticResource TextMuted}"
                                                               HorizontalAlignment="Right" />
                                                </Grid>
                                                <TextBlock Margin="0,4,0,0"
                                                           FontFamily="Consolas"
                                                           FontSize="11.5"
                                                           Foreground="{StaticResource TextSecondary}">
                                                    <Run Text="{Binding ResolutionText, Mode=OneWay}" />
                                                    <Run Text="  ·  " />
                                                    <Run Text="{Binding RefreshRateText, Mode=OneWay}" />
                                                    <Run Text="  ·  DPI " />
                                                    <Run Text="{Binding DpiPercentText, Mode=OneWay}" />
                                                </TextBlock>
                                                <TextBlock Text="{Binding BoundsText}"
                                                           FontFamily="Consolas"
                                                           FontSize="11"
                                                           Foreground="{StaticResource TextMuted}"
                                                           Margin="0,2,0,0" />
                                            </StackPanel>
                                        </Border>
                                    </DataTemplate>
                                </ItemsControl.ItemTemplate>
                            </ItemsControl>
                        </StackPanel>
                    </Border>
                </StackPanel>
            </ScrollViewer>

            <!-- Right Preview Column -->
            <Grid Grid.Column="2">
                <Grid.RowDefinitions>
                    <RowDefinition Height="*" />
                    <RowDefinition Height="16" />
                    <RowDefinition Height="170" />
                </Grid.RowDefinitions>

                <!-- TV Output Preview -->
                <Border Grid.Row="0"
                        Background="{StaticResource BgSurface}"
                        BorderBrush="{StaticResource BorderHairline}"
                        BorderThickness="1"
                        CornerRadius="8"
                        Padding="18">
                    <Grid>
                        <Grid.RowDefinitions>
                            <RowDefinition Height="Auto" />
                            <RowDefinition Height="*" />
                        </Grid.RowDefinitions>

                        <Grid Grid.Row="0" Margin="0,0,0,12">
                            <TextBlock Text="TV Output Preview"
                                       FontSize="14"
                                       FontWeight="SemiBold"
                                       Foreground="{StaticResource TextPrimary}" />
                            <TextBlock Text="{Binding ConnectionSummary}"
                                       FontSize="12"
                                       FontFamily="Consolas"
                                       Foreground="{StaticResource TextMuted}"
                                       HorizontalAlignment="Right"
                                       VerticalAlignment="Center" />
                        </Grid>

                        <Border Grid.Row="1"
                                Background="#000000"
                                BorderBrush="#1F2B3E"
                                BorderThickness="1"
                                CornerRadius="6"
                                ClipToBounds="True">
                            <Viewbox Stretch="Uniform">
                                <controls:DisplayContentHost x:Name="PreviewContentHost"
                                                             Width="1280"
                                                             Height="720"
                                                             ContentItem="{Binding PreviewContent}"
                                                             TargetMonitor="{Binding SelectedMonitor}" />
                            </Viewbox>
                        </Border>
                    </Grid>
                </Border>

                <!-- Recent Activity -->
                <Border Grid.Row="2"
                        Background="{StaticResource BgSurface}"
                        BorderBrush="{StaticResource BorderHairline}"
                        BorderThickness="1"
                        CornerRadius="8"
                        Padding="16">
                    <Grid>
                        <Grid.RowDefinitions>
                            <RowDefinition Height="Auto" />
                            <RowDefinition Height="*" />
                        </Grid.RowDefinitions>

                        <TextBlock Grid.Row="0"
                                   Text="Recent Activity"
                                   FontSize="13"
                                   FontWeight="SemiBold"
                                   Foreground="{StaticResource TextPrimary}"
                                   Margin="0,0,0,8" />

                        <ListBox Grid.Row="1"
                                 ItemsSource="{Binding ActivityLog}"
                                 Background="Transparent"
                                 BorderThickness="0"
                                 Foreground="{StaticResource TextSecondary}"
                                 FontFamily="Consolas"
                                 FontSize="11.5" />
                    </Grid>
                </Border>
            </Grid>
        </Grid>

        <!-- Footer Status Bar -->
        <Border Grid.Row="2"
                Background="{StaticResource BgSurface}"
                BorderBrush="{StaticResource BorderHairline}"
                BorderThickness="0,1,0,0"
                Padding="24,0">
            <TextBlock Text="{Binding StatusMessage}"
                       FontSize="12"
                       Foreground="{StaticResource TextSecondary}"
                       VerticalAlignment="Center" />
        </Border>
    </Grid>
</Window>
`,
  },
  {
    path: 'src/TVDisplayHost/Views/MainWindow.xaml.cs',
    folder: 'Views',
    name: 'MainWindow.xaml.cs',
    language: 'csharp',
    descriptionFa: 'اتصال ViewModel و HwndSource hook برای WM_DISPLAYCHANGE پس از ساخته شدن handle پنجره اصلی.',
    descriptionEn: 'MainWindow code-behind attaching the WM_DISPLAYCHANGE hook and renderer registry.',
    content: `using System;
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
`,
  },
];
