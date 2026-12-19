import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  CalendarClock,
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
  RotateCcw,
  Search,
  Table2,
  Trash2,
  Upload,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { KURIKULUM_COMMITTEES } from '../data/kurikulumData';
import { StaffMember } from '../data/types';
import { useEditableSlice } from '../utils/editableDataStore';
import { formatFileSize, isSafeHttpUrl } from '../utils/examFileStore';
import {
  printBlobDirectly,
  printReferenceSlip,
  toEmbeddableUrl,
} from '../utils/filePreviewPrint';
import {
  DEFAULT_WINJAWS_URL,
  deleteJadualFileBlob,
  getJadualFileBlob,
  JADUAL_CATEGORIES,
  JadualCategory,
  JadualFileEntry,
  loadJadualEntries,
  loadWinjawsUrl,
  saveJadualEntries,
  saveJadualFileBlob,
  saveWinjawsUrl,
} from '../utils/jadualWaktuStore';
import { findStaffByText } from '../utils/staffLookup';
import { JadualIndukView } from './JadualIndukView';

export type JadualSubView = 'winjaws' | 'induk' | 'jawatankuasa';

interface JadualWaktuViewProps {
  subView: JadualSubView;
  onChangeSubView: (view: JadualSubView) => void;
  onSelectStaff: (staff: StaffMember) => void;
}

