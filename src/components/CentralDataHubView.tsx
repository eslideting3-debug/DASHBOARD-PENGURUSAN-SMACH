import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  Check,
  CheckCircle2,
  Clipboard,
  Database,
  Download,
  ExternalLink,
  FileSpreadsheet,
  FolderSync,
  Layers,
  Loader2,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Send,
  Settings2,
  ShieldCheck,
  Table2,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  clearCentralHubSnapshot,
  DEFAULT_CENTRAL_HUB_URL,
  importCentralHubFile,
  RECOMMENDED_APPS_SCRIPT_BRIDGE,
  saveCentralHubConfig,
  submitRecordToCentralHub,
  syncFromCentralDataHub,
  useCentralDataHub,
  validateCentralHubUrl,
} from '../utils/centralDataHub';
import { isSafeHttpUrl } from '../utils/examFileStore';
import { triggerCanvaSync, useCanvaReference } from '../utils/canvaReferenceStore';
import { syncCommitteesFromLinkedFile } from '../utils/committeeFileSync';
import { CanvaReferencePanel } from './CanvaReferenceModal';

type HubSubTab = 'analitik' | 'canva' | 'hantar' | 'konfigurasi';

interface CentralDataHubViewProps {
  activeSubTab: string;
  onChangeSubTab: (tab: string) => void;
}

const HUB_TABS: { id: HubSubTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'analitik', label: 'Analitik & Rekod Berpusat', icon: BarChart3 },
  { id: 'canva', label: 'Rujukan Canva 2026 (Live)', icon: Layers },
  { id: 'hantar', label: 'Hantar Rekod ke Hub', icon: Send },
  { id: 'konfigurasi', label: 'Konfigurasi & Skrip Apps Script', icon: Settings2 },
];

const INTEGRATED_DASHBOARD_MODULES = [
  { name: 'Direktori Guru & AKP', sliceKey: 'staff_guru / staff_akp', unit: 'Pentadbiran' },
  { name: 'Enrolmen Murid & Kelas', sliceKey: 'enrolmen_murid / guru_kelas', unit: 'Hal Ehwal Murid' },
  { name: 'Jawatankuasa 4 Komponen', sliceKey: 'committees_*', unit: 'Semua Unit' },
  { name: 'Takwim & Guru Bertugas', sliceKey: 'takwim_events / weekly_duty', unit: 'Pentadbiran' },
  { name: 'Unit Kokurikulum & Perjumpaan', sliceKey: 'unit_kokurikulum', unit: 'Kokurikulum' },
  { name: 'PCG Panitia & Analisis Peperiksaan', sliceKey: 'pcg_panitia / examEntries', unit: 'Kurikulum' },
];

