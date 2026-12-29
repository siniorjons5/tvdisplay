import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Cable,
  Eraser,
  Maximize2,
  Minimize2,
  Monitor,
  MonitorOff,
  Power,
  RefreshCw,
  Tv,
  X,
} from 'lucide-react';
import {
  INITIAL_MONITORS,
  TV_SAMPLE_IMAGE_URL,
  type HostState,
  type Language,
  type PreviewContentType,
  type SimulatedMonitor,
} from './types';

interface ControlCenterSimulatorProps {
  lang: Language;
  onJumpToCode: () => void;
}

const TIMEOUT_OPTIONS = [0, 2, 3, 5, 10, 30];

const CONTENT_TYPES: { id: PreviewContentType; labelFa: string; labelEn: string; phase: string }[] = [
  { id: 'Welcome', labelFa: 'خوش‌آمدگویی', labelEn: 'Welcome', phase: 'Phase 1' },
  { id: 'Text', labelFa: 'متن', labelEn: 'Text', phase: 'Phase 2' },
  { id: 'Image', labelFa: 'تصویر', labelEn: 'Image', phase: 'Phase 2' },
  { id: 'Html', labelFa: 'HTML', labelEn: 'HTML', phase: 'Phase 2' },
  { id: 'Dashboard', labelFa: 'داشبورد', labelEn: 'Dashboard', phase: 'Phase 2' },
  { id: 'Custom', labelFa: 'سفارشی', labelEn: 'Custom', phase: 'Phase 2' },
];