export const JadualWaktuView: React.FC<JadualWaktuViewProps> = ({
  subView,
  onChangeSubView,
  onSelectStaff,
}) => {
  const [kurikulumCommittees] = useEditableSlice('committees_kurikulum', KURIKULUM_COMMITTEES);
  const committee = useMemo(
    () => kurikulumCommittees.find((c) => c.id === 'jadual-waktu'),
    [kurikulumCommittees]
  );

  // Winjaws 5 configurable link
  const [winjawsUrl, setWinjawsUrl] = useState<string>(() => loadWinjawsUrl());
  const [editingWinjaws, setEditingWinjaws] = useState(false);
  const [winjawsInput, setWinjawsInput] = useState(winjawsUrl);
  const [winjawsError, setWinjawsError] = useState('');

  // Timetable files state
  const [entries, setEntries] = useState<JadualFileEntry[]>(() => loadJadualEntries());
  const [selectedCategory, setSelectedCategory] = useState<'Semua' | JadualCategory>('Semua');
  const [query, setQuery] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editingEntryId, setEditingEntryId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [previewState, setPreviewState] = useState<{
    title: string;
    subtitle: string;
    mode: 'blob-url' | 'text' | 'office-info' | 'external-url';
    blobUrl?: string;
    textContent?: string;
    embedUrl?: string;
    externalUrl?: string;
    fileName?: string;
    fileMime?: string;
    isGoogleWorkspace?: boolean;
    entry?: JadualFileEntry;
  } | null>(null);

  // Add file form state
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<JadualCategory>('Jadual Waktu Induk');
  const [tahun, setTahun] = useState('2026');
  const [linkType, setLinkType] = useState<'url' | 'file'>('url');
  const [urlInput, setUrlInput] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [catatan, setCatatan] = useState('');
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    return () => {
      if (previewState?.blobUrl) URL.revokeObjectURL(previewState.blobUrl);
    };
  }, [previewState]);

  const handleSaveWinjawsUrl = (e: React.FormEvent) => {
    e.preventDefault();
    setWinjawsError('');
    if (!isSafeHttpUrl(winjawsInput)) {
      setWinjawsError('Sila masukkan pautan URL yang sah bermula dengan https:// atau http://.');
      return;
    }
    const clean = winjawsInput.trim();
    setWinjawsUrl(clean);
    saveWinjawsUrl(clean);
    setEditingWinjaws(false);
  };

  const handleResetWinjawsUrl = () => {
    setWinjawsUrl(DEFAULT_WINJAWS_URL);
    setWinjawsInput(DEFAULT_WINJAWS_URL);
    saveWinjawsUrl(DEFAULT_WINJAWS_URL);
    setWinjawsError('');
    setEditingWinjaws(false);
  };

  const handleViewWinjaws = () => {
    const { embedUrl, isGoogleWorkspace } = toEmbeddableUrl(winjawsUrl);
    setPreviewState({
      title: 'Winjaws 5 — Sistem Pengurusan Jadual Waktu',
      subtitle: 'Portal Rasmi Winjaws 5 & Jadual Waktu Sekolah',
      mode: 'external-url',
      embedUrl,
      externalUrl: winjawsUrl,
      isGoogleWorkspace,
    });
  };

  const resetForm = () => {
    setEditingEntryId(null);
    setTitle('');
    setCategory(selectedCategory === 'Semua' ? 'Jadual Waktu Induk' : selectedCategory);
    setTahun('2026');
    setLinkType('url');
    setUrlInput('');
    setSelectedFile(null);
    setCatatan('');
    setFormError('');
  };

  const openEditForm = (entry: JadualFileEntry) => {
    setEditingEntryId(entry.id);
    setTitle(entry.title);
    setCategory(entry.category);
    setTahun(entry.tahun);
    setLinkType(entry.linkType);
    setUrlInput(entry.url || '');
    setSelectedFile(null);
    setCatatan(entry.catatan || '');
    setFormError('');
    setFormOpen(true);
  };

  const handleSaveEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setFormError('Sila masukkan tajuk jadual waktu.');
      return;
    }

    const existing = editingEntryId
      ? entries.find((item) => item.id === editingEntryId) ?? null
      : null;

    if (linkType === 'url') {
      if (!isSafeHttpUrl(urlInput)) {
        setFormError('Sila masukkan pautan URL yang sah bermula dengan https:// atau http://.');
        return;
      }
    } else if (!selectedFile && !(existing && existing.linkType === 'file' && existing.fileName)) {
      setFormError('Sila pilih fail jadual dari peranti anda.');
      return;
    }

    setSaving(true);
    try {
      const id = existing
        ? existing.id
        : `jadual-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

      if (linkType === 'file' && selectedFile) {
        await saveJadualFileBlob(id, selectedFile);
      } else if (existing && existing.linkType === 'file' && linkType === 'url') {
        await deleteJadualFileBlob(id).catch(() => undefined);
      }

      const nextEntry: JadualFileEntry = {
        id,
        title: cleanTitle,
        category,
        tahun,
        linkType,
        url: linkType === 'url' ? urlInput.trim() : undefined,
        fileName:
          linkType === 'file'
            ? selectedFile
              ? selectedFile.name
              : existing?.fileName
            : undefined,
        fileMime:
          linkType === 'file'
            ? selectedFile
              ? selectedFile.type
              : existing?.fileMime
            : undefined,
        fileSize:
          linkType === 'file'
            ? selectedFile
              ? selectedFile.size
              : existing?.fileSize
            : undefined,
        catatan: catatan.trim() || undefined,
        createdAt: existing ? existing.createdAt : new Date().toISOString(),
      };

      const updated = existing
        ? entries.map((item) => (item.id === existing.id ? nextEntry : item))
        : [nextEntry, ...entries];
      setEntries(updated);
      saveJadualEntries(updated);
      setFormOpen(false);
      resetForm();
    } catch {
      setFormError('Gagal menyimpan fail jadual waktu. Sila cuba lagi.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (entry: JadualFileEntry) => {
    if (entry.linkType === 'file') {
      await deleteJadualFileBlob(entry.id).catch(() => undefined);
    }
    const updated = entries.filter((item) => item.id !== entry.id);
    setEntries(updated);
    saveJadualEntries(updated);
    setConfirmDeleteId(null);
  };

  const handleViewEntry = async (entry: JadualFileEntry) => {
    if (previewState?.blobUrl) URL.revokeObjectURL(previewState.blobUrl);

    if (entry.linkType === 'url' && entry.url) {
      const { embedUrl, isGoogleWorkspace } = toEmbeddableUrl(entry.url);
      setPreviewState({
        title: entry.title,
        subtitle: `${entry.category} · Tahun ${entry.tahun}`,
        mode: 'external-url',
        embedUrl,
        externalUrl: entry.url,
        isGoogleWorkspace,
        entry,
      });
      return;
    }

    const blob = await getJadualFileBlob(entry.id);
    if (!blob) return;
    const mime = entry.fileMime || blob.type || '';

    if (mime === 'application/pdf' || mime.startsWith('image/')) {
      const blobUrl = URL.createObjectURL(blob);
      setPreviewState({
        title: entry.title,
        subtitle: `${entry.category} · Tahun ${entry.tahun}`,
        mode: 'blob-url',
        blobUrl,
        fileName: entry.fileName,
        fileMime: mime,
        entry,
      });
      return;
    }

    if (mime.startsWith('text/') || mime === 'application/csv' || entry.fileName?.endsWith('.csv')) {
      const textContent = await blob.text();
      setPreviewState({
        title: entry.title,
        subtitle: `${entry.category} · Tahun ${entry.tahun}`,
        mode: 'text',
        textContent,
        fileName: entry.fileName,
        entry,
      });
      return;
    }

    const blobUrl = URL.createObjectURL(blob);
    setPreviewState({
      title: entry.title,
      subtitle: `${entry.category} · Tahun ${entry.tahun}`,
      mode: 'office-info',
      blobUrl,
      fileName: entry.fileName,
      entry,
    });
  };

  const handleDownloadStoredFile = async (entry: JadualFileEntry) => {
    const blob = await getJadualFileBlob(entry.id);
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

  const handlePrintEntry = async (entry: JadualFileEntry) => {
    if (entry.linkType === 'file') {
      const blob = await getJadualFileBlob(entry.id);
      if (blob) {
        const mime = entry.fileMime || blob.type || '';
        const status = printBlobDirectly(
          blob,
          mime,
          entry.title,
          `${entry.category} · Tahun ${entry.tahun}`
        );
        if (status === 'printed') return;
      }
    }

    printReferenceSlip({
      heading: 'Unit Persediaan Jadual Waktu dan Guru Ganti',
      title: entry.title,
      meta: [
        { label: 'Kategori', value: entry.category },
        { label: 'Tahun', value: entry.tahun },
        ...(entry.fileName ? [{ label: 'Nama Fail', value: entry.fileName }] : []),
      ],
      url: entry.url,
      catatan: entry.catatan,
    });
  };

  const filteredEntries = useMemo(() => {
    const q = query.trim().toLowerCase();
    return entries.filter((item) => {
      if (selectedCategory !== 'Semua' && item.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.tahun.toLowerCase().includes(q) ||
        (item.fileName?.toLowerCase().includes(q) ?? false) ||
        (item.catatan?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [entries, selectedCategory, query]);

  return (
    <div className="space-y-5">
      {/* Header + Sub-menu switcher */}
      <div className="no-print flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="text-xs font-semibold tracking-wider text-[#C89B2B] uppercase">
            Kurikulum · Unit #6
          </div>
          <h2 className="font-display mt-0.5 text-lg font-bold text-slate-900">
            Unit Jadual Waktu &amp; Guru Ganti
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Dashboard analisis jadual waktu induk, semakan guru ganti, portal Winjaws 5 serta jawatankuasa jadual waktu
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 rounded-lg bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => onChangeSubView('induk')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              subView === 'induk'
                ? 'bg-[#0F2547] text-white'
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            <Table2 className="h-3.5 w-3.5" />
            <span>Jadual Waktu Induk</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeSubView('winjaws')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              subView === 'winjaws'
                ? 'bg-[#0F2547] text-white'
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            <CalendarClock className="h-3.5 w-3.5" />
            <span>Winjaws 5 &amp; Fail Jadual</span>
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
            Jawatankuasa &amp; Tugas
          </button>
        </div>
      </div>

      {/* Sub-view 1: Winjaws 5 Portal & Fail Jadual */}
      {subView === 'winjaws' && (
        <div className="space-y-5">
          {/* Winjaws 5 Primary Portal Card */}
          <div className="no-print rounded-xl border border-slate-200 bg-[#0F2547] p-6 text-white">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-2xl">
                <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[#E5C158] uppercase">
                  <CalendarClock className="h-4 w-4" />
                  <span>Sistem Penjanaan & Semakan Jadual Waktu</span>
                </div>
                <h3 className="font-display mt-1.5 text-xl font-bold text-white">
                  Portal Rasmi Winjaws 5
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                  Layari sistem Winjaws 5 untuk menyemak jadual waktu induk, jadual kelas, jadual persendirian guru, dan pengurusan jadual guru ganti (Smart Relief) SM Sains Machang.
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-300">
                  <span className="font-mono text-[#E5C158]">{winjawsUrl}</span>
                  <button
                    type="button"
                    onClick={() => {
                      setWinjawsInput(winjawsUrl);
                      setWinjawsError('');
                      setEditingWinjaws((prev) => !prev);
                    }}
                    className="inline-flex items-center gap-1 rounded-md bg-white/10 px-2 py-0.5 text-[11px] font-medium text-white hover:bg-white/20"
                  >
                    <Pencil className="h-3 w-3" />
                    <span>Ubah Pautan</span>
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={handleViewWinjaws}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-white/20"
                >
                  <Eye className="h-4 w-4 text-[#E5C158]" />
                  <span>View Winjaws 5</span>
                </button>
                <a
                  href={winjawsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#C89B2B] px-5 py-2.5 text-xs font-bold text-[#0B1930] transition-colors hover:bg-[#E5C158]"
                >
                  <span>Buka Winjaws 5</span>
                  <ExternalLink className="h-4 w-4" />
                </a>
              </div>
            </div>

            {editingWinjaws && (
              <form
                onSubmit={handleSaveWinjawsUrl}
                className="mt-4 rounded-lg border border-white/15 bg-white/8 p-4"
              >
                <label className="block text-xs font-semibold text-slate-200">
                  Kemaskini Pautan Portal / Jadual Winjaws 5 Sekolah
                </label>
                <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                  <input
                    type="url"
                    value={winjawsInput}
                    onChange={(e) => setWinjawsInput(e.target.value)}
                    placeholder="https://www.winjaws.com"
                    className="h-9 flex-1 rounded-lg border border-white/20 bg-white px-3 font-mono text-xs text-slate-900 focus:outline-none"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="submit"
                      className="h-9 rounded-lg bg-[#C89B2B] px-4 text-xs font-bold text-[#0B1930] hover:bg-[#E5C158]"
                    >
                      Simpan Pautan
                    </button>
                    <button
                      type="button"
                      onClick={handleResetWinjawsUrl}
                      className="inline-flex h-9 items-center gap-1 rounded-lg border border-white/20 px-3 text-xs font-semibold text-white hover:bg-white/10"
                      title="Set semula ke pautan asal Winjaws 5"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Asal</span>
                    </button>
                  </div>
                </div>
                {winjawsError && (
                  <p className="mt-1.5 text-xs text-amber-300">{winjawsError}</p>
                )}
              </form>
            )}
          </div>

          {/* Action & Filter Bar for Jadual Files */}
          <div className="no-print flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-1 flex-wrap items-center gap-2.5">
              <div className="relative w-full sm:w-64">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Cari jadual waktu atau nama fail..."
                  className="h-9 w-full rounded-lg border border-slate-200 bg-white pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F2547] focus:outline-none"
                />
              </div>

              <select
                value={selectedCategory}
                onChange={(e) =>
                  setSelectedCategory(e.target.value as 'Semua' | JadualCategory)
                }
                className="h-9 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-800 focus:border-[#0F2547] focus:outline-none"
                aria-label="Tapis kategori jadual waktu"
              >
                <option value="Semua">Semua Kategori ({entries.length})</option>
                {JADUAL_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap items-center gap-2">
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
                onClick={() => {
                  resetForm();
                  setFormOpen(true);
                }}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0F2547] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#163464] whitespace-nowrap shrink-0"
              >
                <Plus className="h-4 w-4 text-[#E5C158]" />
                <span>Tambah Pautan / Fail Jadual</span>
              </button>
            </div>
          </div>

          {/* Add Jadual File Form */}
          {formOpen && (
            <form
              onSubmit={handleSaveEntry}
              className="no-print rounded-xl border border-[#0F2547]/30 bg-white p-5"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <h3 className="font-display text-base font-bold text-slate-900">
                    {editingEntryId
                      ? 'Kemaskini Rekod / Fail Jadual Waktu'
                      : 'Pautkan atau Muat Naik Fail Jadual Waktu'}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Masukkan pautan jadual Winjaws / Google Drive atau muat naik fail PDF / Excel jadual waktu
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setFormOpen(false);
                    resetForm();
                  }}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  aria-label="Tutup borang"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700">
                    Tajuk Jadual Waktu
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="cth: Jadual Waktu Induk Sesi 2026 (Versi 2)"
                    className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-[#0F2547] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">Kategori</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as JadualCategory)}
                    className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
                  >
                    {JADUAL_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">Tahun</label>
                  <select
                    value={tahun}
                    onChange={(e) => setTahun(e.target.value)}
                    className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
                  >
                    <option value="2027">2027</option>
                    <option value="2026">2026</option>
                    <option value="2025">2025</option>
                  </select>
                </div>
              </div>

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
                    <span>Pautan URL (Winjaws / Drive)</span>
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
                    <span>Muat Naik Fail (PDF / Excel / Imej)</span>
                  </button>
                </div>

                {linkType === 'url' ? (
                  <div key="jadual-link-url">
                    <label className="block text-xs font-semibold text-slate-700">
                      Pautan Fail (URL)
                    </label>
                    <input
                      key="jadual-link-url-input"
                      type="url"
                      value={urlInput ?? ''}
                      onChange={(e) => setUrlInput(e.target.value)}
                      placeholder="https://www.winjaws.com/... atau https://drive.google.com/..."
                      className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-3 font-mono text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
                    />
                  </div>
                ) : (
                  <div key="jadual-link-file">
                    <label className="block text-xs font-semibold text-slate-700">
                      Pilih Fail dari Peranti
                    </label>
                    <input
                      key="jadual-link-file-input"
                      type="file"
                      accept=".pdf,.xlsx,.xls,.csv,.doc,.docx,.png,.jpg,.jpeg"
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
                    placeholder="cth: Berkuat kuasa mulai 1 Mac 2026"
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
                  onClick={() => {
                    setFormOpen(false);
                    resetForm();
                  }}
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
                      : 'Simpan Fail Jadual'}
                </button>
              </div>
            </form>
          )}

          {/* Timetable Files Table */}
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            {filteredEntries.length === 0 ? (
              <div className="flex flex-col items-center justify-center px-6 py-10 text-center">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
                  <FolderOpen className="h-5 w-5" />
                </div>
                <h3 className="font-display mt-3 text-sm font-bold text-slate-900">
                  {entries.length === 0
                    ? 'Tiada fail jadual tambahan dipautkan lagi'
                    : 'Tiada fail jadual sepadan dengan penapis'}
                </h3>
                <p className="mt-1 max-w-md text-xs leading-relaxed text-slate-500">
                  {entries.length === 0
                    ? 'Gunakan butang "Buka Winjaws 5" di atas untuk terus ke portal Winjaws 5, atau klik "Tambah Pautan / Fail Jadual" untuk menyimpan salinan PDF jadual waktu kelas dan guru.'
                    : 'Cuba tukar kategori jadual atau kata kunci carian anda.'}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold tracking-wider text-slate-500 uppercase">
                    <tr>
                      <th className="px-4 py-3">Tajuk & Catatan</th>
                      <th className="px-4 py-3">Kategori</th>
                      <th className="px-4 py-3">Tahun</th>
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
                        <td className="px-4 py-3 text-xs font-semibold text-[#0F2547] whitespace-nowrap">
                          {item.category}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-slate-700 tabular-nums whitespace-nowrap">
                          {item.tahun}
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
                              className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-[#0F2547] hover:bg-slate-50"
                              title="Edit maklumat rekod jadual"
                            >
                              <Pencil className="h-3 w-3 text-[#C89B2B]" />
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

      {/* Sub-view 2: Jadual Waktu Induk (Ahad – Khamis) */}
      {subView === 'induk' && <JadualIndukView onSelectStaff={onSelectStaff} />}

      {/* Sub-view 3: Jawatankuasa Unit Persediaan Jadual Waktu dan Guru Ganti */}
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
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onChangeSubView('induk')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0F2547] transition-colors hover:border-[#0F2547] whitespace-nowrap shrink-0"
              >
                <Table2 className="h-3.5 w-3.5 text-[#C89B2B]" />
                <span>Jadual Waktu Induk</span>
              </button>
              <button
                type="button"
                onClick={() => onChangeSubView('winjaws')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F2547] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#163464] whitespace-nowrap shrink-0"
              >
                <span>Buka Winjaws 5 &amp; Fail Jadual</span>
                <ArrowRight className="h-3.5 w-3.5 text-[#E5C158]" />
              </button>
            </div>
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
                  {previewState.title}
                </div>
                <div className="truncate text-xs text-slate-300">{previewState.subtitle}</div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {previewState.entry && (
                  <button
                    type="button"
                    onClick={() => handlePrintEntry(previewState.entry!)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#C89B2B] px-3 py-1.5 text-xs font-bold text-[#0B1930] hover:bg-[#E5C158]"
                  >
                    <Printer className="h-3.5 w-3.5" />
                    <span>Cetak</span>
                  </button>
                )}

                {previewState.externalUrl ? (
                  <a
                    href={previewState.externalUrl}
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
                      download={previewState.fileName || previewState.title}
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
                  aria-label="Tutup paparan"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {previewState.mode === 'external-url' && previewState.externalUrl && (
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-5 py-2 text-xs text-slate-600">
                <span>
                  {previewState.isGoogleWorkspace
                    ? 'Paparan terus Google Drive / Sheets. Jika dokumen tidak muncul kerana tetapan perkongsian, klik "Buka di Tab Baharu".'
                    : 'Paparan laman luar. Sesetengah portal seperti Winjaws 5 mungkin menyekat paparan bingkai; klik "Buka di Tab Baharu" untuk akses penuh.'}
                </span>
                <span className="max-w-xs truncate font-mono text-[11px] text-slate-500">
                  {previewState.externalUrl}
                </span>
              </div>
            )}

            <div className="flex-1 overflow-auto bg-slate-100">
              {previewState.mode === 'external-url' && previewState.embedUrl && (
                <iframe
                  src={previewState.embedUrl}
                  title={previewState.title}
                  className="h-full w-full border-0 bg-white"
                />
              )}

              {previewState.mode === 'blob-url' && previewState.blobUrl && (
                previewState.fileMime?.startsWith('image/') ? (
                  <div className="flex h-full items-center justify-center p-4">
                    <img
                      src={previewState.blobUrl}
                      alt={previewState.title}
                      className="max-h-full max-w-full rounded-lg object-contain"
                    />
                  </div>
                ) : (
                  <iframe
                    src={previewState.blobUrl}
                    title={previewState.title}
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
                      {previewState.fileName}
                    </h4>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                      Format dokumen ini ({previewState.fileName?.split('.').pop()?.toUpperCase()}) tidak menyokong paparan terus dalam pelayar. Sila muat turun untuk membuka atau mencetak.
                    </p>
                    <div className="mt-4 flex flex-wrap justify-center gap-2">
                      {previewState.blobUrl && (
                        <a
                          href={previewState.blobUrl}
                          download={previewState.fileName || previewState.title}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F2547] px-4 py-2 text-xs font-semibold text-white hover:bg-[#163464]"
                        >
                          <Download className="h-3.5 w-3.5 text-[#E5C158]" />
                          <span>Muat Turun Fail</span>
                        </a>
                      )}
                      {previewState.entry && (
                        <button
                          type="button"
                          onClick={() => handlePrintEntry(previewState.entry!)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          <Printer className="h-3.5 w-3.5" />
                          <span>Cetak Slip Rujukan</span>
                        </button>
                      )}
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