function formatDateTimeMy(iso: string | null | undefined): string {
  if (!iso) return 'Belum disegerak';
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleString('ms-MY', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export const CentralDataHubView: React.FC<CentralDataHubViewProps> = ({
  activeSubTab,
  onChangeSubTab,
}) => {
  const currentTab: HubSubTab = HUB_TABS.some((t) => t.id === activeSubTab)
    ? (activeSubTab as HubSubTab)
    : 'analitik';

  const { config, snapshot } = useCentralDataHub();
  const { config: canvaConfig } = useCanvaReference();

  const [selectedTableId, setSelectedTableId] = useState<string>('all');
  const [unitFilter, setUnitFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [importFeedback, setImportFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [importing, setImporting] = useState(false);

  // Config form state
  const [urlDraft, setUrlDraft] = useState<string>(config.endpointUrl);
  const [autoSyncDraft, setAutoSyncDraft] = useState<boolean>(config.autoSyncEnabled);
  const [intervalDraft, setIntervalDraft] = useState<number>(config.syncIntervalMinutes);
  const [pushDraft, setPushDraft] = useState<boolean>(config.pushEditsToHub);
  const [configMessage, setConfigMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [copiedBridge, setCopiedBridge] = useState(false);

  // Submit new record form state
  const [recSheet, setRecSheet] = useState<string>('Rekod_Pelbagai_Unit');
  const [recUnit, setRecUnit] = useState<string>('Kurikulum');
  const [recTajuk, setRecTajuk] = useState<string>('');
  const [recPegawai, setRecPegawai] = useState<string>('');
  const [recTarikh, setRecTarikh] = useState<string>(() => new Date().toISOString().slice(0, 10));
  const [recStatus, setRecStatus] = useState<string>('Selesai');
  const [recPautan, setRecPautan] = useState<string>('');
  const [recCatatan, setRecCatatan] = useState<string>('');
  const [submittingRec, setSubmittingRec] = useState(false);
  const [submitFeedback, setSubmitFeedback] = useState<{ type: 'ok' | 'warn' | 'err'; text: string } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const isSyncing = snapshot.status === 'syncing';

  const handleManualSync = async () => {
    setImportFeedback(null);
    triggerCanvaSync('manual');
    void syncCommitteesFromLinkedFile({ forceApply: true });
    await syncFromCentralDataHub();
  };

  const handleFileImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImporting(true);
    setImportFeedback(null);
    try {
      const result = await importCentralHubFile(file);
      setImportFeedback({
        type: 'ok',
        text: `Berjaya mengimport ${result.totalRecords} rekod (${result.tables.length} helaian) daripada fail "${file.name}".`,
      });
      setSelectedTableId('all');
      if (currentTab !== 'analitik') onChangeSubTab('analitik');
    } catch {
      setImportFeedback({
        type: 'err',
        text: 'Fail tidak dapat dibaca. Pastikan format fail ialah .xlsx, .xls, .csv atau .json yang sah.',
      });
    } finally {
      setImporting(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateCentralHubUrl(urlDraft);
    if (!check.valid) {
      setConfigMessage({ type: 'err', text: check.error || 'Pautan URL tidak sah.' });
      return;
    }
    const nextConfig = {
      endpointUrl: check.normalized,
      autoSyncEnabled: autoSyncDraft,
      syncIntervalMinutes: intervalDraft,
      pushEditsToHub: pushDraft,
    };
    saveCentralHubConfig(nextConfig);
    setUrlDraft(check.normalized);
    setConfigMessage({
      type: 'ok',
      text: 'Konfigurasi pangkalan data berjaya disimpan. Memulakan penyegerakan terus...',
    });
    await syncFromCentralDataHub({ customUrl: check.normalized });
  };

  const handleResetDefaultUrl = () => {
    setUrlDraft(DEFAULT_CENTRAL_HUB_URL);
    setAutoSyncDraft(true);
    setIntervalDraft(5);
    setPushDraft(true);
    saveCentralHubConfig({
      endpointUrl: DEFAULT_CENTRAL_HUB_URL,
      autoSyncEnabled: true,
      syncIntervalMinutes: 5,
      pushEditsToHub: true,
    });
    setConfigMessage({
      type: 'ok',
      text: 'Pautan rasmi SMACH Central Data Hub dipulihkan kepada tetapan asal.',
    });
  };

  const handleCopyBridgeCode = async () => {
    try {
      await navigator.clipboard.writeText(RECOMMENDED_APPS_SCRIPT_BRIDGE);
      setCopiedBridge(true);
      setTimeout(() => setCopiedBridge(false), 2400);
    } catch {
      setCopiedBridge(false);
    }
  };

  const handleSubmitRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitFeedback(null);

    if (!recTajuk.trim() || !recPegawai.trim()) {
      setSubmitFeedback({
        type: 'err',
        text: 'Sila lengkapkan sekurang-kurangnya Tajuk/Perkara dan Nama Pegawai/Pihak.',
      });
      return;
    }

    const trimmedUrl = recPautan.trim();
    if (trimmedUrl && !isSafeHttpUrl(trimmedUrl)) {
      setSubmitFeedback({
        type: 'err',
        text: 'Pautan dokumen mesti bermula dengan https:// atau http:// yang sah.',
      });
      return;
    }

    setSubmittingRec(true);
    try {
      const res = await submitRecordToCentralHub(recSheet.trim() || 'Rekod_Pelbagai_Unit', {
        Unit: recUnit,
        Tajuk: recTajuk.trim(),
        Pegawai: recPegawai.trim(),
        Tarikh: recTarikh || new Date().toISOString().slice(0, 10),
        Status: recStatus,
        Pautan: trimmedUrl,
        Catatan: recCatatan.trim(),
      });

      setSubmitFeedback({
        type: res.syncedRemote ? 'ok' : 'warn',
        text: res.message,
      });
      setRecTajuk('');
      setRecPautan('');
      setRecCatatan('');
    } finally {
      setSubmittingRec(false);
    }
  };

  // Filtered tables & flattened rows for explorer
  const activeTables = useMemo(() => {
    return snapshot.tables.filter((t) => {
      if (selectedTableId !== 'all' && t.id !== selectedTableId) return false;
      if (unitFilter !== 'all' && t.unit !== unitFilter) return false;
      return true;
    });
  }, [snapshot.tables, selectedTableId, unitFilter]);

  const activeTableForColumns = useMemo(() => {
    if (selectedTableId !== 'all') {
      return snapshot.tables.find((t) => t.id === selectedTableId) ?? null;
    }
    return activeTables.length === 1 ? activeTables[0] : null;
  }, [snapshot.tables, selectedTableId, activeTables]);

  const unifiedColumns = useMemo(() => {
    if (activeTableForColumns) {
      return activeTableForColumns.columns.slice(0, 10);
    }
    const cols = new Set<string>(['Helaian', 'Unit']);
    for (const t of activeTables) {
      for (const c of t.columns.slice(0, 6)) {
        cols.add(c);
      }
      if (cols.size >= 9) break;
    }
    return Array.from(cols);
  }, [activeTableForColumns, activeTables]);

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const out: { key: string; tableName: string; unit: string; data: Record<string, string> }[] = [];

    for (const table of activeTables) {
      for (let i = 0; i < table.rows.length; i += 1) {
        const row = table.rows[i];
        if (q) {
          const hay = `${table.name} ${table.unit} ${Object.values(row).join(' ')}`.toLowerCase();
          if (!hay.includes(q)) continue;
        }
        out.push({
          key: `${table.id}-${i}`,
          tableName: table.name,
          unit: table.unit,
          data: row,
        });
        if (out.length >= 400) break;
      }
      if (out.length >= 400) break;
    }
    return out;
  }, [activeTables, searchQuery]);

  const chartData = useMemo(() => {
    const items = snapshot.tables.slice(0, 12).map((t) => ({
      id: t.id,
      name: t.name,
      unit: t.unit,
      rekod: t.rows.length,
    }));
    const maxVal = items.reduce((m, item) => Math.max(m, item.rekod), 1);
    return items.map((item) => ({
      ...item,
      pct: Math.max(4, Math.round((item.rekod / maxVal) * 100)),
    }));
  }, [snapshot.tables]);

  const handleExportCsv = () => {
    if (filteredRows.length === 0) return;
    const headers = activeTableForColumns
      ? unifiedColumns
      : ['Helaian', 'Unit', ...unifiedColumns.filter((c) => c !== 'Helaian' && c !== 'Unit')];

    const escapeCsv = (val: string) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const lines = [headers.map(escapeCsv).join(',')];
    for (const r of filteredRows) {
      const cells = headers.map((h) => {
        if (h === 'Helaian') return r.tableName;
        if (h === 'Unit') return r.unit;
        return r.data[h] ?? '';
      });
      lines.push(cells.map(escapeCsv).join(','));
    }

    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `SMACH_Central_Data_Hub_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 3000);
  };

  const statusTone =
    snapshot.status === 'connected'
      ? 'text-emerald-700'
      : snapshot.status === 'auth-required' || snapshot.status === 'html-only'
        ? 'text-amber-700'
        : snapshot.status === 'error'
          ? 'text-red-700'
          : 'text-slate-600';

  const statusLabel =
    snapshot.status === 'connected'
      ? snapshot.sourceMode === 'live-api'
        ? 'Disegerak Secara Langsung'
        : 'Data Diimport Daripada Hub'
      : snapshot.status === 'syncing'
        ? 'Sedang Menyegerak...'
        : snapshot.status === 'auth-required'
          ? 'Perlu Akses Terbuka Apps Script (DELIMa)'
          : snapshot.status === 'html-only'
            ? 'Perlu Output JSON (?format=json)'
            : snapshot.status === 'error'
              ? 'Ralat Sambungan'
              : 'Sedia Disegerak';

  return (
    <div className="space-y-6">
      {/* Hidden file input for Hub export import */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".json,.xlsx,.xls,.csv"
        onChange={handleFileImport}
        className="hidden"
      />

      {/* Executive Hero Banner */}
      <section className="rounded-xl border border-slate-200 bg-[#0F2547] p-5 text-white sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold tracking-wider text-[#E5C158] uppercase">
              <span>Pangkalan Data Utama Dashboard SMACH</span>
              <span aria-hidden="true" className="text-white/30">
                ·
              </span>
              <span className="text-slate-300 normal-case">
                {config.autoSyncEnabled && config.syncIntervalMinutes > 0
                  ? `Auto-Segerak setiap ${config.syncIntervalMinutes} minit`
                  : 'Segerakan Manual'}
              </span>
            </div>
            <h1 className="font-display mt-1 text-xl font-bold tracking-tight text-white sm:text-2xl">
              SMACH CENTRAL DATA HUB
            </h1>
            <p className="mt-1 max-w-3xl text-xs leading-relaxed text-slate-300 sm:text-sm">
              Hab pengkalan data berpusat untuk menyegerak, merujuk, menganalisis dan memaparkan
              maklumat yang direkodkan oleh pelbagai unit serta pihak pengurusan SM Sains Machang
              secara automatik.
            </p>
            <div className="mt-2.5 truncate font-mono text-[11px] text-slate-400">
              {config.endpointUrl}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleManualSync}
              disabled={isSyncing}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#C89B2B] px-4 text-xs font-bold text-[#0B1930] transition-colors hover:bg-[#E5C158] disabled:opacity-60 whitespace-nowrap"
            >
              {isSyncing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <RefreshCw className="h-4 w-4" />
              )}
              <span>{isSyncing ? 'Menyegerak...' : 'Segerak Sekarang'}</span>
            </button>

            <a
              href={canvaConfig.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-white/20 bg-white/10 px-4 text-xs font-semibold text-white transition-colors hover:bg-white/20 whitespace-nowrap"
            >
              <Layers className="h-3.5 w-3.5 text-[#E5C158]" />
              <span>Buka Canva</span>
            </a>

            <a
              href={config.endpointUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-white/20 bg-white/10 px-4 text-xs font-semibold text-white transition-colors hover:bg-white/20 whitespace-nowrap"
            >
              <span>Buka Portal Data Hub</span>
              <ExternalLink className="h-3.5 w-3.5 text-[#E5C158]" />
            </a>
          </div>
        </div>
      </section>

      {/* Sub-tab Navigation */}
      <div className="no-print flex items-center gap-1.5 overflow-x-auto rounded-xl border border-slate-200 bg-white p-1.5">
        {HUB_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = currentTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChangeSubTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-[#0F2547] text-white'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Feedback toast for imports */}
      {importFeedback && (
        <div
          className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-xs font-medium ${
            importFeedback.type === 'ok'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
              : 'border-red-200 bg-red-50 text-red-900'
          }`}
        >
          <span className="flex items-center gap-2">
            {importFeedback.type === 'ok' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
            ) : (
              <AlertTriangle className="h-4 w-4 shrink-0 text-red-700" />
            )}
            <span>{importFeedback.text}</span>
          </span>
          <button
            type="button"
            onClick={() => setImportFeedback(null)}
            className="text-xs font-semibold underline"
          >
            Tutup
          </button>
        </div>
      )}

      {/* TAB 1: ANALITIK & REKOD BERPUSAT */}
      {currentTab === 'analitik' && (
        <div className="space-y-6">
          {/* 4-Card KPI Strip */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="text-xs font-medium text-slate-500">Status Pangkalan Data</div>
              <div className={`mt-1.5 font-display text-base font-bold ${statusTone}`}>
                {statusLabel}
              </div>
              <div className="mt-1 text-[11px] text-slate-500 tabular-nums">
                Kemaskini: {formatDateTimeMy(snapshot.lastSyncedAt)}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="text-xs font-medium text-slate-500">Jumlah Rekod Disegerak</div>
              <div className="mt-1 font-display text-2xl font-bold text-[#0F2547] tabular-nums">
                {snapshot.totalRecords.toLocaleString('ms-MY')}
              </div>
              <div className="mt-1 text-[11px] text-slate-500 tabular-nums">
                {snapshot.hydratedSliceKeys.length > 0
                  ? `${snapshot.hydratedSliceKeys.length} modul dashboard dikemaskini`
                  : 'Menyokong semua unit & jadual'}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="text-xs font-medium text-slate-500">Helaian / Jadual Aktif</div>
              <div className="mt-1 font-display text-2xl font-bold text-[#0F2547] tabular-nums">
                {snapshot.tables.length}
              </div>
              <div className="mt-1 truncate text-[11px] text-slate-500">
                {snapshot.units.length > 0
                  ? snapshot.units.slice(0, 3).join(' · ')
                  : 'Kurikulum · HEM · Koku · Pentadbiran'}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="text-xs font-medium text-slate-500">Pihak / Pegawai Penyumbang</div>
              <div className="mt-1 font-display text-2xl font-bold text-[#0F2547] tabular-nums">
                {snapshot.contributors.length}
              </div>
              <div className="mt-1 truncate text-[11px] text-slate-500">
                {snapshot.contributors.length > 0
                  ? snapshot.contributors.slice(0, 2).join(', ')
                  : 'Dikesan secara automatik daripada rekod'}
              </div>
            </div>
          </div>

          {/* Honest Actionable Access Notice when DELIMa Login Gate or HTML-only is detected */}
          {(snapshot.status === 'auth-required' ||
            snapshot.status === 'html-only' ||
            snapshot.status === 'error') && (
            <section className="rounded-xl border border-amber-200 bg-amber-50/70 p-5">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
                  <div className="space-y-1.5">
                    <h2 className="font-display text-sm font-bold text-slate-900">
                      {snapshot.status === 'auth-required'
                        ? 'Akses Automatik Memerlukan Tetapan "Anyone" Pada Apps Script (DELIMa)'
                        : snapshot.status === 'html-only'
                          ? 'Apps Script Perlu Menyediakan Output JSON (?format=json)'
                          : 'Sambungan Automatik Tidak Berjaya Dicapai'}
                    </h2>
                    <p className="text-xs leading-relaxed text-slate-700">
                      {snapshot.statusMessage}
                    </p>
                    <p className="text-xs text-slate-600">
                      Sementara menunggu pentadbir mengaktifkan akses terbuka JSON pada Apps Script,
                      anda boleh membuka portal SMACH Central Data Hub secara terus atau mengimport
                      fail eksport (.xlsx / .csv / .json) untuk paparan analitik serta-merta.
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onChangeSubTab('konfigurasi')}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0F2547] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#163464] whitespace-nowrap"
                  >
                    <Settings2 className="h-3.5 w-3.5 text-[#E5C158]" />
                    <span>Panduan & Skrip JSON</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={importing}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 text-xs font-semibold text-slate-800 transition-colors hover:border-[#0F2547] hover:text-[#0F2547] whitespace-nowrap"
                  >
                    {importing ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Upload className="h-3.5 w-3.5 text-[#C89B2B]" />
                    )}
                    <span>Import Eksport Hub (.xlsx/.json)</span>
                  </button>
                </div>
              </div>
            </section>
          )}

          {/* Chart & Table Analytics when synced data exists */}
          {snapshot.tables.length > 0 ? (
            <>
              {/* Bar Chart: Taburan Rekod Mengikut Helaian / Unit */}
              <section className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex flex-col gap-2 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 className="font-display text-base font-bold text-slate-900">
                      Analisis Taburan Rekod Mengikut Helaian & Unit
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Ringkasan bilangan rekod yang disimpan oleh pelbagai pihak dalam SMACH Central Data Hub
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:border-[#0F2547] hover:text-[#0F2547]"
                    >
                      <Upload className="h-3.5 w-3.5 text-[#C89B2B]" />
                      <span>Import Fail</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleExportCsv}
                      disabled={filteredRows.length === 0}
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:border-[#0F2547] hover:text-[#0F2547] disabled:opacity-50"
                    >
                      <Download className="h-3.5 w-3.5 text-[#0F2547]" />
                      <span>Eksport CSV</span>
                    </button>
                  </div>
                </div>

                <div className="mt-4 space-y-3">
                  {chartData.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() =>
                        setSelectedTableId((prev) => (prev === item.id ? 'all' : item.id))
                      }
                      className={`block w-full rounded-lg border p-3 text-left transition-colors ${
                        selectedTableId === item.id
                          ? 'border-[#0F2547] bg-slate-50'
                          : 'border-slate-100 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <div className="min-w-0">
                          <span className="font-semibold text-slate-900">{item.name}</span>
                          <span className="ml-2 text-[11px] text-slate-500">{item.unit}</span>
                        </div>
                        <span className="shrink-0 font-mono font-bold text-[#0F2547] tabular-nums">
                          {item.rekod.toLocaleString('ms-MY')} rekod
                        </span>
                      </div>
                      <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-[#0F2547] transition-all"
                          style={{ width: `${item.pct}%` }}
                        />
                      </div>
                    </button>
                  ))}
                </div>
              </section>

              {/* Multi-Party Searchable Data Explorer */}
              <section className="rounded-xl border border-slate-200 bg-white">
                <div className="flex flex-col gap-3 border-b border-slate-200 p-4 lg:flex-row lg:items-center lg:justify-between">
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={selectedTableId}
                      onChange={(e) => setSelectedTableId(e.target.value)}
                      aria-label="Pilih helaian data"
                      className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-800 focus:border-[#0F2547] focus:outline-none"
                    >
                      <option value="all">Semua Helaian ({snapshot.tables.length})</option>
                      {snapshot.tables.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name} ({t.rows.length})
                        </option>
                      ))}
                    </select>

                    <select
                      value={unitFilter}
                      onChange={(e) => setUnitFilter(e.target.value)}
                      aria-label="Tapis mengikut unit"
                      className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-800 focus:border-[#0F2547] focus:outline-none"
                    >
                      <option value="all">Semua Unit</option>
                      {snapshot.units.map((u) => (
                        <option key={u} value={u}>
                          {u}
                        </option>
                      ))}
                    </select>

                    <span className="text-xs text-slate-500 tabular-nums">
                      Paparan {filteredRows.length} rekod
                    </span>
                  </div>

                  <div className="relative w-full lg:w-72">
                    <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Cari pegawai, tajuk, unit, catatan..."
                      className="h-9 w-full rounded-lg border border-slate-200 bg-white pr-3 pl-9 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#0F2547] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
                    <thead className="bg-slate-50">
                      <tr>
                        <th className="px-4 py-3 font-semibold text-slate-600 uppercase tracking-wider w-12">
                          Bil
                        </th>
                        {unifiedColumns.map((col) => (
                          <th
                            key={col}
                            className="px-4 py-3 font-semibold text-slate-600 uppercase tracking-wider whitespace-nowrap"
                          >
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                      {filteredRows.length === 0 ? (
                        <tr>
                          <td
                            colSpan={unifiedColumns.length + 1}
                            className="px-4 py-10 text-center text-sm text-slate-500"
                          >
                            Tiada rekod sepadan dengan penapis carian anda.
                          </td>
                        </tr>
                      ) : (
                        filteredRows.map((row, idx) => (
                          <tr key={row.key} className="hover:bg-slate-50/70">
                            <td className="px-4 py-3 font-mono text-slate-400 tabular-nums">
                              {idx + 1}
                            </td>
                            {unifiedColumns.map((col) => {
                              const rawVal =
                                !activeTableForColumns && col === 'Helaian'
                                  ? row.tableName
                                  : !activeTableForColumns && col === 'Unit'
                                    ? row.unit
                                    : row.data[col] ?? '';
                              const isUrl = rawVal ? isSafeHttpUrl(rawVal) : false;
                              return (
                                <td
                                  key={col}
                                  className="max-w-[260px] truncate px-4 py-3 text-slate-800"
                                  title={rawVal}
                                >
                                  {isUrl ? (
                                    <a
                                      href={rawVal}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1 font-semibold text-[#0F2547] underline hover:text-[#C89B2B]"
                                    >
                                      <span>Buka Pautan</span>
                                      <ExternalLink className="h-3 w-3 shrink-0" />
                                    </a>
                                  ) : (
                                    rawVal || <span className="text-slate-300">—</span>
                                  )}
                                </td>
                              );
                            })}
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          ) : (
            /* Clean Empty State showing exact modules wired to Central Data Hub */
            <section className="rounded-xl border border-slate-200 bg-white p-6">
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between border-b border-slate-100 pb-5">
                <div className="flex items-start gap-3.5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0F2547] text-[#E5C158]">
                    <Database className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="font-display text-base font-bold text-slate-900">
                      Integrasi Pangkalan Data Berpusat Sedia Beroperasi
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      Sebaik sahaja SMACH Central Data Hub memulangkan data JSON atau fail eksport
                      dimuat naik, semua rekod pelbagai unit akan dianalisis dan disegerakkan ke
                      modul-modul dashboard berikut secara automatik:
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={importing}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 hover:border-[#0F2547] hover:text-[#0F2547]"
                  >
                    <FileSpreadsheet className="h-4 w-4 text-[#C89B2B]" />
                    <span>Import Fail Hub (.xlsx/.csv/.json)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeSubTab('hantar')}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0F2547] px-3.5 text-xs font-semibold text-white hover:bg-[#163464]"
                  >
                    <Plus className="h-4 w-4 text-[#E5C158]" />
                    <span>Rekod Data Baharu</span>
                  </button>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {INTEGRATED_DASHBOARD_MODULES.map((mod) => (
                  <div
                    key={mod.name}
                    className="rounded-lg border border-slate-200 bg-slate-50/60 p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-900">{mod.name}</span>
                      <span className="text-[11px] font-semibold text-[#C89B2B]">{mod.unit}</span>
                    </div>
                    <div className="mt-1 font-mono text-[11px] text-slate-500">{mod.sliceKey}</div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {/* TAB 2: HANTAR REKOD BAHARU KE DATA HUB */}
      {currentTab === 'hantar' && (
        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="font-display text-base font-bold text-slate-900">
              Hantar Rekod Baharu Terus ke SMACH Central Data Hub
            </h2>
            <p className="mt-1 text-xs text-slate-600">
              Pelbagai unit dan penyelaras boleh merekodkan maklumat, laporan atau pautan fail terus
              daripada dashboard untuk simpanan dan analisis berpusat.
            </p>
          </div>

          <form onSubmit={handleSubmitRecord} className="mt-5 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Nama Helaian / Jadual Sasaran
                </label>
                <input
                  type="text"
                  value={recSheet}
                  onChange={(e) => setRecSheet(e.target.value)}
                  placeholder="cth: Rekod_Kurikulum"
                  className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-[#0F2547] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Unit / Komponen
                </label>
                <select
                  value={recUnit}
                  onChange={(e) => setRecUnit(e.target.value)}
                  className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-[#0F2547] focus:outline-none"
                >
                  <option value="Pentadbiran">Pentadbiran</option>
                  <option value="Kurikulum">Kurikulum</option>
                  <option value="Hal Ehwal Murid">Hal Ehwal Murid</option>
                  <option value="Kokurikulum">Kokurikulum</option>
                  <option value="Unit Peperiksaan">Unit Peperiksaan</option>
                  <option value="Umum / Rentas Unit">Umum / Rentas Unit</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">Tarikh Rekod</label>
                <input
                  type="date"
                  value={recTarikh}
                  onChange={(e) => setRecTarikh(e.target.value)}
                  className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-[#0F2547] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700">
                  Tajuk / Perkara Maklumat
                </label>
                <input
                  type="text"
                  required
                  value={recTajuk}
                  onChange={(e) => setRecTajuk(e.target.value)}
                  placeholder="cth: Laporan Analisis Intervensi Matematik Tingkatan 5"
                  className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-[#0F2547] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Nama Pegawai / Pihak Penyumbang
                </label>
                <input
                  type="text"
                  required
                  value={recPegawai}
                  onChange={(e) => setRecPegawai(e.target.value)}
                  placeholder="cth: Ketua Panitia Matematik"
                  className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-[#0F2547] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">Status</label>
                <select
                  value={recStatus}
                  onChange={(e) => setRecStatus(e.target.value)}
                  className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-[#0F2547] focus:outline-none"
                >
                  <option value="Selesai">Selesai</option>
                  <option value="Dalam Tindakan">Dalam Tindakan</option>
                  <option value="Untuk Semakan Pentadbir">Untuk Semakan Pentadbir</option>
                  <option value="Dikemaskini">Dikemaskini</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700">
                  Pautan Fail / Google Drive / Sheets (Pilihan)
                </label>
                <input
                  type="url"
                  value={recPautan}
                  onChange={(e) => setRecPautan(e.target.value)}
                  placeholder="https://drive.google.com/..."
                  className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-3 font-mono text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2 lg:col-span-3">
                <label className="block text-xs font-semibold text-slate-700">
                  Catatan / Ringkasan Data
                </label>
                <textarea
                  rows={3}
                  value={recCatatan}
                  onChange={(e) => setRecCatatan(e.target.value)}
                  placeholder="Masukkan butiran ringkas, metrik utama atau tindakan susulan..."
                  className="mt-1 w-full rounded-lg border border-slate-200 p-3 text-sm text-slate-900 focus:border-[#0F2547] focus:outline-none"
                />
              </div>
            </div>

            {submitFeedback && (
              <div
                className={`rounded-lg border px-4 py-3 text-xs font-medium ${
                  submitFeedback.type === 'ok'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                    : submitFeedback.type === 'warn'
                      ? 'border-amber-200 bg-amber-50 text-amber-900'
                      : 'border-red-200 bg-red-50 text-red-900'
                }`}
              >
                {submitFeedback.text}
              </div>
            )}

            <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => onChangeSubTab('analitik')}
                className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Lihat Rekod Berpusat
              </button>
              <button
                type="submit"
                disabled={submittingRec}
                className="inline-flex items-center gap-2 rounded-lg bg-[#0F2547] px-5 py-2 text-xs font-semibold text-white hover:bg-[#163464] disabled:opacity-60"
              >
                {submittingRec ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-3.5 w-3.5 text-[#E5C158]" />
                )}
                <span>Simpan & Hantar ke Data Hub</span>
              </button>
            </div>
          </form>
        </section>
      )}

      {/* TAB 3: KONFIGURASI & SKRIP APPS SCRIPT */}
      {currentTab === 'konfigurasi' && (
        <div className="space-y-6">
          <section className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <h2 className="font-display text-base font-bold text-slate-900">
                  Tetapan Pautan & Penyegerakan Pangkalan Data Utama
                </h2>
                <p className="mt-1 text-xs text-slate-600">
                  Hanya pautan HTTPS rasmi Google Apps Script (script.google.com) dibenarkan bagi
                  menjamin keselamatan data sekolah.
                </p>
              </div>
              <ShieldCheck className="h-5 w-5 shrink-0 text-[#0F2547]" />
            </div>

            <form onSubmit={handleSaveConfig} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  URL Web App SMACH Central Data Hub (/exec)
                </label>
                <input
                  type="url"
                  value={urlDraft}
                  onChange={(e) => setUrlDraft(e.target.value)}
                  className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 font-mono text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <label className="flex items-center gap-3 rounded-lg border border-slate-200 p-3.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={autoSyncDraft}
                    onChange={(e) => setAutoSyncDraft(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-[#0F2547]"
                  />
                  <div>
                    <div className="text-xs font-bold text-slate-900">Auto-Segerak Automatik</div>
                    <div className="text-[11px] text-slate-500">
                      Tarik data terkini semasa buka dashboard
                    </div>
                  </div>
                </label>

                <div className="rounded-lg border border-slate-200 p-3.5">
                  <label className="block text-xs font-bold text-slate-900">
                    Kekerapan Segerakan
                  </label>
                  <select
                    value={intervalDraft}
                    onChange={(e) => setIntervalDraft(Number(e.target.value))}
                    className="mt-1.5 h-8 w-full rounded-md border border-slate-200 bg-white px-2 text-xs font-semibold text-slate-800"
                  >
                    <option value={2}>Setiap 2 minit</option>
                    <option value={5}>Setiap 5 minit (Disyorkan)</option>
                    <option value={10}>Setiap 10 minit</option>
                    <option value={0}>Manual sahaja</option>
                  </select>
                </div>

                <label className="flex items-center gap-3 rounded-lg border border-slate-200 p-3.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pushDraft}
                    onChange={(e) => setPushDraft(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-[#0F2547]"
                  />
                  <div>
                    <div className="text-xs font-bold text-slate-900">Segerak Dua Hala (Push)</div>
                    <div className="text-[11px] text-slate-500">
                      Hantar suntingan dashboard ke Data Hub
                    </div>
                  </div>
                </label>
              </div>

              {configMessage && (
                <div
                  className={`rounded-lg border px-4 py-2.5 text-xs font-medium ${
                    configMessage.type === 'ok'
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                      : 'border-red-200 bg-red-50 text-red-900'
                  }`}
                >
                  {configMessage.text}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleResetDefaultUrl}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Pulihkan URL Rasmi SMACH</span>
                  </button>
                  {snapshot.tables.length > 0 && (
                    <button
                      type="button"
                      onClick={() => clearCentralHubSnapshot()}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Kosongkan Cache Tempatan</span>
                    </button>
                  )}
                </div>

                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F2547] px-4 py-2 text-xs font-semibold text-white hover:bg-[#163464]"
                >
                  <FolderSync className="h-3.5 w-3.5 text-[#E5C158]" />
                  <span>Simpan & Segerak</span>
                </button>
              </div>
            </form>
          </section>

          {/* 3-Step Guide + Copyable Apps Script JSON Bridge */}
          <section className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-display text-base font-bold text-slate-900">
                  Panduan Mengaktifkan Segerakan Automatik Masa Nyata (Apps Script)
                </h2>
                <p className="mt-1 text-xs text-slate-600">
                  Ikuti 3 langkah ringkas ini dalam projek Google Apps Script SMACH Central Data
                  Hub supaya dashboard dapat menarik semua helaian Google Sheets secara automatik.
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopyBridgeCode}
                className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-800 hover:border-[#0F2547] hover:text-[#0F2547]"
              >
                {copiedBridge ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-700" />
                    <span>Skrip Disalin</span>
                  </>
                ) : (
                  <>
                    <Clipboard className="h-3.5 w-3.5 text-[#C89B2B]" />
                    <span>Salin Kod Apps Script</span>
                  </>
                )}
              </button>
            </div>

            <ol className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3 text-xs">
              <li className="rounded-lg border border-slate-200 bg-slate-50/60 p-3.5">
                <div className="font-mono text-[11px] font-bold text-[#C89B2B]">LANGKAH 01</div>
                <div className="mt-1 font-bold text-slate-900">Tampal Fungsi JSON API</div>
                <p className="mt-1 leading-relaxed text-slate-600">
                  Buka editor Apps Script SMACH Central Data Hub dan kemas kini fungsi{' '}
                  <code className="font-mono text-slate-800">doGet(e)</code> serta{' '}
                  <code className="font-mono text-slate-800">doPost(e)</code> di bawah. Paparan
                  portal HTML asal kekal berfungsi seperti biasa.
                </p>
              </li>
              <li className="rounded-lg border border-slate-200 bg-slate-50/60 p-3.5">
                <div className="font-mono text-[11px] font-bold text-[#C89B2B]">LANGKAH 02</div>
                <div className="mt-1 font-bold text-slate-900">Tetapkan Akses &ldquo;Anyone&rdquo;</div>
                <p className="mt-1 leading-relaxed text-slate-600">
                  Klik <strong>Deploy → Manage deployments → Edit</strong>. Pastikan{' '}
                  <strong>Execute as: Me</strong> dan tukar <strong>Who has access</strong> kepada{' '}
                  <strong>Anyone</strong> (Sesiapa sahaja), lalu klik <strong>Deploy</strong>.
                </p>
              </li>
              <li className="rounded-lg border border-slate-200 bg-slate-50/60 p-3.5">
                <div className="font-mono text-[11px] font-bold text-[#C89B2B]">LANGKAH 03</div>
                <div className="mt-1 font-bold text-slate-900">Segerak Automatik Serta-Merta</div>
                <p className="mt-1 leading-relaxed text-slate-600">
                  Kembali ke dashboard ini dan klik <strong>Segerak Sekarang</strong>. Semua data
                  pelbagai unit akan ditarik, dianalisis dan dikemaskini secara berkala.
                </p>
              </li>
            </ol>

            <div className="mt-4 overflow-hidden rounded-xl border border-slate-200 bg-[#0B1930]">
              <div className="flex items-center justify-between border-b border-white/10 px-4 py-2 text-[11px] font-semibold text-slate-300">
                <span className="inline-flex items-center gap-1.5">
                  <Table2 className="h-3.5 w-3.5 text-[#E5C158]" />
                  <span>Code.gs — SMACH Central Data Hub JSON Bridge</span>
                </span>
                <span className="font-mono text-slate-400">Google Apps Script</span>
              </div>
              <pre className="max-h-[340px] overflow-auto p-4 font-mono text-[11px] leading-relaxed text-slate-200">
                <code>{RECOMMENDED_APPS_SCRIPT_BRIDGE}</code>
              </pre>
            </div>
          </section>
        </div>
      )}

      {/* TAB: RUJUKAN CANVA 2026 (LIVE SYNC) */}
      {currentTab === 'canva' && (
        <section className="space-y-4">
          <CanvaReferencePanel compactHeight />
        </section>
      )}
    </div>
  );
};
