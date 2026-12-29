import React from 'react';
import { ShieldCheck, Layers, ArrowDown } from 'lucide-react';
import type { Language } from './types';

interface ArchitectureViewProps {
  lang: Language;
  onSelectFile: (path: string) => void;
}

const LAYERS = [
  {
    name: 'Views (XAML UI)',
    files: 'MainWindow.xaml · DisplayWindow.xaml',
    descFa: 'پنجره Control Center روی مانیتور اصلی و پنجره ایزوله DisplayWindow بدون حاشیه روی تلویزیون HDMI.',
    descEn: 'Primary-monitor Control Center and borderless, taskbar-free external DisplayWindow.',
    target: 'src/TVDisplayHost/Views/MainWindow.xaml',
  },
  {
    name: 'ViewModels (MVVM)',
    files: 'MainViewModel.cs · DisplayWindowViewModel.cs',
    descFa: 'مدیریت دستورات ICommand، وضعیت نمایشگرها، پیش‌نمایش زنده و بازیابی ایمن پس از قطع کابل HDMI.',
    descEn: 'ICommand actions, monitor selection, connection state, live preview binding, and hot-plug recovery.',
    target: 'src/TVDisplayHost/ViewModels/MainViewModel.cs',
  },
  {
    name: 'Services & Content Engine',
    files: 'DisplayManager.cs · DisplayWindowService.cs · ContentRendererRegistry.cs',
    descFa: 'شناسایی فقط-خواندنی مانیتورها، مدیریت چرخه حیات پنجره تلویزیون و رجیستری رندررهای توسعه‌پذیر.',
    descEn: 'Read-only Win32 display discovery, DisplayWindow lifecycle manager, and pluggable content renderer registry.',
    target: 'src/TVDisplayHost/Services/DisplayManager.cs',
  },
  {
    name: 'Models · Interfaces · Helpers',
    files: 'MonitorInfo.cs · IDisplayContent.cs · NativeMethods.cs · CursorIdleHelper.cs',
    descFa: 'قراردادهای پایه معماری، کلاس‌های داده، توابع P/Invoke ایمن و مخفی‌سازی خودکار نشانگر ماوس.',
    descEn: 'Core abstractions, immutable monitor snapshots, read-only Win32 interop, and idle cursor timer.',
    target: 'src/TVDisplayHost/Helpers/NativeMethods.cs',
  },
];

const SAFETY_ITEMS = [
  {
    fa: 'هرگز از توابع تغییر توپولوژی مانند SetDisplayConfig یا ChangeDisplaySettings استفاده نمی‌شود.',
    en: 'Never calls SetDisplayConfig or ChangeDisplaySettings to alter Windows display topology.',
  },
  {
    fa: 'مانیتور اصلی ویندوز، رزولوشن و نرخ تازه‌سازی هرگز به‌صورت خودکار تغییر داده نمی‌شوند.',
    en: 'Never changes the primary monitor, forces resolution, or alters refresh rates.',
  },
  {
    fa: 'بستن پنجره DisplayWindow توسط کاربر باعث بسته شدن یا کرش کردن Control Center نمی‌شود.',
    en: 'Closing DisplayWindow gracefully resets connection state without exiting Control Center.',
  },
  {
    fa: 'پشتیبانی واقعی از PerMonitorV2 DPI و جایگذاری دقیق پیکسلی از طریق SetWindowPos.',
    en: 'PerMonitorV2 DPI awareness with exact physical-pixel bounds placement via SetWindowPos.',
  },
  {
    fa: 'تمامی به‌روزرسانی‌های UI از طریق DispatcherHelper روی ترد اصلی WPF اجرا می‌شوند.',
    en: 'All UI mutations marshal safely onto the WPF Dispatcher thread.',
  },
  {
    fa: 'عدم وابستگی به Electron، WinForms یا فریم‌ورک‌های وب — خالص C# .NET 8 WPF.',
    en: 'Zero Electron, WinForms, or web-shell dependencies — pure C# .NET 8 WPF.',
  },
];

const REQUIREMENTS_MAP = [
  { req: '01. .NET 8 WPF · win-x64', file: 'src/TVDisplayHost/TVDisplayHost.csproj', noteFa: 'آماده بیلد EXE مستقل', noteEn: 'Ready for standalone EXE' },
  { req: '02. Control Center UI', file: 'src/TVDisplayHost/Views/MainWindow.xaml', noteFa: 'مانیتور اصلی + پیش‌نمایش', noteEn: 'Primary monitor + live preview' },
  { req: '03. External DisplayWindow', file: 'src/TVDisplayHost/Views/DisplayWindow.xaml', noteFa: 'بدون کادر و Taskbar', noteEn: 'Borderless, no taskbar' },
  { req: '04. Idle Cursor Auto-Hide', file: 'src/TVDisplayHost/Helpers/CursorIdleHelper.cs', noteFa: 'قابل تنظیم (0 تا 30 ثانیه)', noteEn: 'Configurable 0–30s idle timer' },
  { req: '05. DisplayContentHost Engine', file: 'src/TVDisplayHost/Services/ContentRendererRegistry.cs', noteFa: 'آماده HTML/Image/Video/Dashboard', noteEn: 'Ready for HTML/Image/Video/Dashboard' },
  { req: '06. DisplayManager Service', file: 'src/TVDisplayHost/Services/DisplayManager.cs', noteFa: 'WM_DISPLAYCHANGE + EDID', noteEn: 'WM_DISPLAYCHANGE + EDID names' },
  { req: '07. GitHub Actions CI/CD', file: '.github/workflows/build-win-x64.yml', noteFa: 'انتشار خودکار Artifact', noteEn: 'Automated EXE artifact build' },
];

