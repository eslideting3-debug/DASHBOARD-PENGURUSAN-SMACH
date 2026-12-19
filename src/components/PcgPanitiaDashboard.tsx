import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpDown,
  Bell,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  ExternalLink,
  FileSpreadsheet,
  History,
  MessageSquare,
  Pencil,
  Plus,
  Printer,
  RotateCcw,
  Search,
  Trash2,
  UserCheck,
  Wallet,
  X,
} from 'lucide-react';
import {
  buildPcgCsv,
  ComputedPcgRecord,
  computePcgRecord,
  DEFAULT_PCG_META,
  DEFAULT_PCG_NOTICES,
  DEFAULT_PCG_RECORDS,
  DEFAULT_PCG_UPDATE_LOGS,
  formatRm,
  PCG_KUMPULAN_META,
  PCG_KUMPULAN_ORDER,
  PcgKumpulan,
  PcgNotice,
  PcgPanitiaRecord,
  PcgReportMeta,
  PcgStatusKey,
  PcgUpdateLog,
  roundMoney,
} from '../data/pcgPanitiaData';
import { StaffMember } from '../data/types';
import { useEditableSlice } from '../utils/editableDataStore';
import { findStaffByText } from '../utils/staffLookup';

type PcgTab = 'ringkasan' | 'lejar' | 'log';
type SortMode = 'bil' | 'baki-desc' | 'pct-asc' | 'pct-desc' | 'terimaan-desc';

interface PcgPanitiaDashboardProps {
  onSelectStaff: (staff: StaffMember) => void;
  initialPanitiaFilter?: string;
  onClearPanitiaFilter?: () => void;
}

const DEFAULT_ADMIN_WA = '60193815877';