export const ControlCenterSimulator: React.FC<ControlCenterSimulatorProps> = ({
  lang,
  onJumpToCode,
}) => {
  const isFa = lang === 'fa';
  const [monitors, setMonitors] = useState<SimulatedMonitor[]>(INITIAL_MONITORS);
  const connectedMonitors = useMemo(() => monitors.filter((m) => m.isConnected), [monitors]);

  const [selectedDevice, setSelectedDevice] = useState<string>('\\\\.\\DISPLAY2');
  const [hostState, setHostState] = useState<HostState>('Idle');
  const [activeDevice, setActiveDevice] = useState<string | null>(null);
  const [contentType, setContentType] = useState<PreviewContentType>('Welcome');
  const [idleTimeout, setIdleTimeout] = useState<number>(3);
  const [cursorHidden, setCursorHidden] = useState<boolean>(false);
  const [hoveringTv, setHoveringTv] = useState<boolean>(false);
  const [browserFullscreenOpen, setBrowserFullscreenOpen] = useState<boolean>(false);
  const [clockText, setClockText] = useState<string>(() => new Date().toLocaleTimeString('en-GB', { hour12: false }));
  const [activityLog, setActivityLog] = useState<string[]>([
    `[${new Date().toLocaleTimeString('en-GB', { hour12: false })}] Control Center initialized on primary monitor.`,
  ]);

  const idleTimerRef = useRef<number | null>(null);

  const selectedMonitor = connectedMonitors.find((m) => m.deviceName === selectedDevice) ?? connectedMonitors[0] ?? null;
  const activeMonitor = activeDevice ? connectedMonitors.find((m) => m.deviceName === activeDevice) ?? null : null;
  const isConnected = hostState === 'Connected' || hostState === 'Fullscreen' || hostState === 'Cleared';
  const isFullscreen = hostState === 'Fullscreen';

  const appendLog = (msg: string) => {
    const stamp = new Date().toLocaleTimeString('en-GB', { hour12: false });
    setActivityLog((prev) => [`[${stamp}] ${msg}`, ...prev].slice(0, 12));
  };

  useEffect(() => {
    const timer = window.setInterval(() => {
      setClockText(new Date().toLocaleTimeString('en-GB', { hour12: false }));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && browserFullscreenOpen) {
        setBrowserFullscreenOpen(false);
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [browserFullscreenOpen]);

  const resetCursorTimer = () => {
    setCursorHidden(false);
    if (idleTimerRef.current) {
      window.clearTimeout(idleTimerRef.current);
      idleTimerRef.current = null;
    }
    if (idleTimeout > 0 && hoveringTv) {
      idleTimerRef.current = window.setTimeout(() => {
        setCursorHidden(true);
      }, idleTimeout * 1000);
    }
  };

  useEffect(() => {
    if (!hoveringTv || idleTimeout === 0) {
      setCursorHidden(false);
      if (idleTimerRef.current) {
        window.clearTimeout(idleTimerRef.current);
        idleTimerRef.current = null;
      }
      return;
    }
    resetCursorTimer();
    return () => {
      if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hoveringTv, idleTimeout]);

  const handleRefreshDisplays = () => {
    const list = monitors.filter((m) => m.isConnected);
    appendLog(`Displays refreshed. ${list.length} monitor(s) active.`);
  };

  const handleConnect = () => {
    if (!selectedMonitor) return;
    setActiveDevice(selectedMonitor.deviceName);
    setHostState('Fullscreen');
    if (contentType === 'Blank') setContentType('Welcome');
    appendLog(`DisplayWindow opened on ${selectedMonitor.friendlyName} (${selectedMonitor.width}×${selectedMonitor.height}).`);
  };

  const handleDisconnect = () => {
    setActiveDevice(null);
    setHostState('Disconnected');
    setBrowserFullscreenOpen(false);
    appendLog('Disconnected external DisplayWindow. Control Center stays active.');
  };

  const handleEnterFullscreen = () => {
    if (!isConnected) return;
    setHostState('Fullscreen');
    appendLog(`Entered borderless fullscreen on ${activeMonitor?.friendlyName ?? 'TV'}.`);
  };

  const handleExitFullscreen = () => {
    if (!isConnected) return;
    setHostState('Connected');
    appendLog(`Exited fullscreen to windowed mode on ${activeMonitor?.friendlyName ?? 'TV'}.`);
  };

  const handleClearScreen = () => {
    if (!isConnected) return;
    setContentType('Blank');
    setHostState('Cleared');
    appendLog('External TV screen cleared (Blank output).');
  };

  const handleShowWelcome = () => {
    setContentType('Welcome');
    if (isConnected) {
      setHostState('Fullscreen');
      appendLog('Welcome screen restored on external TV.');
    }
  };

  const handleToggleHardwarePlug = (deviceName: string) => {
    setMonitors((prev) =>
      prev.map((m) => {
        if (m.deviceName !== deviceName || m.isPrimary) return m;
        const nextConnected = !m.isConnected;
        if (!nextConnected) {
          appendLog(`WM_DISPLAYCHANGE: ${m.friendlyName} unplugged safely.`);
          if (activeDevice === deviceName) {
            setActiveDevice(null);
            setHostState('Disconnected');
            setBrowserFullscreenOpen(false);
          }
          if (selectedDevice === deviceName) {
            setSelectedDevice('\\\\.\\DISPLAY1');
          }
        } else {
          appendLog(`WM_DISPLAYCHANGE: ${m.friendlyName} detected (${m.connectionType}).`);
          setSelectedDevice(m.deviceName);
        }
        return { ...m, isConnected: nextConnected };
      }),
    );
  };

  const handleToggleTvResolution = () => {
    setMonitors((prev) =>
      prev.map((m) => {
        if (m.deviceName !== '\\\\.\\DISPLAY2') return m;
        const nextIs4k = m.width !== 3840;
        const width = nextIs4k ? 3840 : 1920;
        const height = nextIs4k ? 2160 : 1080;
        const dpiScale = nextIs4k ? 150 : 100;
        appendLog(`WM_DISPLAYCHANGE: ${m.friendlyName} changed to ${width}×${height} @ ${m.refreshRateHz}Hz (DPI ${dpiScale}%).`);
        return { ...m, width, height, dpiScale };
      }),
    );
  };

  const stateBadge = useMemo(() => {
    switch (hostState) {
      case 'Fullscreen':
        return { color: 'text-sky-400', label: isFa ? 'تمام‌صفحه فعال' : 'Fullscreen Active' };
      case 'Connected':
        return { color: 'text-emerald-400', label: isFa ? 'متصل (پنجره‌ای)' : 'Connected (Windowed)' };
      case 'Cleared':
        return { color: 'text-amber-400', label: isFa ? 'صفحه پاک‌شده' : 'Screen Cleared' };
      case 'Disconnected':
        return { color: 'text-rose-400', label: isFa ? 'قطع شده' : 'Disconnected' };
      default:
        return { color: 'text-slate-400', label: isFa ? 'آماده اتصال' : 'Ready' };
    }
  }, [hostState, isFa]);

  const renderTvScreen = (large = false) => {
    const mon = activeMonitor ?? selectedMonitor;

    if (contentType === 'Blank' || hostState === 'Cleared') {
      return (
        <div className="w-full h-full bg-black flex items-center justify-center">
          <span className="sr-only">Cleared black TV output</span>
        </div>
      );
    }

    if (contentType === 'Welcome') {
      return (
        <div className="w-full h-full bg-[#080c14] flex flex-col items-center justify-center px-8 text-center select-none relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_38%,rgba(59,130,246,0.12),transparent_60%)] pointer-events-none" />
          <div className="relative z-10 max-w-2xl">
            <div className="text-[11px] font-medium tracking-[0.22em] text-sky-400 uppercase mb-4">
              External Display Host · Phase 1
            </div>
            <h2 className={`${large ? 'text-5xl md:text-6xl' : 'text-3xl md:text-4xl'} font-semibold tracking-tight text-slate-100 mb-3`}>
              TV Display Host
            </h2>
            <p className={`${large ? 'text-xl' : 'text-sm md:text-base'} text-slate-300 mb-6`}>
              External HDMI output is active and ready to receive content.
            </p>
            <div className="w-24 h-px bg-[#26354d] mx-auto mb-6" />
            <p className={`${large ? 'text-sm max-w-xl' : 'text-xs max-w-md'} text-slate-400 leading-relaxed mx-auto`}>
              This display is isolated from your primary Windows desktop. Future phases will render HTML, Text, Image, Video, Dashboard, and Custom interactive content directly on this screen.
            </p>
            {mon && (
              <div
                dir="ltr"
                className="mt-8 font-mono text-[11px] text-slate-500 tabular-nums"
              >
                {mon.friendlyName} · {mon.width}×{mon.height} · {mon.refreshRateHz}Hz · DPI {mon.dpiScale}% · {clockText}
              </div>
            )}
          </div>
        </div>
      );
    }

    if (contentType === 'Text') {
      return (
        <div className="w-full h-full bg-[#080c14] flex flex-col items-center justify-center px-10 text-center">
          <div className="text-xs font-mono text-sky-400 mb-3">DisplayContentType.Text</div>
          <h3 className={`${large ? 'text-5xl' : 'text-2xl md:text-3xl'} font-semibold text-white mb-4`}>
            {isFa ? 'پیام زنده نمایشگر خارجی' : 'Live External Display Message'}
          </h3>
          <p className={`${large ? 'text-2xl max-w-3xl' : 'text-sm max-w-md'} text-slate-300 leading-relaxed`}>
            {isFa
              ? 'این بخش نشان می‌دهد در فاز ۲ چطور متن‌های ارسالی از اپلیکیشن‌های دیگر مستقیماً و فقط روی تلویزیون HDMI نمایش داده می‌شوند.'
              : 'Text payloads pushed from external applications in Phase 2 render cleanly here with zero Windows desktop chrome.'}
          </p>
        </div>
      );
    }

    if (contentType === 'Image') {
      return (
        <div className="w-full h-full bg-black relative overflow-hidden">
          <img
            src={TV_SAMPLE_IMAGE_URL}
            alt="Sample architectural display content"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-5 flex items-end justify-between" dir="ltr">
            <div>
              <div className="text-xs font-mono text-sky-300">DisplayContentType.Image</div>
              <div className="text-sm font-medium text-white">Architectural Exhibition Showcase</div>
            </div>
            <div className="text-[11px] font-mono text-slate-300 tabular-nums">
              {mon ? `${mon.width}×${mon.height}` : '3840×2160'}
            </div>
          </div>
        </div>
      );
    }

    if (contentType === 'Html') {
      return (
        <div className="w-full h-full bg-[#0c121e] flex flex-col items-center justify-center p-8 text-center">
          <div className="text-xs font-mono text-sky-400 mb-3">DisplayContentType.Html · Phase 2 Slot</div>
          <h3 className={`${large ? 'text-4xl' : 'text-2xl'} font-semibold text-slate-100 mb-2`}>
            HTML Host Renderer Ready
          </h3>
          <p className="text-xs md:text-sm text-slate-400 max-w-md leading-relaxed">
            {isFa
              ? 'در فاز ۱ رجیستری IContentRendererRegistry برای اتصال WebView2 یا رندرر HTML سفارشی در فاز ۲ آماده است.'
              : 'ContentRendererRegistry defines the pluggable HTML slot ready for an optional embedded renderer in Phase 2.'}
          </p>
        </div>
      );
    }

    if (contentType === 'Dashboard') {
      return (
        <div className="w-full h-full bg-[#090e17] p-6 flex flex-col justify-between" dir="ltr">
          <div className="flex items-center justify-between border-b border-[#1f2c42] pb-3">
            <span className="text-sm font-semibold text-slate-100">DisplayContentType.Dashboard · Sample Preview</span>
            <span className="text-xs font-mono text-slate-400 tabular-nums">{clockText}</span>
          </div>
          <div className="grid grid-cols-3 gap-4 my-auto py-4">
            {[
              { label: 'Active Screen', value: mon ? `${mon.width}×${mon.height}` : '4K UHD' },
              { label: 'Refresh Rate', value: mon ? `${mon.refreshRateHz} Hz` : '60 Hz' },
              { label: 'DPI Scale', value: mon ? `${mon.dpiScale}%` : '150%' },
            ].map((item) => (
              <div key={item.label} className="border border-[#1f2c42] bg-[#0f1726] rounded-md p-4">
                <div className="text-[11px] text-slate-400 mb-1">{item.label}</div>
                <div className="text-lg font-mono font-semibold text-slate-100 tabular-nums">{item.value}</div>
              </div>
            ))}
          </div>
          <div className="text-[11px] text-slate-500">
            Reserved adapter for future real-time wallboard dashboards
          </div>
        </div>
      );
    }

    return (
      <div className="w-full h-full bg-[#0a101b] flex flex-col items-center justify-center p-8 text-center">
        <div className="text-xs font-mono text-sky-400 mb-3">DisplayContentType.Custom · Phase 2 Slot</div>
        <h3 className={`${large ? 'text-4xl' : 'text-2xl'} font-semibold text-slate-100 mb-2`}>
          Custom Interactive Content Adapter
        </h3>
        <p className="text-xs md:text-sm text-slate-400 max-w-md leading-relaxed">
          {isFa
            ? 'ساختار IDisplayContent امکان تزریق هر نوع UIElement دلخواه را بدون تغییر پنجره DisplayWindow فراهم می‌کند.'
            : 'IDisplayContent lets future modules inject any custom WPF UIElement without modifying DisplayWindow.'}
        </p>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Hardware Simulation Strip */}
      <div className="flex flex-wrap items-center justify-between gap-4 border border-[#233044] bg-[#111827] rounded-lg px-4 py-3">
        <div className="flex items-center gap-3 text-xs text-slate-300">
          <Cable className="w-4 h-4 text-sky-400 shrink-0" />
          <span>
            {isFa
              ? 'تست شرایط واقعی ویندوز (شبیه‌سازی قطع/وصل کابل HDMI و تغییر رزولوشن):'
              : 'Hardware event testbench (simulate HDMI hot-plug and WM_DISPLAYCHANGE):'}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => handleToggleHardwarePlug('\\\\.\\DISPLAY2')}
            className="px-3 py-1.5 text-xs font-medium rounded-md border border-[#26354d] bg-[#161f30] text-slate-200 hover:bg-[#1e293d] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {monitors.find((m) => m.deviceName === '\\\\.\\DISPLAY2')?.isConnected
              ? (isFa ? 'قطع HDMI تلویزیون' : 'Unplug Samsung TV')
              : (isFa ? 'وصل HDMI تلویزیون' : 'Plug Samsung TV')}
          </button>
          <button
            onClick={() => handleToggleHardwarePlug('\\\\.\\DISPLAY3')}
            className="px-3 py-1.5 text-xs font-medium rounded-md border border-[#26354d] bg-[#161f30] text-slate-200 hover:bg-[#1e293d] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {monitors.find((m) => m.deviceName === '\\\\.\\DISPLAY3')?.isConnected
              ? (isFa ? 'قطع مانیتور LG' : 'Unplug LG OLED')
              : (isFa ? 'وصل مانیتور LG' : 'Plug LG OLED')}
          </button>
          <button
            onClick={handleToggleTvResolution}
            disabled={!monitors.find((m) => m.deviceName === '\\\\.\\DISPLAY2')?.isConnected}
            className="px-3 py-1.5 text-xs font-medium rounded-md border border-[#26354d] bg-[#161f30] text-slate-200 hover:bg-[#1e293d] disabled:opacity-40 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isFa ? 'تغییر رزولوشن 4K / 1080p' : 'Toggle TV 4K / 1080p'}
          </button>
        </div>
      </div>

      {/* Main Split: Control Center + External TV Output Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Control Center Panel (WPF MainWindow Replica) */}
        <section className="lg:col-span-5 border border-[#233044] bg-[#111827] rounded-lg p-5 flex flex-col gap-5">
          <div className="flex items-center justify-between border-b border-[#233044] pb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-100">
                {isFa ? 'مرکز کنترل (Control Center)' : 'Control Center'}
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                {isFa ? 'همیشه روی مانیتور اصلی ویندوز باقی می‌ماند' : 'Stays on primary monitor · MainWindow.xaml'}
              </p>
            </div>
            <div className={`text-xs font-medium ${stateBadge.color} whitespace-nowrap shrink-0`}>
              {stateBadge.label}
            </div>
          </div>

          {/* Target display selector */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="display-select" className="font-medium text-slate-200">
                {isFa ? 'انتخاب نمایشگر مقصد' : 'Target Display'}
              </label>
              <span className="text-slate-400 tabular-nums">
                {isFa
                  ? `${connectedMonitors.length} نمایشگر فعال`
                  : `${connectedMonitors.length} detected`}
              </span>
            </div>
            <select
              id="display-select"
              dir="ltr"
              value={selectedMonitor?.deviceName ?? ''}
              onChange={(e) => setSelectedDevice(e.target.value)}
              className="w-full rounded-md border border-[#26354d] bg-[#161f30] px-3 py-2.5 text-xs text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500"
            >
              {connectedMonitors.map((m) => (
                <option key={m.deviceName} value={m.deviceName}>
                  {m.friendlyName} — {m.width}×{m.height} @ {m.refreshRateHz}Hz ({m.isPrimary ? 'Primary' : 'External'})
                </option>
              ))}
            </select>

            <div className="grid grid-cols-12 gap-2.5 pt-1">
              <button
                onClick={isConnected ? handleDisconnect : handleConnect}
                disabled={!selectedMonitor}
                className={`col-span-7 flex items-center justify-center gap-2 px-4 py-2.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  isConnected
                    ? 'bg-rose-600 hover:bg-rose-700 text-white'
                    : 'bg-sky-600 hover:bg-sky-500 text-white'
                } disabled:opacity-40`}
              >
                <Power className="w-3.5 h-3.5" />
                <span>{isConnected ? (isFa ? 'قطع اتصال' : 'Disconnect') : (isFa ? 'اتصال به تلویزیون' : 'Connect')}</span>
              </button>
              <button
                onClick={handleRefreshDisplays}
                className="col-span-5 flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-md border border-[#26354d] bg-[#161f30] hover:bg-[#1e293d] text-xs font-medium text-slate-200 transition-colors whitespace-nowrap cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>{isFa ? 'بروزرسانی' : 'Refresh'}</span>
              </button>
            </div>
          </div>

          {/* Display window action buttons */}
          <div className="space-y-2.5 border-t border-[#233044] pt-4">
            <div className="text-xs font-medium text-slate-200">
              {isFa ? 'کنترل خروجی DisplayWindow' : 'DisplayWindow Controls'}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={handleEnterFullscreen}
                disabled={!isConnected || isFullscreen}
                className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-md border border-[#26354d] bg-[#161f30] hover:bg-[#1e293d] text-xs font-medium text-slate-200 disabled:opacity-40 transition-colors whitespace-nowrap cursor-pointer"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span>{isFa ? 'تمام‌صفحه' : 'Enter Fullscreen'}</span>
              </button>
              <button
                onClick={handleExitFullscreen}
                disabled={!isConnected || !isFullscreen}
                className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-md border border-[#26354d] bg-[#161f30] hover:bg-[#1e293d] text-xs font-medium text-slate-200 disabled:opacity-40 transition-colors whitespace-nowrap cursor-pointer"
              >
                <Minimize2 className="w-3.5 h-3.5" />
                <span>{isFa ? 'خروج تمام‌صفحه' : 'Exit Fullscreen'}</span>
              </button>
              <button
                onClick={handleClearScreen}
                disabled={!isConnected}
                className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-md border border-[#26354d] bg-[#161f30] hover:bg-[#1e293d] text-xs font-medium text-slate-200 disabled:opacity-40 transition-colors whitespace-nowrap cursor-pointer"
              >
                <Eraser className="w-3.5 h-3.5" />
                <span>{isFa ? 'پاک‌کردن صفحه TV' : 'Clear TV Screen'}</span>
              </button>
              <button
                onClick={handleShowWelcome}
                className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-md border border-[#26354d] bg-[#161f30] hover:bg-[#1e293d] text-xs font-medium text-slate-200 transition-colors whitespace-nowrap cursor-pointer"
              >
                <Tv className="w-3.5 h-3.5" />
                <span>{isFa ? 'صفحه خوش‌آمد' : 'Show Welcome'}</span>
              </button>
            </div>

            <div className="flex items-center justify-between pt-2">
              <label htmlFor="cursor-timeout" className="text-xs text-slate-400">
                {isFa ? 'مخفی‌سازی نشانگر ماوس (ثانیه)' : 'Hide TV cursor after idle (s)'}
              </label>
              <select
                id="cursor-timeout"
                dir="ltr"
                value={idleTimeout}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setIdleTimeout(val);
                  appendLog(val === 0 ? 'Cursor auto-hide disabled.' : `Cursor auto-hide set to ${val}s.`);
                }}
                className="rounded-md border border-[#26354d] bg-[#161f30] px-2.5 py-1 text-xs font-mono text-slate-100 tabular-nums"
              >
                {TIMEOUT_OPTIONS.map((sec) => (
                  <option key={sec} value={sec}>
                    {sec === 0 ? 'Off' : `${sec}s`}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Connected Displays list */}
          <div className="space-y-2 border-t border-[#233044] pt-4">
            <div className="text-xs font-medium text-slate-200 mb-2">
              {isFa ? 'نمایشگرهای متصل' : 'Connected Displays'}
            </div>
            <div className="space-y-2">
              {monitors.map((m) => (
                <button
                  key={m.deviceName}
                  type="button"
                  disabled={!m.isConnected}
                  onClick={() => m.isConnected && setSelectedDevice(m.deviceName)}
                  className={`w-full text-start rounded-md border px-3 py-2.5 transition-colors cursor-pointer disabled:cursor-not-allowed ${
                    !m.isConnected
                      ? 'border-[#1d2738] bg-[#0e1420] opacity-55'
                      : selectedMonitor?.deviceName === m.deviceName
                        ? 'border-sky-500/70 bg-[#172338]'
                        : 'border-[#233044] bg-[#161f30] hover:border-[#344866]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-100 truncate">
                      {m.friendlyName}
                    </span>
                    <span className="text-[11px] text-slate-400 shrink-0">
                      {!m.isConnected
                        ? (isFa ? 'قطع' : 'Offline')
                        : m.isPrimary
                          ? (isFa ? 'اصلی' : 'Primary')
                          : (isFa ? 'خارجی' : 'External')}
                    </span>
                  </div>
                  <div
                    dir="ltr"
                    className="mt-1 font-mono text-[11px] text-slate-400 tabular-nums text-left"
                  >
                    {m.width}×{m.height} · {m.refreshRateHz}Hz · DPI {m.dpiScale}% · {m.connectionType}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* External TV Preview Column */}
        <section className="lg:col-span-7 flex flex-col gap-5">
          <div className="border border-[#233044] bg-[#111827] rounded-lg p-5 flex-1 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-semibold text-slate-100">
                  {isFa ? 'پیش‌نمایش زنده تلویزیون (DisplayWindow)' : 'External TV Preview (DisplayWindow)'}
                </h2>
                <p className="text-xs text-slate-400 mt-0.5 tabular-nums" dir="ltr">
                  {isConnected && activeMonitor
                    ? `${activeMonitor.friendlyName} · ${activeMonitor.width}×${activeMonitor.height} · X:${activeMonitor.left}, Y:${activeMonitor.top}`
                    : (isFa ? 'در انتظار اتصال از طریق دکمه Connect' : 'Waiting for Connect command')}
                </p>
              </div>
              <button
                onClick={() => setBrowserFullscreenOpen(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#26354d] bg-[#161f30] hover:bg-[#1e293d] text-xs font-medium text-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span>{isFa ? 'نمایش بزرگ' : 'Expand TV'}</span>
              </button>
            </div>

            {/* Simulated HDMI TV Frame */}
            <div
              onMouseEnter={() => setHoveringTv(true)}
              onMouseLeave={() => setHoveringTv(false)}
              onMouseMove={resetCursorTimer}
              className={`relative aspect-video w-full rounded-md overflow-hidden border border-[#26354d] bg-black ${
                cursorHidden ? 'cursor-none' : 'cursor-default'
              }`}
            >
              {renderTvScreen(false)}

              {/* Subtle status label when hovering TV */}
              {hoveringTv && (
                <div className="pointer-events-none absolute top-3 end-3 px-2.5 py-1 rounded bg-black/75 border border-white/10 text-[11px] font-mono text-slate-300 tabular-nums">
                  {cursorHidden
                    ? (isFa ? 'نشانگر مخفی شد' : 'Cursor hidden (idle)')
                    : idleTimeout === 0
                      ? (isFa ? 'مخفی‌سازی غیرفعال' : 'Cursor always visible')
                      : (isFa ? `مخفی‌سازی پس از ${idleTimeout} ثانیه` : `Hides after ${idleTimeout}s idle`)}
                </div>
              )}

              {/* Windowed chrome simulation notice when connected but not fullscreen */}
              {isConnected && !isFullscreen && (
                <div className="pointer-events-none absolute bottom-3 start-3 px-2.5 py-1 rounded bg-black/75 border border-white/10 text-[11px] text-amber-300">
                  {isFa ? 'حالت پنجره‌ای (۸۰٪ مانیتور مقصد)' : 'Windowed mode (80% of target monitor)'}
                </div>
              )}
            </div>

            {/* Content Engine Switcher */}
            <div className="space-y-2 pt-1">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-medium text-slate-200">
                  {isFa ? 'تست معماری موتور محتوا (DisplayContentHost)' : 'Content Engine Architecture Preview'}
                </span>
                <button
                  onClick={onJumpToCode}
                  className="text-sky-400 hover:text-sky-300 transition-colors cursor-pointer"
                >
                  {isFa ? 'مشاهده کد ContentRendererRegistry ←' : 'View ContentRendererRegistry.cs →'}
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {CONTENT_TYPES.map((ct) => {
                  const active = contentType === ct.id;
                  return (
                    <button
                      key={ct.id}
                      onClick={() => {
                        setContentType(ct.id);
                        if (isConnected && hostState === 'Cleared') setHostState('Fullscreen');
                        appendLog(`Previewing DisplayContentType.${ct.id} (${ct.phase}).`);
                      }}
                      className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-sky-600 text-white'
                          : 'bg-[#161f30] text-slate-300 hover:bg-[#1e293d] border border-[#233044]'
                      }`}
                    >
                      {isFa ? ct.labelFa : ct.labelEn}
                      <span className="opacity-65 ms-1.5 text-[10px]">
                        {ct.phase === 'Phase 1' ? 'P1' : 'P2'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Dual Monitor Topology + Event Log */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="border border-[#233044] bg-[#111827] rounded-lg p-4">
              <div className="text-xs font-semibold text-slate-200 mb-3">
                {isFa ? 'ایزوله‌سازی نمایشگرها' : 'Display Isolation'}
              </div>
              <div className="grid grid-cols-2 gap-3" dir="ltr">
                <div className="border border-[#2c3c56] bg-[#161f30] rounded p-3 text-center">
                  <Monitor className="w-5 h-5 text-slate-300 mx-auto mb-1.5" />
                  <div className="text-[11px] font-semibold text-slate-100">DISPLAY1</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">Windows + Control Center</div>
                </div>
                <div className={`border rounded p-3 text-center ${
                  isConnected ? 'border-sky-500/70 bg-sky-950/30' : 'border-[#233044] bg-[#0e1420]'
                }`}>
                  {isConnected ? (
                    <Tv className="w-5 h-5 text-sky-400 mx-auto mb-1.5" />
                  ) : (
                    <MonitorOff className="w-5 h-5 text-slate-500 mx-auto mb-1.5" />
                  )}
                  <div className="text-[11px] font-semibold text-slate-100">
                    {activeMonitor ? activeMonitor.deviceName.replace('\\\\.\\', '') : 'TV HDMI'}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    {isConnected ? 'Only DisplayWindow' : 'Idle / No output'}
                  </div>
                </div>
              </div>
            </div>

            <div className="border border-[#233044] bg-[#111827] rounded-lg p-4 flex flex-col">
              <div className="text-xs font-semibold text-slate-200 mb-2">
                {isFa ? 'رویدادهای اخیر' : 'Recent Activity'}
              </div>
              <div dir="ltr" className="font-mono text-[11px] text-slate-400 space-y-1 max-h-[86px] overflow-y-auto text-left">
                {activityLog.map((line, i) => (
                  <div key={i} className="truncate">{line}</div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Fullscreen Simulation Overlay (no window.open) */}
      {browserFullscreenOpen && (
        <div
          className="fixed inset-0 z-50 bg-black flex flex-col"
          onMouseEnter={() => setHoveringTv(true)}
          onMouseLeave={() => setHoveringTv(false)}
          onMouseMove={resetCursorTimer}
        >
          <button
            onClick={() => setBrowserFullscreenOpen(false)}
            className="absolute top-4 end-4 z-20 flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-black/75 border border-white/15 text-xs text-slate-200 hover:bg-black cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            <span>{isFa ? 'بستن پیش‌نمایش (ESC)' : 'Exit Preview (ESC)'}</span>
          </button>
          <div className={`w-full h-full ${cursorHidden ? 'cursor-none' : 'cursor-default'}`}>
            {renderTvScreen(true)}
          </div>
        </div>
      )}
    </div>
  );
};
