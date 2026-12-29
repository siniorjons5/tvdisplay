import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, FileCode2, Folder, Search } from 'lucide-react';
import {
  FOLDER_ORDER,
  WPF_PROJECT_FILES,
  downloadSingleFile,
  type WpfProjectFile,
} from '../wpf-project';
import { CodeHighlight } from './CodeHighlight';
import type { Language } from './types';

interface CodeExplorerProps {
  lang: Language;
  initialFilePath?: string;
}

export const CodeExplorer: React.FC<CodeExplorerProps> = ({ lang, initialFilePath }) => {
  const isFa = lang === 'fa';
  const [query, setQuery] = useState('');
  const [selectedPath, setSelectedPath] = useState<string>(
    initialFilePath ?? 'src/TVDisplayHost/Services/DisplayManager.cs',
  );
  const [copied, setCopied] = useState(false);

  const filteredFiles = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return WPF_PROJECT_FILES;
    return WPF_PROJECT_FILES.filter(
      (f) =>
        f.name.toLowerCase().includes(q) ||
        f.path.toLowerCase().includes(q) ||
        f.folder.toLowerCase().includes(q) ||
        f.descriptionEn.toLowerCase().includes(q) ||
        f.descriptionFa.toLowerCase().includes(q),
    );
  }, [query]);

  const grouped = useMemo(() => {
    const map = new Map<string, WpfProjectFile[]>();
    for (const folder of FOLDER_ORDER) {
      map.set(folder, []);
    }
    for (const file of filteredFiles) {
      const bucket = map.get(file.folder) ?? [];
      bucket.push(file);
      map.set(file.folder, bucket);
    }
    return Array.from(map.entries()).filter(([, files]) => files.length > 0);
  }, [filteredFiles]);

  const activeFile =
    WPF_PROJECT_FILES.find((f) => f.path === selectedPath) ??
    filteredFiles[0] ??
    WPF_PROJECT_FILES[0];

  const handleCopy = async () => {
    if (!activeFile) return;
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API fallback ignored if denied
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
      {/* File tree sidebar */}
      <aside className="lg:col-span-4 xl:col-span-3 border border-[#233044] bg-[#111827] rounded-lg flex flex-col max-h-[760px]">
        <div className="p-3.5 border-b border-[#233044] space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-100">
              {isFa ? 'فایل‌های پروژه WPF' : 'WPF Source Files'}
            </span>
            <span className="text-slate-400 font-mono tabular-nums">
              {filteredFiles.length} / {WPF_PROJECT_FILES.length}
            </span>
          </div>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={isFa ? 'جستجوی فایل یا کلاس...' : 'Filter files or classes...'}
              className="w-full rounded-md border border-[#26354d] bg-[#161f30] ps-8 pe-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>
        </div>

        <div className="overflow-y-auto flex-1 p-2.5 space-y-3" dir="ltr">
          {grouped.length === 0 ? (
            <div className="p-4 text-center text-xs text-slate-500">
              {isFa ? 'فایلی مطابق جستجو پیدا نشد.' : 'No files match your filter.'}
            </div>
          ) : (
            grouped.map(([folder, files]) => (
              <div key={folder} className="space-y-1">
                <div className="flex items-center gap-1.5 px-2 py-1 text-[11px] font-medium text-slate-400">
                  <Folder className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                  <span className="truncate">{folder}</span>
                </div>
                <div className="space-y-0.5 ps-2">
                  {files.map((file) => {
                    const isSelected = activeFile?.path === file.path;
                    return (
                      <button
                        key={file.path}
                        type="button"
                        onClick={() => setSelectedPath(file.path)}
                        className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded text-left text-xs font-mono transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-sky-600/20 text-sky-300 border border-sky-500/40'
                            : 'text-slate-300 hover:bg-[#1a2438] border border-transparent'
                        }`}
                      >
                        <FileCode2 className="w-3.5 h-3.5 shrink-0 opacity-75" />
                        <span className="truncate">{file.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>
      </aside>

      {/* Code viewer */}
      <section className="lg:col-span-8 xl:col-span-9 border border-[#233044] bg-[#111827] rounded-lg flex flex-col max-h-[760px] overflow-hidden">
        {activeFile && (
          <>
            <div className="px-4 py-3 border-b border-[#233044] bg-[#141c2c] flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <div dir="ltr" className="font-mono text-xs font-semibold text-slate-100 truncate text-left">
                  {activeFile.path}
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  {isFa ? activeFile.descriptionFa : activeFile.descriptionEn}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={handleCopy}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#26354d] bg-[#161f30] hover:bg-[#1e293d] text-xs font-medium text-slate-200 transition-colors whitespace-nowrap cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? (isFa ? 'کپی شد' : 'Copied') : (isFa ? 'کپی کد' : 'Copy')}</span>
                </button>
                <button
                  onClick={() => downloadSingleFile(activeFile)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#26354d] bg-[#161f30] hover:bg-[#1e293d] text-xs font-medium text-slate-200 transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{isFa ? 'دانلود فایل' : 'Download'}</span>
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-auto bg-[#0c111b]">
              <CodeHighlight code={activeFile.content} language={activeFile.language} />
            </div>
            <div className="px-4 py-2 border-t border-[#233044] bg-[#111827] flex items-center justify-between text-[11px] text-slate-400 font-mono tabular-nums" dir="ltr">
              <span>{activeFile.language.toUpperCase()}</span>
              <span>{activeFile.content.split('\n').length} lines · {activeFile.content.length} bytes</span>
            </div>
          </>
        )}
      </section>
    </div>
  );
};
