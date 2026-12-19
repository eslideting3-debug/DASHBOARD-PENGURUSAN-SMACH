import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Download,
  ExternalLink,
  Eye,
  FileSpreadsheet,
  FileText,
  FolderOpen,
  Link2,
  Maximize2,
  Minimize2,
  Pencil,
  Plus,
  Printer,
  RefreshCw,
  Search,
  Trash2,
  TrendingDown,
  TrendingUp,
  Upload,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { UNIT_PEPERIKSAAN_DRIVE_FOLDER_URL } from '../data/bundledExamData';
import { KURIKULUM_COMMITTEES } from '../data/kurikulumData';
import { StaffMember } from '../data/types';
import { useEditableSlice } from '../utils/editableDataStore';
import {
  deleteExamFileBlob,
  EXAM_CATEGORIES,
  ExamAnalysisEntry,
  ExamCategory,
  formatFileSize,
  getExamFileBlob,
  isSafeHttpUrl,
  loadExamAnalysisEntries,
  markBundledExamDeleted,
  saveExamAnalysisEntries,
  saveExamFileBlob,
} from '../utils/examFileStore';
import {
  parseTingkatanNumber,
  parseYearFromText,
} from '../utils/examSpreadsheetParser';
import {
  printBlobDirectly,
  printReferenceSlip,
  toEmbeddableUrl,
} from '../utils/filePreviewPrint';
import { findStaffByText } from '../utils/staffLookup';
import { EXAM_STORE_UPDATED_EVENT } from '../utils/centralDataHub';
import { ExamInfographicDashboard } from './ExamInfographicDashboard';

export const PROFIL_MURID_BERPRESTASI_RENDAH_URL =
  'https://luxury-marshmallow-d682c3.netlify.app';
export const TRACK_RECORD_T4_URL =
  'https://adorable-treacle-5c751c.netlify.app';

export type PentaksiranSubView =
  | 'infografik'
  | 'carian-murid'
  | 'profil-murid-rendah'
  | 'track-record-t4'
  | 'analisis'
  | 'jawatankuasa';

interface LinkedExamPortalMeta {
  id: 'profil-murid-rendah' | 'track-record-t4';
  shortLabel: string;
  title: string;
  subtitle: string;
  url: string;
}

const LINKED_EXAM_PORTALS: Record<'profil-murid-rendah' | 'track-record-t4', LinkedExamPortalMeta> = {
  'profil-murid-rendah': {
    id: 'profil-murid-rendah',
    shortLabel: 'Profil Murid Berprestasi Rendah',
    title: 'Profile Murid Berprestasi Rendah 2026',
    subtitle:
      'Paparan langsung analisis profil, pemantauan & intervensi murid berprestasi rendah SM Sains Machang',
    url: PROFIL_MURID_BERPRESTASI_RENDAH_URL,
  },
  'track-record-t4': {
    id: 'track-record-t4',
    shortLabel: 'Track Record Tingkatan 4',
    title: 'Track Record Akademik Murid Tingkatan 4',
    subtitle:
      'Dashboard pemantauan prestasi akademik individu Tingkatan 4 SM Sains Machang (Rekod 2023–2026)',
    url: TRACK_RECORD_T4_URL,
  },
};

interface PentaksiranPeperiksaanViewProps {
  subView: PentaksiranSubView;
  onChangeSubView: (view: PentaksiranSubView) => void;
  onSelectStaff: (staff: StaffMember) => void;
}

