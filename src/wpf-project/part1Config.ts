import type { WpfProjectFile } from './types';

export const configFiles: WpfProjectFile[] = [
  {
    path: 'TVDisplayHost.sln',
    folder: 'Root & Config',
    name: 'TVDisplayHost.sln',
    language: 'text',
    descriptionFa: 'فایل Solution اصلی برای باز کردن و بیلد پروژه در Visual Studio 2022 و dotnet CLI.',
    descriptionEn: 'Primary Visual Studio 2022 and dotnet CLI solution file.',
    content: `Microsoft Visual Studio Solution File, Format Version 12.00
# Visual Studio Version 17
VisualStudioVersion = 17.8.34330.188
MinimumVisualStudioVersion = 10.0.40219.1
Project("{FAE04EC0-301F-11D3-BF4B-00C04F79EFBC}") = "TVDisplayHost", "src\\TVDisplayHost\\TVDisplayHost.csproj", "{8F3A1E4D-6B2C-4A9E-9D15-7C4E2B8A1F01}"
EndProject
Global
	GlobalSection(SolutionConfigurationPlatforms) = preSolution
		Debug|x64 = Debug|x64
		Release|x64 = Release|x64
	EndGlobalSection
	GlobalSection(ProjectConfigurationPlatforms) = postSolution
		{8F3A1E4D-6B2C-4A9E-9D15-7C4E2B8A1F01}.Debug|x64.ActiveCfg = Debug|x64
		{8F3A1E4D-6B2C-4A9E-9D15-7C4E2B8A1F01}.Debug|x64.Build.0 = Debug|x64
		{8F3A1E4D-6B2C-4A9E-9D15-7C4E2B8A1F01}.Release|x64.ActiveCfg = Release|x64
		{8F3A1E4D-6B2C-4A9E-9D15-7C4E2B8A1F01}.Release|x64.Build.0 = Release|x64
	EndGlobalSection
	GlobalSection(SolutionProperties) = preSolution
		HideSolutionNode = FALSE
	EndGlobalSection
	GlobalSection(ExtensibilityGlobals) = postSolution
		SolutionGuid = {3D7C9E2A-4F8B-4E1C-A562-9B0D3F6E8A12}
	EndGlobalSection
EndGlobal
`,
  },
  {
    path: 'src/TVDisplayHost/TVDisplayHost.csproj',
    folder: 'Root & Config',
    name: 'TVDisplayHost.csproj',
    language: 'xml',
    descriptionFa: 'پیکربندی پروژه .NET 8 WPF با هدف Windows x64 و پکیج Dependency Injection بدون وابستگی اضافی.',
    descriptionEn: '.NET 8 WPF project file targeting win-x64 with minimal NuGet dependencies.',
    content: `<Project Sdk="Microsoft.NET.Sdk">

  <PropertyGroup>
    <OutputType>WinExe</OutputType>
    <TargetFramework>net8.0-windows</TargetFramework>
    <UseWPF>true</UseWPF>
    <Nullable>enable</Nullable>
    <ImplicitUsings>disable</ImplicitUsings>
    <PlatformTarget>x64</PlatformTarget>
    <Platforms>x64</Platforms>
    <RuntimeIdentifier>win-x64</RuntimeIdentifier>
    <ApplicationManifest>app.manifest</ApplicationManifest>
    <RootNamespace>TVDisplayHost</RootNamespace>
    <AssemblyName>TVDisplayHost</AssemblyName>
    <Version>1.0.0</Version>
    <Product>TV Display Host</Product>
    <Description>Universal external HDMI display host for Windows (Phase 1).</Description>
    <GenerateAssemblyInfo>true</GenerateAssemblyInfo>
    <Deterministic>true</Deterministic>
    <EnableWindowsTargeting>true</EnableWindowsTargeting>
    <InvariantGlobalization>false</InvariantGlobalization>
  </PropertyGroup>

  <PropertyGroup Condition="'$(Configuration)' == 'Release'">
    <DebugType>none</DebugType>
    <DebugSymbols>false</DebugSymbols>
  </PropertyGroup>

  <ItemGroup>
    <PackageReference Include="Microsoft.Extensions.DependencyInjection" Version="8.0.1" />
  </ItemGroup>

</Project>
`,
  },
  {
    path: 'src/TVDisplayHost/app.manifest',
    folder: 'Root & Config',
    name: 'app.manifest',
    language: 'xml',
    descriptionFa: 'مانفیست ویندوز برای فعال‌سازی PerMonitorV2 DPI Awareness جهت تطبیق دقیق رزولوشن و مقیاس تلویزیون و مانیتور اصلی.',
    descriptionEn: 'Windows manifest enabling PerMonitorV2 DPI awareness for accurate mixed-DPI monitor scaling.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<assembly manifestVersion="1.0" xmlns="urn:schemas-microsoft-com:asm.v1">
  <assemblyIdentity version="1.0.0.0" name="TVDisplayHost.app" />
  <trustInfo xmlns="urn:schemas-microsoft-com:asm.v2">
    <security>
      <requestedPrivileges xmlns="urn:schemas-microsoft-com:asm.v3">
        <requestedExecutionLevel level="asInvoker" uiAccess="false" />
      </requestedPrivileges>
    </security>
  </trustInfo>

  <compatibility xmlns="urn:schemas-microsoft-com:compatibility.v1">
    <application>
      <!-- Windows 10 and Windows 11 -->
      <supportedOS Id="{8e0f7a12-bfb3-4fe8-b9a5-48fd50a15a9a}" />
    </application>
  </compatibility>

  <application xmlns="urn:schemas-microsoft-com:asm.v3">
    <windowsSettings>
      <dpiAware xmlns="http://schemas.microsoft.com/SMI/2005/WindowsSettings">true/pm</dpiAware>
      <dpiAwareness xmlns="http://schemas.microsoft.com/SMI/2016/WindowsSettings">PerMonitorV2, PerMonitor</dpiAwareness>
      <longPathAware xmlns="http://schemas.microsoft.com/SMI/2016/WindowsSettings">true</longPathAware>
    </windowsSettings>
  </application>
</assembly>
`,
  },
  {
    path: 'src/TVDisplayHost/App.xaml',
    folder: 'Root & Config',
    name: 'App.xaml',
    language: 'xaml',
    descriptionFa: 'نقطه شروع WPF با بارگذاری Theme.xaml و ShutdownMode کنترل‌شده برای جلوگیری از خروج تصادفی.',
    descriptionEn: 'WPF application entry dictionary loading Theme.xaml with controlled ShutdownMode.',
    content: `<Application x:Class="TVDisplayHost.App"
             xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"
             xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml"
             ShutdownMode="OnExplicitShutdown">
    <Application.Resources>
        <ResourceDictionary>
            <ResourceDictionary.MergedDictionaries>
                <ResourceDictionary Source="Resources/Theme.xaml" />
            </ResourceDictionary.MergedDictionaries>
        </ResourceDictionary>
    </Application.Resources>
</Application>
`,
  },
  {
    path: 'src/TVDisplayHost/App.xaml.cs',
    folder: 'Root & Config',
    name: 'App.xaml.cs',
    language: 'csharp',
    descriptionFa: 'راه‌اندازی Dependency Injection، مدیریت خطاهای سراسری، نمایش Control Center روی مانیتور اصلی و پاک‌سازی ایمن هنگام خروج.',
    descriptionEn: 'Configures DI container, global exception handlers, primary-monitor MainWindow startup, and safe shutdown.',
    content: `using System;
using System.Threading.Tasks;
using System.Windows;
using System.Windows.Threading;
using Microsoft.Extensions.DependencyInjection;
using TVDisplayHost.Interfaces;
using TVDisplayHost.Models;
using TVDisplayHost.Services;
using TVDisplayHost.ViewModels;
using TVDisplayHost.Views;

namespace TVDisplayHost
{
    /// <summary>
    /// Application bootstrapper configuring Dependency Injection, global safety guards,
    /// and isolated lifecycle management for Control Center and external DisplayWindow.
    /// </summary>
    public partial class App : Application
    {
        private ServiceProvider? _serviceProvider;

        protected override void OnStartup(StartupEventArgs e)
        {
            base.OnStartup(e);
            RegisterGlobalExceptionHandlers();

            try
            {
                var services = new ServiceCollection();
                ConfigureServices(services);
                _serviceProvider = services.BuildServiceProvider();

                var mainWindow = _serviceProvider.GetRequiredService<MainWindow>();
                MainWindow = mainWindow;

                // Closing Control Center cleanly shuts down the host; closing DisplayWindow never does.
                mainWindow.Closed += OnControlCenterClosed;
                mainWindow.Show();
            }
            catch (Exception ex)
            {
                MessageBox.Show(
                    $"TV Display Host failed to start:\\n\\n{ex.Message}",
                    "TV Display Host — Startup Error",
                    MessageBoxButton.OK,
                    MessageBoxImage.Error);
                Shutdown(1);
            }
        }

        private static void ConfigureServices(IServiceCollection services)
        {
            services.AddSingleton<AppSettings>();
            services.AddSingleton<IDisplayManager, DisplayManager>();
            services.AddSingleton<IContentRendererRegistry, ContentRendererRegistry>();
            services.AddSingleton<IDisplayWindowService, DisplayWindowService>();

            services.AddSingleton<DisplayWindowViewModel>();
            services.AddSingleton<MainViewModel>();

            services.AddSingleton<MainWindow>();
        }

        private void OnControlCenterClosed(object? sender, EventArgs e)
        {
            try
            {
                var windowService = _serviceProvider?.GetService<IDisplayWindowService>();
                windowService?.Disconnect();
            }
            catch
            {
                // Suppress cleanup errors during application exit.
            }
            finally
            {
                Shutdown(0);
            }
        }

        protected override void OnExit(ExitEventArgs e)
        {
            try
            {
                _serviceProvider?.Dispose();
                _serviceProvider = null;
            }
            catch
            {
                // Suppress disposal exceptions on shutdown.
            }

            base.OnExit(e);
        }

        private void RegisterGlobalExceptionHandlers()
        {
            DispatcherUnhandledException += OnDispatcherUnhandledException;
            AppDomain.CurrentDomain.UnhandledException += OnDomainUnhandledException;
            TaskScheduler.UnobservedTaskException += OnUnobservedTaskException;
        }

        private void OnDispatcherUnhandledException(object sender, DispatcherUnhandledExceptionEventArgs e)
        {
            e.Handled = true;
            try
            {
                var vm = _serviceProvider?.GetService<MainViewModel>();
                vm?.ReportError($"Recovered from UI error: {e.Exception.Message}");
            }
            catch
            {
                MessageBox.Show(
                    $"Unexpected UI error (handled safely):\\n{e.Exception.Message}",
                    "TV Display Host",
                    MessageBoxButton.OK,
                    MessageBoxImage.Warning);
            }
        }

        private static void OnDomainUnhandledException(object sender, UnhandledExceptionEventArgs e)
        {
            if (e.ExceptionObject is Exception ex)
            {
                System.Diagnostics.Trace.TraceError($"Unhandled domain exception: {ex}");
            }
        }

        private static void OnUnobservedTaskException(object? sender, UnobservedTaskExceptionEventArgs e)
        {
            e.SetObserved();
            System.Diagnostics.Trace.TraceError($"Unobserved task exception: {e.Exception}");
        }
    }
}
`,
  },
  {
    path: '.github/workflows/build-win-x64.yml',
    folder: '.github/workflows',
    name: 'build-win-x64.yml',
    language: 'yaml',
    descriptionFa: 'ورک‌فلوی GitHub Actions برای بیلد خودکار روی windows-latest و خروجی گرفتن فایل اجرایی مستقل TVDisplayHost.exe.',
    descriptionEn: 'GitHub Actions workflow publishing a self-contained single-file Windows x64 executable.',
    content: `name: Build TV Display Host (Windows x64)

on:
  push:
    branches: [ main, master ]
    tags: [ 'v*' ]
  pull_request:
    branches: [ main, master ]
  workflow_dispatch:

permissions:
  contents: write

jobs:
  build-and-publish:
    name: Build & Publish win-x64 EXE
    runs-on: windows-latest

    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Setup .NET 8 SDK
        uses: actions/setup-dotnet@v4
        with:
          dotnet-version: '8.0.x'

      - name: Restore dependencies
        run: dotnet restore src/TVDisplayHost/TVDisplayHost.csproj --runtime win-x64

      - name: Build Release (x64)
        run: dotnet build src/TVDisplayHost/TVDisplayHost.csproj --configuration Release --runtime win-x64 -p:Platform=x64 --no-restore

      - name: Publish self-contained single-file EXE
        run: >
          dotnet publish src/TVDisplayHost/TVDisplayHost.csproj
          --configuration Release
          --runtime win-x64
          -p:Platform=x64
          --self-contained true
          -p:PublishSingleFile=true
          -p:IncludeNativeLibrariesForSelfExtract=true
          -p:EnableCompressionInSingleFile=true
          --output ./publish/win-x64

      - name: Upload TVDisplayHost artifact
        uses: actions/upload-artifact@v4
        with:
          name: TVDisplayHost-win-x64
          path: ./publish/win-x64/TVDisplayHost.exe
          if-no-files-found: error
          retention-days: 30

      - name: Create GitHub Release (on tag push)
        if: startsWith(github.ref, 'refs/tags/v')
        uses: softprops/action-gh-release@v2
        with:
          files: ./publish/win-x64/TVDisplayHost.exe
          generate_release_notes: true
`,
  },
  {
    path: '.gitignore',
    folder: 'Root & Config',
    name: '.gitignore',
    language: 'text',
    descriptionFa: 'فایل نادیده‌گرفتن خروجی‌های بیلد .NET و پوشه‌های موقت Visual Studio.',
    descriptionEn: 'Standard .NET and Visual Studio gitignore file.',
    content: `## Build & publish artifacts
bin/
obj/
publish/
artifacts/

## Visual Studio & Rider
.vs/
.idea/
*.user
*.suo
*.userosscache
*.sln.docstates
*.nupkg
*.snupkg

## Logs & temporary files
*.log
Thumbs.db
.DS_Store
`,
  },
  {
    path: 'README.md',
    folder: 'Docs',
    name: 'README.md',
    language: 'markdown',
    descriptionFa: 'مستندات کامل راه‌اندازی، تنظیم Extend Display در ویندوز، بیلد دستی و بیلد با GitHub Actions.',
    descriptionEn: 'Complete setup, Windows Extended Display prerequisites, build, and CI/CD instructions.',
    content: `# TV Display Host (Phase 1)

**TV Display Host** is a native Windows desktop application built with **C#**, **.NET 8**, and **WPF**. It renders content exclusively on a selected external HDMI display or television while leaving the primary monitor untouched for normal Windows work.

## Key Features (Phase 1)

- **Isolated Dual-Display Architecture**: Control Center stays on the primary monitor; \`DisplayWindow\` opens borderless and taskbar-free exclusively on the selected external TV.
- **Read-Only Display Enumeration**: Uses native Win32 APIs (\`EnumDisplayMonitors\`, \`GetMonitorInfoW\`, \`EnumDisplaySettingsW\`, \`QueryDisplayConfig\`, \`GetDpiForMonitor\`) — **never** modifies Windows display topology, primary monitor, or resolution.
- **Hot-Plug & Resolution Change Detection**: Hooks \`WM_DISPLAYCHANGE\` to safely refresh monitors, identify disconnects, and prevent crashes if an HDMI cable is unplugged.
- **DPI-Aware Exact Placement**: Uses \`PerMonitorV2\` DPI awareness and physical pixel positioning via \`SetWindowPos\`.
- **Auto-Hiding Mouse Cursor**: Hides the cursor over the TV window after a configurable idle period (default 3s).
- **Extensible Content Engine**: Defines \`IDisplayContent\`, \`DisplayContentType\`, \`DisplayContent\`, \`IContentRendererRegistry\`, and \`DisplayContentHost\` ready for Phase 2 (HTML, Text, Image, Video, Dashboard, Custom interactive content).

## Prerequisites

1. **Windows 10 (1809+) or Windows 11 (x64)**
2. **Windows Display Mode set to Extend** (\`Win + P\` → **Extend**). This app intentionally never alters display mode programmatically.
3. For local builds: **.NET 8 SDK** (or Visual Studio 2022 with *.NET desktop development* workload).

## Build Locally

\`\`\`powershell
# Restore & build
dotnet restore TVDisplayHost.sln --runtime win-x64
dotnet build TVDisplayHost.sln -c Release -p:Platform=x64

# Publish standalone single-file EXE (no .NET runtime required on target PC)
dotnet publish src/TVDisplayHost/TVDisplayHost.csproj \`
  -c Release \`
  -r win-x64 \`
  --self-contained true \`
  -p:PublishSingleFile=true \`
  -p:IncludeNativeLibrariesForSelfExtract=true \`
  -o ./publish/win-x64
\`\`\`

Output executable: \`./publish/win-x64/TVDisplayHost.exe\`

## Automated Build via GitHub Actions

Push this repository to GitHub. The workflow at \`.github/workflows/build-win-x64.yml\` runs automatically on \`windows-latest\`, builds Release x64, and uploads \`TVDisplayHost-win-x64\` as a downloadable artifact containing \`TVDisplayHost.exe\`.

Tagging a commit with \`v1.0.0\` also publishes a GitHub Release automatically.

## Project Structure

\`\`\`text
TVDisplayHost/
├── .github/workflows/build-win-x64.yml
├── TVDisplayHost.sln
├── README.md
└── src/TVDisplayHost/
    ├── TVDisplayHost.csproj
    ├── app.manifest
    ├── App.xaml / App.xaml.cs
    ├── Models/
    ├── Interfaces/
    ├── Helpers/
    ├── Services/
    ├── Controls/
    ├── ViewModels/
    ├── Views/
    └── Resources/
\`\`\`

## Safety Guarantees

- Never calls \`ChangeDisplaySettings\` or \`SetDisplayConfig\`.
- Never changes the primary monitor or forces resolution changes.
- Closing \`DisplayWindow\` never terminates the Control Center.
- All UI updates marshal safely through the WPF \`Dispatcher\`.
- No HTTP API is exposed yet (reserved for Phase 2).
`,
  },
];