export const ArchitectureView: React.FC<ArchitectureViewProps> = ({ lang, onSelectFile }) => {
  const isFa = lang === 'fa';

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Layer Stack */}
        <section className="lg:col-span-7 border border-[#233044] bg-[#111827] rounded-lg p-6">
          <div className="flex items-center gap-2 mb-5">
            <Layers className="w-4 h-4 text-sky-400" />
            <h2 className="text-base font-semibold text-slate-100">
              {isFa ? 'معماری لایه‌ای MVVM + DI' : 'Layered MVVM + DI Architecture'}
            </h2>
          </div>

          <div className="space-y-2.5">
            {LAYERS.map((layer, index) => (
              <React.Fragment key={layer.name}>
                <button
                  type="button"
                  onClick={() => onSelectFile(layer.target)}
                  className="w-full text-start border border-[#26354d] bg-[#161f30] hover:border-sky-500/60 rounded-md p-4 transition-colors cursor-pointer"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="text-sm font-semibold text-slate-100">{layer.name}</span>
                    <span dir="ltr" className="text-[11px] font-mono text-sky-400">
                      {layer.files}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                    {isFa ? layer.descFa : layer.descEn}
                  </p>
                </button>
                {index < LAYERS.length - 1 && (
                  <div className="flex justify-center">
                    <ArrowDown className="w-3.5 h-3.5 text-slate-600" />
                  </div>
                )}
              </React.Fragment>
            ))}
          </div>
        </section>

        {/* Safety Guarantees */}
        <section className="lg:col-span-5 border border-[#233044] bg-[#111827] rounded-lg p-6 flex flex-col">
          <div className="flex items-center gap-2 mb-5">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <h2 className="text-base font-semibold text-slate-100">
              {isFa ? 'ضمانت‌های ایمنی و پایداری' : 'Safety & Stability Guarantees'}
            </h2>
          </div>

          <ul className="space-y-3 text-xs text-slate-300 leading-relaxed">
            {SAFETY_ITEMS.map((item, idx) => (
              <li key={idx} className="pb-3 border-b border-[#1d283b] last:border-b-0 last:pb-0">
                {isFa ? item.fa : item.en}
              </li>
            ))}
          </ul>

          <div className="mt-auto pt-5 border-t border-[#233044]">
            <div className="text-xs font-semibold text-sky-400 mb-1">
              {isFa ? 'آماده برای فاز ۲ (HTTP API)' : 'Ready for Phase 2 (HTTP API)'}
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              {isFa
                ? 'سرویس HTTP/WebSocket آینده می‌تواند بدون تغییر Control Center یا DisplayWindow، تنها با فراخوانی IDisplayWindowService.ShowContent(IDisplayContent) محتوا را مستقیم به تلویزیون ارسال کند.'
                : 'A future local HTTP API simply constructs an IDisplayContent payload and invokes IDisplayWindowService.ShowContent(...) with zero changes to DisplayWindow.'}
            </p>
          </div>
        </section>
      </div>

      {/* Requirement Mapping Table */}
      <section className="border border-[#233044] bg-[#111827] rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-[#233044]">
          <h2 className="text-base font-semibold text-slate-100">
            {isFa ? 'نگاشت نیازمندی‌های فاز ۱ به فایل‌های پروژه' : 'Phase 1 Requirements Mapping'}
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-[#233044] bg-[#141c2c] text-slate-400">
                <th className="py-3 px-6 text-start font-medium">{isFa ? 'نیازمندی' : 'Requirement'}</th>
                <th className="py-3 px-6 text-start font-medium">{isFa ? 'فایل اصلی' : 'Primary File'}</th>
                <th className="py-3 px-6 text-start font-medium">{isFa ? 'جزئیات' : 'Notes'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1d283b]">
              {REQUIREMENTS_MAP.map((row) => (
                <tr key={row.req} className="hover:bg-[#161f30]/70 transition-colors">
                  <td className="py-3 px-6 font-medium text-slate-200 whitespace-nowrap" dir="ltr">{row.req}</td>
                  <td className="py-3 px-6 whitespace-nowrap" dir="ltr">
                    <button
                      type="button"
                      onClick={() => onSelectFile(row.file)}
                      className="font-mono text-sky-400 hover:text-sky-300 underline-offset-2 hover:underline cursor-pointer"
                    >
                      {row.file}
                    </button>
                  </td>
                  <td className="py-3 px-6 text-slate-400 whitespace-nowrap">
                    {isFa ? row.noteFa : row.noteEn}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
