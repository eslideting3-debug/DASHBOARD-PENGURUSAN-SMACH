import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Download,
  ExternalLink,
  Layers,
  Loader2,
  Printer,
  Search,
  X,
} from 'lucide-react';
import { SCHOOL_INFO } from '../data/schoolInfo';

interface BukuPengurusanModalProps {
  open: boolean;
  onClose: () => void;
  onOpenCanva?: () => void;
}

interface BookChapter {
  id: string;
  label: string;
  shortLabel: string;
  lines: string[];
}

const NOISE_PATTERNS = [
  /^AI-generated content may be incorrect\.?$/i,
  /^Description automatically generated$/i,
  /^A (person|man|woman|group|screenshot|black and white|collage|diagram|blue and|map|logo|close-up|picture|chart|calendar|table|text|white|yellow|green|red|cartoon|drawing|graphic|sign|building|flag|grid|computer|screen|document|page|poster|banner|circle|square|rectangle|number|letter|list|floor plan)\b/i,
  /^Close-up of\b/i,
  /^Text$/i,
  /^Graphical user interface/i,
  /^Timeline/i,
  /^Chart, /i,
  /^Diagram$/i,
];

function isNoisyAltLine(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed) return false;
  return NOISE_PATTERNS.some((re) => re.test(trimmed));
}

function parseBookChapters(rawText: string): BookChapter[] {
  const rawLines = rawText.replace(/\r\n/g, '\n').split('\n');

  // Locate body BAB 1..BAB 7 headings (occur after the Table of Contents, roughly after line 800)
  const babIndices: Record<number, number> = {};
  for (let i = 780; i < rawLines.length; i++) {
    const trimmed = rawLines[i].trim();
    const match = trimmed.match(/^BAB\s+([1-7])$/);
    if (match) {
      const num = Number(match[1]);
      if (babIndices[num] === undefined) {
        babIndices[num] = i;
      }
    }
  }

  const chapterDefs: { id: string; label: string; shortLabel: string; start: number; end: number }[] = [
    {
      id: 'pendahuluan',
      label: 'Pendahuluan & Isi Kandungan',
      shortLabel: 'Kandungan',
      start: 0,
      end: babIndices[1] ?? rawLines.length,
    },
    {
      id: 'bab-1',
      label: 'Bab 1: Profil Sekolah & EXCO',
      shortLabel: 'Bab 1',
      start: babIndices[1] ?? 0,
      end: babIndices[2] ?? rawLines.length,
    },
    {
      id: 'bab-2',
      label: 'Bab 2: Direktori Staf & Tugas',
      shortLabel: 'Bab 2',
      start: babIndices[2] ?? 0,
      end: babIndices[3] ?? rawLines.length,
    },
    {
      id: 'bab-3',
      label: 'Bab 3: Takwim & Penggal 2026',
      shortLabel: 'Bab 3',
      start: babIndices[3] ?? 0,
      end: babIndices[4] ?? rawLines.length,
    },
    {
      id: 'bab-4',
      label: 'Bab 4: Pengurusan & Pentadbiran',
      shortLabel: 'Bab 4',
      start: babIndices[4] ?? 0,
      end: babIndices[5] ?? rawLines.length,
    },
    {
      id: 'bab-5',
      label: 'Bab 5: Pengurusan Kurikulum',
      shortLabel: 'Bab 5',
      start: babIndices[5] ?? 0,
      end: babIndices[6] ?? rawLines.length,
    },
    {
      id: 'bab-6',
      label: 'Bab 6: Hal Ehwal Murid & Sistem Rumah',
      shortLabel: 'Bab 6',
      start: babIndices[6] ?? 0,
      end: babIndices[7] ?? rawLines.length,
    },
    {
      id: 'bab-7',
      label: 'Bab 7: Pengurusan Kokurikulum',
      shortLabel: 'Bab 7',
      start: babIndices[7] ?? 0,
      end: rawLines.length,
    },
  ];

  return chapterDefs
    .filter((def) => def.end > def.start)
    .map((def) => {
      const cleaned: string[] = [];
      let blankStreak = 0;
      for (let i = def.start; i < def.end; i++) {
        const line = rawLines[i].replace(/\t+/g, '  ').trimEnd();
        const trimmed = line.trim();
        if (isNoisyAltLine(trimmed)) continue;
        // Redact 12-digit IC patterns defensively if ever present in raw text
        const safeLine = line.replace(/\b\d{6}-\d{2}-\d{4}\b/g, '••••••-••-••••');
        if (!trimmed || trimmed === '________________') {
          blankStreak++;
          if (blankStreak <= 1 && cleaned.length > 0) {
            cleaned.push('');
          }
        } else {
          blankStreak = 0;
          cleaned.push(safeLine);
        }
      }
      return {
        id: def.id,
        label: def.label,
        shortLabel: def.shortLabel,
        lines: cleaned,
      };
    });
}

