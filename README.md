# TV Display Host (Phase 1)

**TV Display Host** is a native Windows desktop application built with **C#**, **.NET 8**, and **WPF**. It renders content exclusively on a selected external HDMI display or television while leaving the primary monitor untouched for normal Windows work.

## Key Features (Phase 1)

- **Isolated Dual-Display Architecture**: Control Center stays on the primary monitor; `DisplayWindow` opens borderless and taskbar-free exclusively on the selected external TV.
- **Read-Only Display Enumeration**: Uses native Win32 APIs (`EnumDisplayMonitors`, `GetMonitorInfoW`, `EnumDisplaySettingsW`, `QueryDisplayConfig`, `GetDpiForMonitor`) — **never** modifies Windows display topology, primary monitor, or resolution.
- **Hot-Plug & Resolution Change Detection**: Hooks `WM_DISPLAYCHANGE` to safely refresh monitors, identify disconnects, and prevent crashes if an HDMI cable is unplugged.
- **DPI-Aware Exact Placement**: Uses `PerMonitorV2` DPI awareness and physical pixel positioning via `SetWindowPos`.
- **Auto-Hiding Mouse Cursor**: Hides the cursor over the TV window after a configurable idle period (default 3s).
- **Extensible Content Engine**: Defines `IDisplayContent`, `DisplayContentType`, `DisplayContent`, `IContentRendererRegistry`, and `DisplayContentHost` ready for Phase 2 (HTML, Text, Image, Video, Dashboard, Custom interactive content).

## Prerequisites

1. **Windows 10 (1809+) or Windows 11 (x64)**
2. **Windows Display Mode set to Extend** (`Win + P` → **Extend**). This app intentionally never alters display mode programmatically.
3. For local builds: **.NET 8 SDK** (or Visual Studio 2022 with *.NET desktop development* workload).

## Build Locally

```powershell
# Restore & build
dotnet restore TVDisplayHost.sln --runtime win-x64
dotnet build TVDisplayHost.sln -c Release -p:Platform=x64

# Publish standalone single-file EXE (no .NET runtime required on target PC)
dotnet publish src/TVDisplayHost/TVDisplayHost.csproj `
  -c Release `
  -r win-x64 `
  --self-contained true `
  -p:PublishSingleFile=true `
  -p:IncludeNativeLibrariesForSelfExtract=true `
  -o ./publish/win-x64
```

Output executable: `./publish/win-x64/TVDisplayHost.exe`

## Automated Build via GitHub Actions

Push this repository to GitHub. The workflow at `.github/workflows/build-win-x64.yml` runs automatically on `windows-latest`, builds Release x64, and uploads `TVDisplayHost-win-x64` as a downloadable artifact containing `TVDisplayHost.exe`.

Tagging a commit with `v1.0.0` also publishes a GitHub Release automatically.

## Project Structure

```text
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
```

## Safety Guarantees

- Never calls `ChangeDisplaySettings` or `SetDisplayConfig`.
- Never changes the primary monitor or forces resolution changes.
- Closing `DisplayWindow` never terminates the Control Center.
- All UI updates marshal safely through the WPF `Dispatcher`.
- No HTTP API is exposed yet (reserved for Phase 2).
