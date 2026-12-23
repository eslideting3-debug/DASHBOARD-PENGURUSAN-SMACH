import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CalendarClock,
  Check,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileSpreadsheet,
  Link2,
  Pencil,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useEditableSlice } from '../utils/editableDataStore';
import {
  DEFAULT_PENGISIAN_SYNC_CONFIG,
  DEFAULT_PENGISIAN_TASKS_2027,
  DEFAULT_SISTEM_LIST,
  normalizePengisianSheetUrl,
  PENGISIAN_SLICE_KEY,
  PengisianDataTask,
  savePengisianSyncConfig,
  StatusPengisian,
  syncPengisianFromGoogleSheet,
  usePengisianSync,
} from '../utils/pengisianSistemSync';

const SISTEM_TEXT_PALETTE: Record<string, string> = {
  'SPPB (idMe)': 'text-[#0F2547]',
  'PPsi (MOEIS)': 'text-indigo-700',
  'PAJSK & SEGAK': 'text-violet-700',
  'SK@S': 'text-amber-700',
  'MOEIS & SSDM v2': 'text-rose-700',
  'MOEIS / SSDM v2': 'text-rose-700',
  'e-Operasi': 'text-sky-700',
  'HRMIS 2.0': 'text-teal-700',
  'e-Prestasi (PBPPP)': 'text-blue-700',
  SPLKPM: 'text-emerald-700',
  'SGMy (SGM 2.0)': 'text-fuchsia-700',
  'APDM & Kehadiran': 'text-cyan-700',
  'APDM / Kehadiran': 'text-cyan-700',
  'e-Pangkat & e-GTukar': 'text-orange-700',
  'e-Pangkat / e-GTukar': 'text-orange-700',
  'EMIS & Sistem Lain': 'text-slate-700',
  'EMIS / Sistem Lain': 'text-slate-700',
};