export const PentaksiranPeperiksaanView: React.FC<PentaksiranPeperiksaanViewProps> = ({
  subView,
  onChangeSubView,
  onSelectStaff,
}) => {
  const [liveCommittees] = useEditableSlice('committees_kurikulum', KURIKULUM_COMMITTEES);
  const committee = useMemo(
    () => liveCommittees.find((c) => c.id === 'pentaksiran-peperiksaan'),
    [liveCommittees]
  );

  const [entries, setEntries] = useState<ExamAnalysisEntry[]>(() => loadExamAnalysisEntries());
  const [selectedCategory, setSelectedCategory] = useState<'Semua' | ExamCategory>('Semua');
  const [query, setQuery] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editingEntryId, setEditingEntryId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [portalReloadKey, setPortalReloadKey] = useState(0);
  const [portalExpanded, setPortalExpanded] = useState(false);
  const [previewState, setPreviewState] = useState<{
    entry: ExamAnalysisEntry;
    mode: 'blob-url' | 'text' | 'office-info' | 'external-url';
    blobUrl?: string;
    textContent?: string;
    embedUrl?: string;
    isGoogleWorkspace?: boolean;
  } | null>(null);

  // Form state
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ExamCategory>('SPM');
  const [tingkatan, setTingkatan] = useState('Tingkatan 5');
  const [tahun, setTahun] = useState('2026');
  const [linkType, setLinkType] = useState<'url' | 'file'>('url');
  const [urlInput, setUrlInput] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [catatan, setCatatan] = useState('');
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const onHubExamSync = () => {
      setEntries(loadExamAnalysisEntries());
    };
    window.addEventListener(EXAM_STORE_UPDATED_EVENT, onHubExamSync);
    return () => window.removeEventListener(EXAM_STORE_UPDATED_EVENT, onHubExamSync);
  }, []);

  useEffect(() => {
    return () => {
      if (previewState?.blobUrl) URL.revokeObjectURL(previewState.blobUrl);
    };
  }, [previewState]);

  const resetForm = () => {
    setEditingEntryId(null);
    setTitle('');
    setCategory(selectedCategory === 'Semua' ? 'SPM' : selectedCategory);
    setTingkatan('Tingkatan 5');
    setTahun('2026');
    setLinkType('url');
    setUrlInput('');
    setSelectedFile(null);
    setCatatan('');
    setFormError('');
  };

  const openAddForm = (presetCategory?: ExamCategory) => {
    resetForm();
    if (presetCategory) {
      setCategory(presetCategory);
      if (presetCategory === 'UASA') setTingkatan('Tingkatan 1–3');
      else if (presetCategory === 'PASA (Tingkatan 4)') setTingkatan('Tingkatan 4');
      else if (presetCategory === 'SPM' || presetCategory === 'Percubaan SPM')
        setTingkatan('Tingkatan 5');
      else setTingkatan('Semua Tingkatan');
    }
    setFormOpen(true);
  };

  const openEditForm = (entry: ExamAnalysisEntry) => {
    setEditingEntryId(entry.id);
    setTitle(entry.title);
    setCategory(entry.category);
    setTingkatan(entry.tingkatan);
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
      setFormError('Sila masukkan tajuk dokumen atau analisis peperiksaan.');
      return;
    }

    const existingEntry = editingEntryId
      ? entries.find((item) => item.id === editingEntryId)
      : undefined;

    if (linkType === 'url') {
      if (!isSafeHttpUrl(urlInput)) {
        setFormError('Sila masukkan pautan URL yang sah bermula dengan https:// atau http://.');
        return;
      }
    } else if (!selectedFile && !(existingEntry && existingEntry.linkType === 'file')) {
      setFormError('Sila pilih fail dari peranti anda untuk dipautkan.');
      return;
    }

    setSaving(true);
    try {
      const targetId =
        editingEntryId ?? `exam-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

      if (linkType === 'file' && selectedFile) {
        await saveExamFileBlob(targetId, selectedFile);
      } else if (linkType === 'url' && existingEntry?.linkType === 'file') {
        await deleteExamFileBlob(targetId).catch(() => undefined);
      }

      const nextEntry: ExamAnalysisEntry = {
        id: targetId,
        title: cleanTitle,
        category,
        tingkatan,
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
      saveExamAnalysisEntries(updated);
      setFormOpen(false);
      resetForm();
    } catch {
      setFormError('Gagal menyimpan fail. Sila cuba lagi.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (entry: ExamAnalysisEntry) => {
    if (entry.linkType === 'file') {
      await deleteExamFileBlob(entry.id).catch(() => undefined);
    }
    markBundledExamDeleted(entry.id);
    const updated = entries.filter((item) => item.id !== entry.id);
    setEntries(updated);
    saveExamAnalysisEntries(updated);
    setConfirmDeleteId(null);
  };

  const handleQuickUploadFiles = async (files: FileList) => {
    const created: ExamAnalysisEntry[] = [];
    for (let i = 0; i < files.length; i += 1) {
      const file = files[i];
      if (!file) continue;
      const targetId = `exam-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 7)}`;
      await saveExamFileBlob(targetId, file);

      const baseName = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
      const upper = baseName.toUpperCase();
      const detectedTing = parseTingkatanNumber(baseName);
      const detectedYear = parseYearFromText(baseName, '2026');

      let detectedCategory: ExamCategory = 'Lain-lain';
      if (/PERCUBAAN|TRIAL/.test(upper)) detectedCategory = 'Percubaan SPM';
      else if (/\bSPM\b/.test(upper)) detectedCategory = 'SPM';
      else if (/PERTENGAHAN\s*TAHUN|\bPPT\b/.test(upper))
        detectedCategory = 'PPT (Pentaksiran Pertengahan Tahun)';
      else if (/\bPDA\b|PENILAIAN\s*DI?AGNOSTIK\s*AKADEMIK/.test(upper))
        detectedCategory = 'PDA (Penilaian Diagnostik Akademik)';
      else if (/UJIAN\s*DI?AGNOSTIK\s*1|\bUD\s*1\b/.test(upper))
        detectedCategory = 'Ujian Diagnostik 1';
      else if (/\bPASA\b/.test(upper) || detectedTing === 4)
        detectedCategory = 'PASA (Tingkatan 4)';
      else if (/\bUASA\b/.test(upper) || (detectedTing >= 1 && detectedTing <= 3))
        detectedCategory = 'UASA';
      else if (/DI?AGNOSTIK|TOV/.test(upper)) detectedCategory = 'Pentaksiran Diagnostik';
      else if (/HEADCOUNT|IDME/.test(upper)) detectedCategory = 'Headcount & IDME';

      created.push({
        id: targetId,
        title: baseName || file.name,
        category: detectedCategory,
        tingkatan: detectedTing > 0 ? `Tingkatan ${detectedTing}` : 'Semua Tingkatan',
        tahun: detectedYear,
        linkType: 'file',
        fileName: file.name,
        fileMime: file.type,
        fileSize: file.size,
        catatan: 'Dimuat naik terus melalui Dashboard Infografik Peperiksaan',
        createdAt: new Date().toISOString(),
      });
    }

    if (created.length > 0) {
      const updated = [...created, ...entries];
      setEntries(updated);
      saveExamAnalysisEntries(updated);
    }
  };

  const handleViewEntry = async (entry: ExamAnalysisEntry) => {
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

    const blob = await getExamFileBlob(entry.id);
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

  const handleDownloadStoredFile = async (entry: ExamAnalysisEntry) => {
    const blob = await getExamFileBlob(entry.id);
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

  const handlePrintEntry = async (entry: ExamAnalysisEntry) => {
    if (entry.linkType === 'file') {
      const blob = await getExamFileBlob(entry.id);
      if (blob) {
        const mime = entry.fileMime || blob.type || '';
        const status = printBlobDirectly(
          blob,
          mime,
          entry.title,
          `${entry.category} · ${entry.tingkatan} · Tahun ${entry.tahun}`
        );
        if (status === 'printed') return;
      }
    }

    printReferenceSlip({
      heading: 'Unit Pentaksiran & Peperiksaan · Analisis Peperiksaan',
      title: entry.title,
      meta: [
        { label: 'Kategori', value: entry.category },
        { label: 'Tingkatan', value: entry.tingkatan },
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
        item.tingkatan.toLowerCase().includes(q) ||
        item.tahun.toLowerCase().includes(q) ||
        (item.fileName?.toLowerCase().includes(q) ?? false) ||
        (item.catatan?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [entries, selectedCategory, query]);

  const categoryCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const c of EXAM_CATEGORIES) map[c] = 0;
    for (const e of entries) {
      map[e.category] = (map[e.category] ?? 0) + 1;
    }
    return map;
  }, [entries]);

  return (
    <div className="space-y-5">
      {/* Header + Sub-menu switcher for Unit Pentaksiran dan Peperiksaan */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-5 xl:flex-row xl:items-center xl:justify-between">
        <div>
          <div className="text-xs font-semibold tracking-wider text-[#C89B2B] uppercase">
            Kurikulum · Unit #5
          </div>
          <h2 className="font-display mt-0.5 text-lg font-bold text-slate-900">
            Unit Pentaksiran dan Peperiksaan
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Dashboard Infografik T1–T5, Carian Murid, Profil Murid Berprestasi Rendah, Track Record T4, Fail Analisis &amp; Jawatankuasa
          </p>
        </div>

        <div className="no-print flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => onChangeSubView('infografik')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              subView === 'infografik'
                ? 'bg-[#0F2547] text-white'
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            <BarChart3 className="h-3.5 w-3.5" />
            <span>Dashboard Infografik</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeSubView('carian-murid')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              subView === 'carian-murid'
                ? 'bg-[#0F2547] text-white'
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            <Search className="h-3.5 w-3.5" />
            <span>Carian Murid Individu</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeSubView('profil-murid-rendah')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              subView === 'profil-murid-rendah'
                ? 'bg-[#0F2547] text-white'
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            <TrendingDown className="h-3.5 w-3.5" />
            <span>Profil Murid Berprestasi Rendah</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeSubView('track-record-t4')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              subView === 'track-record-t4'
                ? 'bg-[#0F2547] text-white'
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            <TrendingUp className="h-3.5 w-3.5" />
            <span>Track Record T4</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeSubView('analisis')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              subView === 'analisis'
                ? 'bg-[#0F2547] text-white'
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            <span>Fail Analisis ({entries.length})</span>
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

      {/* Sub-view 0: Dashboard Infografik & Carian Murid Individu */}
      {(subView === 'infografik' || subView === 'carian-murid') && (
        <ExamInfographicDashboard
          mode={subView}
          onSwitchMode={(next) => onChangeSubView(next)}
          entries={entries}
          onQuickUploadFiles={handleQuickUploadFiles}
        />
      )}

      {/* Sub-views: Linked Interactive Exam Portals (Profil Murid Berprestasi Rendah & Track Record T4) */}
      {(subView === 'profil-murid-rendah' || subView === 'track-record-t4') && (() => {
        const portal = LINKED_EXAM_PORTALS[subView];
        return (
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
            <div className="flex flex-col gap-3 border-b border-slate-200 bg-[#0F2547] px-5 py-4 text-white sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-[11px] font-semibold tracking-wider text-[#E5C158] uppercase">
                  <span>Unit Pentaksiran &amp; Peperiksaan · Portal Langsung</span>
                </div>
                <h3 className="font-display mt-0.5 text-base font-bold text-white">
                  {portal.title}
                </h3>
                <p className="mt-0.5 text-xs text-slate-300">{portal.subtitle}</p>
              </div>
              <div className="no-print flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setPortalReloadKey((k) => k + 1)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-white/20 whitespace-nowrap"
                  title="Muat semula paparan portal"
                >
                  <RefreshCw className="h-3.5 w-3.5 text-[#E5C158]" />
                  <span>Muat Semula</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPortalExpanded((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-white/20 whitespace-nowrap"
                  title={portalExpanded ? 'Paparan biasa' : 'Besarkan paparan'}
                >
                  {portalExpanded ? (
                    <>
                      <Minimize2 className="h-3.5 w-3.5 text-[#E5C158]" />
                      <span>Paparan Biasa</span>
                    </>
                  ) : (
                    <>
                      <Maximize2 className="h-3.5 w-3.5 text-[#E5C158]" />
                      <span>Besarkan</span>
                    </>
                  )}
                </button>
                <a
                  href={portal.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#C89B2B] px-3.5 py-1.5 text-xs font-bold text-[#0B1930] transition-colors hover:bg-[#E5C158] whitespace-nowrap"
                >
                  <span>Buka Tab Baharu</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-slate-50 px-5 py-2 text-xs text-slate-600">
              <span className="inline-flex min-w-0 items-center gap-1.5 font-mono text-[11px] text-slate-600">
                <Link2 className="h-3.5 w-3.5 shrink-0 text-[#C89B2B]" />
                <span className="truncate">{portal.url}</span>
              </span>
              <span className="text-[11px] text-slate-500">
                Papar terus di dalam dashboard atau klik &ldquo;Buka Tab Baharu&rdquo; untuk skrin penuh pelayar
              </span>
            </div>

            <div className="w-full bg-slate-100">
              <iframe
                key={`${portal.id}-${portalReloadKey}`}
                src={portal.url}
                title={portal.title}
                loading="lazy"
                allowFullScreen
                className={`w-full border-0 bg-white transition-all ${
                  portalExpanded ? 'h-[88vh] min-h-[780px]' : 'h-[78vh] min-h-[680px]'
                }`}
              />
            </div>
          </div>
        );
      })()}

      {/* Sub-view 1: Jawatankuasa Unit Pentaksiran dan Peperiksaan */}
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
              onClick={() => onChangeSubView('analisis')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F2547] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#163464] whitespace-nowrap shrink-0"
            >
              <span>Buka Analisis Peperiksaan</span>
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
                <li key={tIdx} className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-700">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0F2547]" />
                  <span>{tugas}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Sub-view 2: Analisis Peperiksaan (Link ke Fail / Muat Naik Fail) */}
      {subView === 'analisis' && (
        <div className="space-y-5">
          {/* Category Summary Cards */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {EXAM_CATEGORIES.slice(0, 9).map((cat) => {
              const isSelected = selectedCategory === cat;
              const count = categoryCounts[cat] ?? 0;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(isSelected ? 'Semua' : cat)}
                  className={`rounded-xl border p-3.5 text-left transition-colors ${
                    isSelected
                      ? 'border-[#0F2547] bg-[#0F2547] text-white'
                      : 'border-slate-200 bg-white text-slate-900 hover:border-slate-300'
                  }`}
                >
                  <div
                    className={`text-[11px] font-semibold leading-snug ${
                      isSelected ? 'text-[#E5C158]' : 'text-slate-500'
                    }`}
                  >
                    {cat}
                  </div>
                  <div className="font-display mt-1.5 text-xl font-bold tabular-nums">
                    {count}{' '}
                    <span className="text-xs font-medium opacity-75">fail</span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Action & Filter Bar */}
          <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-1 flex-wrap items-center gap-2.5">
              <div className="relative w-full sm:w-72">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Cari tajuk analisis, tingkatan atau nama fail..."
                  className="h-9 w-full rounded-lg border border-slate-200 bg-white pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F2547] focus:outline-none"
                />
              </div>

              <select
                value={selectedCategory}
                onChange={(e) =>
                  setSelectedCategory(e.target.value as 'Semua' | ExamCategory)
                }
                className="h-9 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-800 focus:border-[#0F2547] focus:outline-none"
                aria-label="Tapis kategori analisis peperiksaan"
              >
                <option value="Semua">Semua Kategori ({entries.length})</option>
                {EXAM_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat} ({categoryCounts[cat] ?? 0})
                  </option>
                ))}
              </select>
            </div>

            <div className="no-print flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onChangeSubView('infografik')}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-[#0F2547] transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
              >
                <BarChart3 className="h-3.5 w-3.5 text-[#C89B2B]" />
                <span>Buka Infografik</span>
              </button>
              <button
                type="button"
                onClick={() => onChangeSubView('carian-murid')}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-[#0F2547] transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
              >
                <Search className="h-3.5 w-3.5 text-[#C89B2B]" />
                <span>Carian Murid</span>
              </button>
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
              <a
                href={UNIT_PEPERIKSAAN_DRIVE_FOLDER_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-[#0F2547] transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
                title="Buka folder rasmi Google Drive Unit Peperiksaan & Penilaian"
              >
                <ExternalLink className="h-3.5 w-3.5 text-[#C89B2B]" />
                <span>Folder Drive</span>
              </a>
              <button
                type="button"
                onClick={() => openAddForm()}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0F2547] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#163464] whitespace-nowrap shrink-0"
              >
                <Plus className="h-4 w-4 text-[#E5C158]" />
                <span>Tambah Pautan / Fail</span>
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
                    {editingEntryId
                      ? 'Edit Fail Analisis Peperiksaan'
                      : 'Pautkan Fail Analisis Peperiksaan'}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Masukkan pautan Google Drive / Sheets / URL atau muat naik fail PDF / Excel terus dari peranti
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
                    Tajuk Analisis Peperiksaan
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="cth: Analisis Keputusan Percubaan SPM 2026"
                    className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-[#0F2547] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Kategori Peperiksaan
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as ExamCategory)}
                    className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-[#0F2547] focus:outline-none"
                  >
                    {EXAM_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Tingkatan
                    </label>
                    <select
                      value={tingkatan}
                      onChange={(e) => setTingkatan(e.target.value)}
                      className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
                    >
                      <option value="Tingkatan 1">Tingkatan 1</option>
                      <option value="Tingkatan 2">Tingkatan 2</option>
                      <option value="Tingkatan 3">Tingkatan 3</option>
                      <option value="Tingkatan 1–3">Tingkatan 1–3</option>
                      <option value="Tingkatan 4">Tingkatan 4</option>
                      <option value="Tingkatan 5">Tingkatan 5</option>
                      <option value="Semua Tingkatan">Semua Tingkatan</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">Tahun</label>
                    <select
                      value={tahun}
                      onChange={(e) => setTahun(e.target.value)}
                      className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
                    >
                      <option value="2027">2027</option>
                      <option value="2026">2026</option>
                      <option value="2025">2025</option>
                      <option value="2024">2024</option>
                      <option value="2023">2023</option>
                      <option value="2022">2022</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Link type switch */}
              <div className="mt-4 space-y-3">
                <div className="flex items-center gap-2">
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
                    <span>Pautan URL / Google Drive / Sheets</span>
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
                    <span>Muat Naik Fail (PDF / Excel / CSV)</span>
                  </button>
                </div>

                {linkType === 'url' ? (
                  <div key="exam-link-url">
                    <label className="block text-xs font-semibold text-slate-700">
                      Pautan Fail (URL)
                    </label>
                    <input
                      key="exam-link-url-input"
                      type="url"
                      value={urlInput ?? ''}
                      onChange={(e) => setUrlInput(e.target.value)}
                      placeholder="https://drive.google.com/... atau https://docs.google.com/spreadsheets/..."
                      className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-3 font-mono text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
                    />
                  </div>
                ) : (
                  <div key="exam-link-file">
                    <label className="block text-xs font-semibold text-slate-700">
                      Pilih Fail dari Peranti
                    </label>
                    <input
                      key="exam-link-file-input"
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
                    placeholder="cth: Disahkan dalam Mesyuarat Dialog Prestasi Bil. 2/2026"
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
                    : 'Simpan Pautan Fail'}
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
                    ? 'Belum ada fail Analisis Peperiksaan dipautkan'
                    : 'Tiada fail sepadan dengan penapis'}
                </h3>
                <p className="mt-1 max-w-md text-xs leading-relaxed text-slate-500">
                  {entries.length === 0
                    ? 'Klik butang "Tambah Pautan / Fail" untuk memautkan fail Google Drive, Google Sheets, IDME, atau memuat naik dokumen PDF/Excel analisis peperiksaan sekolah.'
                    : 'Cuba tukar kategori peperiksaan atau kata kunci carian anda.'}
                </p>
                {entries.length === 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      openAddForm(selectedCategory === 'Semua' ? 'SPM' : selectedCategory)
                    }
                    className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#0F2547] px-4 py-2 text-xs font-semibold text-white hover:bg-[#163464]"
                  >
                    <Plus className="h-4 w-4 text-[#E5C158]" />
                    <span>Pautkan Fail Pertama</span>
                  </button>
                )}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold tracking-wider text-slate-500 uppercase">
                    <tr>
                      <th className="px-4 py-3">Tajuk & Catatan</th>
                      <th className="px-4 py-3">Kategori</th>
                      <th className="px-4 py-3">Tingkatan / Tahun</th>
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
                        <td className="px-4 py-3 text-xs text-slate-700 tabular-nums whitespace-nowrap">
                          {item.tingkatan} · {item.tahun}
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-600">
                          {item.linkType === 'url' ? (
                            <span className="inline-flex items-center gap-1 font-mono text-[11px] text-slate-600">
                              <Link2 className="h-3.5 w-3.5 shrink-0 text-[#C89B2B]" />
                              <span className="max-w-[220px] truncate">{item.url}</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-xs text-slate-700 tabular-nums">
                              <Upload className="h-3.5 w-3.5 shrink-0 text-[#C89B2B]" />
                              <span className="max-w-[200px] truncate">{item.fileName}</span>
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
                              title="Edit analisis peperiksaan"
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
                  {previewState.entry.category} · {previewState.entry.tingkatan} · Tahun{' '}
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
                    ? 'Paparan terus Google Drive / Sheets. Jika dokumen tidak muncul kerana tetapan perkongsian, klik "Buka di Tab Baharu".'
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