let cachedBookText: string | null = null;

export const BukuPengurusanModal: React.FC<BukuPengurusanModalProps> = ({
  open,
  onClose,
  onOpenCanva,
}) => {
  const [rawText, setRawText] = useState<string | null>(cachedBookText);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeChapterId, setActiveChapterId] = useState<string>('bab-1');
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (!open || rawText !== null) return;
    let cancelled = false;
    setLoading(true);
    setError(null);
    fetch(SCHOOL_INFO.pdfPath)
      .then((res) => {
        if (!res.ok) throw new Error(`Gagal memuatkan dokumen (HTTP ${res.status})`);
        return res.text();
      })
      .then((text) => {
        if (cancelled) return;
        cachedBookText = text;
        setRawText(text);
        setLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : 'Gagal memuatkan Buku Pengurusan 2026.');
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open, rawText]);

  const chapters = useMemo(() => {
    if (!rawText) return [];
    return parseBookChapters(rawText);
  }, [rawText]);

  const activeChapter = useMemo(() => {
    return chapters.find((c) => c.id === activeChapterId) ?? chapters[0] ?? null;
  }, [chapters, activeChapterId]);

  const trimmedQuery = query.trim().toLowerCase();

  const searchResults = useMemo(() => {
    if (!trimmedQuery || chapters.length === 0) return [];
    const results: { chapterId: string; chapterLabel: string; snippet: string; lineIdx: number }[] = [];
    for (const ch of chapters) {
      for (let i = 0; i < ch.lines.length; i++) {
        const line = ch.lines[i];
        if (line.toLowerCase().includes(trimmedQuery)) {
          results.push({
            chapterId: ch.id,
            chapterLabel: ch.shortLabel,
            snippet: line.trim(),
            lineIdx: i,
          });
          if (results.length >= 120) return results;
        }
      }
    }
    return results;
  }, [chapters, trimmedQuery]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-2 sm:p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Buku Pengurusan SMACH 2026"
      onClick={onClose}
    >
      <div
        className="flex h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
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
                Dokumen Rujukan Utama Rasmi · Edisi Kemaskini Terkini 2026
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
              download="Buku_Pengurusan_SMACH_2026.txt"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3 text-xs font-medium text-white transition-colors hover:bg-white/20"
            >
              <Download className="h-3.5 w-3.5 text-[#E5C158]" />
              <span className="hidden sm:inline">Muat Turun</span>
            </a>
            <a
              href={SCHOOL_INFO.pdfPath}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3 text-xs font-medium text-white transition-colors hover:bg-white/20"
            >
              <ExternalLink className="h-3.5 w-3.5 text-[#E5C158]" />
              <span className="hidden md:inline">Buka Sumber</span>
            </a>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3 text-xs font-medium text-white transition-colors hover:bg-white/20"
            >
              <Printer className="h-3.5 w-3.5 text-[#E5C158]" />
              <span className="hidden md:inline">Cetak</span>
            </button>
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

        {/* Search & Chapter Bar */}
        <div className="border-b border-slate-200 bg-slate-50 px-5 py-3 space-y-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari nama guru, jawatankuasa, panitia, takwim atau peranan di dalam Buku Pengurusan 2026..."
              className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-9 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#0F2547] focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Kosongkan carian"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {!trimmedQuery && chapters.length > 0 && (
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
              {chapters.map((ch) => {
                const isActive = activeChapter?.id === ch.id;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => setActiveChapterId(ch.id)}
                    className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                      isActive
                        ? 'bg-[#0F2547] text-white'
                        : 'border border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900'
                    }`}
                  >
                    {ch.shortLabel}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-8">
          {loading && (
            <div className="flex h-64 flex-col items-center justify-center gap-3 text-slate-500">
              <Loader2 className="h-7 w-7 animate-spin text-[#0F2547]" />
              <p className="text-sm font-medium">Memuatkan Buku Pengurusan 2026...</p>
            </div>
          )}

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-800">
              <p className="font-semibold">Tidak dapat memaparkan kandungan secara langsung.</p>
              <p className="mt-1 text-rose-700">{error}</p>
            </div>
          )}

          {!loading && !error && trimmedQuery && (
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Hasil Carian untuk &ldquo;{query.trim()}&rdquo;
                </p>
                <span className="font-mono text-xs font-semibold text-[#0F2547] tabular-nums">
                  {searchResults.length} padanan{searchResults.length >= 120 ? '+' : ''}
                </span>
              </div>

              {searchResults.length === 0 ? (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-8 text-center text-sm text-slate-500">
                  Tiada padanan ditemui di dalam Buku Pengurusan 2026. Cuba kata kunci lain.
                </div>
              ) : (
                <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
                  {searchResults.map((hit, idx) => (
                    <button
                      key={`${hit.chapterId}-${hit.lineIdx}-${idx}`}
                      type="button"
                      onClick={() => {
                        setActiveChapterId(hit.chapterId);
                        setQuery('');
                      }}
                      className="flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-slate-50"
                    >
                      <span className="mt-0.5 shrink-0 rounded bg-[#0F2547]/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#0F2547]">
                        {hit.chapterLabel}
                      </span>
                      <span className="text-sm leading-relaxed text-slate-800 break-words">
                        {hit.snippet}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {!loading && !error && !trimmedQuery && activeChapter && (
            <article className="mx-auto max-w-4xl">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
                <h3 className="font-display text-lg font-bold text-[#0F2547]">
                  {activeChapter.label}
                </h3>
                <span className="font-mono text-xs text-slate-500 tabular-nums">
                  {activeChapter.lines.length} baris kandungan
                </span>
              </div>

              <div className="space-y-1.5 font-sans text-sm leading-relaxed text-slate-800">
                {activeChapter.lines.map((line, idx) => {
                  const trimmed = line.trim();
                  if (!trimmed) {
                    return <div key={idx} className="h-2.5" />;
                  }
                  const isMajorHeading =
                    /^BAB\s+[1-7]$/.test(trimmed) ||
                    /^\d+\.\s+[A-Z0-9\s@()&/,.-]{5,}$/.test(trimmed) ||
                    /^MAJLIS PENGURUSAN/.test(trimmed) ||
                    /^JAWATANKUASA\s+/.test(trimmed);
                  if (isMajorHeading) {
                    return (
                      <h4
                        key={idx}
                        className="mt-5 border-l-4 border-[#C89B2B] bg-slate-50 px-3 py-1.5 font-display text-sm font-bold tracking-tight text-[#0F2547]"
                      >
                        {trimmed}
                      </h4>
                    );
                  }
                  return (
                    <p key={idx} className="whitespace-pre-wrap break-words text-slate-700">
                      {line}
                    </p>
                  );
                })}
              </div>
            </article>
          )}
        </div>
      </div>
    </div>
  );
};
