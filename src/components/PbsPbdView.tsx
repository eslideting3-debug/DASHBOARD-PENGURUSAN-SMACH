import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ArrowRight,
  Brain,
  Check,
  CheckCircle2,
  ClipboardCheck,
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
  DEFAULT_MOEIS_APP_URL,
  DEFAULT_MOEIS_PELAJAR_URL,
  DEFAULT_MOEIS_PORTAL_URL,
  deletePbsFileBlob,
  getPbsFileBlob,
  loadMoeisUrls,
  loadPbsEntries,
  MoeisUrlConfig,
  PbsComponentType,
  PbsFileEntry,
  saveMoeisUrls,
  savePbsEntries,
  savePbsFileBlob,
} from '../utils/pbsPbdStore';
import { findStaffByText } from '../utils/staffLookup';

export type PbsSubView = 'segak' | 'psikometrik' | 'pbd' | 'jawatankuasa';

interface PbsPbdViewProps {
  subView: PbsSubView;
  onChangeSubView: (view: PbsSubView) => void;
  onSelectStaff: (staff: StaffMember) => void;
}

type PbsComponentKey = Exclude<PbsSubView, 'jawatankuasa'>;

interface PbsComponentMeta {
  componentType: PbsComponentType;
  title: string;
  badge: string;
  description: string;
  coordinatorLabel: string;
  coordinators: string[];
  moeisModuleLabel: string;
  urlKey: keyof MoeisUrlConfig;
  highlights: string[];
}

const DEFAULT_COMPONENT_META: Record<PbsComponentKey, PbsComponentMeta> = {
  segak: {
    componentType: 'SEGAK',
    title: 'SEGAK (Standard Kecergasan Fizikal Kebangsaan)',
    badge: 'Komponen Bukan Akademik · PAJSK / Kecergasan Fizikal',
    description:
      'Pelaksanaan ujian SEGAK & BMI (Penggal 1 dan Penggal 2) bagi Tingkatan 1 hingga Tingkatan 5 serta pengisian skor terus melalui Modul Pentaksiran Aplikasi MOEIS / idMe KPM.',
    coordinatorLabel: 'Penyelaras SEGAK',
    coordinators: ['En. Nur Hidayat Shafia', 'En. Saimizi Othman'],
    moeisModuleLabel: 'Aplikasi MOEIS · Modul SEGAK (idMe / SPPB)',
    urlKey: 'segakUrl',
    highlights: [
      'Ujian Naik Turun Bangku, Tekan Tubi, Ringkuk Tubi Separa, Jangkauan Melunjur & BMI',
      'Pelaksanaan dua kali setahun (Penggal 1: Mac & Penggal 2: Ogos)',
      'Pengisian skor dan pengesahan data murid dalam aplikasi MOEIS / idMe KPM',
    ],
  },
  psikometrik: {
    componentType: 'Psikometrik',
    title: 'Pentaksiran Psikometrik (PPsi)',
    badge: 'Komponen Bukan Akademik · Unit Bimbingan & Kaunseling',
    description:
      'Pengurusan ujian psikometrik murid (Inventori Minat Kerjaya, Kecerdasan Pelbagai & Tret Personaliti) serta semakan dan pelaporan melalui Aplikasi MOEIS / idMe KPM.',
    coordinatorLabel: 'Penyelaras Psikometrik (UBK)',
    coordinators: [
      'Pn. Siti Zaharah Senik',
      'En. Mohd Nor Afizi Mohamad',
      'Pn. Elmerrillia Casuarina Mohd Subal',
    ],
    moeisModuleLabel: 'Aplikasi MOEIS · Modul Psikometrik / PPsi (idMe / SPPB)',
    urlKey: 'psikometrikUrl',
    highlights: [
      'Inventori Kecerdasan Pelbagai (IKP) & Inventori Minat Kerjaya (IMK) Tingkatan 1 & 3',
      'Inventori Tret Personaliti (ITP) dan pentaksiran kerjaya Tingkatan 4 & 5',
      'Perekodan, analisis profil murid dan muat turun pelaporan dalam aplikasi MOEIS',
    ],
  },
  pbd: {
    componentType: 'PBD / PBS',
    title: 'Pentaksiran Bilik Darjah (PBD) & PBS Akademik',
    badge: 'Komponen Akademik · Pengisian Tahap Penguasaan (TP)',
    description:
      'Penyelarasan Pementoran, Pemantauan, Pengesanan, Penyelarasan (4P) dan pengisian Tahap Penguasaan (TP) PBD murid secara berterusan melalui Aplikasi MOEIS / idMe KPM.',
    coordinatorLabel: 'Setiausaha PBD & PBS',
    coordinators: ['Pn. Nor Azean Aziz', 'Pn. Wan Nasihah Wan Ahmad'],
    moeisModuleLabel: 'Aplikasi MOEIS · Modul PBD / SPPB (idMe)',
    urlKey: 'pbdUrl',
    highlights: [
      'Pengisian Tahap Penguasaan (TP1–TP6) pertengahan tahun dan akhir sesi akademik',
      'Penjaminan Kualiti 4P oleh GKMP Sains & Matematik, Teknik & Vokasional, Kemanusiaan dan Bahasa',
      'Penjanaan pelaporan PBD murid & ibu bapa melalui portal rasmi MOEIS / idMe',
    ],
  },
};