function formatTarikhMY(tarikhStr: string): string {
  if (!tarikhStr) return '-';
  const parts = tarikhStr.split('-');
  if (parts.length !== 3) return tarikhStr;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

function formatClockMY(iso: string | null): string {
  if (!iso) return 'Dipautkan';
  try {
    const dt = new Date(iso);
    if (Number.isNaN(dt.getTime())) return 'Dipautkan';
    return dt.toLocaleTimeString('ms-MY', { hour: '2-digit', minute: '2-digit' });
  } catch {
    return 'Dipautkan';
  }
}

function kiraAmaran(
  tarikhStr: string,
  status: StatusPengisian,
  today: Date
): { teks: string; toneClass: string; level: 'ok' | 'warn' | 'danger' | 'done' } {
  if (status === 'Selesai') {
    return { teks: 'Selesai', toneClass: 'text-emerald-700 font-bold', level: 'done' };
  }
  if (!tarikhStr) {
    return { teks: '-', toneClass: 'text-slate-400', level: 'ok' };
  }
  const [y, m, d] = tarikhStr.split('-').map(Number);
  if (!y || !m || !d) {
    return { teks: '-', toneClass: 'text-slate-400', level: 'ok' };
  }

  const utcToday = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  const utcDue = Date.UTC(y, m - 1, d);
  const bezaHari = Math.round((utcDue - utcToday) / 86400000);

  if (bezaHari < 0) {
    return {
      teks: `Tamat Tempoh (${Math.abs(bezaHari)} hari lepas)`,
      toneClass: 'text-rose-700 font-bold',
      level: 'danger',
    };
  }
  if (bezaHari === 0) {
    return {
      teks: 'Hari Terakhir',
      toneClass: 'text-rose-700 font-bold',
      level: 'danger',
    };
  }
  if (bezaHari <= 7) {
    return {
      teks: `Kritikal (${bezaHari} hari lagi)`,
      toneClass: 'text-amber-700 font-bold',
      level: 'warn',
    };
  }
  return {
    teks: `Aktif (${bezaHari} hari lagi)`,
    toneClass: 'text-emerald-700 font-semibold',
    level: 'ok',
  };
}

export const TakwimPengisianSistemView: React.FC = () => {
  const [tasks, setTasks, resetTasks] = useEditableSlice<PengisianDataTask[]>(
    PENGISIAN_SLICE_KEY,
    DEFAULT_PENGISIAN_TASKS_2027
  );
  const { config: syncConfig, state: syncState } = usePengisianSync();

  const [today, setToday] = useState<Date>(() => new Date());
  const [activeSistem, setActiveSistem] = useState<string>('SEMUA');
  const [searchQuery, setSearchQuery] = useState('');

  // Add Task form state
  const [showAddForm, setShowAddForm] = useState(false);
  const [formSistem, setFormSistem] = useState<string>(DEFAULT_SISTEM_LIST[0]);
  const [formPerkara, setFormPerkara] = useState('');
  const [formSasaran, setFormSasaran] = useState('');
  const [formTarikhMula, setFormTarikhMula] = useState('');
  const [formTarikhAkhir, setFormTarikhAkhir] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  // Inline Edit state
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editDraft, setEditDraft] = useState<{
    sistem: string;
    perkara: string;
    sasaran: string;
    tarikhMula: string;
    tarikhAkhir: string;
  }>({
    sistem: DEFAULT_SISTEM_LIST[0],
    perkara: '',
    sasaran: '',
    tarikhMula: '',
    tarikhAkhir: '',
  });

  // 2-step reset confirmation (no window.confirm)
  const [confirmReset, setConfirmReset] = useState(false);

  // Google Sheet link configuration panel
  const [showLinkPanel, setShowLinkPanel] = useState(false);
  const [sheetUrlDraft, setSheetUrlDraft] = useState(syncConfig.openUrl);
  const [linkFeedback, setLinkFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [isManualSyncing, setIsManualSyncing] = useState(false);

  // Live clock + automatic background Google Sheet sync
  useEffect(() => {
    const tick = () => setToday(new Date());
    const clockTimer = window.setInterval(tick, 60_000);
    window.addEventListener('focus', tick);
    return () => {
      window.clearInterval(clockTimer);
      window.removeEventListener('focus', tick);
    };
  }, []);

  useEffect(() => {
    if (!syncConfig.autoSyncEnabled) return;
    void syncPengisianFromGoogleSheet({ forceApply: false });
    const intervalId = window.setInterval(() => {
      void syncPengisianFromGoogleSheet({ forceApply: false });
    }, 120_000);
    const onFocus = () => {
      void syncPengisianFromGoogleSheet({ forceApply: false });
    };
    window.addEventListener('focus', onFocus);
    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener('focus', onFocus);
    };
  }, [syncConfig.autoSyncEnabled, syncConfig.sourceUrl]);

  // Dynamic system list: preserves the 13 official KPM tabs in order + appends any new tab found in Google Sheet
  const allSystems = useMemo(() => {
    const list = [...DEFAULT_SISTEM_LIST];
    for (const t of tasks) {
      if (t.sistem && !list.includes(t.sistem)) {
        list.push(t.sistem);
      }
    }
    return list;
  }, [tasks]);

  const stats = useMemo(() => {
    const jumlah = tasks.length;
    const selesai = tasks.filter((t) => t.status === 'Selesai').length;
    const berjalan = tasks.filter((t) => t.status === 'Sedang Berjalan').length;
    const belum = tasks.filter((t) => t.status === 'Belum Mula').length;
    const kritikal = tasks.filter((t) => {
      const a = kiraAmaran(t.tarikhAkhir, t.status, today);
      return a.level === 'danger' || a.level === 'warn';
    }).length;
    const pctSelesai = jumlah > 0 ? Math.round((selesai / jumlah) * 100) : 0;
    const pctBerjalan = jumlah > 0 ? Math.round((berjalan / jumlah) * 100) : 0;
    return { jumlah, selesai, berjalan, belum, kritikal, pctSelesai, pctBerjalan };
  }, [tasks, today]);

  const countsBySistem = useMemo(() => {
    const map: Record<string, number> = { SEMUA: tasks.length };
    for (const sys of allSystems) {
      map[sys] = 0;
    }
    for (const t of tasks) {
      map[t.sistem] = (map[t.sistem] ?? 0) + 1;
    }
    return map;
  }, [tasks, allSystems]);

  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...tasks]
      .filter((item) => {
        if (activeSistem !== 'SEMUA' && item.sistem !== activeSistem) return false;
        if (!q) return true;
        return (
          item.sistem.toLowerCase().includes(q) ||
          item.perkara.toLowerCase().includes(q) ||
          item.sasaran.toLowerCase().includes(q) ||
          item.status.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => a.tarikhAkhir.localeCompare(b.tarikhAkhir));
  }, [tasks, activeSistem, searchQuery]);

  const handleManualSync = async () => {
    setIsManualSyncing(true);
    setLinkFeedback(null);
    try {
      const res = await syncPengisianFromGoogleSheet({ forceApply: true });
      if (res.ok) {
        setLinkFeedback({
          ok: true,
          text: `Berjaya disegerak daripada Google Sheet (${res.state.tasksSynced} tugasan merentasi ${res.state.sheetsSynced} helaian sistem).`,
        });
      } else {
        setLinkFeedback({
          ok: false,
          text: res.state.errorMessage || 'Gagal menyegerak Google Sheet.',
        });
      }
    } finally {
      setIsManualSyncing(false);
    }
  };

  const handleSaveSheetLink = async (e: React.FormEvent) => {
    e.preventDefault();
    const check = normalizePengisianSheetUrl(sheetUrlDraft);
    if (!check.valid) {
      setLinkFeedback({ ok: false, text: check.error || 'Pautan tidak sah.' });
      return;
    }
    savePengisianSyncConfig({
      ...syncConfig,
      sourceUrl: check.exportUrl,
      openUrl: check.openUrl,
    });
    setIsManualSyncing(true);
    try {
      const res = await syncPengisianFromGoogleSheet({
        forceApply: true,
        customExportUrl: check.exportUrl,
      });
      if (res.ok) {
        setLinkFeedback({
          ok: true,
          text: `Pautan Google Sheet disimpan & disegerak (${res.state.tasksSynced} tugasan).`,
        });
      } else {
        setLinkFeedback({
          ok: false,
          text: res.state.errorMessage || 'Pautan disimpan tetapi gagal dibaca.',
        });
      }
    } finally {
      setIsManualSyncing(false);
    }
  };

  const handleRestoreDefaultLink = async () => {
    savePengisianSyncConfig(DEFAULT_PENGISIAN_SYNC_CONFIG);
    setSheetUrlDraft(DEFAULT_PENGISIAN_SYNC_CONFIG.openUrl);
    await handleManualSync();
  };

  const handleStatusChange = (id: number, statusBaharu: StatusPengisian) => {
    setTasks((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: statusBaharu } : item))
    );
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    const perkara = formPerkara.trim();
    const sasaran = formSasaran.trim() || 'Semua Guru';
    if (!perkara || !formTarikhAkhir) {
      setFormError('Sila isi Perkara / Fasa dan Tarikh Akhir terlebih dahulu.');
      return;
    }
    setTasks((prev) => [
      ...prev,
      {
        id: Date.now(),
        sistem: formSistem,
        perkara,
        sasaran,
        tarikhMula: formTarikhMula,
        tarikhAkhir: formTarikhAkhir,
        status: 'Belum Mula',
      },
    ]);
    setFormPerkara('');
    setFormSasaran('');
    setFormTarikhMula('');
    setFormTarikhAkhir('');
    setFormError(null);
    setShowAddForm(false);
  };

  const handleStartEdit = (task: PengisianDataTask) => {
    setEditingId(task.id);
    setEditDraft({
      sistem: task.sistem,
      perkara: task.perkara,
      sasaran: task.sasaran,
      tarikhMula: task.tarikhMula,
      tarikhAkhir: task.tarikhAkhir,
    });
  };

  const handleSaveEdit = (id: number) => {
    const perkara = editDraft.perkara.trim();
    if (!perkara || !editDraft.tarikhAkhir) return;
    setTasks((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              sistem: editDraft.sistem,
              perkara,
              sasaran: editDraft.sasaran.trim() || 'Semua Guru',
              tarikhMula: editDraft.tarikhMula,
              tarikhAkhir: editDraft.tarikhAkhir,
            }
          : item
      )
    );
    setEditingId(null);
  };

  const handleDeleteTask = (id: number) => {
    setTasks((prev) => prev.filter((item) => item.id !== id));
    if (editingId === id) setEditingId(null);
  };

  const handleConfirmReset = async () => {
    resetTasks();
    setConfirmReset(false);
    setEditingId(null);
    setActiveSistem('SEMUA');
    setSearchQuery('');
    await handleManualSync();
  };

  const isBusySync = isManualSyncing || syncState.status === 'syncing';

  return (
    <div className="space-y-5">
      {/* Main Unified Container */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        {/* Header Band */}
        <div className="border-b border-slate-200 bg-[#0F2547] px-5 py-5 text-white sm:px-6">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
            <div className="flex items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10 text-[#E5C158]">
                <CalendarClock className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h2 className="font-display text-lg font-bold tracking-tight text-white sm:text-xl">
                  Pemantauan Pengisian Data KPM 2027 (Bersepadu)
                </h2>
                <p className="mt-0.5 text-xs text-slate-200/90 sm:text-sm">
                  Dipautkan secara langsung ke Google Sheets ({allSystems.length} Sistem KPM ·{' '}
                  {tasks.length} Tugasan 2027)
                </p>
                <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-300 tabular-nums">
                  <span className="inline-flex items-center gap-1 font-medium text-[#E5C158]">
                    <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Google Sheets Rasmi 2027</span>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {syncState.status === 'syncing'
                      ? 'Sedang menyegerak...'
                      : syncState.status === 'error'
                      ? 'Mod rujukan tempatan (segerak tertunda)'
                      : `Auto-segerak (${formatClockMY(syncState.lastSyncedAt)})`}
                  </span>
                </div>
              </div>
            </div>

            <div className="no-print flex flex-wrap items-center gap-2 shrink-0">
              <a
                href={syncConfig.openUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#E5C158] px-3.5 text-xs font-bold text-[#0F2547] transition-colors hover:bg-[#f0d174] whitespace-nowrap shrink-0"
              >
                <FileSpreadsheet className="h-3.5 w-3.5" />
                <span>Buka Google Sheet</span>
                <ExternalLink className="h-3 w-3" />
              </a>

              <button
                type="button"
                onClick={handleManualSync}
                disabled={isBusySync}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/25 bg-white/10 px-3 text-xs font-semibold text-white transition-colors hover:bg-white/20 disabled:opacity-60 whitespace-nowrap shrink-0"
                title="Muat turun data terkini daripada Google Sheet"
              >
                <RefreshCw className={`h-3.5 w-3.5 text-[#E5C158] ${isBusySync ? 'animate-spin' : ''}`} />
                <span>Segerak</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowAddForm((prev) => !prev);
                  setFormError(null);
                }}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/25 bg-white/10 px-3 text-xs font-semibold text-white transition-colors hover:bg-white/20 whitespace-nowrap shrink-0"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Tambah</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setSheetUrlDraft(syncConfig.openUrl);
                  setShowLinkPanel((prev) => !prev);
                }}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/20 bg-white/5 px-3 text-xs font-semibold text-slate-200 transition-colors hover:bg-white/15 hover:text-white whitespace-nowrap shrink-0"
              >
                <Link2 className="h-3.5 w-3.5" />
                <span>Pautan</span>
              </button>

              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/20 bg-white/5 px-3 text-xs font-semibold text-slate-200 transition-colors hover:bg-white/15 hover:text-white whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Set Semula</span>
                </button>
              ) : (
                <div className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white">
                  <span>Segerak semula asal?</span>
                  <button
                    type="button"
                    onClick={handleConfirmReset}
                    className="rounded bg-white px-2 py-0.5 font-bold text-rose-700 hover:bg-rose-50"
                  >
                    Ya
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="rounded px-1.5 py-0.5 text-white/90 hover:text-white"
                  >
                    Batal
                  </button>
                </div>
              )}
            </div>
          </div>

          {linkFeedback && (
            <div
              className={`mt-3 rounded-lg px-3 py-2 text-xs font-medium ${
                linkFeedback.ok
                  ? 'bg-emerald-500/20 text-emerald-100'
                  : 'bg-rose-500/25 text-rose-100'
              }`}
            >
              {linkFeedback.text}
            </div>
          )}
        </div>

        {/* Collapsible Google Sheet Link Configuration Panel */}
        {showLinkPanel && (
          <form
            onSubmit={handleSaveSheetLink}
            className="border-b border-slate-200 bg-slate-50 px-5 py-4 sm:px-6"
          >
            <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
              <div className="flex-1">
                <label
                  htmlFor="pengisian-sheet-url"
                  className="block text-xs font-bold text-slate-800"
                >
                  Pautan Fail Google Sheets Takwim Pengisian Sistem 2027
                </label>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  Sebarang pengemaskinian status, tarikh mula/akhir atau penambahan baris dalam
                  helaian Google Sheets akan disegerakkan ke dashboard secara automatik.
                </p>
                <input
                  id="pengisian-sheet-url"
                  type="url"
                  value={sheetUrlDraft}
                  onChange={(e) => setSheetUrlDraft(e.target.value)}
                  placeholder="https://docs.google.com/spreadsheets/d/..."
                  className="mt-1.5 h-9 w-full rounded-lg border border-slate-300 bg-white px-3 font-mono text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <label className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={syncConfig.autoSyncEnabled}
                    onChange={(e) =>
                      savePengisianSyncConfig({
                        ...syncConfig,
                        autoSyncEnabled: e.target.checked,
                      })
                    }
                    className="h-3.5 w-3.5 accent-[#0F2547]"
                  />
                  <span>Auto-segerak</span>
                </label>

                <button
                  type="submit"
                  disabled={isBusySync}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0F2547] px-3.5 text-xs font-semibold text-white hover:bg-[#163464] disabled:opacity-60 whitespace-nowrap"
                >
                  <Check className="h-3.5 w-3.5 text-[#E5C158]" />
                  <span>Simpan &amp; Segerak</span>
                </button>

                <button
                  type="button"
                  onClick={handleRestoreDefaultLink}
                  className="inline-flex h-9 items-center rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-600 hover:text-[#0F2547] whitespace-nowrap"
                >
                  Pautan Asal
                </button>

                <button
                  type="button"
                  onClick={() => setShowLinkPanel(false)}
                  className="inline-flex h-9 items-center rounded-lg border border-slate-200 bg-white px-2.5 text-slate-500 hover:text-slate-900"
                  aria-label="Tutup panel pautan Google Sheet"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          </form>
        )}

        {/* Collapsible Add Task Form */}
        {showAddForm && (
          <form
            onSubmit={handleAddTask}
            className="border-b border-slate-200 bg-amber-50/40 px-5 py-4 sm:px-6"
          >
            <div className="mb-3 flex items-center justify-between gap-2">
              <h3 className="font-display text-sm font-bold text-slate-900">
                Tambah Rekod Tugasan Pengisian Data KPM
              </h3>
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-200/60 hover:text-slate-700"
                aria-label="Tutup borang tambah tugasan"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
              <div className="lg:col-span-2">
                <label
                  htmlFor="in-sistem"
                  className="mb-1 block text-xs font-semibold text-slate-600"
                >
                  Sistem KPM
                </label>
                <select
                  id="in-sistem"
                  value={formSistem}
                  onChange={(e) => setFormSistem(e.target.value)}
                  className="h-9 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-semibold text-slate-900 focus:border-[#0F2547] focus:outline-none"
                >
                  {allSystems.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div className="lg:col-span-3">
                <label
                  htmlFor="in-perkara"
                  className="mb-1 block text-xs font-semibold text-slate-600"
                >
                  Perkara / Fasa
                </label>
                <input
                  id="in-perkara"
                  type="text"
                  value={formPerkara}
                  onChange={(e) => {
                    setFormPerkara(e.target.value);
                    if (formError) setFormError(null);
                  }}
                  placeholder="Contoh: Pengisian Skor Fasa 1"
                  className="h-9 w-full rounded-lg border border-slate-300 bg-white px-3 text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
                />
              </div>

              <div className="lg:col-span-2">
                <label
                  htmlFor="in-sasaran"
                  className="mb-1 block text-xs font-semibold text-slate-600"
                >
                  Kumpulan Sasaran
                </label>
                <input
                  id="in-sasaran"
                  type="text"
                  value={formSasaran}
                  onChange={(e) => setFormSasaran(e.target.value)}
                  placeholder="Contoh: Semua Guru"
                  className="h-9 w-full rounded-lg border border-slate-300 bg-white px-3 text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
                />
              </div>

              <div className="lg:col-span-2">
                <label
                  htmlFor="in-tarikh-mula"
                  className="mb-1 block text-xs font-semibold text-slate-600"
                >
                  Tarikh Mula
                </label>
                <input
                  id="in-tarikh-mula"
                  type="date"
                  value={formTarikhMula}
                  onChange={(e) => setFormTarikhMula(e.target.value)}
                  className="h-9 w-full rounded-lg border border-slate-300 bg-white px-2.5 font-mono text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
                />
              </div>

              <div className="lg:col-span-2">
                <label
                  htmlFor="in-tarikh-akhir"
                  className="mb-1 block text-xs font-semibold text-slate-600"
                >
                  Tarikh Akhir
                </label>
                <input
                  id="in-tarikh-akhir"
                  type="date"
                  value={formTarikhAkhir}
                  onChange={(e) => {
                    setFormTarikhAkhir(e.target.value);
                    if (formError) setFormError(null);
                  }}
                  className="h-9 w-full rounded-lg border border-slate-300 bg-white px-2.5 font-mono text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
                />
              </div>

              <div className="flex items-end lg:col-span-1">
                <button
                  type="submit"
                  className="inline-flex h-9 w-full items-center justify-center gap-1 rounded-lg bg-[#0F2547] px-2.5 text-xs font-bold text-white transition-colors hover:bg-[#163464] whitespace-nowrap"
                >
                  <Check className="h-3.5 w-3.5 text-[#E5C158]" />
                  <span>Simpan</span>
                </button>
              </div>
            </div>

            {formError && (
              <p className="mt-2.5 text-xs font-semibold text-rose-700">{formError}</p>
            )}
          </form>
        )}

        {/* Infographic KPI Summary Strip + Completion Bar */}
        <div className="grid grid-cols-2 divide-x divide-y divide-slate-200 border-b border-slate-200 lg:grid-cols-5 lg:divide-y-0">
          <div className="px-5 py-4">
            <div className="text-xs font-semibold text-slate-500">Jumlah Tugasan</div>
            <div className="mt-1 font-display text-2xl font-extrabold text-[#0F2547] tabular-nums">
              {stats.jumlah}
            </div>
            <div className="mt-0.5 text-[11px] text-slate-500">
              {allSystems.length} sistem bersepadu KPM
            </div>
          </div>

          <div className="px-5 py-4">
            <div className="text-xs font-semibold text-slate-500">Selesai</div>
            <div className="mt-1 font-display text-2xl font-extrabold text-emerald-600 tabular-nums">
              {stats.selesai}
            </div>
            <div className="mt-0.5 font-mono text-[11px] text-emerald-700 tabular-nums">
              {stats.pctSelesai}% lengkap
            </div>
          </div>

          <div className="px-5 py-4">
            <div className="text-xs font-semibold text-slate-500">Sedang Berjalan</div>
            <div className="mt-1 font-display text-2xl font-extrabold text-amber-600 tabular-nums">
              {stats.berjalan}
            </div>
            <div className="mt-0.5 font-mono text-[11px] text-amber-700 tabular-nums">
              {stats.pctBerjalan}% dalam tindakan
            </div>
          </div>

          <div className="px-5 py-4">
            <div className="text-xs font-semibold text-slate-500">Belum Mula</div>
            <div className="mt-1 font-display text-2xl font-extrabold text-slate-600 tabular-nums">
              {stats.belum}
            </div>
            <div className="mt-0.5 text-[11px] text-slate-500">Menunggu fasa</div>
          </div>

          <div className="col-span-2 flex flex-col justify-center bg-slate-50/70 px-5 py-4 lg:col-span-1">
            <div className="flex items-baseline justify-between gap-2 text-xs">
              <span className="font-bold text-slate-800">Status Kemajuan</span>
              <span className="font-mono font-bold text-[#0F2547] tabular-nums">
                {stats.pctSelesai}%
              </span>
            </div>
            <div className="mt-2">
              <svg
                viewBox="0 0 100 8"
                preserveAspectRatio="none"
                className="h-2 w-full overflow-hidden rounded-full"
                aria-label={`Kemajuan keseluruhan ${stats.pctSelesai} peratus selesai`}
              >
                <rect x="0" y="0" width="100" height="8" rx="4" fill="#E2E8F0" />
                {stats.pctSelesai > 0 && (
                  <rect x="0" y="0" width={stats.pctSelesai} height="8" fill="#16A34A" />
                )}
                {stats.pctBerjalan > 0 && (
                  <rect
                    x={stats.pctSelesai}
                    y="0"
                    width={stats.pctBerjalan}
                    height="8"
                    fill="#D97706"
                  />
                )}
              </svg>
            </div>
            <div className="mt-2 flex items-center gap-1.5 text-[11px] tabular-nums">
              {stats.kritikal > 0 ? (
                <>
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-rose-600" aria-hidden="true" />
                  <span className="font-semibold text-rose-700">
                    {stats.kritikal} tugasan kritikal / tamat
                  </span>
                </>
              ) : (
                <>
                  <CheckCircle2
                    className="h-3.5 w-3.5 shrink-0 text-emerald-600"
                    aria-hidden="true"
                  />
                  <span className="font-medium text-slate-600">Semua mengikut jadual</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Filter Bar: Interactive System Tabs + Quick Search */}
        <div className="space-y-3 border-b border-slate-200 bg-slate-50/50 px-5 py-4 sm:px-6">
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            <span className="text-xs font-bold text-slate-700">
              Tapis Mengikut Helaian Sistem KPM ({allSystems.length} Sistem)
            </span>
            <div className="relative w-full sm:w-72">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari sistem, perkara atau sasaran..."
                className="h-8.5 w-full rounded-lg border border-slate-200 bg-white pr-3 pl-8.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#0F2547] focus:outline-none"
              />
            </div>
          </div>

          <div
            className="flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-200/80 bg-slate-100/90 p-1.5"
            role="tablist"
            aria-label="Tapis mengikut sistem KPM"
          >
            {(['SEMUA', ...allSystems] as const).map((key) => {
              const active = activeSistem === key;
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveSistem(key)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                    active
                      ? 'bg-[#0F2547] text-white shadow-xs'
                      : 'text-slate-700 hover:bg-white/80 hover:text-slate-900'
                  }`}
                >
                  {key === 'SEMUA' ? 'Semua' : key} ({countsBySistem[key] ?? 0})
                </button>
              );
            })}
          </div>
        </div>

        {/* Responsive Data Table */}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-bold tracking-wide text-slate-500 uppercase">
                <th className="px-5 py-3 whitespace-nowrap">Sistem</th>
                <th className="px-4 py-3">Perkara / Fasa</th>
                <th className="px-4 py-3 whitespace-nowrap">Sasaran</th>
                <th className="px-4 py-3 whitespace-nowrap">Tarikh Mula</th>
                <th className="px-4 py-3 whitespace-nowrap">Tarikh Akhir</th>
                <th className="px-4 py-3 whitespace-nowrap">Status Semasa</th>
                <th className="px-4 py-3 whitespace-nowrap">Amaran Automatik</th>
                <th className="no-print px-5 py-3 text-right whitespace-nowrap">Tindakan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredTasks.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-5 py-10 text-center text-xs text-slate-500">
                    Tiada rekod tugasan ditemui bagi tapisan ini.
                  </td>
                </tr>
              ) : (
                filteredTasks.map((item) => {
                  const amaran = kiraAmaran(item.tarikhAkhir, item.status, today);
                  const sysTextClass = SISTEM_TEXT_PALETTE[item.sistem] ?? 'text-[#0F2547]';
                  const isEditing = editingId === item.id;

                  if (isEditing) {
                    return (
                      <tr key={item.id} className="bg-amber-50/40">
                        <td className="px-5 py-3">
                          <select
                            value={editDraft.sistem}
                            onChange={(e) =>
                              setEditDraft((prev) => ({
                                ...prev,
                                sistem: e.target.value,
                              }))
                            }
                            className="h-8 rounded-md border border-slate-300 bg-white px-2 text-xs font-semibold text-slate-900"
                          >
                            {allSystems.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="px-4 py-3">
                          <input
                            type="text"
                            value={editDraft.perkara}
                            onChange={(e) =>
                              setEditDraft((prev) => ({ ...prev, perkara: e.target.value }))
                            }
                            className="h-8 w-full min-w-[200px] rounded-md border border-slate-300 bg-white px-2.5 text-xs text-slate-900"
                          />
                        </td>
                        <td className="px-4 py-3">
                          <input
                            type="text"
                            value={editDraft.sasaran}
                            onChange={(e) =>
                              setEditDraft((prev) => ({ ...prev, sasaran: e.target.value }))
                            }
                            className="h-8 w-full min-w-[130px] rounded-md border border-slate-300 bg-white px-2.5 text-xs text-slate-900"
                          />
                        </td>
                        <td className="px-4 py-3">
                          <input
                            type="date"
                            value={editDraft.tarikhMula}
                            onChange={(e) =>
                              setEditDraft((prev) => ({ ...prev, tarikhMula: e.target.value }))
                            }
                            className="h-8 rounded-md border border-slate-300 bg-white px-2 font-mono text-xs text-slate-900"
                          />
                        </td>
                        <td className="px-4 py-3">
                          <input
                            type="date"
                            value={editDraft.tarikhAkhir}
                            onChange={(e) =>
                              setEditDraft((prev) => ({ ...prev, tarikhAkhir: e.target.value }))
                            }
                            className="h-8 rounded-md border border-slate-300 bg-white px-2 font-mono text-xs text-slate-900"
                          />
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-500">{item.status}</td>
                        <td className={`px-4 py-3 text-xs tabular-nums ${amaran.toneClass}`}>
                          {amaran.teks}
                        </td>
                        <td className="no-print px-5 py-3 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleSaveEdit(item.id)}
                              className="inline-flex h-7 items-center gap-1 rounded-md bg-[#0F2547] px-2.5 text-xs font-semibold text-white hover:bg-[#163464]"
                            >
                              <Check className="h-3.5 w-3.5" />
                              <span>Simpan</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingId(null)}
                              className="inline-flex h-7 items-center rounded-md border border-slate-200 bg-white px-2 text-xs font-semibold text-slate-600 hover:text-slate-900"
                            >
                              Batal
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  }

                  return (
                    <tr key={item.id} className="transition-colors hover:bg-slate-50/80">
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <span className={`font-display text-xs font-bold ${sysTextClass}`}>
                          {item.sistem}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-semibold text-slate-900">{item.perkara}</div>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-600 whitespace-nowrap">
                        {item.sasaran}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
                        {formatTarikhMY(item.tarikhMula)}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                        {formatTarikhMY(item.tarikhAkhir)}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <select
                          aria-label={`Status bagi ${item.perkara}`}
                          value={item.status}
                          onChange={(e) =>
                            handleStatusChange(item.id, e.target.value as StatusPengisian)
                          }
                          className={`h-8 rounded-lg border px-2.5 text-xs font-semibold focus:outline-none ${
                            item.status === 'Selesai'
                              ? 'border-emerald-200 bg-emerald-50/70 text-emerald-800'
                              : item.status === 'Sedang Berjalan'
                              ? 'border-amber-200 bg-amber-50/70 text-amber-800'
                              : 'border-slate-200 bg-white text-slate-700'
                          }`}
                        >
                          <option value="Belum Mula">Belum Mula</option>
                          <option value="Sedang Berjalan">Sedang Berjalan</option>
                          <option value="Selesai">Selesai</option>
                        </select>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1 text-xs tabular-nums ${amaran.toneClass}`}
                        >
                          {amaran.level === 'done' ? (
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          ) : amaran.level === 'danger' || amaran.level === 'warn' ? (
                            <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          ) : (
                            <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          )}
                          <span>{amaran.teks}</span>
                        </span>
                      </td>
                      <td className="no-print px-5 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleStartEdit(item)}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-slate-100 hover:text-[#0F2547]"
                            title="Sunting rekod"
                            aria-label={`Sunting ${item.perkara}`}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteTask(item.id)}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
                            title="Padam rekod"
                            aria-label={`Padam ${item.perkara}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Footer Note */}
        <div className="flex flex-col gap-1 border-t border-slate-200 bg-slate-50/70 px-5 py-3 text-[11px] text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <span>
            Sumber Langsung: Google Sheets ({syncState.sheetsSynced} helaian sistem) · Kemas kini
            dalam Google Sheets akan disegerak secara automatik.
          </span>
          <span className="font-mono tabular-nums whitespace-nowrap">
            Memaparkan {filteredTasks.length} daripada {tasks.length} tugasan
          </span>
        </div>
      </section>
    </div>
  );
};
