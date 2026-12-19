import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Download,
  ExternalLink,
  Eye,
  FileText,
  FolderOpen,
  Link2,
  Pencil,
  Plus,
  Printer,
  Search,
  Trash2,
  Upload,
  UserCheck,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { KURIKULUM_COMMITTEES, PANITIA_BY_BIDANG } from '../data/kurikulumData';
import { StaffMember } from '../data/types';
import { useEditableSlice } from '../utils/editableDataStore';
import { formatFileSize, isSafeHttpUrl } from '../utils/examFileStore';
import {
  printBlobDirectly,
  printReferenceSlip,
  toEmbeddableUrl,
} from '../utils/filePreviewPrint';
import {
  deletePanitiaFileBlob,
  dismissDefaultPanitiaEntry,
  getPanitiaFileBlob,
  loadPanitiaFileEntries,
  PANITIA_DOC_TYPES,
  PanitiaDocType,
  PanitiaFileEntry,
  savePanitiaFileBlob,
  savePanitiaFileEntries,
} from '../utils/panitiaFileStore';
import { findStaffByText } from '../utils/staffLookup';

export type PanitiaSubView = 'fail' | 'jawatankuasa';

interface PanitiaOption {
  bidang: string;
  nama: string;
  ketua: string;
}

const ALL_PANITIA_OPTIONS: PanitiaOption[] = PANITIA_BY_BIDANG.flatMap((b) =>
  b.panitiaList.map((p) => ({
    bidang: b.bidang,
    nama: p.nama,
    ketua: p.ketua,
  }))
);

const UMUM_OPTION: PanitiaOption = {
  bidang: 'Pengurusan Induk Panitia',
  nama: 'Fail Induk Jawatankuasa Pengurusan Panitia',
  ketua: 'Semua GKMP',
};

interface PanitiaFilesViewProps {
  subView: PanitiaSubView;
  onChangeSubView: (view: PanitiaSubView) => void;
  onSelectStaff: (staff: StaffMember) => void;
  initialPanitiaFilter?: string;
  onOpenPcg?: () => void;
}

