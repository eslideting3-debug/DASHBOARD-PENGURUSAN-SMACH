import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CalendarDays,
  Check,
  CheckCircle2,
  ExternalLink,
  FileSpreadsheet,
  FileText,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Settings2,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  CUTI_PERAYAAN_2027,
  HARI_KELEPASAN_2026,
  HARI_KELEPASAN_2027,
  KALENDAR_2027_PDF_PATH,
  PENGGAL_PERSEKOLAHAN_2026,
  PENGGAL_PERSEKOLAHAN_2027,
  TAKWIM_EVENTS,
  TAKWIM_MONTHS,
} from '../data/takwimData';
import {
  CutiPerayaan2027Item,
  ManagementPillar,
  PenggalItem,
  PublicHoliday,
  TakwimDayEvent,
} from '../data/types';
import { useEditableSlice } from '../utils/editableDataStore';
import {
  DEFAULT_TAKWIM_SOURCE_LABEL,
  DEFAULT_TAKWIM_SOURCE_PATH,
  importTakwimCsvFile,
  normalizeTakwimSourceUrl,
  saveTakwimSyncConfig,
  syncTakwimFromLinkedFile,
  useTakwimFileSync,
} from '../utils/takwimFileSync';

interface TakwimViewProps {
  defaultPillar?: ManagementPillar | 'semua';
  lockPillarFilter?: boolean;
  includeSchoolTerms?: boolean;
}

const PILLAR_LABELS: Record<ManagementPillar | 'semua', string> = {
  semua: 'Semua Sektor',
  pentadbiran: 'Pengurusan & Pentadbiran',
  kurikulum: 'Kurikulum',
  hem: 'Hal Ehwal Murid',
  kokurikulum: 'Kokurikulum',
};

