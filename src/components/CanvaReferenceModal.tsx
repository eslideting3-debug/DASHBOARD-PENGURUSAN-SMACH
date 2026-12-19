import React, { useEffect, useState } from 'react';
import {
  Check,
  ExternalLink,
  Layers,
  Loader2,
  RefreshCw,
  RotateCcw,
  Settings2,
  X,
} from 'lucide-react';
import {
  buildLiveCanvaIframeSrc,
  DEFAULT_CANVA_CONFIG,
  DEFAULT_CANVA_EMBED_URL,
  DEFAULT_CANVA_REF_URL,
  saveCanvaRefConfig,
  triggerCanvaSync,
  useCanvaReference,
  validateCanvaReferenceUrl,
} from '../utils/canvaReferenceStore';
import { syncFromCentralDataHub } from '../utils/centralDataHub';

function formatSyncTime(iso: string | null): string {
  if (!iso) return 'Menunggu segerakan...';
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleTimeString('ms-MY', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  } catch {
    return iso;
  }
}

interface CanvaReferencePanelProps {
  compactHeight?: boolean;
}

export const CanvaReferencePanel: React.FC<CanvaReferencePanelProps> = ({
  compactHeight = false,
}) => {
  const { config, state } = useCanvaReference();
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [urlDraft, setUrlDraft] = useState(config.sourceUrl);
  const [autoSyncDraft, setAutoSyncDraft] = useState(config.autoSyncEnabled);
  const [intervalDraft, setIntervalDraft] = useState(config.syncIntervalMinutes);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    setUrlDraft(config.sourceUrl);
    setAutoSyncDraft(config.autoSyncEnabled);
    setIntervalDraft(config.syncIntervalMinutes);
  }, [config.sourceUrl, config.autoSyncEnabled, config.syncIntervalMinutes]);

  const liveEmbedSrc = buildLiveCanvaIframeSrc(config.embedUrl, state.syncCount);

  useEffect(() => {
    setIframeLoaded(false);
  }, [liveEmbedSrc]);

  const handleSyncNow = async () => {
    setSyncing(true);
    setFeedback(null);
    triggerCanvaSync('manual');
    try {
      await syncFromCentralDataHub();
    } finally {
      setTimeout(() => setSyncing(false), 450);
    }
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateCanvaReferenceUrl(urlDraft);
    if (!check.valid) {
      setFeedback({ type: 'err', text: check.error || 'Pautan Canva tidak sah.' });
      return;
    }

    const nextEmbed = check.embedUrl ?? DEFAULT_CANVA_EMBED_URL;
    saveCanvaRefConfig({
      sourceUrl: check.normalized,
      embedUrl: nextEmbed,
      autoSyncEnabled: autoSyncDraft,
      syncIntervalMinutes: intervalDraft,
    });
    triggerCanvaSync('manual');
    setFeedback({
      type: 'ok',
      text: check.embedUrl
        ? 'Pautan rujukan Canva & tetapan segerakan automatik telah dikemas kini.'
        : 'Pautan Canva disimpan. Paparan langsung menggunakan reka bentuk rasmi SMACH; klik "Buka di Canva" untuk capaian terus.',
    });
  };

  const handleResetDefault = () => {
    saveCanvaRefConfig(DEFAULT_CANVA_CONFIG);
    triggerCanvaSync('manual');
    setUrlDraft(DEFAULT_CANVA_REF_URL);
    setAutoSyncDraft(true);
    setIntervalDraft(2);
    setFeedback({
      type: 'ok',
      text: 'Pautan rujukan Canva dipulihkan kepada pautan rasmi SMACH (canva.link/nysu68khkp0z92t).',
    });
  };

  return (
    <div className="flex h-full flex-col gap-4">
      {/* Control strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <h3 className="font-display text-sm font-bold text-slate-900">
              Rujukan Canva Rasmi SMACH 2026
            </h3>
            <span className="text-xs font-semibold text-emerald-700">
              {config.autoSyncEnabled && config.syncIntervalMinutes > 0
                ? `Auto-Segerak setiap ${config.syncIntervalMinutes} minit`
                : 'Segerakan Manual'}
            </span>
          </div>
          <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
            Kemaskini terakhir: {formatSyncTime(state.lastSyncedAt)} · Sebarang suntingan pada
            Canva akan dimuat semula secara automatik di paparan ini.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleSyncNow}
            disabled={syncing}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0F2547] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#163464] disabled:opacity-60 whitespace-nowrap"
          >
            {syncing ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin text-[#E5C158]" />
            ) : (
              <RefreshCw className="h-3.5 w-3.5 text-[#E5C158]" />
            )}
            <span>Segerak Sekarang</span>
          </button>

          <button
            type="button"
            onClick={() => setShowSettings((prev) => !prev)}
            className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors whitespace-nowrap ${
              showSettings
                ? 'border-[#0F2547] bg-[#0F2547]/5 text-[#0F2547]'
                : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
            }`}
          >
            <Settings2 className="h-3.5 w-3.5" />
            <span>Tetapan</span>
          </button>

          <a
            href={config.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-800 transition-colors hover:border-[#0F2547] hover:text-[#0F2547] whitespace-nowrap"
          >
            <span>Buka di Canva</span>
            <ExternalLink className="h-3.5 w-3.5 text-[#C89B2B]" />
          </a>
        </div>
      </div>

      {/* Optional settings drawer */}
      {showSettings && (
        <form
          onSubmit={handleSaveSettings}
          className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 space-y-3"
        >
          <div>
            <label className="block text-xs font-bold text-slate-800">
              Pautan Sumber Rujukan Canva (HTTPS)
            </label>
            <input
              type="url"
              value={urlDraft}
              onChange={(e) => setUrlDraft(e.target.value)}
              placeholder="https://canva.link/nysu68khkp0z92t"
              className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-white px-3 font-mono text-xs text-slate-800 focus:border-[#0F2547] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="flex items-center gap-2.5 rounded-lg border border-slate-200 bg-white px-3 py-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={autoSyncDraft}
                onChange={(e) => setAutoSyncDraft(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-[#0F2547]"
              />
              <div>
                <div className="text-xs font-bold text-slate-900">
                  Segerakan Automatik Setiap Masa
                </div>
                <div className="text-[11px] text-slate-500">
                  Muat semula berkala & apabila kembali ke tab dashboard
                </div>
              </div>
            </label>

            <div className="rounded-lg border border-slate-200 bg-white px-3 py-2">
              <label className="block text-xs font-bold text-slate-900">
                Kekerapan Muat Semula Canva
              </label>
              <select
                value={intervalDraft}
                onChange={(e) => setIntervalDraft(Number(e.target.value))}
                className="mt-1 h-7 w-full rounded border border-slate-200 bg-white px-2 text-xs font-semibold text-slate-800"
              >
                <option value={1}>Setiap 1 minit</option>
                <option value={2}>Setiap 2 minit (Disyorkan)</option>
                <option value={5}>Setiap 5 minit</option>
                <option value={10}>Setiap 10 minit</option>
                <option value={0}>Manual sahaja</option>
              </select>
            </div>
          </div>

          {feedback && (
            <div
              className={`rounded-lg border px-3 py-2 text-xs font-medium ${
                feedback.type === 'ok'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                  : 'border-rose-200 bg-rose-50 text-rose-900'
              }`}
            >
              {feedback.text}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={handleResetDefault}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Pulihkan Pautan Asal</span>
            </button>
            <button
              type="submit"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#0F2547] px-3.5 text-xs font-semibold text-white hover:bg-[#163464]"
            >
              <Check className="h-3.5 w-3.5 text-[#E5C158]" />
              <span>Simpan & Segerak</span>
            </button>
          </div>
        </form>
      )}

      {/* Live Canva Embed Frame */}
      <div
        className={`relative flex-1 overflow-hidden rounded-xl border border-slate-200 bg-slate-100 ${
          compactHeight ? 'min-h-[600px]' : 'min-h-[520px]'
        }`}
      >
        {!iframeLoaded && (
          <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-2.5 bg-slate-50/90 text-slate-600">
            <Loader2 className="h-6 w-6 animate-spin text-[#0F2547]" />
            <p className="text-xs font-medium">Memuatkan paparan langsung Canva SMACH 2026...</p>
          </div>
        )}
        <iframe
          key={`${config.embedUrl}-${state.syncCount}`}
          src={liveEmbedSrc}
          title="Rujukan Canva Rasmi SMACH 2026"
          onLoad={() => setIframeLoaded(true)}
          allowFullScreen
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
          className="h-full min-h-[560px] w-full border-0 bg-white"
        />
      </div>
    </div>
  );
};

interface CanvaReferenceModalProps {
  open: boolean;
  onClose: () => void;
}

export const CanvaReferenceModal: React.FC<CanvaReferenceModalProps> = ({ open, onClose }) => {
  const { config } = useCanvaReference();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-2 sm:p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Rujukan Canva SMACH 2026"
      onClick={onClose}
    >
      <div
        className="flex h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-[#F8FAFC] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-[#0F2547] px-5 py-4 text-white">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-[#E5C158]">
              <Layers className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display truncate text-base font-bold text-white sm:text-lg">
                Rujukan Canva Rasmi SMACH 2026
              </h2>
              <p className="truncate font-mono text-[11px] text-slate-300">{config.sourceUrl}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Rujukan Canva"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-slate-200 transition-colors hover:bg-white/20 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          <CanvaReferencePanel />
        </div>
      </div>
    </div>
  );
};