export const PbsPbdView: React.FC<PbsPbdViewProps> = ({
  subView,
  onChangeSubView,
  onSelectStaff,
}) => {
  const [kurikulumCommittees] = useEditableSlice('committees_kurikulum', KURIKULUM_COMMITTEES);
  const committee = useMemo(
    () => kurikulumCommittees.find((c) => c.id === 'pbs-pbd'),
    [kurikulumCommittees]
  );

  const [componentMeta, setComponentMeta, resetComponentMeta, isComponentMetaCustom] =
    useEditableSlice<Record<PbsComponentKey, PbsComponentMeta>>(
      'pbs_component_meta',
      DEFAULT_COMPONENT_META
    );

  // Inline metadata edit state
  const [editingMeta, setEditingMeta] = useState(false);
  const [metaTitle, setMetaTitle] = useState('');
  const [metaBadge, setMetaBadge] = useState('');
  const [metaDesc, setMetaDesc] = useState('');
  const [metaCoordLabel, setMetaCoordLabel] = useState('');
  const [metaCoordsText, setMetaCoordsText] = useState('');
  const [metaHighlightsText, setMetaHighlightsText] = useState('');

  // MOEIS URL config state
  const [moeisUrls, setMoeisUrls] = useState<MoeisUrlConfig>(() => loadMoeisUrls());
  const [editingUrl, setEditingUrl] = useState(false);
  const [urlEditInput, setUrlEditInput] = useState('');
  const [urlEditError, setUrlEditError] = useState('');

  // Files state
  const [entries, setEntries] = useState<PbsFileEntry[]>(() => loadPbsEntries());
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
    entry?: PbsFileEntry;
  } | null>(null);

  // Form state
  const [title, setTitle] = useState('');
  const [tingkatan, setTingkatan] = useState('Semua Tingkatan');
  const [tahun, setTahun] = useState('2026');
  const [linkType, setLinkType] = useState<'url' | 'file'>('url');
  const [urlInput, setUrlInput] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [catatan, setCatatan] = useState('');
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setEditingUrl(false);
    setEditingMeta(false);
    setFormOpen(false);
    setEditingEntryId(null);
    setQuery('');
    setConfirmDeleteId(null);
  }, [subView]);

  useEffect(() => {
    return () => {
      if (previewState?.blobUrl) URL.revokeObjectURL(previewState.blobUrl);
    };
  }, [previewState]);

  const activeMeta = subView !== 'jawatankuasa' ? componentMeta[subView] : null;
  const activeMoeisUrl = activeMeta ? moeisUrls[activeMeta.urlKey] : DEFAULT_MOEIS_APP_URL;

  const openEditMeta = () => {
    if (!activeMeta) return;
    setMetaTitle(activeMeta.title);
    setMetaBadge(activeMeta.badge);
    setMetaDesc(activeMeta.description);
    setMetaCoordLabel(activeMeta.coordinatorLabel);
    setMetaCoordsText(activeMeta.coordinators.join('\n'));
    setMetaHighlightsText(activeMeta.highlights.join('\n'));
    setEditingMeta(true);
  };

  const saveEditMeta = (e: React.FormEvent) => {
    e.preventDefault();
    if (subView === 'jawatankuasa') return;
    const current = componentMeta[subView];
    const coords = metaCoordsText
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean);
    const highlights = metaHighlightsText
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean);
    setComponentMeta({
      ...componentMeta,
      [subView]: {
        ...current,
        title: metaTitle.trim() || current.title,
        badge: metaBadge.trim() || current.badge,
        description: metaDesc.trim() || current.description,
        coordinatorLabel: metaCoordLabel.trim() || current.coordinatorLabel,
        coordinators: coords.length > 0 ? coords : current.coordinators,
        highlights: highlights.length > 0 ? highlights : current.highlights,
      },
    });
    setEditingMeta(false);
  };

  const handleSaveMoeisUrl = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeMeta) return;
    setUrlEditError('');
    if (!isSafeHttpUrl(urlEditInput)) {
      setUrlEditError('Sila masukkan pautan URL yang sah bermula dengan https:// atau http://.');
      return;
    }
    const updated: MoeisUrlConfig = {
      ...moeisUrls,
      [activeMeta.urlKey]: urlEditInput.trim(),
    };
    setMoeisUrls(updated);
    saveMoeisUrls(updated);
    setEditingUrl(false);
  };

  const handleResetMoeisUrl = () => {
    if (!activeMeta) return;
    const updated: MoeisUrlConfig = {
      ...moeisUrls,
      [activeMeta.urlKey]: DEFAULT_MOEIS_APP_URL,
    };
    setMoeisUrls(updated);
    saveMoeisUrls(updated);
    setUrlEditInput(DEFAULT_MOEIS_APP_URL);
    setUrlEditError('');
    setEditingUrl(false);
  };

  const handleViewMoeisPortal = (url: string, label: string) => {
    const { embedUrl, isGoogleWorkspace } = toEmbeddableUrl(url);
    setPreviewState({
      title: label,
      subtitle: 'Kementerian Pendidikan Malaysia (KPM) · MOEIS / idMe',
      mode: 'external-url',
      embedUrl,
      externalUrl: url,
      isGoogleWorkspace,
    });
  };

  const resetForm = () => {
    setEditingEntryId(null);
    setTitle('');
    setTingkatan('Semua Tingkatan');
    setTahun('2026');
    setLinkType('url');
    setUrlInput('');
    setSelectedFile(null);
    setCatatan('');
    setFormError('');
  };

  const openEditForm = (entry: PbsFileEntry) => {
    setEditingEntryId(entry.id);
    setTitle(entry.title);
    setTingkatan(entry.tingkatan);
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
    if (!activeMeta) return;
    setFormError('');

    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setFormError('Sila masukkan tajuk rekod atau dokumen.');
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
      setFormError('Sila pilih fail dari peranti anda.');
      return;
    }

    setSaving(true);
    try {
      const id = existing
        ? existing.id
        : `pbs-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

      if (linkType === 'file' && selectedFile) {
        await savePbsFileBlob(id, selectedFile);
      } else if (existing && existing.linkType === 'file' && linkType === 'url') {
        await deletePbsFileBlob(id).catch(() => undefined);
      }

      const nextEntry: PbsFileEntry = {
        id,
        component: existing ? existing.component : activeMeta.componentType,
        title: cleanTitle,
        tingkatan,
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
      savePbsEntries(updated);
      setFormOpen(false);
      resetForm();
    } catch {
      setFormError('Gagal menyimpan dokumen. Sila cuba lagi.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (entry: PbsFileEntry) => {
    if (entry.linkType === 'file') {
      await deletePbsFileBlob(entry.id).catch(() => undefined);
    }
    const updated = entries.filter((item) => item.id !== entry.id);
    setEntries(updated);
    savePbsEntries(updated);
    setConfirmDeleteId(null);
  };

  const handleViewEntry = async (entry: PbsFileEntry) => {
    if (previewState?.blobUrl) URL.revokeObjectURL(previewState.blobUrl);

    if (entry.linkType === 'url' && entry.url) {
      const { embedUrl, isGoogleWorkspace } = toEmbeddableUrl(entry.url);
      setPreviewState({
        title: entry.title,
        subtitle: `${entry.component} · ${entry.tingkatan} · Tahun ${entry.tahun}`,
        mode: 'external-url',
        embedUrl,
        externalUrl: entry.url,
        isGoogleWorkspace,
        entry,
      });
      return;
    }

    const blob = await getPbsFileBlob(entry.id);
    if (!blob) return;
    const mime = entry.fileMime || blob.type || '';

    if (mime === 'application/pdf' || mime.startsWith('image/')) {
      const blobUrl = URL.createObjectURL(blob);
      setPreviewState({
        title: entry.title,
        subtitle: `${entry.component} · ${entry.tingkatan} · Tahun ${entry.tahun}`,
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
        subtitle: `${entry.component} · ${entry.tingkatan} · Tahun ${entry.tahun}`,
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
      subtitle: `${entry.component} · ${entry.tingkatan} · Tahun ${entry.tahun}`,
      mode: 'office-info',
      blobUrl,
      fileName: entry.fileName,
      entry,
    });
  };

  const handleDownloadStoredFile = async (entry: PbsFileEntry) => {
    const blob = await getPbsFileBlob(entry.id);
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

  const handlePrintEntry = async (entry: PbsFileEntry) => {
    if (entry.linkType === 'file') {
      const blob = await getPbsFileBlob(entry.id);
      if (blob) {
        const mime = entry.fileMime || blob.type || '';
        const status = printBlobDirectly(
          blob,
          mime,
          entry.title,
          `${entry.component} · ${entry.tingkatan} · Tahun ${entry.tahun}`
        );
        if (status === 'printed') return;
      }
    }

    printReferenceSlip({
      heading: `Jawatankuasa PBS / PBD · ${entry.component}`,
      title: entry.title,
      meta: [
        { label: 'Komponen', value: entry.component },
        { label: 'Tingkatan', value: entry.tingkatan },
        { label: 'Tahun', value: entry.tahun },
        ...(entry.fileName ? [{ label: 'Nama Fail', value: entry.fileName }] : []),
      ],
      url: entry.url,
      catatan: entry.catatan,
    });
  };

  const componentCounts = useMemo(() => {
    return {
      segak: entries.filter((e) => e.component === 'SEGAK').length,
      psikometrik: entries.filter((e) => e.component === 'Psikometrik').length,
      pbd: entries.filter((e) => e.component === 'PBD / PBS').length,
    };
  }, [entries]);

  const filteredEntries = useMemo(() => {
    if (!activeMeta) return [];
    const q = query.trim().toLowerCase();
    return entries.filter((item) => {
      if (item.component !== activeMeta.componentType) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.tingkatan.toLowerCase().includes(q) ||
        item.tahun.toLowerCase().includes(q) ||
        (item.fileName?.toLowerCase().includes(q) ?? false) ||
        (item.catatan?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [entries, activeMeta, query]);

  return (
    <div className="space-y-5">
      {/* Header + Sub-menu Switcher */}
      <div className="no-print flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="text-xs font-semibold tracking-wider text-[#C89B2B] uppercase">
            Kurikulum · Unit #4
          </div>
          <h2 className="font-display mt-0.5 text-lg font-bold text-slate-900">
            Jawatankuasa PBS / PBD — SEGAK, Psikometrik & Aplikasi MOEIS
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Pautan rasmi ke Aplikasi MOEIS (idMe / SPPB), pengurusan SEGAK, Pentaksiran Psikometrik dan PBD
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 rounded-lg bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => onChangeSubView('segak')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              subView === 'segak'
                ? 'bg-[#0F2547] text-white'
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            <Activity className="h-3.5 w-3.5" />
            <span>SEGAK ({componentCounts.segak})</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeSubView('psikometrik')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              subView === 'psikometrik'
                ? 'bg-[#0F2547] text-white'
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            <Brain className="h-3.5 w-3.5" />
            <span>Psikometrik ({componentCounts.psikometrik})</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeSubView('pbd')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              subView === 'pbd'
                ? 'bg-[#0F2547] text-white'
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            <ClipboardCheck className="h-3.5 w-3.5" />
            <span>PBD / PBS ({componentCounts.pbd})</span>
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
        </div>
      </div>

      {/* Sub-views: SEGAK, Psikometrik, or PBD/PBS */}
      {activeMeta && (
        <div className="space-y-5">
          {/* App MOEIS Hero Link Card */}
          <div className="no-print rounded-xl border border-slate-200 bg-[#0F2547] p-6 text-white">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-2xl">
                <div className="text-xs font-semibold tracking-wider text-[#E5C158] uppercase">
                  {activeMeta.badge}
                </div>
                <h3 className="font-display mt-1 text-xl font-bold text-white">
                  {activeMeta.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                  {activeMeta.description}
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-300">
                  <span className="font-semibold text-white">{activeMeta.moeisModuleLabel}:</span>
                  <span className="font-mono text-[#E5C158]">{activeMoeisUrl}</span>
                  <button
                    type="button"
                    onClick={() => {
                      setUrlEditInput(activeMoeisUrl);
                      setUrlEditError('');
                      setEditingUrl((prev) => !prev);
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
                  onClick={() => handleViewMoeisPortal(activeMoeisUrl, activeMeta.moeisModuleLabel)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-white/20"
                >
                  <Eye className="h-4 w-4 text-[#E5C158]" />
                  <span>View App MOEIS</span>
                </button>
                <a
                  href={activeMoeisUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#C89B2B] px-5 py-2.5 text-xs font-bold text-[#0B1930] transition-colors hover:bg-[#E5C158]"
                >
                  <span>Buka Aplikasi MOEIS (idMe)</span>
                  <ExternalLink className="h-4 w-4" />
                </a>
              </div>
            </div>

            {/* Quick MOEIS ecosystem links */}
            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-white/10 pt-3.5 text-xs">
              <span className="text-slate-300">Pautan Pantas MOEIS KPM:</span>
              <a
                href={DEFAULT_MOEIS_APP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-md bg-white/10 px-2.5 py-1 font-medium text-white hover:bg-white/20"
              >
                <span>idMe / SPPB MOEIS</span>
                <ExternalLink className="h-3 w-3 text-[#E5C158]" />
              </a>
              <a
                href={DEFAULT_MOEIS_PELAJAR_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-md bg-white/10 px-2.5 py-1 font-medium text-white hover:bg-white/20"
              >
                <span>MOEIS - Pelajar (moeispel)</span>
                <ExternalLink className="h-3 w-3 text-[#E5C158]" />
              </a>
              <a
                href={DEFAULT_MOEIS_PORTAL_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-md bg-white/10 px-2.5 py-1 font-medium text-white hover:bg-white/20"
              >
                <span>Portal Sokongan MOEIS</span>
                <ExternalLink className="h-3 w-3 text-[#E5C158]" />
              </a>
            </div>

            {editingUrl && (
              <form
                onSubmit={handleSaveMoeisUrl}
                className="mt-4 rounded-lg border border-white/15 bg-white/8 p-4"
              >
                <label className="block text-xs font-semibold text-slate-200">
                  Kemaskini Pautan Aplikasi MOEIS bagi {activeMeta.componentType}
                </label>
                <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                  <input
                    type="url"
                    value={urlEditInput}
                    onChange={(e) => setUrlEditInput(e.target.value)}
                    placeholder="https://idme.moe.gov.my"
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
                      onClick={handleResetMoeisUrl}
                      className="inline-flex h-9 items-center gap-1 rounded-lg border border-white/20 px-3 text-xs font-semibold text-white hover:bg-white/10"
                      title="Set semula ke idme.moe.gov.my"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Asal</span>
                    </button>
                  </div>
                </div>
                {urlEditError && (
                  <p className="mt-1.5 text-xs text-amber-300">{urlEditError}</p>
                )}
              </form>
            )}
          </div>

          {/* Coordinator & Scope Strip */}
          {editingMeta ? (
            <form
              onSubmit={saveEditMeta}
              className="no-print space-y-4 rounded-xl border border-[#0F2547]/30 bg-white p-5"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <h4 className="font-display text-sm font-bold text-slate-900">
                    Edit Maklumat {activeMeta.componentType} & Penyelaras
                  </h4>
                  <p className="text-xs text-slate-500">
                    Kemaskini tajuk, penerangan, nama penyelaras dan skop pelaksanaan
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingMeta(false)}
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  aria-label="Tutup edit maklumat"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Tajuk</label>
                  <input
                    type="text"
                    value={metaTitle}
                    onChange={(e) => setMetaTitle(e.target.value)}
                    className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-[#0F2547] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Label / Sub-kategori</label>
                  <input
                    type="text"
                    value={metaBadge}
                    onChange={(e) => setMetaBadge(e.target.value)}
                    className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-[#0F2547] focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700">Penerangan</label>
                  <textarea
                    rows={2}
                    value={metaDesc}
                    onChange={(e) => setMetaDesc(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Label Penyelaras
                  </label>
                  <input
                    type="text"
                    value={metaCoordLabel}
                    onChange={(e) => setMetaCoordLabel(e.target.value)}
                    className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-3 text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
                  />
                  <label className="mt-3 block text-xs font-semibold text-slate-700">
                    Senarai Penyelaras (satu nama setiap baris)
                  </label>
                  <textarea
                    rows={3}
                    value={metaCoordsText}
                    onChange={(e) => setMetaCoordsText(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Skop Pelaksanaan & Pengisian (satu perkara setiap baris)
                  </label>
                  <textarea
                    rows={6}
                    value={metaHighlightsText}
                    onChange={(e) => setMetaHighlightsText(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => setEditingMeta(false)}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 rounded-lg bg-[#0F2547] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#163464]"
                >
                  <Check className="h-3.5 w-3.5" />
                  <span>Simpan Perubahan</span>
                </button>
              </div>
            </form>
          ) : (
            <div className="no-print grid grid-cols-1 gap-4 lg:grid-cols-12">
              <div className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-5">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                    {activeMeta.coordinatorLabel}
                  </div>
                  <div className="flex items-center gap-1.5">
                    {isComponentMetaCustom && (
                      <button
                        type="button"
                        onClick={resetComponentMeta}
                        className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-600 hover:bg-slate-50"
                        title="Set semula maklumat ke data asal"
                      >
                        <RotateCcw className="h-3 w-3" />
                        <span>Asal</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={openEditMeta}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-700 hover:border-[#0F2547] hover:bg-slate-50"
                    >
                      <Pencil className="h-3 w-3 text-[#C89B2B]" />
                      <span>Edit</span>
                    </button>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {activeMeta.coordinators.map((name) => {
                    const staff = findStaffByText(name);
                    if (staff) {
                      return (
                        <button
                          key={name}
                          type="button"
                          onClick={() => onSelectStaff(staff)}
                          className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-3 py-1.5 text-left text-xs font-semibold text-slate-800 hover:border-[#0F2547] hover:text-[#0F2547]"
                        >
                          <UserCheck className="h-3.5 w-3.5 shrink-0 text-[#C89B2B]" />
                          <span>{name}</span>
                        </button>
                      );
                    }
                    return (
                      <span
                        key={name}
                        className="inline-flex items-center rounded-md bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700"
                      >
                        {name}
                      </span>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-7">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                    Skop Pelaksanaan & Pengisian MOEIS
                  </div>
                  <button
                    type="button"
                    onClick={openEditMeta}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-700 hover:border-[#0F2547] hover:bg-slate-50"
                  >
                    <Pencil className="h-3 w-3 text-[#C89B2B]" />
                    <span>Edit</span>
                  </button>
                </div>
                <ul className="mt-2.5 space-y-1.5">
                  {activeMeta.highlights.map((h, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs text-slate-700">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0F2547]" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {/* Action & Filter Bar for Rekod / Fail */}
          <div className="no-print flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:w-80">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={`Cari rekod atau fail ${activeMeta.componentType}...`}
                className="h-9 w-full rounded-lg border border-slate-200 bg-white pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F2547] focus:outline-none"
              />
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
                <span>Tambah Rekod / Fail {activeMeta.componentType}</span>
              </button>
            </div>
          </div>

          {/* Add File Form */}
          {formOpen && (
            <form
              onSubmit={handleSaveEntry}
              className="no-print rounded-xl border border-[#0F2547]/30 bg-white p-5"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <h3 className="font-display text-base font-bold text-slate-900">
                    {editingEntryId
                      ? `Kemaskini Rekod / Fail ${activeMeta.componentType}`
                      : `Tambah Pautan atau Muat Naik Fail ${activeMeta.componentType}`}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Simpan laporan, panduan atau analisis {activeMeta.componentType} untuk rujukan guru & pentadbir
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
                    Tajuk Rekod / Fail
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder={`cth: Analisis ${activeMeta.componentType} Penggal 1 2026`}
                    className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-[#0F2547] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">Tingkatan</label>
                  <select
                    value={tingkatan}
                    onChange={(e) => setTingkatan(e.target.value)}
                    className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
                  >
                    <option value="Semua Tingkatan">Semua Tingkatan</option>
                    <option value="Tingkatan 1">Tingkatan 1</option>
                    <option value="Tingkatan 2">Tingkatan 2</option>
                    <option value="Tingkatan 3">Tingkatan 3</option>
                    <option value="Tingkatan 4">Tingkatan 4</option>
                    <option value="Tingkatan 5">Tingkatan 5</option>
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
                    <span>Pautan URL / Google Drive</span>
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
                    <span>Muat Naik Fail (PDF / Excel / Word)</span>
                  </button>
                </div>

                {linkType === 'url' ? (
                  <div key="pbs-link-url">
                    <label className="block text-xs font-semibold text-slate-700">
                      Pautan Fail (URL)
                    </label>
                    <input
                      key="pbs-link-url-input"
                      type="url"
                      value={urlInput ?? ''}
                      onChange={(e) => setUrlInput(e.target.value)}
                      placeholder="https://drive.google.com/... atau pautan laporan MOEIS"
                      className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-3 font-mono text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
                    />
                  </div>
                ) : (
                  <div key="pbs-link-file">
                    <label className="block text-xs font-semibold text-slate-700">
                      Pilih Fail dari Peranti
                    </label>
                    <input
                      key="pbs-link-file-input"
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
                    placeholder="cth: Data disahkan dan dimuat naik dalam aplikasi MOEIS"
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
                  {saving ? 'Menyimpan...' : editingEntryId ? 'Simpan Perubahan' : 'Simpan Fail'}
                </button>
              </div>
            </form>
          )}

          {/* Files Table */}
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            {filteredEntries.length === 0 ? (
              <div className="flex flex-col items-center justify-center px-6 py-10 text-center">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
                  <FolderOpen className="h-5 w-5" />
                </div>
                <h3 className="font-display mt-3 text-sm font-bold text-slate-900">
                  Belum ada fail {activeMeta.componentType} tambahan dipautkan
                </h3>
                <p className="mt-1 max-w-md text-xs leading-relaxed text-slate-500">
                  Klik &ldquo;Buka Aplikasi MOEIS (idMe)&rdquo; di atas untuk pengisian skor terus dalam sistem KPM, atau klik &ldquo;Tambah Rekod / Fail&rdquo; untuk menyimpan laporan {activeMeta.componentType}.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold tracking-wider text-slate-500 uppercase">
                    <tr>
                      <th className="px-4 py-3">Tajuk & Catatan</th>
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
                        <td className="px-4 py-3 text-xs text-slate-700 tabular-nums whitespace-nowrap">
                          {item.tingkatan} · {item.tahun}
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
                            >
                              <Eye className="h-3.5 w-3.5 text-[#C89B2B]" />
                              <span>View</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => handlePrintEntry(item)}
                              className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-slate-300 hover:bg-slate-50"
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
                              title="Edit maklumat rekod"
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

      {/* Sub-view 4: Jawatankuasa PBS / PBD */}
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
                onClick={() => onChangeSubView('segak')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F2547] px-3 py-2 text-xs font-semibold text-white hover:bg-[#163464]"
              >
                <span>SEGAK (MOEIS)</span>
                <ArrowRight className="h-3.5 w-3.5 text-[#E5C158]" />
              </button>
              <button
                type="button"
                onClick={() => onChangeSubView('psikometrik')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F2547] px-3 py-2 text-xs font-semibold text-white hover:bg-[#163464]"
              >
                <span>Psikometrik (MOEIS)</span>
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
                    : 'Portal rasmi KPM (idMe / MOEIS) lazimnya memerlukan log masuk dalam tab baharu kerana polisi keselamatan pelayar. Klik "Buka di Tab Baharu" untuk akses penuh.'}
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