export const TakwimView: React.FC<TakwimViewProps> = ({
  defaultPillar = 'semua',
  lockPillarFilter = false,
  includeSchoolTerms = false,
}) => {
  const [penggal2027, setPenggal2027, resetPenggal2027, isPenggal2027Custom] = useEditableSlice(
    'penggal_2027',
    PENGGAL_PERSEKOLAHAN_2027
  );
  const [penggal2026, setPenggal2026, resetPenggal2026, isPenggal2026Custom] = useEditableSlice(
    'penggal_2026',
    PENGGAL_PERSEKOLAHAN_2026
  );
  const [cutiPerayaan2027, setCutiPerayaan2027, resetCutiPerayaan2027, isCuti2027Custom] =
    useEditableSlice('cuti_perayaan_2027', CUTI_PERAYAAN_2027);
  const [hariKelepasan2026, setHariKelepasan2026, resetHariKelepasan2026, isKelepasan2026Custom] =
    useEditableSlice('hari_kelepasan_2026', HARI_KELEPASAN_2026);
  const [hariKelepasan2027, setHariKelepasan2027, resetHariKelepasan2027, isKelepasan2027Custom] =
    useEditableSlice('hari_kelepasan_2027', HARI_KELEPASAN_2027);
  const [events, setEvents, resetEvents, isEventsCustom] = useEditableSlice(
    'takwim_events',
    TAKWIM_EVENTS
  );
  const { config: takwimSyncConfig, state: takwimSyncState } = useTakwimFileSync();

  const [calendarYear, setCalendarYear] = useState<'2027' | '2026'>('2027');
  const [selectedMonth, setSelectedMonth] = useState<string>('semua');
  const [selectedPillar, setSelectedPillar] = useState<ManagementPillar | 'semua'>(
    defaultPillar
  );
  const [query, setQuery] = useState('');

  // Linked Takwim file sync UI state
  const [showTakwimLinkSettings, setShowTakwimLinkSettings] = useState(false);
  const [takwimUrlDraft, setTakwimUrlDraft] = useState(takwimSyncConfig.sourceUrl);
  const [takwimLabelDraft, setTakwimLabelDraft] = useState(takwimSyncConfig.sourceLabel);
  const [takwimIntervalDraft, setTakwimIntervalDraft] = useState(
    takwimSyncConfig.syncIntervalMinutes
  );
  const [takwimAutoSyncDraft, setTakwimAutoSyncDraft] = useState(takwimSyncConfig.autoSyncEnabled);
  const [takwimSyncNotice, setTakwimSyncNotice] = useState<{
    type: 'ok' | 'err';
    text: string;
  } | null>(null);
  const takwimFileUploadRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setTakwimUrlDraft(takwimSyncConfig.sourceUrl);
    setTakwimLabelDraft(takwimSyncConfig.sourceLabel);
    setTakwimIntervalDraft(takwimSyncConfig.syncIntervalMinutes);
    setTakwimAutoSyncDraft(takwimSyncConfig.autoSyncEnabled);
  }, [takwimSyncConfig]);

  const availableMonths = useMemo(() => {
    const monthSet = new Set(TAKWIM_MONTHS);
    const extras: string[] = [];
    for (const ev of events) {
      if (!monthSet.has(ev.bulan)) {
        monthSet.add(ev.bulan);
        extras.push(ev.bulan);
      }
    }
    return [...TAKWIM_MONTHS, ...extras];
  }, [events]);

  const handleSyncTakwimFile = async () => {
    setTakwimSyncNotice(null);
    const res = await syncTakwimFromLinkedFile({ forceApply: true });
    if (res.ok) {
      setTakwimSyncNotice({
        type: 'ok',
        text: `Berjaya menyegerak ${res.state.syncedEventsCount} tarikh aktif (${res.state.monthsSynced.join(', ')}) daripada fail takwim yang dipautkan.`,
      });
    } else {
      setTakwimSyncNotice({
        type: 'err',
        text: res.state.errorMessage || 'Gagal menyegerak fail takwim.',
      });
    }
  };

  const handleSaveTakwimLinkSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setTakwimSyncNotice(null);
    const check = normalizeTakwimSourceUrl(takwimUrlDraft);
    if (!check.valid) {
      setTakwimSyncNotice({ type: 'err', text: check.error || 'Pautan fail takwim tidak sah.' });
      return;
    }
    saveTakwimSyncConfig({
      sourceUrl: check.normalized,
      sourceLabel: takwimLabelDraft.trim() || DEFAULT_TAKWIM_SOURCE_LABEL,
      autoSyncEnabled: takwimAutoSyncDraft,
      syncIntervalMinutes: takwimIntervalDraft,
    });
    const res = await syncTakwimFromLinkedFile({
      forceApply: true,
      customUrl: check.normalized,
    });
    if (res.ok) {
      setTakwimSyncNotice({
        type: 'ok',
        text: `Pautan takwim disimpan & disegerak (${res.state.syncedEventsCount} tarikh dikemas kini secara automatik).`,
      });
    } else {
      setTakwimSyncNotice({
        type: 'err',
        text: res.state.errorMessage || 'Pautan disimpan tetapi gagal dimuat turun.',
      });
    }
  };

  const handleResetDefaultTakwimSource = async () => {
    saveTakwimSyncConfig({
      sourceUrl: DEFAULT_TAKWIM_SOURCE_PATH,
      sourceLabel: DEFAULT_TAKWIM_SOURCE_LABEL,
      autoSyncEnabled: true,
      syncIntervalMinutes: 2,
    });
    const res = await syncTakwimFromLinkedFile({
      forceApply: true,
      customUrl: DEFAULT_TAKWIM_SOURCE_PATH,
    });
    setTakwimSyncNotice({
      type: res.ok ? 'ok' : 'err',
      text: res.ok
        ? `Dipulihkan ke fail rasmi Takwim 2027 (${res.state.syncedEventsCount} tarikh disegerak).`
        : res.state.errorMessage || 'Gagal memulihkan fail asal takwim.',
    });
  };

  const handleUploadTakwimCsv = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setTakwimSyncNotice(null);
    const res = await importTakwimCsvFile(file);
    if (res.ok) {
      setTakwimSyncNotice({
        type: 'ok',
        text: `Fail "${file.name}" berjaya diproses — ${res.state.syncedEventsCount} tarikh aktif (${res.state.monthsSynced.join(', ')}) dikemas kini serta-merta.`,
      });
    } else {
      setTakwimSyncNotice({
        type: 'err',
        text: res.state.errorMessage || 'Fail tidak mengandungi struktur takwim CSV yang sah.',
      });
    }
    if (takwimFileUploadRef.current) takwimFileUploadRef.current.value = '';
  };

  // Edit Penggal state
  const [editingPenggalIdx, setEditingPenggalIdx] = useState<number | 'new' | null>(null);
  const [penggalDraft, setPenggalDraft] = useState<PenggalItem>({
    penggal: 1,
    perkara: '',
    mula: '',
    akhir: '',
    bilHari: 0,
    bilMinggu: undefined,
    perincian: '',
  });

  // Edit Cuti Perayaan 2027 state
  const [editingCutiIdx, setEditingCutiIdx] = useState<number | 'new' | null>(null);
  const [cutiDraft, setCutiDraft] = useState<{
    perayaan: string;
    tarikhPerayaan: string;
    cutiTambahanText: string;
    catatan: string;
  }>({ perayaan: '', tarikhPerayaan: '', cutiTambahanText: '', catatan: '' });

  // Edit Hari Kelepasan 2026 state
  const [editingHolidayIdx, setEditingHolidayIdx] = useState<number | 'new' | null>(null);
  const [holidayDraft, setHolidayDraft] = useState<PublicHoliday>({
    nama: '',
    tarikh: '',
    hari: '',
    kategori: 'Persekutuan',
  });

  // Edit Takwim Event state
  const [editingEventIdx, setEditingEventIdx] = useState<number | 'new' | null>(null);
  const [eventDraft, setEventDraft] = useState<TakwimDayEvent>({
    bulan: TAKWIM_MONTHS[0],
    bulanIndex: 0,
    tarikh: 1,
    hari: 'A',
    pentadbiran: '',
    kurikulum: '',
    hem: '',
    kokurikulum: '',
  });

  const activePenggal = calendarYear === '2027' ? penggal2027 : penggal2026;
  const setActivePenggal = calendarYear === '2027' ? setPenggal2027 : setPenggal2026;
  const resetActivePenggal = calendarYear === '2027' ? resetPenggal2027 : resetPenggal2026;
  const isActivePenggalCustom = calendarYear === '2027' ? isPenggal2027Custom : isPenggal2026Custom;

  const activeHolidays = calendarYear === '2027' ? hariKelepasan2027 : hariKelepasan2026;
  const setActiveHolidays = calendarYear === '2027' ? setHariKelepasan2027 : setHariKelepasan2026;
  const resetActiveHolidays =
    calendarYear === '2027' ? resetHariKelepasan2027 : resetHariKelepasan2026;
  const isActiveHolidaysCustom =
    calendarYear === '2027' ? isKelepasan2027Custom : isKelepasan2026Custom;

  const filteredEvents = useMemo(() => {
    const q = query.trim().toLowerCase();
    return events
      .map((ev, originalIdx) => ({ ev, originalIdx }))
      .filter(({ ev }) => {
        if (selectedMonth !== 'semua' && ev.bulan !== selectedMonth) return false;
        if (selectedPillar !== 'semua') {
          const val = ev[selectedPillar];
          if (!val) return false;
        }
        if (!q) return true;
        const haystack = [ev.bulan, ev.pentadbiran, ev.kurikulum, ev.hem, ev.kokurikulum]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        return haystack.includes(q);
      });
  }, [events, selectedMonth, selectedPillar, query]);

  const handleSavePenggal = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned: PenggalItem = {
      penggal: Number(penggalDraft.penggal) || 1,
      perkara: penggalDraft.perkara.trim() || 'Hari Persekolahan',
      mula: penggalDraft.mula.trim() || '-',
      akhir: penggalDraft.akhir.trim() || '-',
      bilHari: Number(penggalDraft.bilHari) || 0,
      bilMinggu:
        calendarYear === '2027' && penggalDraft.bilMinggu !== undefined
          ? Number(penggalDraft.bilMinggu) || undefined
          : undefined,
      perincian: penggalDraft.perincian?.trim() || undefined,
    };
    if (editingPenggalIdx === 'new') {
      setActivePenggal((prev) => [...prev, cleaned]);
    } else if (typeof editingPenggalIdx === 'number') {
      setActivePenggal((prev) => prev.map((r, i) => (i === editingPenggalIdx ? cleaned : r)));
    }
    setEditingPenggalIdx(null);
  };

  const handleSaveCuti = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned: CutiPerayaan2027Item = {
      perayaan: cutiDraft.perayaan.trim() || 'Perayaan',
      tarikhPerayaan: cutiDraft.tarikhPerayaan.trim() || '-',
      cutiTambahanKpm: cutiDraft.cutiTambahanText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      catatan: cutiDraft.catatan.trim(),
    };
    if (editingCutiIdx === 'new') {
      setCutiPerayaan2027((prev) => [...prev, cleaned]);
    } else if (typeof editingCutiIdx === 'number') {
      setCutiPerayaan2027((prev) => prev.map((c, i) => (i === editingCutiIdx ? cleaned : c)));
    }
    setEditingCutiIdx(null);
  };

  const handleSaveHoliday = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned: PublicHoliday = {
      nama: holidayDraft.nama.trim() || 'Hari Kelepasan',
      tarikh: holidayDraft.tarikh.trim() || '-',
      hari: holidayDraft.hari.trim() || '-',
      kategori: holidayDraft.kategori,
    };
    if (editingHolidayIdx === 'new') {
      setActiveHolidays((prev) => [...prev, cleaned]);
    } else if (typeof editingHolidayIdx === 'number') {
      setActiveHolidays((prev) => prev.map((h, i) => (i === editingHolidayIdx ? cleaned : h)));
    }
    setEditingHolidayIdx(null);
  };

  const handleSaveEvent = (e: React.FormEvent) => {
    e.preventDefault();
    const bulanIdx = Math.max(0, TAKWIM_MONTHS.indexOf(eventDraft.bulan));
    const cleaned: TakwimDayEvent = {
      bulan: eventDraft.bulan,
      bulanIndex: bulanIdx,
      tarikh: Math.min(31, Math.max(1, Number(eventDraft.tarikh) || 1)),
      hari: eventDraft.hari.trim() || '-',
      pentadbiran: eventDraft.pentadbiran?.trim() || undefined,
      kurikulum: eventDraft.kurikulum?.trim() || undefined,
      hem: eventDraft.hem?.trim() || undefined,
      kokurikulum: eventDraft.kokurikulum?.trim() || undefined,
    };

    if (editingEventIdx === 'new') {
      setEvents((prev) =>
        [...prev, cleaned].sort((a, b) =>
          a.bulanIndex !== b.bulanIndex ? a.bulanIndex - b.bulanIndex : a.tarikh - b.tarikh
        )
      );
    } else if (typeof editingEventIdx === 'number') {
      setEvents((prev) => prev.map((ev, i) => (i === editingEventIdx ? cleaned : ev)));
    }
    setEditingEventIdx(null);
  };

  return (
    <div className="space-y-6">
      {includeSchoolTerms && (
        <div className="space-y-4">
          <div className="no-print flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              {(['2027', '2026'] as const).map((yr) => (
                <button
                  key={yr}
                  type="button"
                  onClick={() => {
                    setCalendarYear(yr);
                    setEditingPenggalIdx(null);
                    setEditingCutiIdx(null);
                    setEditingHolidayIdx(null);
                  }}
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    calendarYear === yr
                      ? 'bg-[#0F2547] text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {yr === '2027'
                    ? 'Kalendar Akademik 2027 (KPM Terkini)'
                    : 'Kalendar Akademik 2026'}
                </button>
              ))}
            </div>

            {calendarYear === '2027' && (
              <a
                href={KALENDAR_2027_PDF_PATH}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-[#0F2547] transition-colors hover:bg-slate-100 whitespace-nowrap shrink-0"
              >
                <FileText className="h-3.5 w-3.5 text-[#C89B2B]" />
                <span>Lampiran Rasmi KPM 2027 (PDF)</span>
              </a>
            )}
          </div>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
            {/* Penggal Persekolahan */}
            <div className="rounded-xl border border-slate-200 bg-white xl:col-span-7">
              <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-200 px-5 py-4">
                <div>
                  <h3 className="font-display text-base font-bold text-slate-900">
                    Penggal Persekolahan {calendarYear} (Kumpulan A — Kelantan)
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {calendarYear === '2027'
                      ? 'Lampiran A KPM bagi sekolah di Kedah, Kelantan dan Terengganu (201 hari persekolahan · 52 minggu)'
                      : 'Jadual rasmi hari persekolahan dan cuti penggal KPM sesi 2026'}
                  </p>
                </div>
                <div className="no-print flex items-center gap-1.5">
                  {isActivePenggalCustom && (
                    <button
                      type="button"
                      onClick={() => {
                        resetActivePenggal();
                        setEditingPenggalIdx(null);
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-[11px] font-semibold text-slate-600"
                    >
                      <RotateCcw className="h-3 w-3" />
                      <span>Asal</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setEditingPenggalIdx('new');
                      setPenggalDraft({
                        penggal: 1,
                        perkara: '',
                        mula: '',
                        akhir: '',
                        bilHari: 0,
                        bilMinggu: undefined,
                        perincian: '',
                      });
                    }}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#0F2547] px-2.5 py-1 text-[11px] font-semibold text-white"
                  >
                    <Plus className="h-3 w-3 text-[#E5C158]" />
                    <span>Tambah</span>
                  </button>
                </div>
              </div>

              {editingPenggalIdx !== null && (
                <form
                  onSubmit={handleSavePenggal}
                  className="no-print border-b border-slate-200 bg-slate-50/80 p-4 space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#0F2547] uppercase">
                      {editingPenggalIdx === 'new' ? 'Tambah Penggal' : 'Edit Penggal'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setEditingPenggalIdx(null)}
                      className="rounded p-1 text-slate-400 hover:text-slate-700"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-6">
                    <div>
                      <label className="block text-[10px] font-semibold text-slate-600 uppercase">
                        Penggal
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={3}
                        value={penggalDraft.penggal}
                        onChange={(e) =>
                          setPenggalDraft({ ...penggalDraft, penggal: Number(e.target.value) || 1 })
                        }
                        className="mt-0.5 h-8 w-full rounded border border-slate-300 bg-white px-2 text-xs"
                      />
                    </div>
                    <div className="col-span-2 sm:col-span-3">
                      <label className="block text-[10px] font-semibold text-slate-600 uppercase">
                        Perkara
                      </label>
                      <input
                        type="text"
                        value={penggalDraft.perkara}
                        onChange={(e) =>
                          setPenggalDraft({ ...penggalDraft, perkara: e.target.value })
                        }
                        className="mt-0.5 h-8 w-full rounded border border-slate-300 bg-white px-2 text-xs font-semibold"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold text-slate-600 uppercase">
                        Hari
                      </label>
                      <input
                        type="number"
                        value={penggalDraft.bilHari}
                        onChange={(e) =>
                          setPenggalDraft({ ...penggalDraft, bilHari: Number(e.target.value) || 0 })
                        }
                        className="mt-0.5 h-8 w-full rounded border border-slate-300 bg-white px-2 text-xs"
                      />
                    </div>
                    {calendarYear === '2027' && (
                      <div>
                        <label className="block text-[10px] font-semibold text-slate-600 uppercase">
                          Minggu
                        </label>
                        <input
                          type="number"
                          value={penggalDraft.bilMinggu ?? ''}
                          onChange={(e) =>
                            setPenggalDraft({
                              ...penggalDraft,
                              bilMinggu: e.target.value ? Number(e.target.value) : undefined,
                            })
                          }
                          className="mt-0.5 h-8 w-full rounded border border-slate-300 bg-white px-2 text-xs"
                        />
                      </div>
                    )}
                    <div className="sm:col-span-2">
                      <label className="block text-[10px] font-semibold text-slate-600 uppercase">
                        Mula
                      </label>
                      <input
                        type="text"
                        value={penggalDraft.mula}
                        onChange={(e) => setPenggalDraft({ ...penggalDraft, mula: e.target.value })}
                        className="mt-0.5 h-8 w-full rounded border border-slate-300 bg-white px-2 font-mono text-xs"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[10px] font-semibold text-slate-600 uppercase">
                        Akhir
                      </label>
                      <input
                        type="text"
                        value={penggalDraft.akhir}
                        onChange={(e) =>
                          setPenggalDraft({ ...penggalDraft, akhir: e.target.value })
                        }
                        className="mt-0.5 h-8 w-full rounded border border-slate-300 bg-white px-2 font-mono text-xs"
                      />
                    </div>
                    <div className="col-span-2">
                      <label className="block text-[10px] font-semibold text-slate-600 uppercase">
                        Perincian
                      </label>
                      <input
                        type="text"
                        value={penggalDraft.perincian ?? ''}
                        onChange={(e) =>
                          setPenggalDraft({ ...penggalDraft, perincian: e.target.value })
                        }
                        className="mt-0.5 h-8 w-full rounded border border-slate-300 bg-white px-2 text-xs"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingPenggalIdx(null)}
                      className="rounded border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className="rounded bg-[#0F2547] px-3 py-1 text-xs font-semibold text-white"
                    >
                      Simpan
                    </button>
                  </div>
                </form>
              )}

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold tracking-wider text-slate-500 uppercase">
                    <tr>
                      <th className="px-4 py-2.5">Penggal</th>
                      <th className="px-4 py-2.5">Perkara</th>
                      <th className="px-4 py-2.5">Mula</th>
                      <th className="px-4 py-2.5">Akhir</th>
                      <th className="px-4 py-2.5 text-right">Hari</th>
                      {calendarYear === '2027' && (
                        <th className="px-4 py-2.5 text-right">Minggu</th>
                      )}
                      <th className="no-print px-3 py-2.5 text-right">Edit</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {activePenggal.map((row, idx) => {
                      const isCuti = row.perkara.toLowerCase().includes('cuti');
                      return (
                        <tr key={idx} className={isCuti ? 'bg-amber-50/50' : ''}>
                          <td className="px-4 py-2.5 font-mono text-xs font-semibold text-slate-700 tabular-nums whitespace-nowrap">
                            Penggal {row.penggal}
                          </td>
                          <td className="px-4 py-2.5">
                            <div className="font-medium text-slate-900">{row.perkara}</div>
                            {row.perincian && (
                              <div className="mt-0.5 text-[11px] text-slate-500">
                                {row.perincian}
                              </div>
                            )}
                          </td>
                          <td className="px-4 py-2.5 font-mono text-xs text-slate-600 tabular-nums">
                            {row.mula}
                          </td>
                          <td className="px-4 py-2.5 font-mono text-xs text-slate-600 tabular-nums">
                            {row.akhir}
                          </td>
                          <td className="px-4 py-2.5 text-right font-mono text-xs font-semibold text-slate-800 tabular-nums">
                            {row.bilHari}
                          </td>
                          {calendarYear === '2027' && (
                            <td className="px-4 py-2.5 text-right font-mono text-xs text-slate-600 tabular-nums">
                              {row.bilMinggu ?? '—'}
                            </td>
                          )}
                          <td className="no-print px-3 py-2.5 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingPenggalIdx(idx);
                                  setPenggalDraft({ ...row });
                                }}
                                className="rounded border border-slate-200 bg-white p-1 text-slate-600 hover:border-[#0F2547]"
                              >
                                <Pencil className="h-3 w-3 text-[#C89B2B]" />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setActivePenggal((prev) => prev.filter((_, i) => i !== idx))
                                }
                                className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                              >
                                <Trash2 className="h-3 w-3" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Hari Kelepasan Am / Cuti Perayaan */}
            {calendarYear === '2027' ? (
              <div className="rounded-xl border border-slate-200 bg-white xl:col-span-5">
                <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-200 px-5 py-4">
                  <div>
                    <h3 className="font-display text-base font-bold text-slate-900">
                      Cuti Perayaan & Tambahan KPM 2027
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Lampiran C KPM bagi Kumpulan A (Negeri Kelantan)
                    </p>
                  </div>
                  <div className="no-print flex items-center gap-1.5">
                    {isCuti2027Custom && (
                      <button
                        type="button"
                        onClick={() => {
                          resetCutiPerayaan2027();
                          setEditingCutiIdx(null);
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-[11px] font-semibold text-slate-600"
                      >
                        <RotateCcw className="h-3 w-3" />
                        <span>Asal</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCutiIdx('new');
                        setCutiDraft({
                          perayaan: '',
                          tarikhPerayaan: '',
                          cutiTambahanText: '',
                          catatan: '',
                        });
                      }}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#0F2547] px-2.5 py-1 text-[11px] font-semibold text-white"
                    >
                      <Plus className="h-3 w-3 text-[#E5C158]" />
                      <span>Tambah</span>
                    </button>
                  </div>
                </div>

                {editingCutiIdx !== null && (
                  <form
                    onSubmit={handleSaveCuti}
                    className="no-print border-b border-slate-200 bg-slate-50/80 p-4 space-y-2"
                  >
                    <input
                      type="text"
                      value={cutiDraft.perayaan}
                      onChange={(e) => setCutiDraft({ ...cutiDraft, perayaan: e.target.value })}
                      placeholder="Nama Perayaan"
                      className="h-8 w-full rounded border border-slate-300 bg-white px-2.5 text-xs font-semibold"
                    />
                    <input
                      type="text"
                      value={cutiDraft.tarikhPerayaan}
                      onChange={(e) =>
                        setCutiDraft({ ...cutiDraft, tarikhPerayaan: e.target.value })
                      }
                      placeholder="Tarikh Perayaan"
                      className="h-8 w-full rounded border border-slate-300 bg-white px-2.5 font-mono text-xs"
                    />
                    <textarea
                      rows={3}
                      value={cutiDraft.cutiTambahanText}
                      onChange={(e) =>
                        setCutiDraft({ ...cutiDraft, cutiTambahanText: e.target.value })
                      }
                      placeholder="Cuti Tambahan KPM (satu tarikh setiap baris)"
                      className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs"
                    />
                    <input
                      type="text"
                      value={cutiDraft.catatan}
                      onChange={(e) => setCutiDraft({ ...cutiDraft, catatan: e.target.value })}
                      placeholder="Catatan"
                      className="h-8 w-full rounded border border-slate-300 bg-white px-2.5 text-xs"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingCutiIdx(null)}
                        className="rounded border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700"
                      >
                        Batal
                      </button>
                      <button
                        type="submit"
                        className="rounded bg-[#0F2547] px-3 py-1 text-xs font-semibold text-white"
                      >
                        Simpan
                      </button>
                    </div>
                  </form>
                )}

                <div className="max-h-[430px] divide-y divide-slate-100 overflow-y-auto">
                  {cutiPerayaan2027.map((c, idx) => (
                    <div key={idx} className="px-5 py-3.5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-sm font-bold text-slate-900">{c.perayaan}</div>
                          <div className="mt-0.5 font-mono text-xs font-medium text-[#0F2547] tabular-nums">
                            {c.tarikhPerayaan}
                          </div>
                        </div>
                        <div className="no-print flex shrink-0 items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingCutiIdx(idx);
                              setCutiDraft({
                                perayaan: c.perayaan,
                                tarikhPerayaan: c.tarikhPerayaan,
                                cutiTambahanText: c.cutiTambahanKpm.join('\n'),
                                catatan: c.catatan,
                              });
                            }}
                            className="rounded border border-slate-200 p-1 text-slate-600 hover:border-[#0F2547]"
                          >
                            <Pencil className="h-3 w-3 text-[#C89B2B]" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setCutiPerayaan2027((prev) => prev.filter((_, i) => i !== idx))
                            }
                            className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                      {c.cutiTambahanKpm.length > 0 && (
                        <div className="mt-2 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-700">
                          <div className="font-semibold text-slate-800">
                            Cuti Tambahan KPM:
                          </div>
                          <ul className="mt-1 space-y-0.5 font-mono text-[11px] tabular-nums">
                            {c.cutiTambahanKpm.map((d, dIdx) => (
                              <li key={dIdx}>{d}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      <div className="mt-1.5 text-[11px] text-slate-500">{c.catatan}</div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-slate-200 bg-white xl:col-span-5">
                <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-200 px-5 py-4">
                  <div>
                    <h3 className="font-display text-base font-bold text-slate-900">
                      Hari Kelepasan Am {calendarYear}
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Cuti Persekutuan dan Negeri Kelantan ({activeHolidays.length} tarikh)
                    </p>
                  </div>
                  <div className="no-print flex items-center gap-1.5">
                    {isActiveHolidaysCustom && (
                      <button
                        type="button"
                        onClick={() => {
                          resetActiveHolidays();
                          setEditingHolidayIdx(null);
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-[11px] font-semibold text-slate-600"
                      >
                        <RotateCcw className="h-3 w-3" />
                        <span>Asal</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setEditingHolidayIdx('new');
                        setHolidayDraft({
                          nama: '',
                          tarikh: '',
                          hari: '',
                          kategori: 'Persekutuan',
                        });
                      }}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#0F2547] px-2.5 py-1 text-[11px] font-semibold text-white"
                    >
                      <Plus className="h-3 w-3 text-[#E5C158]" />
                      <span>Tambah</span>
                    </button>
                  </div>
                </div>

                {editingHolidayIdx !== null && (
                  <form
                    onSubmit={handleSaveHoliday}
                    className="no-print border-b border-slate-200 bg-slate-50/80 p-4 space-y-2"
                  >
                    <input
                      type="text"
                      value={holidayDraft.nama}
                      onChange={(e) => setHolidayDraft({ ...holidayDraft, nama: e.target.value })}
                      placeholder="Nama Hari Kelepasan"
                      className="h-8 w-full rounded border border-slate-300 bg-white px-2.5 text-xs font-semibold"
                    />
                    <div className="grid grid-cols-3 gap-2">
                      <input
                        type="text"
                        value={holidayDraft.tarikh}
                        onChange={(e) =>
                          setHolidayDraft({ ...holidayDraft, tarikh: e.target.value })
                        }
                        placeholder="Tarikh (cth: 16 September 2027)"
                        className="h-8 rounded border border-slate-300 bg-white px-2 text-xs"
                      />
                      <input
                        type="text"
                        value={holidayDraft.hari}
                        onChange={(e) => setHolidayDraft({ ...holidayDraft, hari: e.target.value })}
                        placeholder="Hari"
                        className="h-8 rounded border border-slate-300 bg-white px-2 text-xs"
                      />
                      <select
                        value={holidayDraft.kategori}
                        onChange={(e) =>
                          setHolidayDraft({
                            ...holidayDraft,
                            kategori: e.target.value as PublicHoliday['kategori'],
                          })
                        }
                        className="h-8 rounded border border-slate-300 bg-white px-2 text-xs"
                      >
                        <option value="Persekutuan">Persekutuan</option>
                        <option value="Negeri Kelantan">Negeri Kelantan</option>
                      </select>
                    </div>
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingHolidayIdx(null)}
                        className="rounded border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700"
                      >
                        Batal
                      </button>
                      <button
                        type="submit"
                        className="rounded bg-[#0F2547] px-3 py-1 text-xs font-semibold text-white"
                      >
                        Simpan
                      </button>
                    </div>
                  </form>
                )}

                <div className="max-h-[370px] divide-y divide-slate-100 overflow-y-auto">
                  {activeHolidays.map((h, idx) => (
                    <div key={idx} className="flex items-start justify-between gap-3 px-5 py-3">
                      <div>
                        <div className="text-sm font-semibold text-slate-900">{h.nama}</div>
                        <div className="mt-0.5 text-xs text-slate-500">
                          {h.tarikh} · {h.hari}
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        <span
                          className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                            h.kategori === 'Negeri Kelantan'
                              ? 'bg-emerald-50 text-emerald-800'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {h.kategori}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingHolidayIdx(idx);
                            setHolidayDraft({ ...h });
                          }}
                          className="no-print rounded border border-slate-200 p-1 text-slate-600 hover:border-[#0F2547]"
                        >
                          <Pencil className="h-3 w-3 text-[#C89B2B]" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setActiveHolidays((prev) => prev.filter((_, i) => i !== idx))
                          }
                          className="no-print rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Hari Kelepasan Am 2027 (Cuti Umum Persekutuan & Negeri Kelantan) */}
          {calendarYear === '2027' && (
            <div className="rounded-xl border border-slate-200 bg-white">
              <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-200 px-5 py-4">
                <div>
                  <h3 className="font-display text-base font-bold text-slate-900">
                    Hari Kelepasan Am 2027 (Persekutuan & Negeri Kelantan)
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Disegerakkan secara langsung dengan kotak Makluman Program Mingguan & mesej
                    WhatsApp Admin ({hariKelepasan2027.length} tarikh)
                  </p>
                </div>
                <div className="no-print flex items-center gap-1.5">
                  {isKelepasan2027Custom && (
                    <button
                      type="button"
                      onClick={() => {
                        resetHariKelepasan2027();
                        setEditingHolidayIdx(null);
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-[11px] font-semibold text-slate-600"
                    >
                      <RotateCcw className="h-3 w-3" />
                      <span>Asal</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setEditingHolidayIdx('new');
                      setHolidayDraft({
                        nama: '',
                        tarikh: '',
                        hari: '',
                        kategori: 'Persekutuan',
                      });
                    }}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#0F2547] px-2.5 py-1 text-[11px] font-semibold text-white"
                  >
                    <Plus className="h-3 w-3 text-[#E5C158]" />
                    <span>Tambah Cuti Umum 2027</span>
                  </button>
                </div>
              </div>

              {editingHolidayIdx !== null && (
                <form
                  onSubmit={handleSaveHoliday}
                  className="no-print border-b border-slate-200 bg-slate-50/80 p-4 space-y-2"
                >
                  <input
                    type="text"
                    value={holidayDraft.nama}
                    onChange={(e) => setHolidayDraft({ ...holidayDraft, nama: e.target.value })}
                    placeholder="Nama Hari Kelepasan 2027"
                    className="h-8 w-full rounded border border-slate-300 bg-white px-2.5 text-xs font-semibold"
                  />
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    <input
                      type="text"
                      value={holidayDraft.tarikh}
                      onChange={(e) =>
                        setHolidayDraft({ ...holidayDraft, tarikh: e.target.value })
                      }
                      placeholder="Tarikh (cth: 16 September 2027)"
                      className="h-8 rounded border border-slate-300 bg-white px-2 text-xs"
                    />
                    <input
                      type="text"
                      value={holidayDraft.hari}
                      onChange={(e) => setHolidayDraft({ ...holidayDraft, hari: e.target.value })}
                      placeholder="Hari"
                      className="h-8 rounded border border-slate-300 bg-white px-2 text-xs"
                    />
                    <select
                      value={holidayDraft.kategori}
                      onChange={(e) =>
                        setHolidayDraft({
                          ...holidayDraft,
                          kategori: e.target.value as PublicHoliday['kategori'],
                        })
                      }
                      className="h-8 rounded border border-slate-300 bg-white px-2 text-xs"
                    >
                      <option value="Persekutuan">Persekutuan</option>
                      <option value="Negeri Kelantan">Negeri Kelantan</option>
                    </select>
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingHolidayIdx(null)}
                      className="rounded border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className="rounded bg-[#0F2547] px-3 py-1 text-xs font-semibold text-white"
                    >
                      Simpan
                    </button>
                  </div>
                </form>
              )}

              <div className="grid grid-cols-1 divide-y divide-slate-100 md:grid-cols-2 md:divide-y-0">
                {hariKelepasan2027.map((h, idx) => (
                  <div
                    key={idx}
                    className="flex items-start justify-between gap-3 border-b border-slate-100 px-5 py-3 md:odd:border-r"
                  >
                    <div>
                      <div className="text-sm font-semibold text-slate-900">{h.nama}</div>
                      <div className="mt-0.5 text-xs text-slate-500 tabular-nums">
                        {h.tarikh} · {h.hari}
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <span
                        className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                          h.kategori === 'Negeri Kelantan'
                            ? 'bg-emerald-50 text-emerald-800'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {h.kategori}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingHolidayIdx(idx);
                          setHolidayDraft({ ...h });
                        }}
                        className="no-print rounded border border-slate-200 p-1 text-slate-600 hover:border-[#0F2547]"
                      >
                        <Pencil className="h-3 w-3 text-[#C89B2B]" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setHariKelepasan2027((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="no-print rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Linked Takwim Source File Auto-Sync Bar */}
      <div className="no-print rounded-xl border border-slate-200 bg-white px-4 py-3">
        <input
          ref={takwimFileUploadRef}
          type="file"
          accept=".csv,.tsv,.txt,text/csv,text/plain"
          className="hidden"
          onChange={handleUploadTakwimCsv}
        />
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 font-bold text-[#0F2547]">
              <FileSpreadsheet className="h-3.5 w-3.5 text-[#C89B2B]" />
              <span>Fail Takwim Dipautkan:</span>
            </span>
            <span className="font-semibold text-slate-800">{takwimSyncConfig.sourceLabel}</span>
            {takwimSyncState.monthsSynced.length > 0 && (
              <span className="text-slate-500">
                · {takwimSyncState.monthsSynced.join(', ')} ({takwimSyncState.syncedEventsCount}{' '}
                tarikh aktif)
              </span>
            )}
            {takwimSyncConfig.autoSyncEnabled && (
              <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">
                <CheckCircle2 className="h-3 w-3" />
                <span>Auto-Segerak</span>
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {takwimSyncState.monthsSynced[0] && (
              <button
                type="button"
                onClick={() => setSelectedMonth(takwimSyncState.monthsSynced[0])}
                className="inline-flex h-8 items-center gap-1 rounded-lg border border-amber-200 bg-amber-50/70 px-2.5 text-xs font-semibold text-[#0F2547] transition-colors hover:bg-amber-100/80 whitespace-nowrap"
              >
                <CalendarDays className="h-3.5 w-3.5 text-[#C89B2B]" />
                <span>Lihat {takwimSyncState.monthsSynced[0]}</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleSyncTakwimFile}
              disabled={takwimSyncState.status === 'syncing'}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#0F2547] px-3 text-xs font-semibold text-white transition-colors hover:bg-[#163464] disabled:opacity-60 whitespace-nowrap"
            >
              {takwimSyncState.status === 'syncing' ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin text-[#E5C158]" />
              ) : (
                <RefreshCw className="h-3.5 w-3.5 text-[#E5C158]" />
              )}
              <span>Segerak Fail</span>
            </button>
            <button
              type="button"
              onClick={() => setShowTakwimLinkSettings((prev) => !prev)}
              className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                showTakwimLinkSettings
                  ? 'border-[#0F2547] bg-[#0F2547]/5 text-[#0F2547]'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
              }`}
            >
              <Settings2 className="h-3.5 w-3.5" />
              <span>Pautan Fail</span>
            </button>
            <a
              href={takwimSyncConfig.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 transition-colors hover:border-[#0F2547] hover:text-[#0F2547] whitespace-nowrap"
            >
              <span>Buka Fail</span>
              <ExternalLink className="h-3 w-3 text-[#C89B2B]" />
            </a>
          </div>
        </div>

        {takwimSyncNotice && (
          <div
            className={`mt-2.5 rounded-lg border px-3 py-2 text-xs font-medium ${
              takwimSyncNotice.type === 'ok'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                : 'border-rose-200 bg-rose-50 text-rose-900'
            }`}
          >
            {takwimSyncNotice.text}
          </div>
        )}

        {showTakwimLinkSettings && (
          <form
            onSubmit={handleSaveTakwimLinkSettings}
            className="mt-3 space-y-3 border-t border-slate-100 pt-3"
          >
            <div className="grid grid-cols-1 gap-2.5 md:grid-cols-3">
              <div className="md:col-span-2">
                <label className="block text-[11px] font-bold text-slate-700">
                  Pautan Fail Takwim (Fail Rasmi / Google Sheets / URL CSV)
                </label>
                <input
                  type="text"
                  value={takwimUrlDraft}
                  onChange={(e) => setTakwimUrlDraft(e.target.value)}
                  placeholder="/assets/aistudio/TAKWIM_PERSEKOLAHAN_2027_bb7c1884 atau pautan Google Sheets"
                  className="mt-1 h-8 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 font-mono text-xs text-slate-800 focus:border-[#0F2547] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700">
                  Nama Paparan Fail
                </label>
                <input
                  type="text"
                  value={takwimLabelDraft}
                  onChange={(e) => setTakwimLabelDraft(e.target.value)}
                  className="mt-1 h-8 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs text-slate-800 focus:border-[#0F2547] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-3">
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={takwimAutoSyncDraft}
                    onChange={(e) => setTakwimAutoSyncDraft(e.target.checked)}
                    className="h-3.5 w-3.5 rounded border-slate-300 text-[#0F2547]"
                  />
                  <span>Auto-Segerak</span>
                </label>
                <select
                  value={takwimIntervalDraft}
                  onChange={(e) => setTakwimIntervalDraft(Number(e.target.value))}
                  className="h-8 rounded-lg border border-slate-200 bg-white px-2 text-xs font-semibold text-slate-700"
                >
                  <option value={1}>Setiap 1 minit</option>
                  <option value={2}>Setiap 2 minit</option>
                  <option value={5}>Setiap 5 minit</option>
                  <option value={10}>Setiap 10 minit</option>
                  <option value={0}>Manual sahaja</option>
                </select>
                <button
                  type="button"
                  onClick={() => takwimFileUploadRef.current?.click()}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Upload className="h-3.5 w-3.5 text-[#C89B2B]" />
                  <span>Muat Naik Fail Takwim (.csv)</span>
                </button>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleResetDefaultTakwimSource}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Fail Asal 2027</span>
                </button>
                <button
                  type="submit"
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#0F2547] px-3 text-xs font-semibold text-white hover:bg-[#163464]"
                >
                  <Check className="h-3.5 w-3.5 text-[#E5C158]" />
                  <span>Simpan &amp; Segerak</span>
                </button>
              </div>
            </div>
          </form>
        )}
      </div>

      {/* Filter Bar */}
      <div className="no-print rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
              <CalendarDays className="h-4 w-4 text-[#0F2547]" />
              <span>Takwim Aktiviti 2026–2027</span>
            </div>
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="h-9 rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm font-medium text-slate-800 focus:border-[#0F2547] focus:outline-none"
              aria-label="Tapis mengikut bulan"
            >
              <option value="semua">Semua Bulan (Jan 2026 – Dis 2027)</option>
              {availableMonths.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>

            {!lockPillarFilter && (
              <select
                value={selectedPillar}
                onChange={(e) =>
                  setSelectedPillar(e.target.value as ManagementPillar | 'semua')
                }
                className="h-9 rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm font-medium text-slate-800 focus:border-[#0F2547] focus:outline-none"
                aria-label="Tapis mengikut sektor"
              >
                {Object.entries(PILLAR_LABELS).map(([k, label]) => (
                  <option key={k} value={k}>
                    {label}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari mesyuarat, peperiksaan, sukan..."
                className="h-9 w-full rounded-lg border border-slate-200 bg-white pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F2547] focus:outline-none"
              />
            </div>
            {isEventsCustom && (
              <button
                type="button"
                onClick={() => {
                  resetEvents();
                  setEditingEventIdx(null);
                }}
                className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Set Semula</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                const defaultBulan =
                  selectedMonth === 'semua' ? TAKWIM_MONTHS[0] : selectedMonth;
                setEditingEventIdx('new');
                setEventDraft({
                  bulan: defaultBulan,
                  bulanIndex: Math.max(0, TAKWIM_MONTHS.indexOf(defaultBulan)),
                  tarikh: 1,
                  hari: 'A',
                  pentadbiran: '',
                  kurikulum: '',
                  hem: '',
                  kokurikulum: '',
                });
              }}
              className="inline-flex h-9 items-center gap-1 rounded-lg bg-[#0F2547] px-3 text-xs font-semibold text-white hover:bg-[#163464]"
            >
              <Plus className="h-3.5 w-3.5 text-[#E5C158]" />
              <span>Tambah Aktiviti</span>
            </button>
          </div>
        </div>
      </div>

      {editingEventIdx !== null && (
        <form
          onSubmit={handleSaveEvent}
          className="no-print rounded-xl border border-[#0F2547]/30 bg-white p-5 space-y-3"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#0F2547] uppercase">
              {editingEventIdx === 'new' ? 'Tambah Aktiviti Takwim' : 'Edit Aktiviti Takwim'}
            </span>
            <button
              type="button"
              onClick={() => setEditingEventIdx(null)}
              className="rounded p-1 text-slate-400 hover:text-slate-700"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-6">
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-semibold text-slate-600 uppercase">
                Bulan
              </label>
              <select
                value={eventDraft.bulan}
                onChange={(e) => setEventDraft({ ...eventDraft, bulan: e.target.value })}
                className="mt-1 h-8 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs"
              >
                {TAKWIM_MONTHS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 uppercase">
                Tarikh
              </label>
              <input
                type="number"
                min={1}
                max={31}
                value={eventDraft.tarikh}
                onChange={(e) =>
                  setEventDraft({ ...eventDraft, tarikh: Number(e.target.value) || 1 })
                }
                className="mt-1 h-8 w-full rounded-lg border border-slate-300 px-2.5 font-mono text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 uppercase">
                Hari (A/I/Se/R/K/J/Sa)
              </label>
              <input
                type="text"
                value={eventDraft.hari}
                onChange={(e) => setEventDraft({ ...eventDraft, hari: e.target.value })}
                className="mt-1 h-8 w-full rounded-lg border border-slate-300 px-2.5 text-xs"
              />
            </div>
            <div className="sm:col-span-3">
              <label className="block text-[11px] font-semibold text-slate-600 uppercase">
                Pentadbiran
              </label>
              <input
                type="text"
                value={eventDraft.pentadbiran ?? ''}
                onChange={(e) => setEventDraft({ ...eventDraft, pentadbiran: e.target.value })}
                className="mt-1 h-8 w-full rounded-lg border border-slate-300 px-2.5 text-xs"
              />
            </div>
            <div className="sm:col-span-3">
              <label className="block text-[11px] font-semibold text-slate-600 uppercase">
                Kurikulum
              </label>
              <input
                type="text"
                value={eventDraft.kurikulum ?? ''}
                onChange={(e) => setEventDraft({ ...eventDraft, kurikulum: e.target.value })}
                className="mt-1 h-8 w-full rounded-lg border border-slate-300 px-2.5 text-xs"
              />
            </div>
            <div className="sm:col-span-3">
              <label className="block text-[11px] font-semibold text-slate-600 uppercase">
                Hal Ehwal Murid (HEM)
              </label>
              <input
                type="text"
                value={eventDraft.hem ?? ''}
                onChange={(e) => setEventDraft({ ...eventDraft, hem: e.target.value })}
                className="mt-1 h-8 w-full rounded-lg border border-slate-300 px-2.5 text-xs"
              />
            </div>
            <div className="sm:col-span-3">
              <label className="block text-[11px] font-semibold text-slate-600 uppercase">
                Kokurikulum
              </label>
              <input
                type="text"
                value={eventDraft.kokurikulum ?? ''}
                onChange={(e) => setEventDraft({ ...eventDraft, kokurikulum: e.target.value })}
                className="mt-1 h-8 w-full rounded-lg border border-slate-300 px-2.5 text-xs"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditingEventIdx(null)}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700"
            >
              Batal
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#0F2547] px-3.5 py-1.5 text-xs font-semibold text-white"
            >
              Simpan Aktiviti
            </button>
          </div>
        </form>
      )}

      {/* Events Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold tracking-wider text-slate-500 uppercase">
              <tr>
                <th className="w-36 px-4 py-3">Tarikh</th>
                {(selectedPillar === 'semua' || selectedPillar === 'pentadbiran') && (
                  <th className="px-4 py-3">Pentadbiran</th>
                )}
                {(selectedPillar === 'semua' || selectedPillar === 'kurikulum') && (
                  <th className="px-4 py-3">Kurikulum</th>
                )}
                {(selectedPillar === 'semua' || selectedPillar === 'hem') && (
                  <th className="px-4 py-3">Hal Ehwal Murid</th>
                )}
                {(selectedPillar === 'semua' || selectedPillar === 'kokurikulum') && (
                  <th className="px-4 py-3">Kokurikulum</th>
                )}
                <th className="no-print px-4 py-3 text-right">Edit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredEvents.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-sm text-slate-500">
                    Tiada aktiviti takwim sepadan dengan penapis semasa.
                  </td>
                </tr>
              ) : (
                filteredEvents.map(({ ev, originalIdx }) => (
                  <tr
                    key={`${ev.bulan}-${ev.tarikh}-${originalIdx}`}
                    className="align-top hover:bg-slate-50/70"
                  >
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="font-mono text-xs font-bold text-[#0F2547] tabular-nums">
                        {String(ev.tarikh).padStart(2, '0')} {ev.bulan}
                      </div>
                      <div className="mt-0.5 text-xs text-slate-500">Hari: {ev.hari}</div>
                    </td>
                    {(selectedPillar === 'semua' || selectedPillar === 'pentadbiran') && (
                      <td className="px-4 py-3 text-xs leading-relaxed text-slate-700">
                        {ev.pentadbiran || <span className="text-slate-300">—</span>}
                      </td>
                    )}
                    {(selectedPillar === 'semua' || selectedPillar === 'kurikulum') && (
                      <td className="px-4 py-3 text-xs leading-relaxed text-slate-700">
                        {ev.kurikulum || <span className="text-slate-300">—</span>}
                      </td>
                    )}
                    {(selectedPillar === 'semua' || selectedPillar === 'hem') && (
                      <td className="px-4 py-3 text-xs leading-relaxed text-slate-700">
                        {ev.hem || <span className="text-slate-300">—</span>}
                      </td>
                    )}
                    {(selectedPillar === 'semua' || selectedPillar === 'kokurikulum') && (
                      <td className="px-4 py-3 text-xs leading-relaxed text-slate-700">
                        {ev.kokurikulum || <span className="text-slate-300">—</span>}
                      </td>
                    )}
                    <td className="no-print px-4 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingEventIdx(originalIdx);
                            setEventDraft({ ...ev });
                          }}
                          className="rounded-md border border-slate-200 bg-white p-1 text-slate-600 hover:border-[#0F2547]"
                          title="Edit aktiviti"
                        >
                          <Pencil className="h-3.5 w-3.5 text-[#C89B2B]" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setEvents((prev) => prev.filter((_, i) => i !== originalIdx))
                          }
                          className="rounded-md p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                          title="Padam aktiviti"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
