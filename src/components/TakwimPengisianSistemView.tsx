import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Copy,
  Download,
  ExternalLink,
  Image as ImageIcon,
  Layers,
  MessageSquare,
  Pencil,
  Plus,
  Printer,
  RotateCcw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  buildTakwimSistemCsv,
  DEFAULT_ROLE_CHECKLIST,
  DEFAULT_SISTEM_LIST,
  DEFAULT_TAKWIM_SISTEM_ENTRIES,
  getDateWindowInfo,
  PengisianCompletionStatus,
  RINGKASAN_SISTEM_GURU,
  RoleChecklistItem,
  SistemDomainGroup,
  SistemPengisianConfig,
  TakwimSistemEntry,
} from '../data/takwimSistemData';
import { useEditableSlice } from '../utils/editableDataStore';

const DEFAULT_ADMIN_WA = '60193815877';

const STATUS_LABELS: Record<PengisianCompletionStatus, string> = {
  'belum-mula': 'Belum Mula',
  'sedang-diisi': 'Sedang Diisi',
  selesai: 'Selesai',
};

const DOMAIN_LABELS: Record<SistemDomainGroup, string> = {
  'murid-kualiti': 'Pentaksiran Murid & Kualiti',
  'sistem-guru': 'Sistem Pengemaskinian Guru',
};