function formatTodayMalay(): string {
  const now = new Date();
  return now.toLocaleDateString('ms-MY', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export const PcgPanitiaDashboard: React.FC<PcgPanitiaDashboardProps> = ({
  onSelectStaff,
  initialPanitiaFilter,
  onClearPanitiaFilter,
}) => {
  const [records, setRecords, resetRecords, isRecordsCustom] = useEditableSlice<PcgPanitiaRecord[]>(
    'pcg_panitia_records_v1',
    DEFAULT_PCG_RECORDS
  );
  const [notices, setNotices, resetNotices, isNoticesCustom] = useEditableSlice<PcgNotice[]>(
    'pcg_panitia_notices_v1',
    DEFAULT_PCG_NOTICES
  );
  const [logs, setLogs, resetLogs, isLogsCustom] = useEditableSlice<PcgUpdateLog[]>(
    'pcg_panitia_logs_v1',
    DEFAULT_PCG_UPDATE_LOGS
  );
  const [meta, setMeta, resetMeta, isMetaCustom] = useEditableSlice<PcgReportMeta>(
    'pcg_panitia_meta_v1',
    DEFAULT_PCG_META
  );

  const isAnyCustom = isRecordsCustom || isNoticesCustom || isLogsCustom || isMetaCustom;

  const [activeTab, setActiveTab] = useState<PcgTab>(initialPanitiaFilter ? 'lejar' : 'ringkasan');
  const [query, setQuery] = useState('');
  const [selectedKumpulan, setSelectedKumpulan] = useState<'SEMUA' | PcgKumpulan>('SEMUA');
  const [selectedStatus, setSelectedStatus] = useState<'semua' | PcgStatusKey>('semua');
  const [sortMode, setSortMode] = useState<SortMode>('bil');
  const [panitiaFilter, setPanitiaFilter] = useState<string>(initialPanitiaFilter || '');

  // Header metadata edit
  const [editingMeta, setEditingMeta] = useState(false);
  const [metaDraft, setMetaDraft] = useState<PcgReportMeta>(meta);

  // Record quick update modal / drawer
  const [editingRecordId, setEditingRecordId] = useState<string | null>(null);
  const [updateMode, setUpdateMode] = useState<'belanja' | 'edit'>('belanja');
  const [txAmount, setTxAmount] = useState('');
  const [txPerihal, setTxPerihal] = useState('');
  const [txBy, setTxBy] = useState('');
  const [editDraft, setEditDraft] = useState({
    terimaan: '',
    bayaran: '',
    bakiBawaHadapan: '',
    ketuaPanitia: '',
    catatan: '',
    dikemaskiniOleh: '',
  });
  const [updateError, setUpdateError] = useState('');

  // Notice form state
  const [noticeFormOpen, setNoticeFormOpen] = useState(false);
  const [editingNoticeId, setEditingNoticeId] = useState<string | null>(null);
  const [noticeDraft, setNoticeDraft] = useState<Omit<PcgNotice, 'id'>>({
    tajuk: '',
    isi: '',
    kategori: 'Pemakluman',
    tarikh: formatTodayMalay(),
    penulis: 'Unit Kurikulum / JPKA SMACH',
    keutamaan: 'biasa',
  });

  // Quick log transaction form (in Log tab)
  const [quickLogRecordId, setQuickLogRecordId] = useState<string>(DEFAULT_PCG_RECORDS[0].id);
  const [quickLogAmount, setQuickLogAmount] = useState('');
  const [quickLogPerihal, setQuickLogPerihal] = useState('');
  const [quickLogBy, setQuickLogBy] = useState('');
  const [quickLogError, setQuickLogError] = useState('');

  // WhatsApp generator state
  const [waScope, setWaScope] = useState<'ringkasan' | 'rendah' | 'baki-tinggi'>('ringkasan');
  const [waPhone, setWaPhone] = useState(DEFAULT_ADMIN_WA);
  const [copiedWa, setCopiedWa] = useState(false);

  // Reset confirmation
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    if (initialPanitiaFilter) {
      setPanitiaFilter(initialPanitiaFilter);
      setActiveTab('lejar');
      setSelectedKumpulan('SEMUA');
      setSelectedStatus('semua');
    }
  }, [initialPanitiaFilter]);

  const computedRecords = useMemo<ComputedPcgRecord[]>(
    () => records.map(computePcgRecord),
    [records]
  );

  const summary = useMemo(() => {
    const totalTerimaan = roundMoney(computedRecords.reduce((s, r) => s + r.terimaan, 0));
    const totalBawaHadapan = roundMoney(
      computedRecords.reduce((s, r) => s + r.bakiBawaHadapan, 0)
    );
    const totalBayaran = roundMoney(computedRecords.reduce((s, r) => s + r.bayaran, 0));
    const totalBaki = roundMoney(computedRecords.reduce((s, r) => s + r.baki, 0));
    const overallPct =
      totalTerimaan > 0 ? roundMoney((totalBayaran / totalTerimaan) * 100) : 0;

    let countOptimum = 0;
    let countAktif = 0;
    let countRendah = 0;
    let countBawaHadapan = 0;

    for (const r of computedRecords) {
      if (r.status === 'optimum') countOptimum += 1;
      else if (r.status === 'aktif') countAktif += 1;
      else if (r.status === 'rendah') countRendah += 1;
      else countBawaHadapan += 1;
    }

    return {
      totalTerimaan,
      totalBawaHadapan,
      totalBayaran,
      totalBaki,
      overallPct,
      countOptimum,
      countAktif,
      countRendah,
      countBawaHadapan,
    };
  }, [computedRecords]);

  const kumpulanSummary = useMemo(() => {
    return PCG_KUMPULAN_ORDER.map((kumpulan) => {
      const items = computedRecords.filter((r) => r.kumpulan === kumpulan);
      const terimaan = roundMoney(items.reduce((s, r) => s + r.terimaan, 0));
      const bayaran = roundMoney(items.reduce((s, r) => s + r.bayaran, 0));
      const baki = roundMoney(items.reduce((s, r) => s + r.baki, 0));
      const pct = terimaan > 0 ? roundMoney((bayaran / terimaan) * 100) : 0;
      const lowCount = items.filter((r) => r.status === 'rendah').length;
      return {
        kumpulan,
        meta: PCG_KUMPULAN_META[kumpulan],
        count: items.length,
        terimaan,
        bayaran,
        baki,
        pct,
        lowCount,
      };
    });
  }, [computedRecords]);

  const priorityFollowUp = useMemo(() => {
    return [...computedRecords]
      .filter((r) => r.baki >= 500 && r.peratusBelanja < 60 && r.terimaan > 0)
      .sort((a, b) => b.baki - a.baki)
      .slice(0, 8);
  }, [computedRecords]);

  const filteredRecords = useMemo(() => {
    const q = query.trim().toLowerCase();
    const pf = panitiaFilter.trim().toLowerCase();

    const list = computedRecords.filter((r) => {
      if (selectedKumpulan !== 'SEMUA' && r.kumpulan !== selectedKumpulan) return false;
      if (selectedStatus !== 'semua' && r.status !== selectedStatus) return false;

      if (pf) {
        const pooledMatch =
          r.pooledMembers?.some(
            (m) =>
              m.panitiaRef.toLowerCase() === pf ||
              m.nama.toLowerCase().includes(pf.replace('panitia ', ''))
          ) ?? false;
        const directMatch =
          r.panitiaRef.toLowerCase() === pf ||
          r.nama.toLowerCase().includes(pf.replace('panitia ', ''));
        if (!directMatch && !pooledMatch) return false;
      }

      if (!q) return true;
      const pooledText = r.pooledMembers
        ? r.pooledMembers.map((m) => `${m.bil} ${m.nama} ${m.ketua}`).join(' ')
        : '';
      const hay = `${r.bilLabel} ${r.nama} ${r.kumpulan} ${r.ketuaPanitia} ${r.panitiaRef} ${r.bidang} ${r.catatan} ${pooledText}`.toLowerCase();
      return hay.includes(q);
    });

    const sorted = [...list];
    if (sortMode === 'bil') sorted.sort((a, b) => a.bilSort - b.bilSort);
    else if (sortMode === 'baki-desc') sorted.sort((a, b) => b.baki - a.baki);
    else if (sortMode === 'pct-asc') sorted.sort((a, b) => a.peratusBelanja - b.peratusBelanja);
    else if (sortMode === 'pct-desc') sorted.sort((a, b) => b.peratusBelanja - a.peratusBelanja);
    else if (sortMode === 'terimaan-desc') sorted.sort((a, b) => b.terimaan - a.terimaan);

    return sorted;
  }, [computedRecords, query, selectedKumpulan, selectedStatus, sortMode, panitiaFilter]);

  const filteredTotals = useMemo(() => {
    const terimaan = roundMoney(filteredRecords.reduce((s, r) => s + r.terimaan, 0));
    const bayaran = roundMoney(filteredRecords.reduce((s, r) => s + r.bayaran, 0));
    const baki = roundMoney(filteredRecords.reduce((s, r) => s + r.baki, 0));
    const pct = terimaan > 0 ? roundMoney((bayaran / terimaan) * 100) : 0;
    return { terimaan, bayaran, baki, pct };
  }, [filteredRecords]);

  const editingRecord = useMemo(
    () => computedRecords.find((r) => r.id === editingRecordId) ?? null,
    [computedRecords, editingRecordId]
  );

  const openUpdateDrawer = (rec: ComputedPcgRecord, mode: 'belanja' | 'edit' = 'belanja') => {
    setEditingRecordId(rec.id);
    setUpdateMode(mode);
    setTxAmount('');
    setTxPerihal('');
    setTxBy(rec.ketuaPanitia);
    setEditDraft({
      terimaan: rec.terimaan.toFixed(2),
      bayaran: rec.bayaran.toFixed(2),
      bakiBawaHadapan: rec.bakiBawaHadapan.toFixed(2),
      ketuaPanitia: rec.ketuaPanitia,
      catatan: rec.catatan,
      dikemaskiniOleh: rec.ketuaPanitia,
    });
    setUpdateError('');
  };

  const handleApplyTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRecord) return;
    const amt = roundMoney(parseFloat(txAmount));
    if (!Number.isFinite(amt) || amt <= 0) {
      setUpdateError('Sila masukkan amaun perbelanjaan / Nota Minta yang sah (> RM 0.00).');
      return;
    }
    const cleanPerihal = txPerihal.trim();
    if (!cleanPerihal) {
      setUpdateError('Sila nyatakan perihal perbelanjaan atau nombor rujukan Nota Minta / LO.');
      return;
    }

    const today = formatTodayMalay();
    const newBayaran = roundMoney(editingRecord.bayaran + amt);
    const byName = txBy.trim() || editingRecord.ketuaPanitia;

    setRecords((prev) =>
      prev.map((item) =>
        item.id === editingRecord.id
          ? {
              ...item,
              bayaran: newBayaran,
              catatan: cleanPerihal,
              lastUpdated: today,
            }
          : item
      )
    );

    const newLog: PcgUpdateLog = {
      id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      recordId: editingRecord.id,
      bilLabel: editingRecord.bilLabel,
      namaAkaun: editingRecord.nama,
      jenis: 'Perbelanjaan / LO',
      amaunDelta: amt,
      perihal: cleanPerihal,
      dikemaskiniOleh: byName,
      tarikh: today,
    };
    setLogs((prev) => [newLog, ...prev]);
    setEditingRecordId(null);
  };

  const handleApplyDirectEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRecord) return;

    const newTerimaan = roundMoney(parseFloat(editDraft.terimaan || '0'));
    const newBayaran = roundMoney(parseFloat(editDraft.bayaran || '0'));
    const newBawa = roundMoney(parseFloat(editDraft.bakiBawaHadapan || '0'));

    if (
      !Number.isFinite(newTerimaan) ||
      newTerimaan < 0 ||
      !Number.isFinite(newBayaran) ||
      newBayaran < 0 ||
      !Number.isFinite(newBawa) ||
      newBawa < 0
    ) {
      setUpdateError('Nilai Terimaan, Bayaran dan Baki Bawa Hadapan mestilah nombor ≥ 0.');
      return;
    }

    const today = formatTodayMalay();
    const delta = roundMoney(newBayaran - editingRecord.bayaran);
    const byName = editDraft.dikemaskiniOleh.trim() || editDraft.ketuaPanitia.trim() || 'Admin Kurikulum';

    setRecords((prev) =>
      prev.map((item) =>
        item.id === editingRecord.id
          ? {
              ...item,
              terimaan: newTerimaan,
              bayaran: newBayaran,
              bakiBawaHadapan: newBawa,
              ketuaPanitia: editDraft.ketuaPanitia.trim() || item.ketuaPanitia,
              catatan: editDraft.catatan.trim(),
              lastUpdated: today,
            }
          : item
      )
    );

    const newLog: PcgUpdateLog = {
      id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      recordId: editingRecord.id,
      bilLabel: editingRecord.bilLabel,
      namaAkaun: editingRecord.nama,
      jenis: newTerimaan !== editingRecord.terimaan ? 'Pelarasan Terimaan' : 'Kemaskini Rekod',
      amaunDelta: delta,
      perihal:
        editDraft.catatan.trim() ||
        `Kemaskini angka PCG: Terimaan ${formatRm(newTerimaan)}, Bayaran ${formatRm(newBayaran)}.`,
      dikemaskiniOleh: byName,
      tarikh: today,
    };
    setLogs((prev) => [newLog, ...prev]);
    setEditingRecordId(null);
  };

  const handleQuickLogSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setQuickLogError('');
    const target = computedRecords.find((r) => r.id === quickLogRecordId);
    if (!target) return;
    const amt = roundMoney(parseFloat(quickLogAmount));
    if (!Number.isFinite(amt) || amt <= 0) {
      setQuickLogError('Sila masukkan amaun perbelanjaan yang sah (> RM 0.00).');
      return;
    }
    if (!quickLogPerihal.trim()) {
      setQuickLogError('Sila masukkan perihal Nota Minta / pembelian.');
      return;
    }

    const today = formatTodayMalay();
    const byName = quickLogBy.trim() || target.ketuaPanitia;

    setRecords((prev) =>
      prev.map((item) =>
        item.id === target.id
          ? {
              ...item,
              bayaran: roundMoney(item.bayaran + amt),
              catatan: quickLogPerihal.trim(),
              lastUpdated: today,
            }
          : item
      )
    );

    setLogs((prev) => [
      {
        id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        recordId: target.id,
        bilLabel: target.bilLabel,
        namaAkaun: target.nama,
        jenis: 'Perbelanjaan / LO',
        amaunDelta: amt,
        perihal: quickLogPerihal.trim(),
        dikemaskiniOleh: byName,
        tarikh: today,
      },
      ...prev,
    ]);

    setQuickLogAmount('');
    setQuickLogPerihal('');
    setQuickLogBy('');
  };

  const handleSaveNotice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noticeDraft.tajuk.trim() || !noticeDraft.isi.trim()) return;

    if (editingNoticeId) {
      setNotices((prev) =>
        prev.map((n) =>
          n.id === editingNoticeId
            ? {
                ...n,
                tajuk: noticeDraft.tajuk.trim(),
                isi: noticeDraft.isi.trim(),
                kategori: noticeDraft.kategori,
                tarikh: noticeDraft.tarikh.trim() || formatTodayMalay(),
                penulis: noticeDraft.penulis.trim() || 'Unit Kurikulum SMACH',
                keutamaan: noticeDraft.keutamaan,
              }
            : n
        )
      );
    } else {
      const created: PcgNotice = {
        id: `notice-${Date.now()}`,
        tajuk: noticeDraft.tajuk.trim(),
        isi: noticeDraft.isi.trim(),
        kategori: noticeDraft.kategori,
        tarikh: noticeDraft.tarikh.trim() || formatTodayMalay(),
        penulis: noticeDraft.penulis.trim() || 'Unit Kurikulum SMACH',
        keutamaan: noticeDraft.keutamaan,
      };
      setNotices((prev) => [created, ...prev]);
    }

    setNoticeFormOpen(false);
    setEditingNoticeId(null);
  };

  const handleExportCsv = () => {
    const csv = buildPcgCsv(computedRecords, meta);
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Laporan_PCG_Panitia_SMACH_Bil1-30.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 2500);
  };

  const handleResetAll = () => {
    resetRecords();
    resetNotices();
    resetLogs();
    resetMeta();
    setConfirmReset(false);
  };

  const whatsappMessage = useMemo(() => {
    const headerLines = [
      `*PEMAKLUMAN KEDUDUKAN PCG PANITIA — SM SAINS MACHANG*`,
      `${meta.kumpulanWang} · ${meta.tempohBerakhir} (Bil. 1–30)`,
      `Tarikh Tutup Nota Minta / LO: ${meta.tarikhTutupLO}`,
      '',
      `*RINGKASAN KESELURUHAN (BIL. 1–30)*`,
      `• Jumlah Terimaan: ${formatRm(summary.totalTerimaan)}`,
      `• Jumlah Bayaran: ${formatRm(summary.totalBayaran)} (${summary.overallPct.toFixed(2)}%)`,
      `• Jumlah Baki Semasa: ${formatRm(summary.totalBaki)}`,
      `• Status Akaun: ${summary.countOptimum} Optimum (≥75%) | ${summary.countAktif} Aktif (40–74%) | ${summary.countRendah} Perlu Tindakan (<40%)`,
    ];

    if (waScope === 'rendah') {
      const lowList = computedRecords
        .filter((r) => r.status === 'rendah')
        .sort((a, b) => a.peratusBelanja - b.peratusBelanja);
      headerLines.push('', `*SENARAI PANITIA PERLU TINDAKAN (BELANJA < 40%):*`);
      lowList.forEach((r) => {
        headerLines.push(
          `${r.bilLabel}. ${r.nama} — Belanja ${r.peratusBelanja.toFixed(1)}% | Baki ${formatRm(r.baki)} (${r.ketuaPanitia})`
        );
      });
    } else if (waScope === 'baki-tinggi') {
      const highBal = [...computedRecords]
        .filter((r) => r.baki > 0)
        .sort((a, b) => b.baki - a.baki)
        .slice(0, 10);
      headerLines.push('', `*10 AKAUN PCG BERBAKI TERTINGGI:*`);
      highBal.forEach((r, idx) => {
        headerLines.push(
          `${idx + 1}. [Bil ${r.bilLabel}] ${r.nama} — Baki ${formatRm(r.baki)} (${r.peratusBelanja.toFixed(1)}% belanja)`
        );
      });
    } else {
      headerLines.push('', `*PECAHAN MENGIKUT KUMPULAN PCG:*`);
      kumpulanSummary.forEach((k) => {
        headerLines.push(
          `• ${k.meta.shortLabel} (${k.meta.bilRange}): Belanja ${k.pct.toFixed(1)}% | Baki ${formatRm(k.baki)}`
        );
      });
      headerLines.push('', `*KEUTAMAAN TINDAKAN BAKI TERTINGGI:*`);
      priorityFollowUp.slice(0, 5).forEach((r) => {
        headerLines.push(
          `• Bil ${r.bilLabel} ${r.nama}: Baki ${formatRm(r.baki)} (${r.peratusBelanja.toFixed(1)}%)`
        );
      });
    }

    headerLines.push(
      '',
      `Mohon semua Ketua Panitia & GKMP menyemak baki PCG dan mengemukakan Nota Minta sebelum tarikh tutup. Terima kasih.`
    );
    return headerLines.join('\n');
  }, [meta, summary, waScope, computedRecords, kumpulanSummary, priorityFollowUp]);

  const handleCopyWhatsapp = async () => {
    try {
      await navigator.clipboard.writeText(whatsappMessage);
      setCopiedWa(true);
      setTimeout(() => setCopiedWa(false), 2000);
    } catch {
      setCopiedWa(false);
    }
  };

  const whatsappUrl = useMemo(() => {
    const cleanPhone = waPhone.replace(/[^\d]/g, '');
    const encoded = encodeURIComponent(whatsappMessage);
    return cleanPhone
      ? `https://wa.me/${cleanPhone}?text=${encoded}`
      : `https://wa.me/?text=${encoded}`;
  }, [waPhone, whatsappMessage]);

  const renderStatusText = (rec: ComputedPcgRecord) => {
    if (rec.status === 'optimum') {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 whitespace-nowrap">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
          <span>{rec.statusLabel}</span>
        </span>
      );
    }
    if (rec.status === 'aktif') {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 whitespace-nowrap">
          <Clock className="h-3.5 w-3.5 shrink-0" />
          <span>{rec.statusLabel}</span>
        </span>
      );
    }
    if (rec.status === 'bawa-hadapan') {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 whitespace-nowrap">
          <Wallet className="h-3.5 w-3.5 shrink-0" />
          <span>{rec.statusLabel}</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 whitespace-nowrap">
        <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
        <span>{rec.statusLabel}</span>
      </span>
    );
  };

  const getProgressBarColor = (rec: ComputedPcgRecord) => {
    if (rec.status === 'optimum') return 'bg-emerald-600';
    if (rec.status === 'aktif') return 'bg-amber-500';
    if (rec.status === 'bawa-hadapan') return 'bg-slate-400';
    return 'bg-red-600';
  };

  const renderStaffInline = (name: string) => {
    const found = findStaffByText(name);
    if (found) {
      return (
        <button
          type="button"
          onClick={() => onSelectStaff(found)}
          className="inline-flex items-center gap-1 text-left text-xs font-medium text-[#0F2547] hover:underline"
        >
          <UserCheck className="h-3 w-3 shrink-0 text-[#C89B2B]" />
          <span>{name}</span>
        </button>
      );
    }
    return <span className="text-xs text-slate-600">{name}</span>;
  };

  // Group records by Kumpulan only when sorted by Bil (official ledger layout)
  const groupedForTable = useMemo(() => {
    if (sortMode !== 'bil') return null;
    return PCG_KUMPULAN_ORDER.map((kumpulan) => ({
      kumpulan,
      items: filteredRecords.filter((r) => r.kumpulan === kumpulan),
    })).filter((g) => g.items.length > 0);
  }, [filteredRecords, sortMode]);

  return (
    <div className="space-y-6">
      {/* Top Institutional Header Bar */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-slate-500">
              <span className="font-semibold text-[#C89B2B]">Kurikulum · Panitia</span>
              <span aria-hidden="true">·</span>
              <span>{meta.kumpulanWang}</span>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-slate-700">{meta.tempohBerakhir}</span>
              <span aria-hidden="true">·</span>
              <span>Rujukan Bil. 1 hingga 30 sahaja</span>
            </div>
            <h2 className="font-display mt-1.5 text-xl font-bold tracking-tight text-slate-900">
              Dashboard PCG Panitia — Pemakluman & Kemaskini Peruntukan
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Pemantauan peruntukan terimaan, rekod perbelanjaan semasa, baki panitia dan pemakluman tindakan segera kepada GKMP serta Ketua Panitia.
              <span className="ml-1.5 font-medium text-slate-800">
                Tarikh tutup LO: {meta.tarikhTutupLO}.
              </span>
            </p>
          </div>

          <div className="no-print flex flex-wrap items-center gap-2 shrink-0">
            <a
              href={meta.sumberUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition-colors hover:border-[#0F2547] hover:text-[#0F2547] whitespace-nowrap shrink-0"
            >
              <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-700" />
              <span>Fail Google Sheets</span>
              <ExternalLink className="h-3 w-3 text-slate-400" />
            </a>
            <button
              type="button"
              onClick={() => {
                setMetaDraft(meta);
                setEditingMeta((p) => !p);
              }}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition-colors hover:border-[#0F2547] whitespace-nowrap shrink-0"
            >
              <Pencil className="h-3.5 w-3.5 text-[#C89B2B]" />
              <span>{editingMeta ? 'Tutup Tempoh' : 'Kemaskini Tempoh'}</span>
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5 text-[#0F2547]" />
              <span>Eksport CSV</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0F2547] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#163464] whitespace-nowrap shrink-0"
            >
              <Printer className="h-3.5 w-3.5 text-[#E5C158]" />
              <span>Cetak Laporan</span>
            </button>
          </div>
        </div>

        {/* Inline Editable Report Period / Metadata Form */}
        {editingMeta && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setMeta({
                ...metaDraft,
                tempohBerakhir: metaDraft.tempohBerakhir.trim() || meta.tempohBerakhir,
                tarikhTutupLO: metaDraft.tarikhTutupLO.trim() || meta.tarikhTutupLO,
              });
              setEditingMeta(false);
            }}
            className="no-print mt-4 grid grid-cols-1 gap-3 border-t border-slate-100 pt-4 sm:grid-cols-12"
          >
            <div className="sm:col-span-4">
              <label className="block text-xs font-semibold text-slate-700">
                Tempoh Laporan Semasa
              </label>
              <input
                type="text"
                value={metaDraft.tempohBerakhir}
                onChange={(e) => setMetaDraft({ ...metaDraft, tempohBerakhir: e.target.value })}
                placeholder="cth: Berakhir November 2026"
                className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3 text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
              />
            </div>
            <div className="sm:col-span-5">
              <label className="block text-xs font-semibold text-slate-700">
                Tarikh Tutup Nota Minta / Pesanan Sekolah (LO)
              </label>
              <input
                type="text"
                value={metaDraft.tarikhTutupLO}
                onChange={(e) => setMetaDraft({ ...metaDraft, tarikhTutupLO: e.target.value })}
                placeholder="cth: 15 November 2026"
                className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3 text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
              />
            </div>
            <div className="flex items-end gap-2 sm:col-span-3">
              <button
                type="submit"
                className="inline-flex h-9 flex-1 items-center justify-center gap-1 rounded-lg bg-[#0F2547] px-3 text-xs font-semibold text-white hover:bg-[#163464]"
              >
                <Check className="h-3.5 w-3.5 text-[#E5C158]" />
                <span>Simpan</span>
              </button>
              <button
                type="button"
                onClick={() => setEditingMeta(false)}
                className="h-9 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Batal
              </button>
            </div>
          </form>
        )}

        {/* Navigation Switcher + Reset Control */}
        <div className="no-print mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setActiveTab('ringkasan')}
              className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'ringkasan'
                  ? 'bg-[#0F2547] text-white'
                  : 'text-slate-700 hover:text-slate-900'
              }`}
            >
              Ringkasan & Pemakluman ({notices.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('lejar')}
              className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'lejar'
                  ? 'bg-[#0F2547] text-white'
                  : 'text-slate-700 hover:text-slate-900'
              }`}
            >
              Lejar & Kemaskini (Bil. 1–30)
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('log')}
              className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'log'
                  ? 'bg-[#0F2547] text-white'
                  : 'text-slate-700 hover:text-slate-900'
              }`}
            >
              Log Kemaskini & WhatsApp ({logs.length})
            </button>
          </div>

          {isAnyCustom && (
            <div className="flex items-center gap-2">
              {confirmReset ? (
                <>
                  <span className="text-xs text-slate-600">
                    Set semula semua angka kepada laporan asal Oktober 2026?
                  </span>
                  <button
                    type="button"
                    onClick={handleResetAll}
                    className="rounded-md bg-red-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-red-700 whitespace-nowrap"
                  >
                    Ya, Set Semula
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-50 whitespace-nowrap"
                  >
                    Batal
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 whitespace-nowrap"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Set Semula Data Asal</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* 4-Column Full-Width Financial KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-medium text-slate-500">Jumlah Terimaan PCG (Bil. 1–30)</div>
          <div className="mt-2 font-mono text-2xl font-bold text-[#0F2547] tabular-nums">
            {formatRm(summary.totalTerimaan)}
          </div>
          <div className="mt-2 text-xs text-slate-500">
            6 Kumpulan PCG · 30 item rasmi KWK
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-xs font-medium text-slate-500">Jumlah Bayaran / Belanja</span>
            <span className="font-mono text-xs font-bold text-[#0F2547] tabular-nums">
              {summary.overallPct.toFixed(2)}%
            </span>
          </div>
          <div className="mt-2 font-mono text-2xl font-bold text-slate-900 tabular-nums">
            {formatRm(summary.totalBayaran)}
          </div>
          <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-[#0F2547] transition-all"
              style={{ width: `${Math.min(100, summary.overallPct)}%` }}
            />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-medium text-slate-500">Jumlah Baki Semasa</div>
          <div className="mt-2 font-mono text-2xl font-bold text-amber-700 tabular-nums">
            {formatRm(summary.totalBaki)}
          </div>
          <div className="mt-2 text-xs text-slate-500 tabular-nums">
            Termasuk baki bawa hadapan {formatRm(summary.totalBawaHadapan)}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-medium text-slate-500">Status Prestasi Perbelanjaan</div>
          <div className="mt-2.5 space-y-1.5 text-xs">
            <button
              type="button"
              onClick={() => {
                setSelectedStatus('optimum');
                setSelectedKumpulan('SEMUA');
                setActiveTab('lejar');
              }}
              className="flex w-full items-center justify-between text-left hover:underline"
            >
              <span className="font-medium text-emerald-700">Optimum / Selesai (≥ 75%)</span>
              <span className="font-mono font-bold text-slate-900 tabular-nums">
                {summary.countOptimum} akaun
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedStatus('aktif');
                setSelectedKumpulan('SEMUA');
                setActiveTab('lejar');
              }}
              className="flex w-full items-center justify-between text-left hover:underline"
            >
              <span className="font-medium text-amber-700">Aktif / Sederhana (40–74%)</span>
              <span className="font-mono font-bold text-slate-900 tabular-nums">
                {summary.countAktif} akaun
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedStatus('rendah');
                setSelectedKumpulan('SEMUA');
                setActiveTab('lejar');
              }}
              className="flex w-full items-center justify-between text-left hover:underline"
            >
              <span className="font-medium text-red-700">Perlu Tindakan (&lt; 40%)</span>
              <span className="font-mono font-bold text-slate-900 tabular-nums">
                {summary.countRendah} akaun
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* TAB 1: RINGKASAN & PEMAKLUMAN */}
      {activeTab === 'ringkasan' && (
        <div className="space-y-6">
          {/* Papan Pemakluman & Peringatan PCG */}
          <section className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <h3 className="font-display text-base font-bold text-slate-900">
                  Papan Pemakluman & Arahan Kemaskini PCG Panitia
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  Makluman rasmi pengurusan kewangan kurikulum kepada GKMP, Ketua Panitia dan penyelaras unit
                </p>
              </div>
              <div className="no-print flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('log')}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:border-[#0F2547] whitespace-nowrap"
                >
                  <MessageSquare className="h-3.5 w-3.5 text-emerald-700" />
                  <span>Hebahan WhatsApp</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditingNoticeId(null);
                    setNoticeDraft({
                      tajuk: '',
                      isi: '',
                      kategori: 'Pemakluman',
                      tarikh: formatTodayMalay(),
                      penulis: 'Unit Kurikulum / JPKA SMACH',
                      keutamaan: 'biasa',
                    });
                    setNoticeFormOpen((p) => !p);
                  }}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#0F2547] px-3 text-xs font-semibold text-white hover:bg-[#163464] whitespace-nowrap"
                >
                  <Plus className="h-3.5 w-3.5 text-[#E5C158]" />
                  <span>Tambah Pemakluman</span>
                </button>
              </div>
            </div>

            {noticeFormOpen && (
              <form
                onSubmit={handleSaveNotice}
                className="no-print mt-4 space-y-3 rounded-lg bg-slate-50 p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#0F2547]">
                    {editingNoticeId ? 'Edit Pemakluman PCG' : 'Tambah Pemakluman PCG Baharu'}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setNoticeFormOpen(false);
                      setEditingNoticeId(null);
                    }}
                    className="rounded p-1 text-slate-400 hover:text-slate-700"
                    aria-label="Tutup borang pemakluman"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                  <div className="sm:col-span-6">
                    <label className="block text-xs font-semibold text-slate-700">Tajuk</label>
                    <input
                      type="text"
                      required
                      value={noticeDraft.tajuk}
                      onChange={(e) => setNoticeDraft({ ...noticeDraft, tajuk: e.target.value })}
                      placeholder="cth: Peringatan Penghantaran Nota Minta Fasa Akhir"
                      className="mt-1 h-9 w-full rounded-lg border border-slate-300 bg-white px-3 text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <label className="block text-xs font-semibold text-slate-700">Kategori</label>
                    <select
                      value={noticeDraft.kategori}
                      onChange={(e) =>
                        setNoticeDraft({
                          ...noticeDraft,
                          kategori: e.target.value as PcgNotice['kategori'],
                        })
                      }
                      className="mt-1 h-9 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
                    >
                      <option value="Pemakluman">Pemakluman</option>
                      <option value="Tindakan Segera">Tindakan Segera</option>
                      <option value="Kemaskini">Kemaskini</option>
                      <option value="Pekeliling & Tatacara">Pekeliling & Tatacara</option>
                    </select>
                  </div>
                  <div className="sm:col-span-3">
                    <label className="block text-xs font-semibold text-slate-700">Keutamaan</label>
                    <select
                      value={noticeDraft.keutamaan}
                      onChange={(e) =>
                        setNoticeDraft({
                          ...noticeDraft,
                          keutamaan: e.target.value as PcgNotice['keutamaan'],
                        })
                      }
                      className="mt-1 h-9 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
                    >
                      <option value="tinggi">Keutamaan Tinggi</option>
                      <option value="biasa">Biasa</option>
                    </select>
                  </div>
                  <div className="sm:col-span-12">
                    <label className="block text-xs font-semibold text-slate-700">
                      Kandungan Pemakluman
                    </label>
                    <textarea
                      rows={3}
                      required
                      value={noticeDraft.isi}
                      onChange={(e) => setNoticeDraft({ ...noticeDraft, isi: e.target.value })}
                      placeholder="Masukkan butiran pemakluman, tarikh akhir atau arahan kepada Ketua Panitia..."
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs leading-relaxed text-slate-900 focus:border-[#0F2547] focus:outline-none"
                    />
                  </div>
                  <div className="sm:col-span-6">
                    <label className="block text-xs font-semibold text-slate-700">
                      Dikeluarkan Oleh
                    </label>
                    <input
                      type="text"
                      value={noticeDraft.penulis}
                      onChange={(e) => setNoticeDraft({ ...noticeDraft, penulis: e.target.value })}
                      className="mt-1 h-9 w-full rounded-lg border border-slate-300 bg-white px-3 text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
                    />
                  </div>
                  <div className="sm:col-span-6">
                    <label className="block text-xs font-semibold text-slate-700">Tarikh</label>
                    <input
                      type="text"
                      value={noticeDraft.tarikh}
                      onChange={(e) => setNoticeDraft({ ...noticeDraft, tarikh: e.target.value })}
                      className="mt-1 h-9 w-full rounded-lg border border-slate-300 bg-white px-3 text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setNoticeFormOpen(false);
                      setEditingNoticeId(null);
                    }}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1 rounded-lg bg-[#0F2547] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#163464]"
                  >
                    <Check className="h-3.5 w-3.5 text-[#E5C158]" />
                    <span>Simpan Pemakluman</span>
                  </button>
                </div>
              </form>
            )}

            {notices.length === 0 ? (
              <div className="py-8 text-center text-sm text-slate-500">
                Belum ada pemakluman PCG direkodkan. Klik &ldquo;Tambah Pemakluman&rdquo; untuk menyiarkan makluman baharu.
              </div>
            ) : (
              <div className="mt-4 divide-y divide-slate-100">
                {notices.map((notice) => (
                  <article key={notice.id} className="py-4 first:pt-1 last:pb-0">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                          <span
                            className={`font-semibold ${
                              notice.kategori === 'Tindakan Segera'
                                ? 'text-red-700'
                                : notice.keutamaan === 'tinggi'
                                ? 'text-[#0F2547]'
                                : 'text-slate-700'
                            }`}
                          >
                            {notice.kategori}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{notice.tarikh}</span>
                          <span aria-hidden="true">·</span>
                          <span>{notice.penulis}</span>
                        </div>
                        <h4 className="mt-1 text-sm font-bold text-slate-900">{notice.tajuk}</h4>
                        <p className="mt-1 text-sm leading-relaxed text-slate-600">{notice.isi}</p>
                      </div>
                      <div className="no-print flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingNoticeId(notice.id);
                            setNoticeDraft({
                              tajuk: notice.tajuk,
                              isi: notice.isi,
                              kategori: notice.kategori,
                              tarikh: notice.tarikh,
                              penulis: notice.penulis,
                              keutamaan: notice.keutamaan,
                            });
                            setNoticeFormOpen(true);
                          }}
                          className="rounded-md border border-slate-200 p-1.5 text-slate-500 hover:border-[#0F2547] hover:text-[#0F2547]"
                          title="Edit pemakluman"
                          aria-label={`Edit ${notice.tajuk}`}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setNotices((prev) => prev.filter((item) => item.id !== notice.id))
                          }
                          className="rounded-md border border-slate-200 p-1.5 text-slate-400 hover:border-red-300 hover:text-red-600"
                          title="Padam pemakluman"
                          aria-label={`Padam ${notice.tajuk}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          {/* 2-Column Analytical Grid: 6 Kumpulan PCG Breakdown + Top Unspent Balances */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left: 6 Kumpulan PCG Matrix */}
            <section className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-6">
              <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-4">
                <div>
                  <h3 className="font-display text-base font-bold text-slate-900">
                    Prestasi Mengikut 6 Kumpulan PCG (Bil. 1–30)
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Klik mana-mana kumpulan untuk menapis jadual lejar secara terus
                  </p>
                </div>
              </div>

              <div className="mt-4 divide-y divide-slate-100">
                {kumpulanSummary.map((grp) => (
                  <button
                    key={grp.kumpulan}
                    type="button"
                    onClick={() => {
                      setSelectedKumpulan(grp.kumpulan);
                      setSelectedStatus('semua');
                      setPanitiaFilter('');
                      setActiveTab('lejar');
                    }}
                    className="group block w-full py-3.5 text-left transition-colors first:pt-1 last:pb-0 hover:bg-slate-50/70"
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <div>
                        <span className="text-sm font-bold text-slate-900 group-hover:text-[#0F2547]">
                          {grp.meta.shortLabel}
                        </span>
                        <span className="ml-2 text-xs text-slate-500">
                          {grp.meta.bilRange}
                        </span>
                      </div>
                      <span className="font-mono text-xs font-bold text-[#0F2547] tabular-nums">
                        {grp.pct.toFixed(1)}% belanja
                      </span>
                    </div>

                    <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full transition-all ${
                          grp.pct >= 75
                            ? 'bg-emerald-600'
                            : grp.pct >= 40
                            ? 'bg-[#0F2547]'
                            : 'bg-red-600'
                        }`}
                        style={{ width: `${Math.min(100, grp.pct)}%` }}
                      />
                    </div>

                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                      <span className="font-mono tabular-nums">
                        Terimaan {formatRm(grp.terimaan)} · Bayaran {formatRm(grp.bayaran)}
                      </span>
                      <span className="font-mono font-semibold text-amber-800 tabular-nums">
                        Baki {formatRm(grp.baki)}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </section>

            {/* Right: Priority Action List (Highest Unspent Balances < 60%) */}
            <section className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-6">
              <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-4">
                <div>
                  <h3 className="font-display text-base font-bold text-slate-900">
                    Keutamaan Tindakan — Baki Tertinggi (&lt; 60% Belanja)
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Panitia dengan baki peruntukan tinggi yang memerlukan perancangan belanja segera
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSortMode('baki-desc');
                    setSelectedKumpulan('SEMUA');
                    setSelectedStatus('semua');
                    setActiveTab('lejar');
                  }}
                  className="text-xs font-semibold text-[#0F2547] hover:underline whitespace-nowrap shrink-0"
                >
                  Lihat Semua
                </button>
              </div>

              {priorityFollowUp.length === 0 ? (
                <div className="py-10 text-center text-sm text-slate-500">
                  Semua panitia telah melepasi sasaran perbelanjaan 60%.
                </div>
              ) : (
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-200 text-[11px] font-semibold text-slate-500">
                      <tr>
                        <th className="py-2 pr-2">Bil & Panitia</th>
                        <th className="px-2 py-2 text-right">% Belanja</th>
                        <th className="px-2 py-2 text-right">Baki Semasa</th>
                        <th className="no-print py-2 pl-2 text-right">Tindakan</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {priorityFollowUp.map((rec) => (
                        <tr key={rec.id} className="hover:bg-slate-50/70">
                          <td className="py-2.5 pr-2">
                            <div className="font-semibold text-slate-900">
                              <span className="mr-1.5 font-mono text-slate-400 tabular-nums">
                                {rec.bilLabel}.
                              </span>
                              {rec.nama}
                            </div>
                            <div className="mt-0.5 text-[11px] text-slate-500">
                              {renderStaffInline(rec.ketuaPanitia)}
                            </div>
                          </td>
                          <td className="px-2 py-2.5 text-right font-mono font-semibold tabular-nums">
                            <span
                              className={
                                rec.peratusBelanja < 40 ? 'text-red-700' : 'text-amber-700'
                              }
                            >
                              {rec.peratusBelanja.toFixed(1)}%
                            </span>
                          </td>
                          <td className="px-2 py-2.5 text-right font-mono font-bold text-slate-900 tabular-nums">
                            {formatRm(rec.baki)}
                          </td>
                          <td className="no-print py-2.5 pl-2 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => {
                                openUpdateDrawer(rec, 'belanja');
                              }}
                              className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-[#0F2547] hover:border-[#0F2547] hover:bg-slate-50"
                            >
                              Kemaskini
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </div>
        </div>
      )}

      {/* TAB 2: LEJAR & KEMASKINI (BIL. 1-30) */}
      {activeTab === 'lejar' && (
        <div className="space-y-4">
          {panitiaFilter && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs">
              <div className="text-slate-700">
                Paparan ditapis khas untuk: <strong className="text-[#0F2547]">{panitiaFilter}</strong>
              </div>
              <button
                type="button"
                onClick={() => {
                  setPanitiaFilter('');
                  onClearPanitiaFilter?.();
                }}
                className="font-semibold text-[#0F2547] hover:underline"
              >
                Tunjuk Semua Bil. 1–30
              </button>
            </div>
          )}

          {/* Filter & Search Toolbar */}
          <div className="no-print flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-1 flex-wrap items-center gap-2.5">
              <div className="relative w-full sm:w-64">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Cari bil, mata pelajaran, ketua..."
                  className="h-9 w-full rounded-lg border border-slate-200 bg-white pr-3 pl-9 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#0F2547] focus:outline-none"
                />
              </div>

              <select
                value={selectedKumpulan}
                onChange={(e) => setSelectedKumpulan(e.target.value as 'SEMUA' | PcgKumpulan)}
                className="h-9 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-800 focus:border-[#0F2547] focus:outline-none"
                aria-label="Tapis kumpulan PCG"
              >
                <option value="SEMUA">Semua Kumpulan (Bil. 1–30)</option>
                {PCG_KUMPULAN_ORDER.map((k) => (
                  <option key={k} value={k}>
                    {PCG_KUMPULAN_META[k].shortLabel} ({PCG_KUMPULAN_META[k].bilRange})
                  </option>
                ))}
              </select>

              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value as 'semua' | PcgStatusKey)}
                className="h-9 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-800 focus:border-[#0F2547] focus:outline-none"
                aria-label="Tapis status perbelanjaan"
              >
                <option value="semua">Semua Status</option>
                <option value="optimum">Optimum / Selesai (≥ 75%)</option>
                <option value="aktif">Aktif / Sederhana (40–74%)</option>
                <option value="rendah">Perlu Tindakan (&lt; 40%)</option>
                <option value="bawa-hadapan">Baki Bawa Hadapan</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" />
              <select
                value={sortMode}
                onChange={(e) => setSortMode(e.target.value as SortMode)}
                className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 focus:border-[#0F2547] focus:outline-none"
                aria-label="Susun lejar PCG"
              >
                <option value="bil">Susunan Rasmi (Bil. 1–30)</option>
                <option value="baki-desc">Baki Tertinggi Dahulu</option>
                <option value="pct-asc">% Belanja Terendah Dahulu</option>
                <option value="pct-desc">% Belanja Tertinggi Dahulu</option>
                <option value="terimaan-desc">Terimaan Tertinggi Dahulu</option>
              </select>
            </div>
          </div>

          {/* High-Density Official Financial Ledger Table */}
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            {filteredRecords.length === 0 ? (
              <div className="px-6 py-12 text-center">
                <p className="text-sm font-semibold text-slate-900">
                  Tiada rekod PCG sepadan dengan penapis anda.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setSelectedKumpulan('SEMUA');
                    setSelectedStatus('semua');
                    setPanitiaFilter('');
                    onClearPanitiaFilter?.();
                  }}
                  className="mt-3 rounded-lg bg-[#0F2547] px-3.5 py-1.5 text-xs font-semibold text-white"
                >
                  Papar Semua Bil. 1–30
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-600">
                    <tr>
                      <th className="w-14 px-3 py-3 text-center">Bil</th>
                      <th className="px-3 py-3">PCG Mata Pelajaran & Penyelaras</th>
                      <th className="px-3 py-3 text-right">Terimaan (RM)</th>
                      <th className="px-3 py-3 text-right">Bayaran (RM)</th>
                      <th className="w-36 px-3 py-3 text-right">% Belanja</th>
                      <th className="px-3 py-3 text-right">Baki (RM)</th>
                      <th className="px-3 py-3">Status & Catatan</th>
                      <th className="no-print px-3 py-3 text-right">Kemaskini</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {groupedForTable
                      ? groupedForTable.map((group) => (
                          <React.Fragment key={group.kumpulan}>
                            <tr className="bg-slate-100/80">
                              <td
                                colSpan={8}
                                className="px-3 py-2 text-[11px] font-bold tracking-wide text-[#0F2547]"
                              >
                                {group.kumpulan} ·{' '}
                                <span className="font-medium text-slate-500">
                                  {PCG_KUMPULAN_META[group.kumpulan].bilRange}
                                </span>
                              </td>
                            </tr>
                            {group.items.map((rec) => (
                              <React.Fragment key={rec.id}>
                                <tr className="hover:bg-slate-50/80">
                                  <td className="px-3 py-3 text-center font-mono font-bold text-slate-600 tabular-nums">
                                    {rec.bilLabel}
                                  </td>
                                  <td className="px-3 py-3">
                                    <div className="font-semibold text-slate-900">{rec.nama}</div>
                                    <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[11px] text-slate-500">
                                      {renderStaffInline(rec.ketuaPanitia)}
                                      <span aria-hidden="true">·</span>
                                      <span>{rec.bidang}</span>
                                    </div>
                                  </td>
                                  <td className="px-3 py-3 text-right font-mono text-slate-800 tabular-nums whitespace-nowrap">
                                    {rec.terimaan > 0 ? formatRm(rec.terimaan) : '—'}
                                  </td>
                                  <td className="px-3 py-3 text-right font-mono text-slate-800 tabular-nums whitespace-nowrap">
                                    {rec.bayaran > 0 ? formatRm(rec.bayaran) : '—'}
                                  </td>
                                  <td className="px-3 py-3 text-right whitespace-nowrap">
                                    <div className="font-mono font-semibold text-slate-900 tabular-nums">
                                      {rec.peratusBelanja.toFixed(2)}%
                                    </div>
                                    <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                                      <div
                                        className={`h-full rounded-full ${getProgressBarColor(rec)}`}
                                        style={{
                                          width: `${Math.min(100, Math.max(0, rec.peratusBelanja))}%`,
                                        }}
                                      />
                                    </div>
                                  </td>
                                  <td className="px-3 py-3 text-right font-mono font-bold text-slate-900 tabular-nums whitespace-nowrap">
                                    {formatRm(rec.baki)}
                                  </td>
                                  <td className="max-w-[230px] px-3 py-3">
                                    {renderStatusText(rec)}
                                    {rec.catatan && (
                                      <div className="mt-0.5 line-clamp-2 text-[11px] text-slate-500">
                                        {rec.catatan}
                                      </div>
                                    )}
                                  </td>
                                  <td className="no-print px-3 py-3 text-right whitespace-nowrap">
                                    <button
                                      type="button"
                                      onClick={() => openUpdateDrawer(rec, 'belanja')}
                                      className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-[#0F2547] hover:border-[#0F2547] hover:bg-slate-50"
                                    >
                                      <Pencil className="h-3 w-3 text-[#C89B2B]" />
                                      <span>Kemaskini</span>
                                    </button>
                                  </td>
                                </tr>
                                {/* Show Bil. 4, 5, 6 sub-items clearly beneath pooled Teras Lain MP */}
                                {rec.pooledMembers?.map((member) => (
                                  <tr
                                    key={`${rec.id}-m-${member.bil}`}
                                    className="bg-slate-50/40 text-slate-600"
                                  >
                                    <td className="px-3 py-2 text-center font-mono text-[11px] text-slate-400 tabular-nums">
                                      {member.bil}
                                    </td>
                                    <td className="px-3 py-2 pl-6">
                                      <span className="font-medium text-slate-700">
                                        {member.nama}
                                      </span>
                                      <span className="mx-1.5 text-slate-300">·</span>
                                      {renderStaffInline(member.ketua)}
                                    </td>
                                    <td
                                      colSpan={6}
                                      className="px-3 py-2 text-[11px] text-slate-500"
                                    >
                                      Termasuk dalam peruntukan gabungan Teras / Lain Mata Pelajaran (Bil. 4–6)
                                    </td>
                                  </tr>
                                ))}
                              </React.Fragment>
                            ))}
                          </React.Fragment>
                        ))
                      : filteredRecords.map((rec) => (
                          <tr key={rec.id} className="hover:bg-slate-50/80">
                            <td className="px-3 py-3 text-center font-mono font-bold text-slate-600 tabular-nums">
                              {rec.bilLabel}
                            </td>
                            <td className="px-3 py-3">
                              <div className="font-semibold text-slate-900">{rec.nama}</div>
                              <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[11px] text-slate-500">
                                <span>{PCG_KUMPULAN_META[rec.kumpulan].shortLabel}</span>
                                <span aria-hidden="true">·</span>
                                {renderStaffInline(rec.ketuaPanitia)}
                              </div>
                            </td>
                            <td className="px-3 py-3 text-right font-mono text-slate-800 tabular-nums whitespace-nowrap">
                              {rec.terimaan > 0 ? formatRm(rec.terimaan) : '—'}
                            </td>
                            <td className="px-3 py-3 text-right font-mono text-slate-800 tabular-nums whitespace-nowrap">
                              {rec.bayaran > 0 ? formatRm(rec.bayaran) : '—'}
                            </td>
                            <td className="px-3 py-3 text-right whitespace-nowrap">
                              <div className="font-mono font-semibold text-slate-900 tabular-nums">
                                {rec.peratusBelanja.toFixed(2)}%
                              </div>
                              <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                                <div
                                  className={`h-full rounded-full ${getProgressBarColor(rec)}`}
                                  style={{
                                    width: `${Math.min(100, Math.max(0, rec.peratusBelanja))}%`,
                                  }}
                                />
                              </div>
                            </td>
                            <td className="px-3 py-3 text-right font-mono font-bold text-slate-900 tabular-nums whitespace-nowrap">
                              {formatRm(rec.baki)}
                            </td>
                            <td className="max-w-[230px] px-3 py-3">
                              {renderStatusText(rec)}
                              {rec.catatan && (
                                <div className="mt-0.5 line-clamp-2 text-[11px] text-slate-500">
                                  {rec.catatan}
                                </div>
                              )}
                            </td>
                            <td className="no-print px-3 py-3 text-right whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => openUpdateDrawer(rec, 'belanja')}
                                className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-[#0F2547] hover:border-[#0F2547] hover:bg-slate-50"
                              >
                                <Pencil className="h-3 w-3 text-[#C89B2B]" />
                                <span>Kemaskini</span>
                              </button>
                            </td>
                          </tr>
                        ))}
                  </tbody>
                  <tfoot className="border-t-2 border-slate-200 bg-slate-50 font-bold text-slate-900">
                    <tr>
                      <td colSpan={2} className="px-3 py-3 text-xs">
                        Jumlah Paparan Semasa ({filteredRecords.length} rekod lejar)
                      </td>
                      <td className="px-3 py-3 text-right font-mono tabular-nums whitespace-nowrap">
                        {formatRm(filteredTotals.terimaan)}
                      </td>
                      <td className="px-3 py-3 text-right font-mono tabular-nums whitespace-nowrap">
                        {formatRm(filteredTotals.bayaran)}
                      </td>
                      <td className="px-3 py-3 text-right font-mono tabular-nums whitespace-nowrap">
                        {filteredTotals.pct.toFixed(2)}%
                      </td>
                      <td className="px-3 py-3 text-right font-mono text-amber-800 tabular-nums whitespace-nowrap">
                        {formatRm(filteredTotals.baki)}
                      </td>
                      <td colSpan={2} className="px-3 py-3 text-[11px] font-medium text-slate-500">
                        Rujukan Bil. 1–30 ({meta.tempohBerakhir})
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: LOG KEMASKINI & PEMAKLUMAN WHATSAPP */}
      {activeTab === 'log' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: Log Perbelanjaan & Sejarah Kemaskini */}
          <div className="space-y-6 lg:col-span-7">
            <form
              onSubmit={handleQuickLogSubmit}
              className="no-print rounded-xl border border-slate-200 bg-white p-5"
            >
              <div className="border-b border-slate-100 pb-3">
                <h3 className="font-display text-base font-bold text-slate-900">
                  Rekod Kemaskini Perbelanjaan / Nota Minta Baharu
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  Amaun yang direkodkan akan dikemas kini secara automatik pada lejar dan baki PCG panitia berkaitan
                </p>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-12">
                <div className="sm:col-span-7">
                  <label className="block text-xs font-semibold text-slate-700">
                    Pilih Akaun PCG (Bil. 1–30)
                  </label>
                  <select
                    value={quickLogRecordId}
                    onChange={(e) => setQuickLogRecordId(e.target.value)}
                    className="mt-1 h-9 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
                  >
                    {computedRecords.map((r) => (
                      <option key={r.id} value={r.id}>
                        Bil {r.bilLabel} · {r.nama} (Baki: {formatRm(r.baki)})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-5">
                  <label className="block text-xs font-semibold text-slate-700">
                    Amaun Perbelanjaan (RM)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    value={quickLogAmount}
                    onChange={(e) => setQuickLogAmount(e.target.value)}
                    placeholder="cth: 450.00"
                    className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3 font-mono text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-7">
                  <label className="block text-xs font-semibold text-slate-700">
                    Perihal / No. Nota Minta / LO
                  </label>
                  <input
                    type="text"
                    value={quickLogPerihal}
                    onChange={(e) => setQuickLogPerihal(e.target.value)}
                    placeholder="cth: NM 12/2026 — Pembelian radas makmal Biologi"
                    className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3 text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-5">
                  <label className="block text-xs font-semibold text-slate-700">
                    Dikemaskini Oleh
                  </label>
                  <input
                    type="text"
                    value={quickLogBy}
                    onChange={(e) => setQuickLogBy(e.target.value)}
                    placeholder="Nama Ketua Panitia / GKMP"
                    className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3 text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
                  />
                </div>
              </div>

              {quickLogError && (
                <p className="mt-2.5 text-xs font-medium text-red-700">{quickLogError}</p>
              )}

              <div className="mt-4 flex justify-end">
                <button
                  type="submit"
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0F2547] px-4 text-xs font-semibold text-white hover:bg-[#163464]"
                >
                  <Plus className="h-3.5 w-3.5 text-[#E5C158]" />
                  <span>Simpan & Kemaskini Baki PCG</span>
                </button>
              </div>
            </form>

            <section className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <History className="h-4 w-4 text-[#0F2547]" />
                  <h3 className="font-display text-base font-bold text-slate-900">
                    Sejarah Kemaskini PCG ({logs.length})
                  </h3>
                </div>
              </div>

              <div className="mt-3 divide-y divide-slate-100">
                {logs.map((entry) => (
                  <div key={entry.id} className="flex items-start justify-between gap-3 py-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2 text-xs text-slate-500">
                        <span className="font-semibold text-[#0F2547]">{entry.jenis}</span>
                        <span aria-hidden="true">·</span>
                        <span>Bil {entry.bilLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span>{entry.tarikh}</span>
                      </div>
                      <div className="mt-0.5 text-xs font-bold text-slate-900">
                        {entry.namaAkaun}
                      </div>
                      <p className="mt-0.5 text-xs text-slate-600">{entry.perihal}</p>
                      <div className="mt-0.5 text-[11px] text-slate-400">
                        Oleh: {entry.dikemaskiniOleh}
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      {entry.amaunDelta !== 0 && (
                        <span className="font-mono text-xs font-bold text-slate-900 tabular-nums">
                          {entry.jenis === 'Import Laporan'
                            ? formatRm(entry.amaunDelta)
                            : `${entry.amaunDelta > 0 ? '+' : ''}${formatRm(entry.amaunDelta)}`}
                        </span>
                      )}
                      {entry.id !== 'log-init-oct-2026' && (
                        <button
                          type="button"
                          onClick={() =>
                            setLogs((prev) => prev.filter((item) => item.id !== entry.id))
                          }
                          className="no-print rounded p-1 text-slate-400 hover:text-red-600"
                          title="Padam catatan log"
                          aria-label="Padam catatan log"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Right: Penjana Mesej Pemakluman WhatsApp */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-5">
            <div className="border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Bell className="h-4 w-4 text-[#C89B2B]" />
                <h3 className="font-display text-base font-bold text-slate-900">
                  Penjana Mesej Pemakluman PCG (WhatsApp)
                </h3>
              </div>
              <p className="mt-0.5 text-xs text-slate-500">
                Jana laporan ringkas automatik berdasarkan angka terkini untuk hebahan kumpulan GKMP / Ketua Panitia
              </p>
            </div>

            <div className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Fokus Kandungan Mesej
                </label>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {(
                    [
                      { id: 'ringkasan', label: 'Ringkasan Penuh' },
                      { id: 'rendah', label: 'Belanja < 40%' },
                      { id: 'baki-tinggi', label: '10 Baki Tertinggi' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setWaScope(opt.id)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                        waScope === opt.id
                          ? 'bg-[#0F2547] text-white'
                          : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Nombor WhatsApp Penerima (Pilihan — kosongkan untuk pilih kumpulan)
                </label>
                <input
                  type="text"
                  value={waPhone}
                  onChange={(e) => setWaPhone(e.target.value)}
                  placeholder="cth: 60193815877"
                  className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3 font-mono text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Pratonton Mesej Pemakluman
                </label>
                <pre className="mt-1 max-h-80 overflow-y-auto whitespace-pre-wrap rounded-lg border border-slate-200 bg-slate-50 p-3 font-sans text-xs leading-relaxed text-slate-800">
                  {whatsappMessage}
                </pre>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleCopyWhatsapp}
                  className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:border-[#0F2547] whitespace-nowrap"
                >
                  {copiedWa ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-700" />
                      <span>Disalin</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 text-[#0F2547]" />
                      <span>Salin Teks</span>
                    </>
                  )}
                </button>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg bg-emerald-700 px-3 text-xs font-semibold text-white hover:bg-emerald-800 whitespace-nowrap"
                >
                  <MessageSquare className="h-3.5 w-3.5" />
                  <span>Hantar WhatsApp</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* Quick Update Modal for any PCG Account */}
      {editingRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4 py-6">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
            onClick={() => setEditingRecordId(null)}
            aria-hidden="true"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Kemaskini PCG ${editingRecord.nama}`}
            className="relative z-10 w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <div className="text-xs font-semibold text-[#C89B2B]">
                  Bil {editingRecord.bilLabel} · {PCG_KUMPULAN_META[editingRecord.kumpulan].shortLabel}
                </div>
                <h3 className="font-display mt-0.5 text-lg font-bold text-slate-900">
                  {editingRecord.nama}
                </h3>
                <div className="mt-1 flex flex-wrap items-center gap-x-2 text-xs text-slate-500 font-mono tabular-nums">
                  <span>Terimaan: {formatRm(editingRecord.terimaan)}</span>
                  <span aria-hidden="true">·</span>
                  <span>Bayaran: {formatRm(editingRecord.bayaran)}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-bold text-amber-800">
                    Baki: {formatRm(editingRecord.baki)}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditingRecordId(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                aria-label="Tutup modal kemaskini"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Mode Switch */}
            <div className="mt-4 flex items-center gap-1 rounded-lg bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => {
                  setUpdateMode('belanja');
                  setUpdateError('');
                }}
                className={`flex-1 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  updateMode === 'belanja'
                    ? 'bg-[#0F2547] text-white'
                    : 'text-slate-700 hover:text-slate-900'
                }`}
              >
                Rekod Belanja / Nota Minta
              </button>
              <button
                type="button"
                onClick={() => {
                  setUpdateMode('edit');
                  setUpdateError('');
                }}
                className={`flex-1 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  updateMode === 'edit'
                    ? 'bg-[#0F2547] text-white'
                    : 'text-slate-700 hover:text-slate-900'
                }`}
              >
                Edit Terus Angka PCG
              </button>
            </div>

            {updateMode === 'belanja' ? (
              <form onSubmit={handleApplyTransaction} className="mt-4 space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Amaun Perbelanjaan / Nota Minta Baharu (RM)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    value={txAmount}
                    onChange={(e) => setTxAmount(e.target.value)}
                    placeholder="cth: 850.00"
                    className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3 font-mono text-sm text-slate-900 focus:border-[#0F2547] focus:outline-none"
                  />
                  {parseFloat(txAmount) > 0 && (
                    <div className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
                      Anggaran baki selepas belanja:{' '}
                      <strong
                        className={
                          editingRecord.baki - parseFloat(txAmount) < 0
                            ? 'text-red-700'
                            : 'text-emerald-700'
                        }
                      >
                        {formatRm(editingRecord.baki - parseFloat(txAmount))}
                      </strong>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Perihal Pembelian / Rujukan LO
                  </label>
                  <input
                    type="text"
                    required
                    value={txPerihal}
                    onChange={(e) => setTxPerihal(e.target.value)}
                    placeholder="cth: LO 45/2026 — Pembelian bahan eksperimen dan modul"
                    className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3 text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Dikemaskini Oleh
                  </label>
                  <input
                    type="text"
                    value={txBy}
                    onChange={(e) => setTxBy(e.target.value)}
                    className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3 text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
                  />
                </div>

                {updateError && (
                  <p className="text-xs font-medium text-red-700">{updateError}</p>
                )}

                <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
                  <button
                    type="button"
                    onClick={() => setEditingRecordId(null)}
                    className="rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F2547] px-4 py-2 text-xs font-semibold text-white hover:bg-[#163464]"
                  >
                    <Check className="h-3.5 w-3.5 text-[#E5C158]" />
                    <span>Rekod Perbelanjaan</span>
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleApplyDirectEdit} className="mt-4 space-y-3">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Terimaan (RM)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={editDraft.terimaan}
                      onChange={(e) => setEditDraft({ ...editDraft, terimaan: e.target.value })}
                      className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-2.5 font-mono text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Bayaran (RM)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={editDraft.bayaran}
                      onChange={(e) => setEditDraft({ ...editDraft, bayaran: e.target.value })}
                      className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-2.5 font-mono text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Baki Bawa Hadapan
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={editDraft.bakiBawaHadapan}
                      onChange={(e) =>
                        setEditDraft({ ...editDraft, bakiBawaHadapan: e.target.value })
                      }
                      className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-2.5 font-mono text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Ketua Panitia / Penyelaras
                  </label>
                  <input
                    type="text"
                    value={editDraft.ketuaPanitia}
                    onChange={(e) => setEditDraft({ ...editDraft, ketuaPanitia: e.target.value })}
                    className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3 text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">Catatan</label>
                  <textarea
                    rows={2}
                    value={editDraft.catatan}
                    onChange={(e) => setEditDraft({ ...editDraft, catatan: e.target.value })}
                    placeholder="Masukkan catatan semakan atau status LO..."
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
                  />
                </div>

                {updateError && (
                  <p className="text-xs font-medium text-red-700">{updateError}</p>
                )}

                <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
                  <button
                    type="button"
                    onClick={() => setEditingRecordId(null)}
                    className="rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F2547] px-4 py-2 text-xs font-semibold text-white hover:bg-[#163464]"
                  >
                    <Check className="h-3.5 w-3.5 text-[#E5C158]" />
                    <span>Simpan Perubahan</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
