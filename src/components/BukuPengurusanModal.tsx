import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  FileText,
  Layers,
  X,
} from 'lucide-react';
import { SCHOOL_INFO } from '../data/schoolInfo';

interface BukuPengurusanModalProps {
  open: boolean;
  onClose: () => void;
  onOpenCanva?: () => void;
}

interface PdfChapter {
  id: string;
  label: string;
  shortLabel: string;
  page: number;
}

const TOTAL_PAGES = 86;

const PDF_CHAPTERS: PdfChapter[] = [
  { id: 'kulit', label: 'Kulit, Profil & Kandungan', shortLabel: 'Kandungan', page: 1 },
  { id: 'perutusan', label: 'Perutusan Pengetua & Carta Organisasi', shortLabel: 'Perutusan', page: 4 },
  { id: 'dasar', label: 'Pelan Sekolah, Visi/Misi KPM & RPM 2026–2035', shortLabel: 'Dasar & Pelan', page: 6 },
  { id: 'halatuju', label: '#MentalitiJUARA & 6 Fokus Hala Tuju 2027', shortLabel: 'Hala Tuju 2027', page: 10 },
  { id: 'profesionalisme', label: 'Profesionalisme Guru, Logo & Lagu Sekolah', shortLabel: 'Profesionalisme', page: 14 },
  { id: 'staf', label: 'Barisan Pentadbir, Guru & AKP 2027', shortLabel: 'Guru & AKP', page: 17 },
  { id: 'takwim', label: 'Kalendar & Takwim Sekolah 2027', shortLabel: 'Takwim', page: 24 },
  { id: 'pentadbiran', label: 'Unit Pengurusan & Pentadbiran (30 JK)', shortLabel: 'Pentadbiran', page: 37 },
  { id: 'kurikulum', label: 'Unit Kurikulum & Panitia (9 JK)', shortLabel: 'Kurikulum', page: 49 },
  { id: 'hem', label: 'Unit Hal Ehwal Murid (20 JK)', shortLabel: 'HEM', page: 57 },
  { id: 'rumah-gbm', label: 'Sistem Rumah & Guru Bertugas Mingguan 2027', shortLabel: 'Rumah & GBM', page: 67 },
  { id: 'kelas-warden', label: 'Guru Kelas & Jadual Warden 2027', shortLabel: 'Kelas & Warden', page: 72 },
  { id: 'kokurikulum', label: 'Unit Kokurikulum (14 Seksyen & 41 Unit)', shortLabel: 'Kokurikulum', page: 74 },
  { id: 'catatan', label: 'Catatan & Maklumat Rasmi Sekolah', shortLabel: 'Hubungi', page: 84 },
];

