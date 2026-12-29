import React, { useState } from 'react';
import { Check, Copy, Download, Terminal } from 'lucide-react';
import type { Language } from './types';

interface BuildGuideViewProps {
  lang: Language;
  onDownloadZip: () => void;
  isExporting: boolean;
}

const PUBLISH_CMD = `dotnet publish src/TVDisplayHost/TVDisplayHost.csproj \\
  -c Release \\
  -r win-x64 \\
  --self-contained true \\
  -p:PublishSingleFile=true \\
  -p:IncludeNativeLibrariesForSelfExtract=true \\
  -o ./publish/win-x64`;

const GIT_CMD = `git init
git add .
git commit -m "Initial commit: TV Display Host Phase 1"
git branch -M main
git remote add origin https://github.com/<your-username>/TVDisplayHost.git
git push -u origin main`;

const POWERSHELL_CMD = `dotnet restore TVDisplayHost.sln --runtime win-x64
dotnet build TVDisplayHost.sln -c Release -p:Platform=x64
dotnet publish src/TVDisplayHost/TVDisplayHost.csproj -c Release -r win-x64 --self-contained true -p:PublishSingleFile=true -p:IncludeNativeLibrariesForSelfExtract=true -o ./publish/win-x64`;

export const BuildGuideView: React.FC<BuildGuideViewProps> = ({
  lang,
  onDownloadZip,
  isExporting,
}) => {
  const isFa = lang === 'fa';
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const copyCommand = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const renderCommandBlock = (id: string, title: string, cmd: string) => (
    <div className="border border-[#26354d] bg-[#0c111b] rounded-md overflow-hidden">
      <div className="flex items-center justify-between px-3.5 py-2 border-b border-[#1d283b] bg-[#141c2c]">
        <div className="flex items-center gap-2 text-xs text-slate-300 font-medium">
          <Terminal className="w-3.5 h-3.5 text-sky-400" />
          <span>{title}</span>
        </div>
        <button
          onClick={() => copyCommand(id, cmd)}
          className="flex items-center gap-1 text-[11px] text-slate-300 hover:text-white cursor-pointer"
        >
          {copiedId === id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copiedId === id ? (isFa ? 'کپی شد' : 'Copied') : (isFa ? 'کپی' : 'Copy')}</span>
        </button>
      </div>
      <pre dir="ltr" className="p-3.5 font-mono text-xs text-emerald-300 overflow-x-auto text-left leading-relaxed">
        {cmd}
      </pre>
    </div>
  );

  return (
    <div className="space-y-6">
      <section className="border border-[#233044] bg-[#111827] rounded-lg p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="max-w-2xl">
          <h2 className="text-lg font-semibold text-slate-100">
            {isFa ? 'دریافت خروجی مستقل TVDisplayHost.exe' : 'Build & Publish Standalone TVDisplayHost.exe'}
          </h2>
          <p className="text-sm text-slate-400 mt-1 leading-relaxed">
            {isFa
              ? 'پروژه طوری آماده شده که هم روی سیستم ویندوز با .NET 8 SDK و هم به‌صورت کاملاً خودکار در GitHub Actions بیلد و به‌عنوان فایل اجرایی مستقل x64 خروجی گرفته می‌شود.'
              : 'Extract the downloaded ZIP to build locally on Windows with .NET 8 SDK, or push straight to GitHub so GitHub Actions compiles and uploads a self-contained Windows x64 executable.'}
          </p>
        </div>
        <button
          onClick={onDownloadZip}
          disabled={isExporting}
          className="flex items-center gap-2 px-5 py-2.5 rounded-md bg-sky-600 hover:bg-sky-500 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
        >
          <Download className="w-4 h-4" />
          <span>{isFa ? 'دانلود فایل ZIP پروژه' : 'Download Project ZIP'}</span>
        </button>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="border border-[#233044] bg-[#111827] rounded-lg p-6 space-y-4">
          <h3 className="text-base font-semibold text-slate-100">
            {isFa ? '01. بیلد خودکار با GitHub Actions' : '01. Automated Build via GitHub Actions'}
          </h3>
          <ol className="space-y-2 text-xs text-slate-300 leading-relaxed list-decimal list-inside">
            <li>{isFa ? 'فایل ZIP را دانلود و از حالت فشرده خارج کنید.' : 'Download and extract TVDisplayHost-net8-wpf-phase1.zip.'}</li>
            <li>{isFa ? 'مخزن را روی GitHub Push کنید (فایل workflow داخل .github/workflows آماده است).' : 'Push the extracted folder to a GitHub repository.'}</li>
            <li>{isFa ? 'در تب Actions، ورک‌فلوی Build TV Display Host به‌صورت خودکار روی windows-latest اجرا می‌شود.' : 'The workflow automatically builds on windows-latest.'}</li>
            <li>{isFa ? 'فایل TVDisplayHost.exe را از بخش Artifacts دانلود و اجرا کنید.' : 'Download TVDisplayHost-win-x64 artifact containing TVDisplayHost.exe.'}</li>
          </ol>
          {renderCommandBlock('git', 'Push to GitHub', GIT_CMD)}
        </section>

        <section className="border border-[#233044] bg-[#111827] rounded-lg p-6 space-y-4">
          <h3 className="text-base font-semibold text-slate-100">
            {isFa ? '02. بیلد مستقیم روی ویندوز (.NET 8 SDK)' : '02. Local Build on Windows (.NET 8 SDK)'}
          </h3>
          <ol className="space-y-2 text-xs text-slate-300 leading-relaxed list-decimal list-inside">
            <li>{isFa ? 'حالت نمایش ویندوز را با کلیدهای Win + P روی Extend قرار دهید.' : 'Press Win + P on Windows and select Extend display mode.'}</li>
            <li>{isFa ? 'دستورات زیر را در PowerShell داخل پوشه TVDisplayHost اجرا کنید.' : 'Run the PowerShell commands below inside the TVDisplayHost folder.'}</li>
            <li>{isFa ? 'فایل خروجی بدون نیاز به نصب .NET روی سیستم مقصد اجرا می‌شود.' : 'The resulting single-file EXE runs with no .NET install required.'}</li>
          </ol>
          {renderCommandBlock('ps', 'Windows PowerShell', POWERSHELL_CMD)}
          <div className="pt-1">
            {renderCommandBlock('bash', 'Single-file Publish Flags (Reference)', PUBLISH_CMD)}
          </div>
        </section>
      </div>
    </div>
  );
};
