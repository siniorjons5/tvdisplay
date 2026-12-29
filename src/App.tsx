import { useState } from 'react';
import { Download } from 'lucide-react';
import { ArchitectureView } from './components/ArchitectureView';
import { BuildGuideView } from './components/BuildGuideView';
import { CodeExplorer } from './components/CodeExplorer';
import { ControlCenterSimulator } from './components/ControlCenterSimulator';
import type { Language, StudioTab } from './components/types';
import { WPF_PROJECT_FILES, downloadWpfProjectZip } from './wpf-project';

export default function App() {
  const [lang, setLang] = useState<Language>('fa');
  const [activeTab, setActiveTab] = useState<StudioTab>('simulator');
  const [explorerFilePath, setExplorerFilePath] = useState<string>(
    'src/TVDisplayHost/Services/DisplayManager.cs',
  );
  const [isExporting, setIsExporting] = useState(false);

  const isFa = lang === 'fa';

  const handleDownloadZip = async () => {
    setIsExporting(true);
    try {
      await downloadWpfProjectZip();
    } finally {
      setIsExporting(false);
    }
  };

  const handleOpenCodeFile = (path: string) => {
    setExplorerFilePath(path);
    setActiveTab('code');
  };

  const navItems: { id: StudioTab; labelFa: string; labelEn: string }[] = [
    { id: 'simulator', labelFa: 'شبیه‌ساز', labelEn: 'Simulator' },
    { id: 'code', labelFa: 'کد پروژه', labelEn: 'Source Code' },
    { id: 'architecture', labelFa: 'معماری', labelEn: 'Architecture' },
    { id: 'build', labelFa: 'راهنمای بیلد', labelEn: 'Build & CI' },
  ];

  return (
    <div
      dir={isFa ? 'rtl' : 'ltr'}
      className={`min-h-screen bg-[#0b0f17] text-[#e5ecf5] flex flex-col ${isFa ? 'lang-fa' : ''}`}
    >
      {/* Top Bar Contract: 3 clean zones separated by gap-8 */}
      <header className="sticky top-0 z-30 border-b border-[#1f2b3d] bg-[#0b0f17]/95 backdrop-blur-sm">
        <div className="max-w-[1440px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => setActiveTab('simulator')}
            dir="ltr"
            className="text-base font-semibold tracking-tight text-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
          >
            TV Display Host
          </button>

          <nav className="hidden md:flex items-center gap-6">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                    isActive
                      ? 'text-slate-100 border-sky-500'
                      : 'text-slate-400 border-transparent hover:text-slate-200'
                  }`}
                >
                  {isFa ? item.labelFa : item.labelEn}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={handleDownloadZip}
            disabled={isExporting}
            className="flex items-center gap-2 px-4 py-2 rounded-md bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{isExporting ? (isFa ? 'در حال ساخت...' : 'Packing...') : (isFa ? 'دانلود ZIP' : 'Download ZIP')}</span>
          </button>
        </div>

        {/* Compact mobile navigation row */}
        <div className="md:hidden border-t border-[#1c2638] px-4 py-2 flex items-center gap-3 overflow-x-auto">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`text-xs font-medium whitespace-nowrap shrink-0 px-2.5 py-1 rounded ${
                activeTab === item.id
                  ? 'bg-sky-600/20 text-sky-300'
                  : 'text-slate-400'
              }`}
            >
              {isFa ? item.labelFa : item.labelEn}
            </button>
          ))}
        </div>
      </header>

      {/* Main Content Workspace */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-6 py-7 space-y-6">
        {/* Intro Toolbar Row */}
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#1c2638] pb-5">
          <div className="space-y-1.5 max-w-3xl">
            <div className="text-xs text-slate-400">
              <span>.NET 8 WPF</span>
              <span aria-hidden="true" className="mx-2">·</span>
              <span>Windows x64</span>
              <span aria-hidden="true" className="mx-2">·</span>
              <span className="tabular-nums">{WPF_PROJECT_FILES.length} {isFa ? 'فایل آماده بیلد' : 'buildable files'}</span>
            </div>
            <h1 className="text-2xl md:text-[28px] font-semibold tracking-tight text-slate-100 text-balance">
              {isFa
                ? 'پروژه کامل فاز ۱ نرم‌افزار TV Display Host'
                : 'TV Display Host — Complete Phase 1 WPF Solution'}
            </h1>
            <p className="text-sm text-slate-400 leading-relaxed">
              {isFa
                ? 'ارسال اختصاصی خروجی نرم‌افزار از طریق HDMI به تلویزیون بدون نمایش دسکتاپ ویندوز. می‌توانید عملکرد مرکز کنترل را همین‌جا تست کنید یا کل سورس کد را به‌صورت ZIP دانلود و در GitHub Actions بیلد بگیرید.'
                : 'Dedicated HDMI output host that isolates TV content from your primary Windows desktop. Test the Control Center simulator below or download the complete .NET 8 WPF project as a ZIP ready for GitHub Actions.'}
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 rounded-md bg-[#111827] border border-[#233044] shrink-0">
            <button
              type="button"
              onClick={() => setLang('fa')}
              className={`px-3 py-1 text-xs font-medium rounded transition-colors cursor-pointer ${
                lang === 'fa' ? 'bg-[#1f2c42] text-slate-100' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              فارسی
            </button>
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`px-3 py-1 text-xs font-medium rounded transition-colors cursor-pointer ${
                lang === 'en' ? 'bg-[#1f2c42] text-slate-100' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              EN
            </button>
          </div>
        </div>

        {/* Active View */}
        {activeTab === 'simulator' && (
          <ControlCenterSimulator
            lang={lang}
            onJumpToCode={() => handleOpenCodeFile('src/TVDisplayHost/Services/ContentRendererRegistry.cs')}
          />
        )}

        {activeTab === 'code' && (
          <CodeExplorer key={explorerFilePath} lang={lang} initialFilePath={explorerFilePath} />
        )}

        {activeTab === 'architecture' && (
          <ArchitectureView lang={lang} onSelectFile={handleOpenCodeFile} />
        )}

        {activeTab === 'build' && (
          <BuildGuideView
            lang={lang}
            onDownloadZip={handleDownloadZip}
            isExporting={isExporting}
          />
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-[#1c2638] py-4 px-6">
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span dir="ltr">TV Display Host · Phase 1 (.NET 8 / WPF / C#)</span>
          <span>
            {isFa
              ? 'بدون وابستگی به Electron یا WinForms · آماده انتشار در GitHub Actions'
              : 'Pure WPF · Zero Electron or WinForms · GitHub Actions ready'}
          </span>
        </div>
      </footer>
    </div>
  );
}