export const BukuPengurusanModal: React.FC<BukuPengurusanModalProps> = ({
  open,
  onClose,
  onOpenCanva,
}) => {
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageInput, setPageInput] = useState<string>('1');

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const jumpToPage = (page: number) => {
    const safePage = Math.max(1, Math.min(TOTAL_PAGES, Math.floor(page)));
    setCurrentPage(safePage);
    setPageInput(String(safePage));
  };

  const handlePageSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number(pageInput);
    if (!Number.isNaN(parsed) && parsed >= 1) {
      jumpToPage(parsed);
    } else {
      setPageInput(String(currentPage));
    }
  };

  const activeChapter = [...PDF_CHAPTERS]
    .reverse()
    .find((ch) => currentPage >= ch.page) ?? PDF_CHAPTERS[0];

  const pdfViewerUrl = `${SCHOOL_INFO.pdfPath}#page=${currentPage}&view=FitH`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-2 sm:p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={`Buku Pengurusan ${SCHOOL_INFO.shortName} ${SCHOOL_INFO.year}`}
      onClick={onClose}
    >
      <div
        className="flex h-[94vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-[#0F2547] px-5 py-4 text-white">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-[#E5C158]">
              <BookOpen className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display truncate text-base font-bold text-white sm:text-lg">
                Buku Pengurusan {SCHOOL_INFO.shortName} {SCHOOL_INFO.year}
              </h2>
              <p className="truncate text-xs text-slate-300">
                Dokumen Rujukan Utama Rasmi (PDF · {TOTAL_PAGES} Muka Surat) · {activeChapter.label}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {onOpenCanva && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenCanva();
                }}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E5C158]/40 bg-[#C89B2B]/15 px-3 text-xs font-semibold text-[#E5C158] transition-colors hover:bg-[#C89B2B]/25"
              >
                <Layers className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Rujukan Canva</span>
              </button>
            )}
            <a
              href={SCHOOL_INFO.pdfPath}
              download={`Buku_Pengurusan_SMACH_${SCHOOL_INFO.year}.pdf`}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3 text-xs font-medium text-white transition-colors hover:bg-white/20"
            >
              <Download className="h-3.5 w-3.5 text-[#E5C158]" />
              <span className="hidden sm:inline">Muat Turun PDF</span>
            </a>
            <a
              href={pdfViewerUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3 text-xs font-medium text-white transition-colors hover:bg-white/20"
            >
              <ExternalLink className="h-3.5 w-3.5 text-[#E5C158]" />
              <span className="hidden md:inline">Buka Tab Baharu</span>
            </a>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup Buku Pengurusan"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-slate-200 transition-colors hover:bg-white/20 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Chapter Quick Jump & Page Navigation */}
        <div className="border-b border-slate-200 bg-slate-50 px-5 py-3 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
              <FileText className="h-3.5 w-3.5 text-[#0F2547]" />
              <span>Pintasan Bab Buku Pengurusan {SCHOOL_INFO.year}</span>
            </div>

            <form onSubmit={handlePageSubmit} className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => jumpToPage(currentPage - 1)}
                disabled={currentPage <= 1}
                aria-label="Muka surat sebelumnya"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-100 disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <label className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
                <span>Ms</span>
                <input
                  type="number"
                  min={1}
                  max={TOTAL_PAGES}
                  value={pageInput}
                  onChange={(e) => setPageInput(e.target.value)}
                  className="h-8 w-14 rounded-lg border border-slate-200 bg-white px-2 text-center font-mono text-xs font-semibold text-slate-900 focus:border-[#0F2547] focus:outline-none tabular-nums"
                />
                <span className="font-mono text-slate-500 tabular-nums">/ {TOTAL_PAGES}</span>
              </label>
              <button
                type="button"
                onClick={() => jumpToPage(currentPage + 1)}
                disabled={currentPage >= TOTAL_PAGES}
                aria-label="Muka surat seterusnya"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-100 disabled:opacity-40"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </form>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {PDF_CHAPTERS.map((ch) => {
              const isActive = activeChapter.id === ch.id;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => jumpToPage(ch.page)}
                  title={`${ch.label} (Muka surat ${ch.page})`}
                  className={`shrink-0 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                    isActive
                      ? 'bg-[#0F2547] text-white'
                      : 'border border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900'
                  }`}
                >
                  <span>{ch.shortLabel}</span>
                  <span
                    className={`ml-1.5 font-mono text-[10px] tabular-nums ${
                      isActive ? 'text-[#E5C158]' : 'text-slate-400'
                    }`}
                  >
                    m.{ch.page}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Embedded PDF Viewer */}
        <div className="relative flex-1 bg-slate-200/70">
          <iframe
            key={pdfViewerUrl}
            src={pdfViewerUrl}
            title={`Buku Pengurusan ${SCHOOL_INFO.shortName} ${SCHOOL_INFO.year} — Muka Surat ${currentPage}`}
            className="h-full w-full border-0 bg-white"
          />
        </div>

        {/* Footer fallback bar for mobile browsers that prefer opening PDF externally */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50 px-5 py-2.5 text-xs text-slate-600">
          <span>
            Rujukan rasmi: <strong className="text-slate-800">BUKU PENGURUSAN SMACH 2027.pdf</strong> ({TOTAL_PAGES} muka surat)
          </span>
          <div className="flex items-center gap-3">
            <a
              href={pdfViewerUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#0F2547] hover:underline"
            >
              Buka PDF penuh dalam tab baharu
            </a>
            <a
              href={SCHOOL_INFO.pdfPath}
              download={`Buku_Pengurusan_SMACH_${SCHOOL_INFO.year}.pdf`}
              className="font-semibold text-[#9A7418] hover:underline"
            >
              Muat Turun Salinan PDF
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