export const TakwimPengisianSistemView: React.FC = () => {
  const [systems, setSystems, resetSystems, isSystemsCustom] = useEditableSlice<
    SistemPengisianConfig[]
  >('takwim_sistem_list_v4', DEFAULT_SISTEM_LIST);

  const [entries, setEntries, resetEntries, isEntriesCustom] = useEditableSlice<
    TakwimSistemEntry[]
  >('takwim_sistem_entries_v4', DEFAULT_TAKWIM_SISTEM_ENTRIES);

  const [roleChecklist, setRoleChecklist, resetRoleChecklist, isRolesCustom] = useEditableSlice<
    RoleChecklistItem[]
  >('takwim_sistem_role_checklist_v4', DEFAULT_ROLE_CHECKLIST);

  const isAnyCustom = isSystemsCustom || isEntriesCustom || isRolesCustom;

  const [domainFilter, setDomainFilter] = useState<'semua' | SistemDomainGroup>('semua');
  const [selectedSistemId, setSelectedSistemId] = useState<string>('semua');
  const [showGuruSummary, setShowGuruSummary] = useState<boolean>(true);
  const [query, setQuery] = useState('');
  const [kumpulanFilter, setKumpulanFilter] = useState<string>('semua');
  const [statusFilter, setStatusFilter] = useState<'semua' | PengisianCompletionStatus>('semua');

  // Reference image modal & inline preview toggle
  const [showImageSection, setShowImageSection] = useState(true);
  const [imageModalUrl, setImageModalUrl] = useState<{ url: string; title: string } | null>(null);
  const [imageFailed, setImageFailed] = useState(false);

  // Add/Edit System form
  const [systemFormOpen, setSystemFormOpen] = useState(false);
  const [editingSystemId, setEditingSystemId] = useState<string | null>(null);
  const [systemDraft, setSystemDraft] = useState({
    kod: '',
    nama: '',
    kategori: '',
    domain: 'sistem-guru' as SistemDomainGroup,
    penerangan: '',
    portalUrl: '',
    penyelarasUtama: '',
  });
  const [systemError, setSystemError] = useState('');

  // Add/Edit Entry form
  const [entryFormOpen, setEntryFormOpen] = useState(false);
  const [editingEntryId, setEditingEntryId] = useState<string | null>(null);
  const [entryDraft, setEntryDraft] = useState<Omit<TakwimSistemEntry, 'id'>>({
    sistemId: 'sppb-akademik',
    kumpulan: '',
    standard: '',
    sesi: 'Kendiri',
    tahun: '2026',
    tarikhMula: '',
    tarikhTamat: '',
    penyelaras: '',
    catatan: '',
    statusPengisian: 'belum-mula',
  });
  const [entryError, setEntryError] = useState('');

  // Add/Edit Role Checklist item
  const [roleFormOpen, setRoleFormOpen] = useState(false);
  const [editingRoleId, setEditingRoleId] = useState<string | null>(null);
  const [roleDraft, setRoleDraft] = useState({
    peranan: '',
    tugasan: '',
    tarikhAkhir: '',
    sistemId: 'sppb-akademik',
  });

  // WhatsApp copy state & reset confirmation
  const [copiedWa, setCopiedWa] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const systemMap = useMemo(() => new Map(systems.map((s) => [s.id, s])), [systems]);

  const domainCounts = useMemo(() => {
    let muridKualiti = 0;
    let sistemGuru = 0;
    for (const s of systems) {
      if (s.domain === 'sistem-guru') sistemGuru += 1;
      else muridKualiti += 1;
    }
    return { muridKualiti, sistemGuru };
  }, [systems]);

  const visibleSystems = useMemo(() => {
    if (domainFilter === 'semua') return systems;
    return systems.filter((s) => s.domain === domainFilter);
  }, [systems, domainFilter]);

  const visibleSystemIds = useMemo(
    () => new Set(visibleSystems.map((s) => s.id)),
    [visibleSystems]
  );

  const activeSystem = useMemo(
    () => (selectedSistemId === 'semua' ? null : systemMap.get(selectedSistemId) ?? null),
    [selectedSistemId, systemMap]
  );

  const domainEntriesCount = useMemo(() => {
    if (domainFilter === 'semua') return entries.length;
    return entries.filter((e) => visibleSystemIds.has(e.sistemId)).length;
  }, [entries, domainFilter, visibleSystemIds]);

  const scopedEntries = useMemo(() => {
    if (selectedSistemId !== 'semua') {
      return entries.filter((e) => e.sistemId === selectedSistemId);
    }
    if (domainFilter !== 'semua') {
      return entries.filter((e) => visibleSystemIds.has(e.sistemId));
    }
    return entries;
  }, [entries, selectedSistemId, domainFilter, visibleSystemIds]);

  const availableKumpulan = useMemo(() => {
    const set = new Set<string>();
    for (const e of scopedEntries) {
      if (e.kumpulan.trim()) set.add(e.kumpulan.trim());
    }
    return Array.from(set);
  }, [scopedEntries]);

  const filteredEntries = useMemo(() => {
    const q = query.trim().toLowerCase();
    return scopedEntries.filter((e) => {
      if (kumpulanFilter !== 'semua' && e.kumpulan !== kumpulanFilter) return false;
      if (statusFilter !== 'semua' && e.statusPengisian !== statusFilter) return false;
      if (!q) return true;
      const sys = systemMap.get(e.sistemId);
      const hay = `${sys?.kod ?? ''} ${sys?.nama ?? ''} ${sys?.kategori ?? ''} ${e.kumpulan} ${e.standard} ${e.sesi} ${e.tahun} ${e.tarikhMula} ${e.tarikhTamat} ${e.tarikhMulaLabel ?? ''} ${e.tarikhTamatLabel ?? ''} ${e.penyelaras ?? ''} ${e.catatan ?? ''}`.toLowerCase();
      return hay.includes(q);
    });
  }, [scopedEntries, kumpulanFilter, statusFilter, query, systemMap]);

  const groupedBySystem = useMemo(() => {
    if (selectedSistemId !== 'semua') return null;
    return visibleSystems
      .map((sys) => ({
        system: sys,
        items: filteredEntries.filter((e) => e.sistemId === sys.id),
      }))
      .filter((g) => g.items.length > 0);
  }, [selectedSistemId, visibleSystems, filteredEntries]);

  const stats = useMemo(() => {
    let dibuka = 0;
    let hampirTamat = 0;
    let tamat = 0;
    let selesai = 0;
    for (const e of scopedEntries) {
      if (e.statusPengisian === 'selesai') selesai += 1;
      const win = getDateWindowInfo(e.tarikhMula, e.tarikhTamat);
      if (win.state === 'dibuka') dibuka += 1;
      else if (win.state === 'hampir-tamat') {
        dibuka += 1;
        hampirTamat += 1;
      } else if (win.state === 'tamat') {
        tamat += 1;
      }
    }
    return {
      total: scopedEntries.length,
      dibuka,
      hampirTamat,
      tamat,
      selesai,
    };
  }, [scopedEntries]);

  const openNewSystemForm = () => {
    setEditingSystemId(null);
    setSystemDraft({
      kod: '',
      nama: '',
      kategori: 'Sistem Tambahan',
      domain: domainFilter === 'murid-kualiti' ? 'murid-kualiti' : 'sistem-guru',
      penerangan: '',
      portalUrl: '',
      penyelarasUtama: '',
    });
    setSystemError('');
    setSystemFormOpen(true);
    setEntryFormOpen(false);
  };

  const openEditSystemForm = (sys: SistemPengisianConfig) => {
    setEditingSystemId(sys.id);
    setSystemDraft({
      kod: sys.kod,
      nama: sys.nama,
      kategori: sys.kategori,
      domain: sys.domain,
      penerangan: sys.penerangan,
      portalUrl: sys.portalUrl ?? '',
      penyelarasUtama: sys.penyelarasUtama ?? '',
    });
    setSystemError('');
    setSystemFormOpen(true);
    setEntryFormOpen(false);
  };

  const handleSaveSystem = (e: React.FormEvent) => {
    e.preventDefault();
    const kod = systemDraft.kod.trim();
    const nama = systemDraft.nama.trim();
    if (!kod || !nama) {
      setSystemError('Sila masukkan kod ringkas (cth: e-Operasi) dan nama penuh sistem.');
      return;
    }

    if (editingSystemId) {
      setSystems((prev) =>
        prev.map((s) =>
          s.id === editingSystemId
            ? {
                ...s,
                kod,
                nama,
                domain: systemDraft.domain,
                kategori: systemDraft.kategori.trim() || s.kategori,
                penerangan: systemDraft.penerangan.trim() || s.penerangan,
                portalUrl: systemDraft.portalUrl.trim() || undefined,
                penyelarasUtama: systemDraft.penyelarasUtama.trim() || undefined,
              }
            : s
        )
      );
    } else {
      const slug = kod
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
      const newId = `${slug || 'sistem'}-${Date.now().toString(36)}`;
      const created: SistemPengisianConfig = {
        id: newId,
        kod,
        nama,
        domain: systemDraft.domain,
        kategori: systemDraft.kategori.trim() || 'Sistem Tambahan',
        penerangan:
          systemDraft.penerangan.trim() ||
          `Takwim rasmi pengisian dan kemaskini data bagi sistem ${nama}.`,
        portalUrl: systemDraft.portalUrl.trim() || undefined,
        penyelarasUtama: systemDraft.penyelarasUtama.trim() || undefined,
      };
      setSystems((prev) => [...prev, created]);
      setDomainFilter('semua');
      setSelectedSistemId(newId);
      setKumpulanFilter('semua');
    }

    setSystemFormOpen(false);
    setEditingSystemId(null);
  };

  const openNewEntryForm = () => {
    const targetSistemId =
      selectedSistemId !== 'semua' ? selectedSistemId : systems[0]?.id ?? 'sppb-akademik';
    setEditingEntryId(null);
    setEntryDraft({
      sistemId: targetSistemId,
      kumpulan: '',
      standard: '',
      sesi: 'Kendiri',
      tahun: '2026',
      tarikhMula: '',
      tarikhTamat: '',
      penyelaras: systemMap.get(targetSistemId)?.penyelarasUtama ?? '',
      catatan: '',
      statusPengisian: 'belum-mula',
    });
    setEntryError('');
    setEntryFormOpen(true);
    setSystemFormOpen(false);
  };

  const openEditEntryForm = (entry: TakwimSistemEntry) => {
    setEditingEntryId(entry.id);
    setEntryDraft({
      sistemId: entry.sistemId,
      kumpulan: entry.kumpulan,
      standard: entry.standard,
      sesi: entry.sesi,
      tahun: entry.tahun,
      tarikhMula: entry.tarikhMula,
      tarikhTamat: entry.tarikhTamat,
      tarikhMulaLabel: entry.tarikhMulaLabel,
      tarikhTamatLabel: entry.tarikhTamatLabel,
      penyelaras: entry.penyelaras ?? '',
      catatan: entry.catatan ?? '',
      statusPengisian: entry.statusPengisian,
    });
    setEntryError('');
    setEntryFormOpen(true);
    setSystemFormOpen(false);
  };

  const handleSaveEntry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!entryDraft.kumpulan.trim() || !entryDraft.standard.trim()) {
      setEntryError('Sila masukkan Kumpulan / Sasaran dan Standard / Komponen pengisian.');
      return;
    }
    if (!entryDraft.tarikhMula.trim() || !entryDraft.tarikhTamat.trim()) {
      setEntryError('Sila masukkan Tarikh Mula dan Tarikh Tamat (format HH/BB/TTTT).');
      return;
    }

    const cleaned: Omit<TakwimSistemEntry, 'id'> = {
      sistemId: entryDraft.sistemId,
      kumpulan: entryDraft.kumpulan.trim(),
      standard: entryDraft.standard.trim(),
      sesi: entryDraft.sesi.trim() || 'Kendiri',
      tahun: entryDraft.tahun.trim() || '2026',
      tarikhMula: entryDraft.tarikhMula.trim(),
      tarikhTamat: entryDraft.tarikhTamat.trim(),
      penyelaras: entryDraft.penyelaras?.trim() || undefined,
      catatan: entryDraft.catatan?.trim() || undefined,
      statusPengisian: entryDraft.statusPengisian,
    };

    if (editingEntryId) {
      setEntries((prev) =>
        prev.map((item) => (item.id === editingEntryId ? { ...cleaned, id: editingEntryId } : item))
      );
    } else {
      setEntries((prev) => [
        ...prev,
        {
          ...cleaned,
          id: `ts-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        },
      ]);
    }

    setEntryFormOpen(false);
    setEditingEntryId(null);
  };

  const handleCycleStatus = (entryId: string, nextStatus: PengisianCompletionStatus) => {
    setEntries((prev) =>
      prev.map((item) => (item.id === entryId ? { ...item, statusPengisian: nextStatus } : item))
    );
  };

  const handleSaveRole = (e: React.FormEvent) => {
    e.preventDefault();
    if (!roleDraft.peranan.trim() || !roleDraft.tugasan.trim()) return;
    if (editingRoleId) {
      setRoleChecklist((prev) =>
        prev.map((r) =>
          r.id === editingRoleId
            ? {
                ...r,
                peranan: roleDraft.peranan.trim(),
                tugasan: roleDraft.tugasan.trim(),
                tarikhAkhir: roleDraft.tarikhAkhir.trim() || 'Mengikut Jadual',
                sistemIds: [roleDraft.sistemId],
              }
            : r
        )
      );
    } else {
      setRoleChecklist((prev) => [
        ...prev,
        {
          id: `role-${Date.now()}`,
          peranan: roleDraft.peranan.trim(),
          tugasan: roleDraft.tugasan.trim(),
          tarikhAkhir: roleDraft.tarikhAkhir.trim() || 'Mengikut Jadual',
          sistemIds: [roleDraft.sistemId],
          disemak: false,
        },
      ]);
    }
    setRoleFormOpen(false);
    setEditingRoleId(null);
  };

  const handleExportCsv = () => {
    const csv = buildTakwimSistemCsv(filteredEntries, systems);
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Takwim_Pengisian_Sistem_SMACH_${activeSystem?.kod.replace(/[^a-zA-Z0-9]+/g, '_') ?? 'Semua'}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 2500);
  };

  const whatsappSummary = useMemo(() => {
    const title = activeSystem
      ? `*TAKWIM PENGISIAN SISTEM — ${activeSystem.nama.toUpperCase()}*`
      : `*TAKWIM PENGISIAN SISTEM KPM 2026 — SM SAINS MACHANG*`;
    const lines = [
      title,
      `Jumlah Komponen: ${scopedEntries.length} | Selesai: ${stats.selesai}/${scopedEntries.length}`,
      '',
    ];
    scopedEntries.forEach((e, idx) => {
      const sys = systemMap.get(e.sistemId);
      const prefix = selectedSistemId === 'semua' && sys ? `[${sys.kod}] ` : '';
      const mula = e.tarikhMulaLabel ?? e.tarikhMula;
      const tamat = e.tarikhTamatLabel ?? e.tarikhTamat;
      lines.push(
        `${idx + 1}. ${prefix}${e.standard} (${e.kumpulan}): ${mula} – ${tamat} [${STATUS_LABELS[e.statusPengisian]}]`
      );
    });
    lines.push(
      '',
      'Mohon semua penyelaras, Guru Mata Pelajaran, Guru Kelas, Guru Penasihat & GBK melengkapkan pengisian sebelum tarikh tutup. Terima kasih.'
    );
    return lines.join('\n');
  }, [activeSystem, scopedEntries, stats.selesai, systemMap, selectedSistemId]);

  const handleCopyWa = async () => {
    try {
      await navigator.clipboard.writeText(whatsappSummary);
      setCopiedWa(true);
      setTimeout(() => setCopiedWa(false), 2000);
    } catch {
      setCopiedWa(false);
    }
  };

  const whatsappUrl = `https://wa.me/${DEFAULT_ADMIN_WA}?text=${encodeURIComponent(whatsappSummary)}`;

  const renderWindowBadge = (entry: TakwimSistemEntry) => {
    const win = getDateWindowInfo(entry.tarikhMula, entry.tarikhTamat);
    if (entry.statusPengisian === 'selesai') {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 whitespace-nowrap">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
          <span>Lengkap</span>
        </span>
      );
    }
    if (win.state === 'tamat') {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 whitespace-nowrap">
          <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
          <span>{win.label}</span>
        </span>
      );
    }
    if (win.state === 'hampir-tamat') {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 whitespace-nowrap">
          <Clock className="h-3.5 w-3.5 shrink-0" />
          <span>{win.label}</span>
        </span>
      );
    }
    if (win.state === 'dibuka') {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F2547] whitespace-nowrap">
          <CalendarClock className="h-3.5 w-3.5 shrink-0 text-[#C89B2B]" />
          <span>{win.label}</span>
        </span>
      );
    }
    return <span className="text-xs text-slate-500 whitespace-nowrap">{win.label}</span>;
  };

  const renderEntryRow = (entry: TakwimSistemEntry, idx: number) => (
    <tr key={entry.id} className="hover:bg-slate-50/70">
      <td className="px-3 py-3 text-center font-mono font-semibold text-slate-400 tabular-nums">
        {idx + 1}
      </td>
      <td className="px-3 py-3 font-semibold text-slate-800 whitespace-nowrap">
        {entry.kumpulan}
      </td>
      <td className="px-3 py-3">
        <div className="font-bold text-slate-900">{entry.standard}</div>
        {(entry.catatan || entry.penyelaras) && (
          <div className="mt-0.5 text-[11px] text-slate-500">
            {[entry.penyelaras, entry.catatan].filter(Boolean).join(' · ')}
          </div>
        )}
      </td>
      <td className="px-3 py-3 text-slate-700 whitespace-nowrap">{entry.sesi}</td>
      <td className="px-3 py-3 text-right font-mono font-medium text-slate-800 tabular-nums whitespace-nowrap">
        {entry.tarikhMulaLabel ?? entry.tarikhMula}
      </td>
      <td className="px-3 py-3 text-right font-mono font-bold text-slate-900 tabular-nums whitespace-nowrap">
        {entry.tarikhTamatLabel ?? entry.tarikhTamat}
      </td>
      <td className="px-3 py-3 whitespace-nowrap">{renderWindowBadge(entry)}</td>
      <td className="px-3 py-3 whitespace-nowrap">
        <select
          value={entry.statusPengisian}
          onChange={(e) =>
            handleCycleStatus(entry.id, e.target.value as PengisianCompletionStatus)
          }
          aria-label={`Status pengisian ${entry.standard}`}
          className={`h-7 rounded-md border px-2 text-[11px] font-semibold focus:border-[#0F2547] focus:outline-none ${
            entry.statusPengisian === 'selesai'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : entry.statusPengisian === 'sedang-diisi'
              ? 'border-amber-200 bg-amber-50 text-amber-800'
              : 'border-slate-200 bg-white text-slate-700'
          }`}
        >
          <option value="belum-mula">Belum Mula</option>
          <option value="sedang-diisi">Sedang Diisi</option>
          <option value="selesai">Selesai</option>
        </select>
      </td>
      <td className="no-print px-3 py-3 text-right whitespace-nowrap">
        <div className="inline-flex items-center gap-1">
          <button
            type="button"
            onClick={() => openEditEntryForm(entry)}
            className="rounded-md border border-slate-200 bg-white p-1.5 text-slate-600 hover:border-[#0F2547] hover:text-[#0F2547]"
            title="Edit baris takwim"
            aria-label={`Edit ${entry.standard}`}
          >
            <Pencil className="h-3.5 w-3.5 text-[#C89B2B]" />
          </button>
          <button
            type="button"
            onClick={() => setEntries((prev) => prev.filter((item) => item.id !== entry.id))}
            className="rounded-md border border-slate-200 bg-white p-1.5 text-slate-400 hover:border-red-300 hover:text-red-600"
            title="Padam baris takwim"
            aria-label={`Padam ${entry.standard}`}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </td>
    </tr>
  );

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-slate-500">
              <span className="font-semibold text-[#C89B2B]">Pengurusan & Pentadbiran</span>
              <span aria-hidden="true">·</span>
              <span>Pusat Takwim Sistem Rasmi KPM 2026</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {systems.length} sistem · {entries.length} komponen
              </span>
            </div>
            <h2 className="font-display mt-1.5 text-xl font-bold tracking-tight text-slate-900">
              Takwim Pengisian Sistem
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Jadual berpusat tarikh buka dan tutup pengisian sistem murid & kualiti (SPPB, PPsi, PAJSK & SEGAK, SK@S, MOEIS/APDM, SSDM v2) serta sistem pengemaskinian guru (e-Operasi, HRMIS 2.0, e-Prestasi PBPPP, SPLKPM & SGMy SGM 2.0).
            </p>
          </div>

          <div className="no-print flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={openNewSystemForm}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition-colors hover:border-[#0F2547] hover:text-[#0F2547] whitespace-nowrap shrink-0"
            >
              <Layers className="h-3.5 w-3.5 text-[#C89B2B]" />
              <span>Tambah Sistem Baharu</span>
            </button>
            <button
              type="button"
              onClick={openNewEntryForm}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0F2547] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#163464] whitespace-nowrap shrink-0"
            >
              <Plus className="h-3.5 w-3.5 text-[#E5C158]" />
              <span>Tambah Baris Takwim</span>
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5 text-[#0F2547]" />
              <span>CSV</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              <Printer className="h-3.5 w-3.5 text-[#0F2547]" />
              <span>Cetak</span>
            </button>
          </div>
        </div>

        {/* Domain Filter + Multi-System Selector Strip */}
        <div className="no-print mt-5 space-y-3 border-t border-slate-100 pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'semua', label: `Semua Kumpulan (${systems.length})` },
                  {
                    id: 'murid-kualiti',
                    label: `Pentaksiran Murid & Kualiti (${domainCounts.muridKualiti})`,
                  },
                  {
                    id: 'sistem-guru',
                    label: `Sistem Pengemaskinian Guru (${domainCounts.sistemGuru})`,
                  },
                ] as const
              ).map((tab) => {
                const active = domainFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setDomainFilter(tab.id);
                      setSelectedSistemId('semua');
                      setKumpulanFilter('semua');
                    }}
                    className={`rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'border-[#0F2547] bg-[#0F2547] text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:text-slate-900'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopyWa}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 hover:border-[#0F2547] whitespace-nowrap"
              >
                {copiedWa ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-700" />
                    <span>Disalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 text-[#0F2547]" />
                    <span>Salin Jadual</span>
                  </>
                )}
              </button>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-emerald-700 px-3 text-xs font-semibold text-white hover:bg-emerald-800 whitespace-nowrap"
              >
                <MessageSquare className="h-3.5 w-3.5" />
                <span>Hebahan WhatsApp</span>
              </a>
              {isAnyCustom &&
                (confirmReset ? (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        resetSystems();
                        resetEntries();
                        resetRoleChecklist();
                        setDomainFilter('semua');
                        setSelectedSistemId('semua');
                        setConfirmReset(false);
                      }}
                      className="rounded-md bg-red-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-red-700 whitespace-nowrap"
                    >
                      Ya, Set Semula
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-600 whitespace-nowrap"
                    >
                      Batal
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 px-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 whitespace-nowrap"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Asal</span>
                  </button>
                ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => {
                setSelectedSistemId('semua');
                setKumpulanFilter('semua');
              }}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                selectedSistemId === 'semua'
                  ? 'bg-[#0F2547] text-white'
                  : 'text-slate-700 hover:text-slate-900'
              }`}
            >
              Semua ({domainEntriesCount})
            </button>
            {visibleSystems.map((sys) => {
              const count = entries.filter((e) => e.sistemId === sys.id).length;
              const active = selectedSistemId === sys.id;
              return (
                <button
                  key={sys.id}
                  type="button"
                  onClick={() => {
                    setSelectedSistemId(sys.id);
                    setKumpulanFilter('semua');
                  }}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    active ? 'bg-[#0F2547] text-white' : 'text-slate-700 hover:text-slate-900'
                  }`}
                >
                  {sys.kod} ({count})
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Add / Edit System Form */}
      {systemFormOpen && (
        <form
          onSubmit={handleSaveSystem}
          className="no-print rounded-xl border border-[#0F2547]/30 bg-white p-5 space-y-4"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900">
                {editingSystemId ? 'Edit Maklumat Sistem' : 'Daftar Sistem Pengisian Baharu'}
              </h3>
              <p className="text-xs text-slate-500">
                Tambah takwim sistem baharu seperti EMIS, e-Pangkat, e-Penyata Gaji atau modul KPM lain
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSystemFormOpen(false)}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              aria-label="Tutup borang sistem"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
            <div className="sm:col-span-3">
              <label className="block text-xs font-semibold text-slate-700">Kod Ringkas</label>
              <input
                type="text"
                required
                value={systemDraft.kod}
                onChange={(e) => setSystemDraft({ ...systemDraft, kod: e.target.value })}
                placeholder="cth: EMIS / e-Pangkat"
                className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3 text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
              />
            </div>
            <div className="sm:col-span-5">
              <label className="block text-xs font-semibold text-slate-700">Nama Penuh Sistem</label>
              <input
                type="text"
                required
                value={systemDraft.nama}
                onChange={(e) => setSystemDraft({ ...systemDraft, nama: e.target.value })}
                placeholder="cth: Sistem Pengurusan Sekolah (EMIS)"
                className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3 text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
              />
            </div>
            <div className="sm:col-span-4">
              <label className="block text-xs font-semibold text-slate-700">Kumpulan Sistem</label>
              <select
                value={systemDraft.domain}
                onChange={(e) =>
                  setSystemDraft({ ...systemDraft, domain: e.target.value as SistemDomainGroup })
                }
                className="mt-1 h-9 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
              >
                <option value="sistem-guru">Sistem Pengemaskinian Guru</option>
                <option value="murid-kualiti">Pentaksiran Murid & Kualiti</option>
              </select>
            </div>
            <div className="sm:col-span-4">
              <label className="block text-xs font-semibold text-slate-700">
                Penyelaras Utama (Pilihan)
              </label>
              <input
                type="text"
                value={systemDraft.penyelarasUtama ?? ''}
                onChange={(e) =>
                  setSystemDraft({ ...systemDraft, penyelarasUtama: e.target.value })
                }
                placeholder="cth: GPK Pentadbiran / Guru Data"
                className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3 text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
              />
            </div>
            <div className="sm:col-span-5">
              <label className="block text-xs font-semibold text-slate-700">
                Penerangan Ringkas
              </label>
              <input
                type="text"
                value={systemDraft.penerangan ?? ''}
                onChange={(e) => setSystemDraft({ ...systemDraft, penerangan: e.target.value })}
                placeholder="Ringkasan skop pengisian takwim sistem ini"
                className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3 text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
              />
            </div>
            <div className="sm:col-span-3">
              <label className="block text-xs font-semibold text-slate-700">
                Pautan Portal Rasmi (Pilihan)
              </label>
              <input
                type="url"
                value={systemDraft.portalUrl ?? ''}
                onChange={(e) => setSystemDraft({ ...systemDraft, portalUrl: e.target.value })}
                placeholder="https://..."
                className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3 font-mono text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
              />
            </div>
          </div>

          {systemError && <p className="text-xs font-medium text-red-700">{systemError}</p>}

          <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
            <button
              type="button"
              onClick={() => setSystemFormOpen(false)}
              className="rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Batal
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F2547] px-4 py-2 text-xs font-semibold text-white hover:bg-[#163464]"
            >
              <Check className="h-3.5 w-3.5 text-[#E5C158]" />
              <span>{editingSystemId ? 'Simpan Sistem' : 'Daftar Sistem'}</span>
            </button>
          </div>
        </form>
      )}

      {/* Add / Edit Schedule Row Form */}
      {entryFormOpen && (
        <form
          onSubmit={handleSaveEntry}
          className="no-print rounded-xl border border-[#0F2547]/30 bg-white p-5 space-y-4"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900">
                {editingEntryId ? 'Edit Baris Takwim Pengisian' : 'Tambah Baris Takwim Pengisian'}
              </h3>
              <p className="text-xs text-slate-500">
                Masukkan kumpulan/sasaran, komponen/standard, sesi serta tarikh mula dan tamat pengisian
              </p>
            </div>
            <button
              type="button"
              onClick={() => setEntryFormOpen(false)}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              aria-label="Tutup borang takwim"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
            <div className="sm:col-span-4">
              <label className="block text-xs font-semibold text-slate-700">Sistem</label>
              <select
                value={entryDraft.sistemId}
                onChange={(e) => setEntryDraft({ ...entryDraft, sistemId: e.target.value })}
                className="mt-1 h-9 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
              >
                {systems.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.kod} · {s.nama}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-4">
              <label className="block text-xs font-semibold text-slate-700">
                Kumpulan / Sasaran
              </label>
              <input
                type="text"
                required
                value={entryDraft.kumpulan}
                onChange={(e) => setEntryDraft({ ...entryDraft, kumpulan: e.target.value })}
                placeholder="cth: Tingkatan 1 – 5 / Pengurusan Kami"
                className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3 text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
              />
            </div>
            <div className="sm:col-span-4">
              <label className="block text-xs font-semibold text-slate-700">
                Standard / Komponen
              </label>
              <input
                type="text"
                required
                value={entryDraft.standard}
                onChange={(e) => setEntryDraft({ ...entryDraft, standard: e.target.value })}
                placeholder="cth: Perekodan PBD Akhir / Standard 4"
                className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3 text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-3">
              <label className="block text-xs font-semibold text-slate-700">Sesi</label>
              <input
                type="text"
                value={entryDraft.sesi}
                onChange={(e) => setEntryDraft({ ...entryDraft, sesi: e.target.value })}
                placeholder="cth: Kendiri / Pencerapan Pertama"
                className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3 text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700">Tahun</label>
              <input
                type="text"
                value={entryDraft.tahun}
                onChange={(e) => setEntryDraft({ ...entryDraft, tahun: e.target.value })}
                placeholder="2026"
                className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3 font-mono text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
              />
            </div>
            <div className="sm:col-span-3">
              <label className="block text-xs font-semibold text-slate-700">
                Tarikh Mula (HH/BB/TTTT)
              </label>
              <input
                type="text"
                required
                value={entryDraft.tarikhMula}
                onChange={(e) => setEntryDraft({ ...entryDraft, tarikhMula: e.target.value })}
                placeholder="13/09/2026"
                className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3 font-mono text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
              />
            </div>
            <div className="sm:col-span-4">
              <label className="block text-xs font-semibold text-slate-700">
                Tarikh Tamat (HH/BB/TTTT)
              </label>
              <input
                type="text"
                required
                value={entryDraft.tarikhTamat}
                onChange={(e) => setEntryDraft({ ...entryDraft, tarikhTamat: e.target.value })}
                placeholder="25/12/2026"
                className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3 font-mono text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-4">
              <label className="block text-xs font-semibold text-slate-700">
                Tindakan Utama / Penyelaras
              </label>
              <input
                type="text"
                value={entryDraft.penyelaras ?? ''}
                onChange={(e) => setEntryDraft({ ...entryDraft, penyelaras: e.target.value })}
                placeholder="cth: Guru Mata Pelajaran / GBK"
                className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3 text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
              />
            </div>
            <div className="sm:col-span-5">
              <label className="block text-xs font-semibold text-slate-700">
                Catatan (Pilihan)
              </label>
              <input
                type="text"
                value={entryDraft.catatan ?? ''}
                onChange={(e) => setEntryDraft({ ...entryDraft, catatan: e.target.value })}
                placeholder="Butiran lanjutan tarikh atau panduan pengisian"
                className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3 text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
              />
            </div>
            <div className="sm:col-span-3">
              <label className="block text-xs font-semibold text-slate-700">
                Status Pengisian
              </label>
              <select
                value={entryDraft.statusPengisian}
                onChange={(e) =>
                  setEntryDraft({
                    ...entryDraft,
                    statusPengisian: e.target.value as PengisianCompletionStatus,
                  })
                }
                className="mt-1 h-9 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
              >
                <option value="belum-mula">Belum Mula</option>
                <option value="sedang-diisi">Sedang Diisi</option>
                <option value="selesai">Selesai</option>
              </select>
            </div>
          </div>

          {entryError && <p className="text-xs font-medium text-red-700">{entryError}</p>}

          <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
            <button
              type="button"
              onClick={() => setEntryFormOpen(false)}
              className="rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Batal
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F2547] px-4 py-2 text-xs font-semibold text-white hover:bg-[#163464]"
            >
              <Check className="h-3.5 w-3.5 text-[#E5C158]" />
              <span>{editingEntryId ? 'Simpan Perubahan' : 'Simpan Baris Takwim'}</span>
            </button>
          </div>
        </form>
      )}

      {/* 4-Column KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-medium text-slate-500">Jumlah Komponen Takwim</div>
          <div className="mt-2 font-mono text-2xl font-bold text-[#0F2547] tabular-nums">
            {stats.total}
          </div>
          <div className="mt-1.5 text-xs text-slate-500">
            {activeSystem ? `${activeSystem.kod} · ${activeSystem.nama}` : `${systems.length} sistem berdaftar`}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-medium text-slate-500">Tempoh Dibuka Semasa</div>
          <div className="mt-2 font-mono text-2xl font-bold text-slate-900 tabular-nums">
            {stats.dibuka}
          </div>
          <div className="mt-1.5 text-xs text-slate-500">
            {stats.hampirTamat > 0
              ? `${stats.hampirTamat} komponen tamat dalam ≤ 14 hari`
              : 'Aktif mengikut tarikh hari ini'}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-xs font-medium text-slate-500">Status Selesai Diisi</span>
            <span className="font-mono text-xs font-bold text-emerald-700 tabular-nums">
              {stats.total > 0 ? Math.round((stats.selesai / stats.total) * 100) : 0}%
            </span>
          </div>
          <div className="mt-2 font-mono text-2xl font-bold text-emerald-700 tabular-nums">
            {stats.selesai} / {stats.total}
          </div>
          <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-emerald-600 transition-all"
              style={{
                width: `${stats.total > 0 ? Math.min(100, (stats.selesai / stats.total) * 100) : 0}%`,
              }}
            />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-medium text-slate-500">Tamat Tempoh Tarikh</div>
          <div className="mt-2 font-mono text-2xl font-bold text-red-700 tabular-nums">
            {stats.tamat}
          </div>
          <div className="mt-1.5 text-xs text-slate-500">
            Melepasi tarikh tutup rasmi sistem
          </div>
        </div>
      </div>

      {/* Ringkasan Takwim Pengemaskinian Sistem Guru (5 Sistem Teras) */}
      {(domainFilter === 'semua' || domainFilter === 'sistem-guru') &&
        selectedSistemId === 'semua' && (
          <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
              <div>
                <div className="flex flex-wrap items-center gap-x-2 text-xs font-medium text-slate-500">
                  <span className="font-semibold text-[#C89B2B]">Rujukan Pantas Guru</span>
                  <span aria-hidden="true">·</span>
                  <span>{RINGKASAN_SISTEM_GURU.length} Sistem Teras KPM & JPA</span>
                </div>
                <h3 className="font-display mt-0.5 text-base font-bold text-slate-900">
                  Ringkasan Takwim Pengemaskinian Sistem Guru
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowGuruSummary((prev) => !prev)}
                className="no-print rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-[#0F2547] hover:text-[#0F2547] whitespace-nowrap"
              >
                {showGuruSummary ? 'Sembunyi Ringkasan' : 'Papar Ringkasan'}
              </button>
            </div>

            {showGuruSummary && (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-600">
                    <tr>
                      <th className="px-4 py-3 whitespace-nowrap">Sistem</th>
                      <th className="px-4 py-3">Kekerapan / Fasa Utama</th>
                      <th className="px-4 py-3">Tempoh Pelaksanaan Umum</th>
                      <th className="px-4 py-3">Perkara Utama Dikemas Kini</th>
                      <th className="no-print px-4 py-3 text-right whitespace-nowrap">Perincian</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {RINGKASAN_SISTEM_GURU.map((row) => (
                      <tr key={row.sistemId} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3 font-bold text-[#0F2547] whitespace-nowrap">
                          {row.sistem}
                        </td>
                        <td className="px-4 py-3 font-medium text-slate-800">{row.kekerapan}</td>
                        <td className="px-4 py-3 text-slate-700">{row.tempohUmum}</td>
                        <td className="px-4 py-3 text-slate-600">{row.perkaraUtama}</td>
                        <td className="no-print px-4 py-3 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => {
                              const targetSys = systemMap.get(row.sistemId);
                              if (targetSys) {
                                setDomainFilter(targetSys.domain);
                                setSelectedSistemId(row.sistemId);
                                setKumpulanFilter('semua');
                              }
                            }}
                            className="inline-flex items-center gap-1 font-semibold text-[#0F2547] hover:underline"
                          >
                            <span>Lihat Fasa</span>
                            <ArrowRight className="h-3 w-3 text-[#C89B2B]" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

      {/* Selected System Contextual Banner */}
      {activeSystem && (
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2 text-xs text-slate-500">
                <span className="font-semibold text-[#C89B2B]">
                  {DOMAIN_LABELS[activeSystem.domain]}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-bold text-[#0F2547]">{activeSystem.kategori}</span>
                {activeSystem.penyelarasUtama && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>Penyelaras: {activeSystem.penyelarasUtama}</span>
                  </>
                )}
              </div>
              <h3 className="font-display mt-1 text-base font-bold text-slate-900">
                {activeSystem.nama}
              </h3>
              <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                {activeSystem.penerangan}
              </p>
              {(activeSystem.kekerapan || activeSystem.tempohUmum) && (
                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600">
                  {activeSystem.kekerapan && (
                    <span>
                      <strong className="font-semibold text-slate-800">Kekerapan:</strong>{' '}
                      {activeSystem.kekerapan}
                    </span>
                  )}
                  {activeSystem.tempohUmum && (
                    <span>
                      <strong className="font-semibold text-slate-800">Tempoh Umum:</strong>{' '}
                      {activeSystem.tempohUmum}
                    </span>
                  )}
                </div>
              )}
            </div>

            <div className="no-print flex flex-wrap items-center gap-2 shrink-0">
              {activeSystem.portalUrl && (
                <a
                  href={activeSystem.portalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#0F2547] px-3 text-xs font-semibold text-white hover:bg-[#163464] whitespace-nowrap"
                >
                  <span>Buka Portal</span>
                  <ExternalLink className="h-3 w-3 text-[#E5C158]" />
                </a>
              )}
              {activeSystem.lampiranImej && (
                <button
                  type="button"
                  onClick={() => setShowImageSection((p) => !p)}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:border-[#0F2547] whitespace-nowrap"
                >
                  <ImageIcon className="h-3.5 w-3.5 text-[#C89B2B]" />
                  <span>{showImageSection ? 'Sembunyi Lampiran' : 'Papar Lampiran Asal'}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => openEditSystemForm(activeSystem)}
                className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 hover:border-[#0F2547] whitespace-nowrap"
              >
                <Pencil className="h-3 w-3 text-[#C89B2B]" />
                <span>Edit Sistem</span>
              </button>
            </div>
          </div>

          {activeSystem.tindakanPenting && activeSystem.tindakanPenting.length > 0 && (
            <div className="mt-4 border-t border-slate-100 pt-4">
              <div className="text-xs font-bold text-[#0F2547]">Tindakan Penting Bagi Guru</div>
              <div className="mt-2.5 grid grid-cols-1 gap-3 md:grid-cols-2">
                {activeSystem.tindakanPenting.map((note) => (
                  <div
                    key={note.tajuk}
                    className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5"
                  >
                    <div className="text-xs font-bold text-slate-900">{note.tajuk}</div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">{note.huraian}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Filter Toolbar + Official Schedule Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="no-print flex flex-col gap-3 border-b border-slate-200 p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-1 flex-wrap items-center gap-2.5">
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari sistem, komponen, tingkatan, tarikh..."
                className="h-9 w-full rounded-lg border border-slate-200 bg-white pr-3 pl-9 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#0F2547] focus:outline-none"
              />
            </div>

            {availableKumpulan.length > 1 && (
              <select
                value={kumpulanFilter}
                onChange={(e) => setKumpulanFilter(e.target.value)}
                className="h-9 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-800 focus:border-[#0F2547] focus:outline-none"
                aria-label="Tapis kumpulan"
              >
                <option value="semua">Semua Kumpulan / Sasaran ({scopedEntries.length})</option>
                {availableKumpulan.map((k) => (
                  <option key={k} value={k}>
                    {k}
                  </option>
                ))}
              </select>
            )}

            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as 'semua' | PengisianCompletionStatus)
              }
              className="h-9 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-800 focus:border-[#0F2547] focus:outline-none"
              aria-label="Tapis status pengisian"
            >
              <option value="semua">Semua Status Pengisian</option>
              <option value="belum-mula">Belum Mula</option>
              <option value="sedang-diisi">Sedang Diisi</option>
              <option value="selesai">Selesai</option>
            </select>
          </div>

          <div className="text-xs text-slate-500 tabular-nums">
            Memaparkan <strong className="text-slate-800">{filteredEntries.length}</strong> daripada{' '}
            {scopedEntries.length} rekod
          </div>
        </div>

        {filteredEntries.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-semibold text-slate-900">
              {scopedEntries.length === 0
                ? 'Belum ada baris takwim dimasukkan untuk sistem ini.'
                : 'Tiada baris takwim sepadan dengan carian atau penapis anda.'}
            </p>
            <button
              type="button"
              onClick={
                scopedEntries.length === 0
                  ? openNewEntryForm
                  : () => {
                      setQuery('');
                      setKumpulanFilter('semua');
                      setStatusFilter('semua');
                    }
              }
              className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-[#0F2547] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#163464]"
            >
              <Plus className="h-3.5 w-3.5 text-[#E5C158]" />
              <span>
                {scopedEntries.length === 0 ? 'Tambah Baris Takwim Pertama' : 'Set Semula Penapis'}
              </span>
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-600">
                <tr>
                  <th className="w-10 px-3 py-3 text-center">Bil</th>
                  <th className="px-3 py-3">Kumpulan / Sasaran</th>
                  <th className="px-3 py-3">Standard / Komponen & Tindakan Utama</th>
                  <th className="px-3 py-3">Sesi</th>
                  <th className="px-3 py-3 text-right">Tarikh Mula</th>
                  <th className="px-3 py-3 text-right">Tarikh Tutup</th>
                  <th className="px-3 py-3">Tempoh Semasa</th>
                  <th className="px-3 py-3">Status Pengisian</th>
                  <th className="no-print px-3 py-3 text-right">Tindakan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {groupedBySystem
                  ? groupedBySystem.map(({ system, items }) => (
                      <React.Fragment key={system.id}>
                        <tr className="bg-slate-100/80">
                          <td colSpan={9} className="px-3 py-2.5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div>
                                <span className="text-xs font-bold text-[#0F2547]">
                                  {system.nama}
                                </span>
                                <span className="ml-2 text-[11px] text-slate-500">
                                  {system.kategori} · {items.length} komponen
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedSistemId(system.id);
                                  setKumpulanFilter('semua');
                                }}
                                className="no-print inline-flex items-center gap-1 text-[11px] font-semibold text-[#0F2547] hover:underline"
                              >
                                <span>Fokus {system.kod}</span>
                                <ArrowRight className="h-3 w-3 text-[#C89B2B]" />
                              </button>
                            </div>
                          </td>
                        </tr>
                        {items.map((entry, idx) => renderEntryRow(entry, idx))}
                      </React.Fragment>
                    ))
                  : filteredEntries.map((entry, idx) => renderEntryRow(entry, idx))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Senarai Semak Pantas Mengikut Peranan */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-start gap-2.5">
            <ClipboardCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#C89B2B]" />
            <div>
              <h3 className="font-display text-base font-bold text-slate-900">
                Senarai Semak Pantas Mengikut Peranan
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                Ringkasan tindakan kritikal dan tarikh akhir bagi Guru Mata Pelajaran, Guru Kelas, Guru Penasihat Kokurikulum/PJPK, GBK, Semua Guru (Sistem Guru) serta Pentadbir Sekolah
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setEditingRoleId(null);
              setRoleDraft({
                peranan: '',
                tugasan: '',
                tarikhAkhir: '',
                sistemId: systems[0]?.id ?? 'sppb-akademik',
              });
              setRoleFormOpen((p) => !p);
            }}
            className="no-print inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:border-[#0F2547] whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5 text-[#C89B2B]" />
            <span>Tambah Peranan</span>
          </button>
        </div>

        {roleFormOpen && (
          <form
            onSubmit={handleSaveRole}
            className="no-print mt-4 space-y-3 rounded-lg bg-slate-50 p-4"
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
              <div className="sm:col-span-4">
                <label className="block text-xs font-semibold text-slate-700">Peranan</label>
                <input
                  type="text"
                  required
                  value={roleDraft.peranan}
                  onChange={(e) => setRoleDraft({ ...roleDraft, peranan: e.target.value })}
                  placeholder="cth: Setiausaha Peperiksaan / Guru Data"
                  className="mt-1 h-9 w-full rounded-lg border border-slate-300 bg-white px-3 text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
                />
              </div>
              <div className="sm:col-span-4">
                <label className="block text-xs font-semibold text-slate-700">Tarikh Akhir</label>
                <input
                  type="text"
                  value={roleDraft.tarikhAkhir}
                  onChange={(e) => setRoleDraft({ ...roleDraft, tarikhAkhir: e.target.value })}
                  placeholder="cth: Sebelum 5 Dis 2026"
                  className="mt-1 h-9 w-full rounded-lg border border-slate-300 bg-white px-3 text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
                />
              </div>
              <div className="sm:col-span-4">
                <label className="block text-xs font-semibold text-slate-700">
                  Sistem Berkaitan
                </label>
                <select
                  value={roleDraft.sistemId}
                  onChange={(e) => setRoleDraft({ ...roleDraft, sistemId: e.target.value })}
                  className="mt-1 h-9 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
                >
                  {systems.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.kod} · {s.nama}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-12">
                <label className="block text-xs font-semibold text-slate-700">
                  Ringkasan Tugasan Pengisian
                </label>
                <textarea
                  rows={2}
                  required
                  value={roleDraft.tugasan}
                  onChange={(e) => setRoleDraft({ ...roleDraft, tugasan: e.target.value })}
                  placeholder="Nyatakan komponen pengisian dan tarikh akhir yang perlu disemak..."
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRoleFormOpen(false)}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700"
              >
                Batal
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-lg bg-[#0F2547] px-3.5 py-1.5 text-xs font-semibold text-white"
              >
                <Check className="h-3.5 w-3.5 text-[#E5C158]" />
                <span>Simpan</span>
              </button>
            </div>
          </form>
        )}

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          {roleChecklist.map((role) => (
            <div
              key={role.id}
              className={`rounded-lg border p-4 transition-colors ${
                role.disemak
                  ? 'border-emerald-200 bg-emerald-50/40'
                  : 'border-slate-200 bg-slate-50/50'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <label className="flex cursor-pointer items-start gap-2.5">
                  <input
                    type="checkbox"
                    checked={role.disemak}
                    onChange={() =>
                      setRoleChecklist((prev) =>
                        prev.map((item) =>
                          item.id === role.id ? { ...item, disemak: !item.disemak } : item
                        )
                      )
                    }
                    className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#0F2547] focus:ring-[#0F2547]"
                  />
                  <div>
                    <div
                      className={`text-sm font-bold ${
                        role.disemak ? 'text-emerald-900 line-through' : 'text-slate-900'
                      }`}
                    >
                      {role.peranan}
                    </div>
                    <div className="mt-0.5 font-mono text-[11px] font-semibold text-[#C89B2B] tabular-nums">
                      Sasaran: {role.tarikhAkhir}
                    </div>
                  </div>
                </label>

                <div className="no-print flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingRoleId(role.id);
                      setRoleDraft({
                        peranan: role.peranan,
                        tugasan: role.tugasan,
                        tarikhAkhir: role.tarikhAkhir,
                        sistemId: role.sistemIds[0] ?? systems[0]?.id ?? 'sppb-akademik',
                      });
                      setRoleFormOpen(true);
                    }}
                    className="rounded p-1 text-slate-400 hover:text-[#0F2547]"
                    title="Edit peranan"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setRoleChecklist((prev) => prev.filter((item) => item.id !== role.id))
                    }
                    className="rounded p-1 text-slate-400 hover:text-red-600"
                    title="Padam peranan"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <p className="mt-2.5 text-xs leading-relaxed text-slate-700">{role.tugasan}</p>

              {role.sistemIds.length > 0 && (
                <div className="no-print mt-3 flex flex-wrap items-center gap-2 border-t border-slate-200/70 pt-2.5">
                  {role.sistemIds.map((sid) => {
                    const sys = systemMap.get(sid);
                    if (!sys) return null;
                    return (
                      <button
                        key={sid}
                        type="button"
                        onClick={() => {
                          setDomainFilter(sys.domain);
                          setSelectedSistemId(sid);
                          setKumpulanFilter('semua');
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F2547] hover:underline"
                      >
                        <span>Lihat Jadual {sys.kod}</span>
                        <ArrowRight className="h-3 w-3 text-[#C89B2B]" />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Official Reference Image Panel (for SK@S or any system with an attachment) */}
      {(activeSystem?.lampiranImej || selectedSistemId === 'semua') &&
        showImageSection &&
        visibleSystems
          .filter((s) => s.lampiranImej && (selectedSistemId === 'semua' || s.id === selectedSistemId))
          .map((sys) => (
            <section
              key={`img-${sys.id}`}
              className="rounded-xl border border-slate-200 bg-white p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <h3 className="font-display text-sm font-bold text-slate-900">
                    {sys.lampiranTajuk ?? `Lampiran Rasmi ${sys.nama}`}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Sumber rujukan asal jadual pengisian {sys.kod} (klik imej untuk paparan penuh)
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setImageModalUrl({
                      url: sys.lampiranImej!,
                      title: sys.lampiranTajuk ?? sys.nama,
                    })
                  }
                  className="no-print inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#0F2547] hover:border-[#0F2547] whitespace-nowrap"
                >
                  <ImageIcon className="h-3.5 w-3.5 text-[#C89B2B]" />
                  <span>Besarkan Imej</span>
                </button>
              </div>

              <div className="mt-4">
                {imageFailed ? (
                  <div className="flex flex-col items-center justify-center rounded-lg border border-slate-200 bg-slate-50 px-6 py-10 text-center text-xs text-slate-500">
                    <ImageIcon className="h-6 w-6 text-slate-400" />
                    <p className="mt-2 font-medium text-slate-700">
                      Lampiran imej rasmi {sys.nama}
                    </p>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      setImageModalUrl({
                        url: sys.lampiranImej!,
                        title: sys.lampiranTajuk ?? sys.nama,
                      })
                    }
                    className="block w-full overflow-hidden rounded-lg border border-slate-200 bg-slate-50 text-left transition-opacity hover:opacity-95"
                  >
                    <img
                      src={sys.lampiranImej}
                      alt={sys.lampiranTajuk ?? 'Lampiran Takwim Pengisian SK@S 2026'}
                      referrerPolicy="no-referrer"
                      onError={() => setImageFailed(true)}
                      className="mx-auto max-h-[520px] w-auto object-contain"
                    />
                  </button>
                )}
              </div>
            </section>
          ))}

      {/* Fullscreen Image Lightbox Modal */}
      {imageModalUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4 py-6">
          <div
            className="fixed inset-0 bg-slate-950/75 backdrop-blur-xs"
            onClick={() => setImageModalUrl(null)}
            aria-hidden="true"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label={imageModalUrl.title}
            className="relative z-10 flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
              <h3 className="font-display text-sm font-bold text-slate-900">
                {imageModalUrl.title}
              </h3>
              <button
                type="button"
                onClick={() => setImageModalUrl(null)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                aria-label="Tutup paparan imej"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="overflow-auto bg-slate-950/5 p-4">
              <img
                src={imageModalUrl.url}
                alt={imageModalUrl.title}
                referrerPolicy="no-referrer"
                className="mx-auto max-h-[75vh] w-auto rounded-lg object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