export const PanitiaFilesView: React.FC<PanitiaFilesViewProps> = ({
  subView,
  onChangeSubView,
  onSelectStaff,
  initialPanitiaFilter,
  onOpenPcg,
}) => {
  const [liveCommittees] = useEditableSlice('committees_kurikulum', KURIKULUM_COMMITTEES);
  const [livePanitiaBidang] = useEditableSlice('panitia_bidang', PANITIA_BY_BIDANG);

  const panitiaOptions = useMemo<PanitiaOption[]>(
    () =>
      livePanitiaBidang.flatMap((b) =>
        b.panitiaList.map((p) => ({
          bidang: b.bidang,
          nama: p.nama,
          ketua: p.ketua,
        }))
      ),
    [livePanitiaBidang]
  );

  const committee = useMemo(
    () => liveCommittees.find((c) => c.id === 'pengurusan-panitia'),
    [liveCommittees]
  );

  const [entries, setEntries] = useState<PanitiaFileEntry[]>(() => loadPanitiaFileEntries());
  const [selectedBidang, setSelectedBidang] = useState<string>('Semua');
  const [selectedPanitia, setSelectedPanitia] = useState<string>(
    initialPanitiaFilter || 'Semua'
  );
  const [selectedDocType, setSelectedDocType] = useState<'Semua' | PanitiaDocType>('Semua');
  const [query, setQuery] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editingEntryId, setEditingEntryId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [previewState, setPreviewState] = useState<{
    entry: PanitiaFileEntry;
    mode: 'blob-url' | 'text' | 'office-info' | 'external-url';
    blobUrl?: string;
    textContent?: string;
    embedUrl?: string;
    isGoogleWorkspace?: boolean;
  } | null>(null);

  // Form state
  const [title, setTitle] = useState('');
  const [panitiaInput, setPanitiaInput] = useState<string>(ALL_PANITIA_OPTIONS[0].nama);
  const [docType, setDocType] = useState<PanitiaDocType>('Fail Induk & Pengurusan');
  const [tahun, setTahun] = useState('2026');
  const [linkType, setLinkType] = useState<'url' | 'file'>('url');
  const [urlInput, setUrlInput] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [catatan, setCatatan] = useState('');
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (initialPanitiaFilter) {
      setSelectedPanitia(initialPanitiaFilter);
      const matched = ALL_PANITIA_OPTIONS.find((p) => p.nama === initialPanitiaFilter);
      if (matched) {
        setSelectedBidang(matched.bidang);
      }
    }
  }, [initialPanitiaFilter]);

  useEffect(() => {
    return () => {
      if (previewState?.blobUrl) URL.revokeObjectURL(previewState.blobUrl);
    };
  }, [previewState]);

  const getBidangForPanitia = (namaPanitia: string): string => {
    if (namaPanitia === UMUM_OPTION.nama) return UMUM_OPTION.bidang;
    return (
      panitiaOptions.find((p) => p.nama === namaPanitia)?.bidang ??
      'Pengurusan Induk Panitia'
    );
  };

  const resetForm = (presetPanitia?: string) => {
    setEditingEntryId(null);
    setTitle('');
    const targetPanitia =
      presetPanitia && presetPanitia !== 'Semua'
        ? presetPanitia
        : selectedPanitia !== 'Semua'
        ? selectedPanitia
        : panitiaOptions[0]?.nama ?? ALL_PANITIA_OPTIONS[0].nama;
    setPanitiaInput(targetPanitia);
    setDocType(selectedDocType === 'Semua' ? 'Fail Induk & Pengurusan' : selectedDocType);
    setTahun('2026');
    setLinkType('url');
    setUrlInput('');
    setSelectedFile(null);
    setCatatan('');
    setFormError('');
  };

  const openAddForm = (presetPanitia?: string) => {
    resetForm(presetPanitia);
    setFormOpen(true);
  };

  const openEditForm = (entry: PanitiaFileEntry) => {
    setEditingEntryId(entry.id);
    setTitle(entry.title);
    setPanitiaInput(entry.panitia);
    setDocType(entry.docType);
    setTahun(entry.tahun);
    setLinkType(entry.linkType);
    setUrlInput(entry.url ?? '');
    setSelectedFile(null);
    setCatatan(entry.catatan ?? '');
    setFormError('');
    setFormOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setFormError('Sila masukkan tajuk fail atau dokumen panitia.');
      return;
    }

    const existingEntry = editingEntryId
      ? entries.find((item) => item.id === editingEntryId)
      : undefined;

    if (linkType === 'url') {
      if (!isSafeHttpUrl(urlInput)) {
        setFormError(
          'Sila masukkan pautan URL yang sah bermula dengan https:// atau http://.'
        );
        return;
      }
    } else if (!selectedFile && !(existingEntry && existingEntry.linkType === 'file')) {
      setFormError('Sila pilih fail dari peranti anda untuk dimuat naik.');
      return;
    }

    setSaving(true);
    try {
      const targetId =
        editingEntryId ?? `panitia-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

      if (linkType === 'file' && selectedFile) {
        await savePanitiaFileBlob(targetId, selectedFile);
      } else if (linkType === 'url' && existingEntry?.linkType === 'file') {
        await deletePanitiaFileBlob(targetId).catch(() => undefined);
      }

      const nextEntry: PanitiaFileEntry = {
        id: targetId,
        title: cleanTitle,
        bidang: getBidangForPanitia(panitiaInput),
        panitia: panitiaInput,
        docType,
        tahun,
        linkType,
        url: linkType === 'url' ? urlInput.trim() : undefined,
        fileName:
          linkType === 'file'
            ? selectedFile?.name ?? existingEntry?.fileName
            : undefined,
        fileMime:
          linkType === 'file'
            ? selectedFile?.type ?? existingEntry?.fileMime
            : undefined,
        fileSize:
          linkType === 'file'
            ? selectedFile?.size ?? existingEntry?.fileSize
            : undefined,
        catatan: catatan.trim() || undefined,
        createdAt: existingEntry?.createdAt ?? new Date().toISOString(),
      };

      const updated = editingEntryId
        ? entries.map((item) => (item.id === editingEntryId ? nextEntry : item))
        : [nextEntry, ...entries];
      setEntries(updated);
      savePanitiaFileEntries(updated);
      setFormOpen(false);
      resetForm();
    } catch {
      setFormError('Gagal menyimpan fail panitia. Sila cuba lagi.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (entry: PanitiaFileEntry) => {
    if (entry.linkType === 'file') {
      await deletePanitiaFileBlob(entry.id).catch(() => undefined);
    }
    dismissDefaultPanitiaEntry(entry.id);
    const updated = entries.filter((item) => item.id !== entry.id);
    setEntries(updated);
    savePanitiaFileEntries(updated);
    setConfirmDeleteId(null);
  };

  const handleViewEntry = async (entry: PanitiaFileEntry) => {
    if (previewState?.blobUrl) URL.revokeObjectURL(previewState.blobUrl);

    if (entry.linkType === 'url' && entry.url) {
      const { embedUrl, isGoogleWorkspace } = toEmbeddableUrl(entry.url);
      setPreviewState({
        entry,
        mode: 'external-url',
        embedUrl,
        isGoogleWorkspace,
      });
      return;
    }

    const blob = await getPanitiaFileBlob(entry.id);
    if (!blob) return;
    const mime = entry.fileMime || blob.type || '';

    if (mime === 'application/pdf' || mime.startsWith('image/')) {
      const blobUrl = URL.createObjectURL(blob);
      setPreviewState({ entry, mode: 'blob-url', blobUrl });
      return;
    }

    if (mime.startsWith('text/') || mime === 'application/csv' || entry.fileName?.endsWith('.csv')) {
      const textContent = await blob.text();
      setPreviewState({ entry, mode: 'text', textContent });
      return;
    }

    const blobUrl = URL.createObjectURL(blob);
    setPreviewState({ entry, mode: 'office-info', blobUrl });
  };

  const handleDownloadStoredFile = async (entry: PanitiaFileEntry) => {
    const blob = await getPanitiaFileBlob(entry.id);
    if (!blob) return;
    const objUrl = URL.createObjectURL(blob);
    const fileName = entry.fileName || `${entry.title}.pdf`;
    const a = document.createElement('a');
    a.href = objUrl;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(objUrl), 3000);
  };

  const handlePrintEntry = async (entry: PanitiaFileEntry) => {
    if (entry.linkType === 'file') {
      const blob = await getPanitiaFileBlob(entry.id);
      if (blob) {
        const mime = entry.fileMime || blob.type || '';
        const status = printBlobDirectly(
          blob,
          mime,
          entry.title,
          `${entry.panitia} · ${entry.docType} · Tahun ${entry.tahun}`
        );
        if (status === 'printed') return;
      }
    }

    printReferenceSlip({
      heading: 'Jawatankuasa Pengurusan Panitia · Rekod Fail Panitia',
      title: entry.title,
      meta: [
        { label: 'Panitia', value: entry.panitia },
        { label: 'Bidang', value: entry.bidang },
        { label: 'Jenis Dokumen', value: entry.docType },
        { label: 'Tahun', value: entry.tahun },
        ...(entry.fileName ? [{ label: 'Nama Fail', value: entry.fileName }] : []),
      ],
      url: entry.url,
      catatan: entry.catatan,
    });
  };

  const countsByBidang = useMemo(() => {
    const map: Record<string, number> = {};
    for (const b of livePanitiaBidang) map[b.bidang] = 0;
    for (const e of entries) {
      map[e.bidang] = (map[e.bidang] ?? 0) + 1;
    }
    return map;
  }, [entries, livePanitiaBidang]);

  const countsByPanitia = useMemo(() => {
    const map: Record<string, number> = {};
    for (const e of entries) {
      map[e.panitia] = (map[e.panitia] ?? 0) + 1;
    }
    return map;
  }, [entries]);

  const panitiaCardsToShow = useMemo(() => {
    if (selectedBidang === 'Semua') return panitiaOptions;
    return panitiaOptions.filter((p) => p.bidang === selectedBidang);
  }, [selectedBidang, panitiaOptions]);

  const filteredEntries = useMemo(() => {
    const q = query.trim().toLowerCase();
    return entries.filter((item) => {
      if (selectedBidang !== 'Semua' && item.bidang !== selectedBidang) return false;
      if (selectedPanitia !== 'Semua' && item.panitia !== selectedPanitia) return false;
      if (selectedDocType !== 'Semua' && item.docType !== selectedDocType) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.panitia.toLowerCase().includes(q) ||
        item.bidang.toLowerCase().includes(q) ||
        item.docType.toLowerCase().includes(q) ||
        item.tahun.toLowerCase().includes(q) ||
        (item.fileName?.toLowerCase().includes(q) ?? false) ||
        (item.catatan?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [entries, selectedBidang, selectedPanitia, selectedDocType, query]);

  return (
    <div className="space-y-5">
      {/* Header + Sub-menu switcher */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="text-xs font-semibold tracking-wider text-[#C89B2B] uppercase">
            Kurikulum · Unit #2
          </div>
          <h2 className="font-display mt-0.5 text-lg font-bold text-slate-900">
            Jawatankuasa Pengurusan Panitia & Repositori Fail Panitia
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Pautan dan muat naik fail pengurusan bagi kesemua {ALL_PANITIA_OPTIONS.length} panitia mata pelajaran (4 Bidang)
          </p>
        </div>

        <div className="flex items-center gap-1.5 rounded-lg bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => onChangeSubView('fail')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              subView === 'fail'
                ? 'bg-[#0F2547] text-white'
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            <FolderOpen className="h-3.5 w-3.5" />
            <span>Fail Panitia ({entries.length})</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeSubView('jawatankuasa')}
            className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              subView === 'jawatankuasa'
                ? 'bg-[#0F2547] text-white'
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            Jawatankuasa & Tugas
          </button>
          {onOpenPcg && (
            <button
              type="button"
              onClick={onOpenPcg}
              className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-white hover:text-[#0F2547] whitespace-nowrap"
            >
              <Wallet className="h-3.5 w-3.5 text-[#C89B2B]" />
              <span>PCG Panitia</span>
            </button>
          )}
        </div>
      </div>

      {/* Sub-view 1: Jawatankuasa Pengurusan Panitia */}
      {subView === 'jawatankuasa' && committee && (
        <div className="rounded-xl border border-slate-200 bg-white">
          <div className="flex flex-col gap-3 border-b border-slate-200 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900">
                {committee.number}. {committee.title}
              </h3>
              <p className="text-xs text-slate-500">
                Klik nama guru untuk melihat maklumat perkhidmatan dan portfolio
              </p>
            </div>
            <button
              type="button"
              onClick={() => onChangeSubView('fail')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F2547] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#163464] whitespace-nowrap shrink-0"
            >
              <span>Buka Fail Panitia</span>
              <ArrowRight className="h-3.5 w-3.5 text-[#E5C158]" />
            </button>
          </div>

          <div className="divide-y divide-slate-100 px-6 py-2">
            {committee.roles.map((roleRow, idx) => (
              <div
                key={`${roleRow.role}-${idx}`}
                className="grid grid-cols-1 gap-2 py-3.5 sm:grid-cols-12 sm:gap-4"
              >
                <div className="sm:col-span-4">
                  <span className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                    {roleRow.role}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5 sm:col-span-8">
                  {roleRow.members.map((memberText, mIdx) => {
                    const staff = findStaffByText(memberText);
                    if (staff) {
                      return (
                        <button
                          key={`${memberText}-${mIdx}`}
                          type="button"
                          onClick={() => onSelectStaff(staff)}
                          className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-left text-xs font-medium text-slate-800 transition-colors hover:border-[#0F2547] hover:bg-[#0F2547]/5 hover:text-[#0F2547]"
                        >
                          <UserCheck className="h-3.5 w-3.5 shrink-0 text-[#C89B2B]" />
                          <span>{memberText}</span>
                        </button>
                      );
                    }
                    return (
                      <span
                        key={`${memberText}-${mIdx}`}
                        className="inline-flex items-center gap-1.5 rounded-md bg-slate-100/80 px-2.5 py-1 text-xs font-medium text-slate-700"
                      >
                        <Users className="h-3 w-3 shrink-0 text-slate-400" />
                        <span>{memberText}</span>
                      </span>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-slate-200 bg-slate-50/50 px-6 py-5">
            <h4 className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
              Bidang Tugas & Tanggungjawab
            </h4>
            <ul className="mt-3 space-y-2.5">
              {committee.bidangTugas.map((tugas, tIdx) => (
                <li
                  key={tIdx}
                  className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-700"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0F2547]" />
                  <span>{tugas}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Sub-view 2: Semua Fail Panitia (Link / Muat Naik Fail) */}
      {subView === 'fail' && (
        <div className="space-y-5">
          {/* 4 Bidang Summary Cards */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {livePanitiaBidang.map((b) => {
              const isSelected = selectedBidang === b.bidang;
              const fileCount = countsByBidang[b.bidang] ?? 0;
              return (
                <button
                  key={b.bidang}
                  type="button"
                  onClick={() => {
                    const nextBidang = isSelected ? 'Semua' : b.bidang;
                    setSelectedBidang(nextBidang);
                    setSelectedPanitia('Semua');
                  }}
                  className={`rounded-xl border p-4 text-left transition-colors ${
                    isSelected
                      ? 'border-[#0F2547] bg-[#0F2547] text-white'
                      : 'border-slate-200 bg-white text-slate-900 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-[11px] font-semibold uppercase ${
                        isSelected ? 'text-[#E5C158]' : 'text-[#C89B2B]'
                      }`}
                    >
                      {b.panitiaList.length} Panitia
                    </span>
                    <BookOpen
                      className={`h-4 w-4 ${isSelected ? 'text-[#E5C158]' : 'text-slate-400'}`}
                    />
                  </div>
                  <div className="font-display mt-1 text-sm font-bold">{b.bidang}</div>
                  <div
                    className={`mt-2 font-mono text-xs font-semibold tabular-nums ${
                      isSelected ? 'text-slate-200' : 'text-slate-600'
                    }`}
                  >
                    {fileCount} fail dipautkan
                  </div>
                </button>
              );
            })}
          </div>

          {/* Grid Direktori Semua Panitia untuk Akses Pantas */}
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex flex-col gap-2 border-b border-slate-100 pb-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="font-display text-sm font-bold text-slate-900">
                  Senarai Semua Panitia ({panitiaCardsToShow.length} Panitia)
                </h3>
                <p className="text-xs text-slate-500">
                  Klik nama panitia untuk menapis fail atau klik ikon + untuk terus menambah fail panitia tersebut
                </p>
              </div>
              {(selectedBidang !== 'Semua' || selectedPanitia !== 'Semua') && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedBidang('Semua');
                    setSelectedPanitia('Semua');
                  }}
                  className="self-start rounded-md border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Tunjuk Semua Panitia
                </button>
              )}
            </div>

            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {panitiaCardsToShow.map((p) => {
                const count = countsByPanitia[p.nama] ?? 0;
                const active = selectedPanitia === p.nama;
                return (
                  <div
                    key={p.nama}
                    className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 transition-colors ${
                      active
                        ? 'border-[#0F2547] bg-[#0F2547] text-white'
                        : 'border-slate-200 bg-slate-50/70 text-slate-900 hover:border-slate-300'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedPanitia(active ? 'Semua' : p.nama)}
                      className="min-w-0 flex-1 text-left"
                    >
                      <div className="truncate text-xs font-bold">{p.nama}</div>
                      <div
                        className={`truncate text-[11px] ${
                          active ? 'text-slate-300' : 'text-slate-500'
                        }`}
                      >
                        {p.ketua} · <span className="font-mono tabular-nums">{count} fail</span>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => openAddForm(p.nama)}
                      className={`shrink-0 rounded-md p-1 transition-colors ${
                        active
                          ? 'bg-white/15 text-[#E5C158] hover:bg-white/25'
                          : 'bg-white text-[#0F2547] hover:bg-[#0F2547] hover:text-white'
                      }`}
                      title={`Tambah fail ${p.nama}`}
                      aria-label={`Tambah fail ${p.nama}`}
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Action & Filter Bar */}
          <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-1 flex-wrap items-center gap-2.5">
              <div className="relative w-full sm:w-64">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Cari tajuk, panitia atau fail..."
                  className="h-9 w-full rounded-lg border border-slate-200 bg-white pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F2547] focus:outline-none"
                />
              </div>

              <select
                value={selectedPanitia}
                onChange={(e) => setSelectedPanitia(e.target.value)}
                className="h-9 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-800 focus:border-[#0F2547] focus:outline-none"
                aria-label="Tapis panitia"
              >
                <option value="Semua">Semua Panitia ({entries.length})</option>
                <option value={UMUM_OPTION.nama}>
                  {UMUM_OPTION.nama} ({countsByPanitia[UMUM_OPTION.nama] ?? 0})
                </option>
                {PANITIA_BY_BIDANG.map((b) => (
                  <optgroup key={b.bidang} label={b.bidang}>
                    {b.panitiaList.map((p) => (
                      <option key={p.nama} value={p.nama}>
                        {p.nama} ({countsByPanitia[p.nama] ?? 0})
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>

              <select
                value={selectedDocType}
                onChange={(e) =>
                  setSelectedDocType(e.target.value as 'Semua' | PanitiaDocType)
                }
                className="h-9 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-800 focus:border-[#0F2547] focus:outline-none"
                aria-label="Tapis jenis dokumen panitia"
              >
                <option value="Semua">Semua Jenis Dokumen</option>
                {PANITIA_DOC_TYPES.map((dt) => (
                  <option key={dt} value={dt}>
                    {dt}
                  </option>
                ))}
              </select>
            </div>

            <div className="no-print flex flex-wrap items-center gap-2">
              {filteredEntries.length > 0 && (
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
                >
                  <Printer className="h-3.5 w-3.5 text-[#0F2547]" />
                  <span>Cetak Senarai</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => openAddForm()}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0F2547] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#163464] whitespace-nowrap shrink-0"
              >
                <Plus className="h-4 w-4 text-[#E5C158]" />
                <span>Tambah Pautan / Fail Panitia</span>
              </button>
            </div>
          </div>

          {/* Add Link / File Form */}
          {formOpen && (
            <form
              onSubmit={handleSave}
              className="rounded-xl border border-[#0F2547]/30 bg-white p-5"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <h3 className="font-display text-base font-bold text-slate-900">
                    {editingEntryId ? 'Edit Rekod / Fail Panitia' : 'Pautkan atau Muat Naik Fail Panitia'}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Masukkan pautan Google Drive / Docs / Sheets atau muat naik fail PDF / Word / Excel dari peranti anda
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  aria-label="Tutup borang"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700">
                    Tajuk Fail / Dokumen Panitia
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="cth: Minit Mesyuarat Panitia Bil. 1/2026 atau RPT Tingkatan 5"
                    className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-[#0F2547] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">Panitia</label>
                  <select
                    value={panitiaInput}
                    onChange={(e) => setPanitiaInput(e.target.value)}
                    className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
                  >
                    <option value={UMUM_OPTION.nama}>{UMUM_OPTION.nama}</option>
                    {PANITIA_BY_BIDANG.map((b) => (
                      <optgroup key={b.bidang} label={b.bidang}>
                        {b.panitiaList.map((p) => (
                          <option key={p.nama} value={p.nama}>
                            {p.nama}
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div className="col-span-2">
                    <label className="block text-xs font-semibold text-slate-700">
                      Jenis Dokumen
                    </label>
                    <select
                      value={docType}
                      onChange={(e) => setDocType(e.target.value as PanitiaDocType)}
                      className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
                    >
                      {PANITIA_DOC_TYPES.map((dt) => (
                        <option key={dt} value={dt}>
                          {dt}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">Tahun</label>
                    <select
                      value={tahun}
                      onChange={(e) => setTahun(e.target.value)}
                      className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-white px-2 text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
                    >
                      <option value="2027">2027</option>
                      <option value="2026">2026</option>
                      <option value="2025">2025</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Link type switch */}
              <div className="mt-4 space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setLinkType('url')}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                      linkType === 'url'
                        ? 'bg-[#0F2547] text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    <Link2 className="h-3.5 w-3.5" />
                    <span>Pautan URL / Google Drive / Docs</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setLinkType('file')}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                      linkType === 'file'
                        ? 'bg-[#0F2547] text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    <Upload className="h-3.5 w-3.5" />
                    <span>Muat Naik Fail (PDF / Word / Excel)</span>
                  </button>
                </div>

                {linkType === 'url' ? (
                  <div key="panitia-link-url">
                    <label className="block text-xs font-semibold text-slate-700">
                      Pautan Fail (URL)
                    </label>
                    <input
                      key="panitia-link-url-input"
                      type="url"
                      value={urlInput ?? ''}
                      onChange={(e) => setUrlInput(e.target.value)}
                      placeholder="https://drive.google.com/... atau https://docs.google.com/..."
                      className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-3 font-mono text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
                    />
                  </div>
                ) : (
                  <div key="panitia-link-file">
                    <label className="block text-xs font-semibold text-slate-700">
                      Pilih Fail dari Peranti
                    </label>
                    <input
                      key="panitia-link-file-input"
                      type="file"
                      accept=".pdf,.xlsx,.xls,.csv,.doc,.docx,.ppt,.pptx,.png,.jpg,.jpeg"
                      onChange={(e) => setSelectedFile(e.target.files?.[0] ?? null)}
                      className="mt-1 block w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700 file:mr-3 file:rounded-md file:border-0 file:bg-[#0F2547] file:px-3 file:py-1 file:text-xs file:font-semibold file:text-white"
                    />
                    {selectedFile && (
                      <div className="mt-1 text-xs text-slate-600 tabular-nums">
                        Fail dipilih: <strong>{selectedFile.name}</strong> (
                        {formatFileSize(selectedFile.size)})
                      </div>
                    )}
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Catatan (Pilihan)
                  </label>
                  <input
                    type="text"
                    value={catatan ?? ''}
                    onChange={(e) => setCatatan(e.target.value)}
                    placeholder="cth: Disediakan oleh Ketua Panitia untuk semakan GKMP"
                    className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-[#0F2547] focus:outline-none"
                  />
                </div>
              </div>

              {formError && (
                <div className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                  {formError}
                </div>
              )}

              <div className="mt-4 flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-[#0F2547] px-4 py-2 text-xs font-semibold text-white hover:bg-[#163464] disabled:opacity-60"
                >
                  {saving
                    ? 'Menyimpan...'
                    : editingEntryId
                    ? 'Simpan Perubahan'
                    : 'Simpan Fail Panitia'}
                </button>
              </div>
            </form>
          )}

          {/* Files List Table */}
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            {filteredEntries.length === 0 ? (
              <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
                  <FolderOpen className="h-6 w-6" />
                </div>
                <h3 className="font-display mt-3 text-base font-bold text-slate-900">
                  {entries.length === 0
                    ? 'Belum ada fail Panitia dipautkan'
                    : 'Tiada fail panitia sepadan dengan penapis'}
                </h3>
                <p className="mt-1 max-w-md text-xs leading-relaxed text-slate-500">
                  {entries.length === 0
                    ? 'Klik "Tambah Pautan / Fail Panitia" atau ikon + pada mana-mana panitia di atas untuk memautkan fail Google Drive atau memuat naik dokumen PDF, Word dan Excel.'
                    : 'Cuba tukar pilihan bidang, panitia, jenis dokumen atau kata kunci carian anda.'}
                </p>
                <button
                  type="button"
                  onClick={() =>
                    openAddForm(selectedPanitia === 'Semua' ? undefined : selectedPanitia)
                  }
                  className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#0F2547] px-4 py-2 text-xs font-semibold text-white hover:bg-[#163464]"
                >
                  <Plus className="h-4 w-4 text-[#E5C158]" />
                  <span>
                    {selectedPanitia !== 'Semua'
                      ? `Tambah Fail ${selectedPanitia}`
                      : 'Pautkan Fail Pertama'}
                  </span>
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold tracking-wider text-slate-500 uppercase">
                    <tr>
                      <th className="px-4 py-3">Tajuk & Catatan</th>
                      <th className="px-4 py-3">Panitia & Bidang</th>
                      <th className="px-4 py-3">Jenis Dokumen</th>
                      <th className="px-4 py-3">Sumber Fail</th>
                      <th className="no-print px-4 py-3 text-right">Tindakan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredEntries.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3">
                          <div className="flex items-start gap-2.5">
                            <FileText className="mt-0.5 h-4 w-4 shrink-0 text-[#0F2547]" />
                            <div>
                              <div className="font-semibold text-slate-900">{item.title}</div>
                              {item.catatan && (
                                <div className="mt-0.5 text-xs text-slate-500">{item.catatan}</div>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="text-xs font-semibold text-[#0F2547]">{item.panitia}</div>
                          <div className="text-[11px] text-slate-500">{item.bidang}</div>
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-700 tabular-nums whitespace-nowrap">
                          <div>{item.docType}</div>
                          <div className="text-[11px] text-slate-500">Tahun {item.tahun}</div>
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-600">
                          {item.linkType === 'url' ? (
                            <span className="inline-flex items-center gap-1 font-mono text-[11px] text-slate-600">
                              <Link2 className="h-3.5 w-3.5 shrink-0 text-[#C89B2B]" />
                              <span className="max-w-[200px] truncate">{item.url}</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-xs text-slate-700 tabular-nums">
                              <Upload className="h-3.5 w-3.5 shrink-0 text-[#C89B2B]" />
                              <span className="max-w-[180px] truncate">{item.fileName}</span>
                              {item.fileSize ? (
                                <span className="text-slate-400">
                                  ({formatFileSize(item.fileSize)})
                                </span>
                              ) : null}
                            </span>
                          )}
                        </td>
                        <td className="no-print px-4 py-3 text-right whitespace-nowrap">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleViewEntry(item)}
                              className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-[#0F2547] hover:border-[#0F2547] hover:bg-slate-50"
                              title="Papar dokumen"
                            >
                              <Eye className="h-3.5 w-3.5 text-[#C89B2B]" />
                              <span>View</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => handlePrintEntry(item)}
                              className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                              title="Cetak dokumen atau slip rujukan"
                            >
                              <Printer className="h-3.5 w-3.5 text-[#0F2547]" />
                              <span>Cetak</span>
                            </button>

                            {item.linkType === 'url' && item.url ? (
                              <a
                                href={item.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                                title="Buka pautan di tab baharu"
                              >
                                <span>Link</span>
                                <ExternalLink className="h-3 w-3" />
                              </a>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleDownloadStoredFile(item)}
                                className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                                title="Muat turun fail"
                                aria-label={`Muat turun ${item.fileName}`}
                              >
                                <Download className="h-3.5 w-3.5" />
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => openEditForm(item)}
                              className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-[#0F2547] hover:text-[#0F2547]"
                              title="Edit rekod fail panitia"
                            >
                              <Pencil className="h-3.5 w-3.5 text-[#C89B2B]" />
                              <span>Edit</span>
                            </button>

                            {confirmDeleteId === item.id ? (
                              <div className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => handleDelete(item)}
                                  className="rounded-md bg-red-600 px-2 py-1 text-[11px] font-semibold text-white hover:bg-red-700"
                                >
                                  Padam
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="rounded-md border border-slate-200 px-2 py-1 text-[11px] font-semibold text-slate-600 hover:bg-slate-50"
                                >
                                  Batal
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(item.id)}
                                className="rounded-md p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                                title="Padam pautan"
                                aria-label={`Padam ${item.title}`}
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* In-app View & Print Modal */}
      {previewState && (
        <div className="no-print fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={() => setPreviewState(null)}
            aria-hidden="true"
          />
          <div className="relative z-10 flex h-[86vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-[#0F2547] px-5 py-3.5 text-white">
              <div className="min-w-0">
                <div className="truncate font-display text-sm font-bold">
                  {previewState.entry.title}
                </div>
                <div className="truncate text-xs text-slate-300">
                  {previewState.entry.panitia} · {previewState.entry.docType} · Tahun{' '}
                  {previewState.entry.tahun}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handlePrintEntry(previewState.entry)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#C89B2B] px-3 py-1.5 text-xs font-bold text-[#0B1930] hover:bg-[#E5C158]"
                >
                  <Printer className="h-3.5 w-3.5" />
                  <span>Cetak</span>
                </button>

                {previewState.entry.linkType === 'url' && previewState.entry.url ? (
                  <a
                    href={previewState.entry.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/20"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>Buka di Tab Baharu</span>
                  </a>
                ) : (
                  previewState.blobUrl && (
                    <a
                      href={previewState.blobUrl}
                      download={previewState.entry.fileName || previewState.entry.title}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/20"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Muat Turun</span>
                    </a>
                  )
                )}

                <button
                  type="button"
                  onClick={() => setPreviewState(null)}
                  className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
                  aria-label="Tutup paparan fail"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {previewState.mode === 'external-url' && (
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-5 py-2 text-xs text-slate-600">
                <span>
                  {previewState.isGoogleWorkspace
                    ? 'Paparan terus Google Drive / Docs. Jika dokumen tidak muncul kerana tetapan perkongsian, klik "Buka di Tab Baharu".'
                    : 'Paparan pautan luar. Sesetengah laman web menyekat paparan bingkai; gunakan "Buka di Tab Baharu" jika perlu.'}
                </span>
                <span className="max-w-xs truncate font-mono text-[11px] text-slate-500">
                  {previewState.entry.url}
                </span>
              </div>
            )}

            <div className="flex-1 overflow-auto bg-slate-100">
              {previewState.mode === 'external-url' && previewState.embedUrl && (
                <iframe
                  src={previewState.embedUrl}
                  title={previewState.entry.title}
                  className="h-full w-full border-0 bg-white"
                />
              )}

              {previewState.mode === 'blob-url' && previewState.blobUrl && (
                previewState.entry.fileMime?.startsWith('image/') ? (
                  <div className="flex h-full items-center justify-center p-4">
                    <img
                      src={previewState.blobUrl}
                      alt={previewState.entry.title}
                      className="max-h-full max-w-full rounded-lg object-contain"
                    />
                  </div>
                ) : (
                  <iframe
                    src={previewState.blobUrl}
                    title={previewState.entry.title}
                    className="h-full w-full border-0"
                  />
                )
              )}

              {previewState.mode === 'text' && (
                <div className="p-6">
                  <pre className="overflow-x-auto rounded-xl border border-slate-200 bg-white p-5 font-mono text-xs leading-relaxed text-slate-800 whitespace-pre-wrap">
                    {previewState.textContent}
                  </pre>
                </div>
              )}

              {previewState.mode === 'office-info' && (
                <div className="flex h-full items-center justify-center p-6">
                  <div className="max-w-md rounded-xl border border-slate-200 bg-white p-6 text-center">
                    <FileText className="mx-auto h-10 w-10 text-[#0F2547]" />
                    <h4 className="font-display mt-3 text-base font-bold text-slate-900">
                      {previewState.entry.fileName}
                    </h4>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                      Format dokumen ini ({previewState.entry.fileName?.split('.').pop()?.toUpperCase()}) tidak menyokong paparan terus dalam pelayar. Sila muat turun untuk membuka atau mencetak, atau klik Cetak untuk slip rujukan.
                    </p>
                    <div className="mt-4 flex flex-wrap justify-center gap-2">
                      {previewState.blobUrl && (
                        <a
                          href={previewState.blobUrl}
                          download={previewState.entry.fileName || previewState.entry.title}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F2547] px-4 py-2 text-xs font-semibold text-white hover:bg-[#163464]"
                        >
                          <Download className="h-3.5 w-3.5 text-[#E5C158]" />
                          <span>Muat Turun Fail</span>
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => handlePrintEntry(previewState.entry)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <Printer className="h-3.5 w-3.5" />
                        <span>Cetak Slip Rujukan</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
