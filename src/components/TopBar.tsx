import React, { useState } from 'react';
import { Check, ChevronRight, Download, FileText, Loader2, Search } from 'lucide-react';
import { SCHOOL_INFO } from '../data/schoolInfo';
import { downloadStandaloneDashboardHtml } from '../utils/standaloneHtmlExport';
import { MobileMenuButton } from './Sidebar';

interface TopBarProps {
  pillarTitle: string;
  subTabTitle?: string;
  onOpenMobileMenu: () => void;
  onOpenSearch: () => void;
  onOpenBook: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  pillarTitle,
  subTabTitle,
  onOpenMobileMenu,
  onOpenSearch,
  onOpenBook,
}) => {
  const [exportStatus, setExportStatus] = useState<'idle' | 'loading' | 'done' | 'error'>('idle');

  const handleDownloadHtml = async () => {
    if (exportStatus === 'loading') return;
    setExportStatus('loading');
    try {
      await downloadStandaloneDashboardHtml();
      setExportStatus('done');
      setTimeout(() => setExportStatus('idle'), 2400);
    } catch {
      setExportStatus('error');
      setTimeout(() => setExportStatus('idle'), 3000);
    }
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
      <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-2.5">
          <MobileMenuButton onClick={onOpenMobileMenu} />
          <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-sm">
            <span className="hidden font-semibold text-[#0F2547] sm:inline whitespace-nowrap">
              {SCHOOL_INFO.shortName} {SCHOOL_INFO.year}
            </span>
            <ChevronRight className="hidden h-3.5 w-3.5 shrink-0 text-slate-400 sm:inline" />
            <span className="truncate font-semibold text-slate-900">{pillarTitle}</span>
            {subTabTitle && (
              <>
                <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                <span className="hidden truncate text-slate-600 md:inline">{subTabTitle}</span>
              </>
            )}
          </nav>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onOpenSearch}
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-100 whitespace-nowrap shrink-0"
          >
            <Search className="h-4 w-4 text-slate-500" />
            <span className="hidden sm:inline">Carian Pantas</span>
            <kbd className="hidden rounded border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-[11px] text-slate-500 lg:inline">
              Ctrl K
            </kbd>
          </button>

          <button
            type="button"
            onClick={handleDownloadHtml}
            disabled={exportStatus === 'loading'}
            title="Muat turun keseluruhan dashboard sebagai satu fail HTML tunggal (termasuk semua kemaskini anda)"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 transition-colors hover:border-[#0F2547] hover:text-[#0F2547] disabled:opacity-60 whitespace-nowrap shrink-0"
          >
            {exportStatus === 'loading' ? (
              <Loader2 className="h-4 w-4 animate-spin text-[#0F2547]" />
            ) : exportStatus === 'done' ? (
              <Check className="h-4 w-4 text-emerald-700" />
            ) : (
              <Download className="h-4 w-4 text-[#C89B2B]" />
            )}
            <span className="hidden lg:inline">
              {exportStatus === 'done'
                ? 'HTML Dimuat Turun'
                : exportStatus === 'error'
                ? 'Cuba Semula'
                : 'Muat Turun HTML'}
            </span>
            <span className="lg:hidden">HTML</span>
          </button>

          <button
            type="button"
            onClick={onOpenBook}
            title={`Buka rujukan rasmi Buku Pengurusan ${SCHOOL_INFO.year}`}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0F2547] px-3 text-sm font-medium text-white transition-colors hover:bg-[#163464] whitespace-nowrap shrink-0"
          >
            <FileText className="h-4 w-4 text-[#E5C158]" />
            <span className="hidden sm:inline">Buku Pengurusan {SCHOOL_INFO.year}</span>
            <span className="sm:hidden">Buku {SCHOOL_INFO.year}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
