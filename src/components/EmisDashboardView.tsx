import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  BedDouble,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  Download,
  ExternalLink,
  Eye,
  FileCheck2,
  FileText,
  GraduationCap,
  Layers,
  Pencil,
  Plus,
  Printer,
  RotateCcw,
  ShieldCheck,
  Trash2,
  Upload,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { ENROLMEN_MURID } from '../data/hemData';
import { PENTADBIRAN_COMMITTEES } from '../data/pentadbiranData';
import { SCHOOL_INFO } from '../data/schoolInfo';
import { AKP_LIST, GURU_LIST, SISTEM_RUMAH_LIST } from '../data/staffData';
import { StaffMember } from '../data/types';
import { useEditableSlice } from '../utils/editableDataStore';
import {
  DEFAULT_EMIS_DOCUMENTS,
  deleteEmisFileBlob,
  dismissDefaultEmisDoc,
  EMIS_VERIFICATION_RECORD,
  EmisDocumentEntry,
  EmisPhysicalMetrics,
  getEmisFileBlob,
  loadEmisDocuments,
  loadEmisMetrics,
  saveEmisDocuments,
  saveEmisFileBlob,
  saveEmisMetrics,
} from '../utils/emisStore';
import { formatFileSize, isSafeHttpUrl } from '../utils/examFileStore';
import {
  printBlobDirectly,
  printHtmlInHiddenIframe,
  printReferenceSlip,
  toEmbeddableUrl,
} from '../utils/filePreviewPrint';
import { findStaffByText } from '../utils/staffLookup';

interface EmisDashboardViewProps {
  onSelectStaff: (staff: StaffMember) => void;
  onBackToCommittee: () => void;
}

export const EmisDashboardView: React.FC<EmisDashboardViewProps> = ({
  onSelectStaff,
  onBackToCommittee,
}) => {
  const [enrolmenList] = useEditableSlice('enrolmen_murid', ENROLMEN_MURID);
  const [guruList] = useEditableSlice('staff_guru', GURU_LIST);
  const [akpList] = useEditableSlice('staff_akp', AKP_LIST);
  const [pelanSusunanKelas] = useEditableSlice(
    'pelan_susunan_kelas',
    SCHOOL_INFO.pelanSusunanKelas
  );
  const [sistemRumahList] = useEditableSlice('sistem_rumah', SISTEM_RUMAH_LIST);
  const [pentadbiranCommittees] = useEditableSlice(
    'committees_pentadbiran',
    PENTADBIRAN_COMMITTEES
  );
  const [verification, setVerification, resetVerification, isVerifCustom] = useEditableSlice(
    'emis_verification_record',
    EMIS_VERIFICATION_RECORD
  );

  const committee = useMemo(
    () => pentadbiranCommittees.find((c) => c.id === 'pembangunan-fizikal'),
    [pentadbiranCommittees]
  );

  const [editingVerif, setEditingVerif] = useState(false);
  const [verifDraft, setVerifDraft] = useState(verification);

  const [metrics, setMetrics] = useState<EmisPhysicalMetrics>(() => loadEmisMetrics());
  const [editingMetrics, setEditingMetrics] = useState(false);
  const [draftMetrics, setDraftMetrics] = useState<EmisPhysicalMetrics>(metrics);

  const [docs, setDocs] = useState<EmisDocumentEntry[]>(() => loadEmisDocuments());
  const [uploadOpen, setUploadOpen] = useState(false);
  const [editingDocId, setEditingDocId] = useState<string | null>(null);
  const [docTitle, setDocTitle] = useState('');
  const [docDesc, setDocDesc] = useState('');
  const [docSourceType, setDocSourceType] = useState<'asset' | 'file' | 'url'>('file');
  const [docFile, setDocFile] = useState<File | null>(null);
  const [docUrl, setDocUrl] = useState('');
  const [docError, setDocError] = useState('');
  const [savingDoc, setSavingDoc] = useState(false);

  const [previewState, setPreviewState] = useState<{
    doc: EmisDocumentEntry;
    mode: 'image-asset' | 'blob-url' | 'text' | 'office-info' | 'external-url';
    blobUrl?: string;
    textContent?: string;
    embedUrl?: string;
  } | null>(null);

  useEffect(() => {
    return () => {
      if (previewState?.blobUrl) URL.revokeObjectURL(previewState.blobUrl);
    };
  }, [previewState]);

  const enrolmentSummary = useMemo(() => {
    const total = enrolmenList.reduce((s, r) => s + r.jumlah, 0);
    const lelaki = enrolmenList.reduce((s, r) => s + r.lelaki, 0);
    const perempuan = enrolmenList.reduce((s, r) => s + r.perempuan, 0);
    const byTingkatan = [1, 2, 3, 4, 5].map((t) => {
      const rows = enrolmenList.filter((r) => r.tingkatan === t);
      return {
        tingkatan: t,
        kelas: rows.length,
        jumlah: rows.reduce((s, r) => s + r.jumlah, 0),
        lelaki: rows.reduce((s, r) => s + r.lelaki, 0),
        perempuan: rows.reduce((s, r) => s + r.perempuan, 0),
      };
    });
    return { total, lelaki, perempuan, kelasCount: enrolmenList.length, byTingkatan };
  }, [enrolmenList]);

  const roomStats = useMemo(() => {
    let totalRuang = 0;
    let totalBilikDarjah = 0;
    let totalMakmalBengkel = 0;
    let totalBilikKhasSokongan = 0;

    const blokBreakdown = pelanSusunanKelas.map((blok) => {
      const allRooms = blok.aras.flatMap((a) => a.bilik);
      const kelas = allRooms.filter((r) => /^[1-5][A-Z]{2}$/.test(r)).length;
      const makmal = allRooms.filter((r) => /makmal|bengkel/i.test(r)).length;
      const lain = allRooms.length - kelas - makmal;

      totalRuang += allRooms.length;
      totalBilikDarjah += kelas;
      totalMakmalBengkel += makmal;
      totalBilikKhasSokongan += lain;

      return {
        blok: blok.blok,
        arasCount: blok.aras.length,
        total: allRooms.length,
        kelas,
        makmal,
        lain,
      };
    });

    return {
      blokCount: pelanSusunanKelas.length,
      totalRuang,
      totalBilikDarjah,
      totalMakmalBengkel,
      totalBilikKhasSokongan,
      blokBreakdown,
    };
  }, [pelanSusunanKelas]);

  const asramaStats = useMemo(() => {
    const houses = sistemRumahList.map((r) => ({
      id: r.id,
      nama: r.nama,
      warna: r.warna,
      colorHex: r.colorHex,
      kamarCount: new Set((r.mentorKamar ?? []).map((m) => m.kamar)).size,
      mentorCount: r.mentorKamar?.length ?? r.guru.length,
    }));
    const totalKamar = houses.reduce((s, h) => s + h.kamarCount, 0);
    return { houses, totalKamar };
  }, [sistemRumahList]);

  const penyediaStaff = findStaffByText(verification.disediakanOleh);
  const pengesahStaff = findStaffByText(verification.disahkanOleh);

  const handleSaveMetrics = (e: React.FormEvent) => {
    e.preventDefault();
    const updated: EmisPhysicalMetrics = {
      ...draftMetrics,
      updatedAt: new Date().toLocaleString('ms-MY'),
    };
    setMetrics(updated);
    saveEmisMetrics(updated);
    setEditingMetrics(false);
  };

  const resetDocForm = () => {
    setEditingDocId(null);
    setDocTitle('');
    setDocDesc('');
    setDocSourceType('file');
    setDocFile(null);
    setDocUrl('');
    setDocError('');
  };

  const openEditDocForm = (doc: EmisDocumentEntry) => {
    setEditingDocId(doc.id);
    setDocTitle(doc.title);
    setDocDesc(doc.description);
    setDocSourceType(doc.sourceType);
    setDocUrl(doc.url ?? '');
    setDocFile(null);
    setDocError('');
    setUploadOpen(true);
  };

  const handleSaveDoc = async (e: React.FormEvent) => {
    e.preventDefault();
    setDocError('');
    const cleanTitle = docTitle.trim();
    if (!cleanTitle) {
      setDocError('Sila masukkan tajuk lampiran EMIS.');
      return;
    }

    if (docSourceType === 'url') {
      if (!isSafeHttpUrl(docUrl)) {
        setDocError('Sila masukkan pautan URL yang sah bermula dengan https:// atau http://.');
        return;
      }
    } else if (docSourceType === 'file' && !docFile && !editingDocId) {
      setDocError('Sila pilih fail lampiran (PDF / Imej) daripada peranti anda.');
      return;
    }

    setSavingDoc(true);
    try {
      if (editingDocId) {
        const existing = docs.find((d) => d.id === editingDocId);
        if (!existing) return;

        if (docSourceType === 'file' && docFile) {
          await saveEmisFileBlob(editingDocId, docFile);
        }

        const updatedDoc: EmisDocumentEntry = {
          ...existing,
          title: cleanTitle,
          description: docDesc.trim() || existing.description,
          sourceType: docSourceType,
          url: docSourceType === 'url' ? docUrl.trim() : existing.url,
          fileName: docSourceType === 'file' && docFile ? docFile.name : existing.fileName,
          fileMime: docSourceType === 'file' && docFile ? docFile.type : existing.fileMime,
          fileSize: docSourceType === 'file' && docFile ? docFile.size : existing.fileSize,
        };

        const updatedList = docs.map((d) => (d.id === editingDocId ? updatedDoc : d));
        setDocs(updatedList);
        saveEmisDocuments(updatedList);
      } else {
        const id = `emis-doc-${Date.now()}`;
        const newEntry: EmisDocumentEntry = {
          id,
          title: cleanTitle,
          description:
            docDesc.trim() || 'Lampiran Maklumat Sekolah (EMIS) SM Sains Machang.',
          sourceType: docSourceType === 'asset' ? 'file' : docSourceType,
          url: docSourceType === 'url' ? docUrl.trim() : undefined,
          fileName: docSourceType === 'file' && docFile ? docFile.name : undefined,
          fileMime: docSourceType === 'file' && docFile ? docFile.type : undefined,
          fileSize: docSourceType === 'file' && docFile ? docFile.size : undefined,
          createdAt: new Date().toISOString(),
        };

        if (docSourceType === 'file' && docFile) {
          await saveEmisFileBlob(id, docFile);
        }

        const updated = [newEntry, ...docs];
        setDocs(updated);
        saveEmisDocuments(updated);
      }

      resetDocForm();
      setUploadOpen(false);
    } catch {
      setDocError('Gagal menyimpan lampiran EMIS. Sila cuba lagi.');
    } finally {
      setSavingDoc(false);
    }
  };

  const handleDeleteDoc = async (doc: EmisDocumentEntry) => {
    if (doc.sourceType === 'file') {
      await deleteEmisFileBlob(doc.id).catch(() => undefined);
    }
    dismissDefaultEmisDoc(doc.id);
    const updated = docs.filter((d) => d.id !== doc.id);
    setDocs(updated);
    saveEmisDocuments(updated);
  };

  const handleViewDoc = async (doc: EmisDocumentEntry) => {
    if (previewState?.blobUrl) URL.revokeObjectURL(previewState.blobUrl);

    if (doc.sourceType === 'asset' && doc.assetPath) {
      setPreviewState({ doc, mode: 'image-asset' });
      return;
    }

    if (doc.sourceType === 'url' && doc.url) {
      const { embedUrl } = toEmbeddableUrl(doc.url);
      setPreviewState({ doc, mode: 'external-url', embedUrl });
      return;
    }

    const blob = await getEmisFileBlob(doc.id);
    if (!blob) return;
    const mime = doc.fileMime || blob.type || '';
    if (mime === 'application/pdf' || mime.startsWith('image/')) {
      setPreviewState({ doc, mode: 'blob-url', blobUrl: URL.createObjectURL(blob) });
      return;
    }
    if (mime.startsWith('text/')) {
      setPreviewState({ doc, mode: 'text', textContent: await blob.text() });
      return;
    }
    setPreviewState({ doc, mode: 'office-info', blobUrl: URL.createObjectURL(blob) });
  };

  const handlePrintDoc = async (doc: EmisDocumentEntry) => {
    if (doc.sourceType === 'asset' && doc.assetPath) {
      const html = `<!doctype html><html><head><meta charset="utf-8" /><title>${doc.title}</title>
      <style>body{margin:24px;font-family:system-ui,sans-serif;}h1{font-size:15px;margin:0 0 8px;}img{max-width:100%;height:auto;border:1px solid #cbd5e1;}</style>
      </head><body><h1>${doc.title}</h1><img src="${doc.assetPath}" alt="${doc.title}" /></body></html>`;
      printHtmlInHiddenIframe(html);
      return;
    }
    if (doc.sourceType === 'file') {
      const blob = await getEmisFileBlob(doc.id);
      if (blob) {
        const res = printBlobDirectly(
          blob,
          doc.fileMime || blob.type || '',
          doc.title,
          doc.description
        );
        if (res === 'printed') return;
      }
    }
    printReferenceSlip({
      heading: 'Jawatankuasa Pembangunan Fizikal Sekolah · Lampiran EMIS',
      title: doc.title,
      meta: [
        { label: 'Keterangan', value: doc.description },
        ...(doc.fileName ? [{ label: 'Nama Fail', value: doc.fileName }] : []),
      ],
      url: doc.url,
    });
  };

  const handleDownloadDoc = async (doc: EmisDocumentEntry) => {
    if (doc.sourceType === 'asset' && doc.assetPath) {
      const a = document.createElement('a');
      a.href = doc.assetPath;
      a.download = doc.fileName || 'Lampiran_Pengesahan_EMIS.jpg';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      return;
    }
    const blob = await getEmisFileBlob(doc.id);
    if (!blob) return;
    const objUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = objUrl;
    a.download = doc.fileName || `${doc.title}.pdf`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(objUrl), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <section className="rounded-xl border border-slate-200 bg-[#0F2547] p-5 text-white sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onBackToCommittee}
                className="no-print inline-flex items-center gap-1 rounded-md bg-white/10 px-2.5 py-1 text-xs font-semibold text-slate-200 hover:bg-white/20 hover:text-white"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>JK Pembangunan Fizikal (#20)</span>
              </button>
              <span className="text-xs font-semibold tracking-wider text-[#E5C158] uppercase">
                Dashboard Maklumat EMIS Sekolah
              </span>
            </div>
            <h2 className="font-display mt-2 text-xl font-bold text-white sm:text-2xl">
              Rumusan Maklumat Sekolah & Pengesahan Data EMIS
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-300 sm:text-sm">
              Paparan bersepadu status pengesahan data EMIS, profil prasarana fizikal, bilik darjah, makmal, kamar asrama serta perjawatan guru dan AKP {SCHOOL_INFO.name}.
            </p>
          </div>

          <div className="no-print flex flex-wrap items-center gap-2 self-start lg:self-center">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3.5 text-xs font-semibold text-white hover:bg-white/20"
            >
              <Printer className="h-3.5 w-3.5 text-[#E5C158]" />
              <span>Cetak Dashboard</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setDraftMetrics(metrics);
                setEditingMetrics((prev) => !prev);
              }}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#C89B2B] px-3.5 text-xs font-bold text-[#0B1930] hover:bg-[#E5C158]"
            >
              <Pencil className="h-3.5 w-3.5" />
              <span>Kemaskini Data Fizikal EMIS</span>
            </button>
          </div>
        </div>
      </section>

      {/* Notice if Lampiran pages 1-5 haven't been uploaded yet */}
      <div className="flex flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50/70 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
          <div className="text-xs leading-relaxed text-amber-950">
            <span className="font-bold">Nota Lampiran EMIS:</span> Imej yang dilampirkan setakat ini memaparkan{' '}
            <span className="font-semibold">halaman Pengesahan (halaman 6)</span>. Rumusan di bawah menggabungkan rekod pengesahan rasmi tersebut bersama data prasarana, enrolmen dan perjawatan sekolah yang disahkan. Anda boleh memuat naik halaman 1–5 Lampiran EMIS atau mengisi data fizikal tambahan di bawah.
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            resetDocForm();
            setUploadOpen(true);
          }}
          className="no-print inline-flex shrink-0 items-center gap-1.5 self-start rounded-lg bg-amber-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-950 sm:self-center"
        >
          <Upload className="h-3.5 w-3.5" />
          <span>Muat Naik Halaman 1–5</span>
        </button>
      </div>

      {/* KPI Summary Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
              Status Pengesahan EMIS
            </span>
            <ShieldCheck className="h-5 w-5 text-emerald-600" />
          </div>
          <div className="font-display mt-2 text-xl font-bold text-emerald-700">
            DISAHKAN PENGETUA
          </div>
          <div className="mt-1 font-mono text-xs text-slate-600 tabular-nums">
            {verification.tarikhPengesahan}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
              Enrolmen Murid (MOEIS)
            </span>
            <GraduationCap className="h-5 w-5 text-[#0F2547]" />
          </div>
          <div className="font-display mt-2 text-2xl font-bold text-slate-900 tabular-nums">
            {enrolmentSummary.total}{' '}
            <span className="text-sm font-semibold text-slate-500">Murid</span>
          </div>
          <div className="mt-1 text-xs text-slate-600 tabular-nums">
            {enrolmentSummary.lelaki} Lelaki · {enrolmentSummary.perempuan} Perempuan ·{' '}
            {enrolmentSummary.kelasCount} Kelas
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
              Perjawatan Staf Sekolah
            </span>
            <Users className="h-5 w-5 text-[#C89B2B]" />
          </div>
          <div className="font-display mt-2 text-2xl font-bold text-slate-900 tabular-nums">
            {guruList.length + akpList.length}{' '}
            <span className="text-sm font-semibold text-slate-500">Warga</span>
          </div>
          <div className="mt-1 text-xs text-slate-600 tabular-nums">
            {guruList.length} Guru Akademik · {akpList.length} AKP
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
              Ruang Fizikal & Asrama
            </span>
            <Building2 className="h-5 w-5 text-[#0F2547]" />
          </div>
          <div className="font-display mt-2 text-2xl font-bold text-slate-900 tabular-nums">
            {roomStats.totalRuang}{' '}
            <span className="text-sm font-semibold text-slate-500">Bilik</span>{' '}
            <span className="text-slate-300">|</span>{' '}
            {asramaStats.totalKamar}{' '}
            <span className="text-sm font-semibold text-slate-500">Kamar</span>
          </div>
          <div className="mt-1 text-xs text-slate-600 tabular-nums">
            {roomStats.totalBilikDarjah} Bilik Darjah · {roomStats.totalMakmalBengkel} Makmal/Bengkel
          </div>
        </div>
      </div>

      {/* Pengesahan Rasmi EMIS Card */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="rounded-xl border border-slate-200 bg-white p-5 xl:col-span-7">
          <div className="flex flex-col gap-2 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2.5">
              <FileCheck2 className="h-5 w-5 text-[#C89B2B]" />
              <div>
                <h3 className="font-display text-base font-bold text-slate-900">
                  Rekod Pengesahan Maklumat Sekolah (EMIS)
                </h3>
                <p className="text-xs text-slate-500">
                  Butiran rasmi daripada Lampiran Pengesahan Maklumat Sekolah
                </p>
              </div>
            </div>
            <div className="no-print flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setVerifDraft(verification);
                  setEditingVerif((p) => !p);
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-[#0F2547]"
              >
                <Pencil className="h-3 w-3 text-[#C89B2B]" />
                <span>{editingVerif ? 'Batal' : 'Edit'}</span>
              </button>
              <button
                type="button"
                onClick={() => handleViewDoc(docs[0] ?? DEFAULT_EMIS_DOCUMENTS[0])}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-[#0F2547] hover:border-[#0F2547]"
              >
                <Eye className="h-3.5 w-3.5 text-[#C89B2B]" />
                <span>Lihat Lampiran Asal</span>
              </button>
            </div>
          </div>

          {editingVerif ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setVerification(verifDraft);
                setEditingVerif(false);
              }}
              className="no-print mt-4 space-y-3"
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 uppercase">
                    Disediakan Oleh (Guru Data EMIS)
                  </label>
                  <input
                    type="text"
                    value={verifDraft.disediakanOleh}
                    onChange={(e) =>
                      setVerifDraft({ ...verifDraft, disediakanOleh: e.target.value })
                    }
                    className="mt-1 h-8 w-full rounded-lg border border-slate-300 px-2.5 text-xs font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 uppercase">
                    Tarikh Penyediaan
                  </label>
                  <input
                    type="text"
                    value={verifDraft.tarikhPenyediaan}
                    onChange={(e) =>
                      setVerifDraft({ ...verifDraft, tarikhPenyediaan: e.target.value })
                    }
                    className="mt-1 h-8 w-full rounded-lg border border-slate-300 px-2.5 font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 uppercase">
                    Disahkan Oleh (Pengetua)
                  </label>
                  <input
                    type="text"
                    value={verifDraft.disahkanOleh}
                    onChange={(e) =>
                      setVerifDraft({ ...verifDraft, disahkanOleh: e.target.value })
                    }
                    className="mt-1 h-8 w-full rounded-lg border border-slate-300 px-2.5 text-xs font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 uppercase">
                    Tarikh Pengesahan
                  </label>
                  <input
                    type="text"
                    value={verifDraft.tarikhPengesahan}
                    onChange={(e) =>
                      setVerifDraft({ ...verifDraft, tarikhPengesahan: e.target.value })
                    }
                    className="mt-1 h-8 w-full rounded-lg border border-slate-300 px-2.5 font-mono text-xs"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-semibold text-slate-600 uppercase">
                    Catatan Pengesah Data
                  </label>
                  <textarea
                    rows={2}
                    value={verifDraft.catatanPengesah}
                    onChange={(e) =>
                      setVerifDraft({ ...verifDraft, catatanPengesah: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                  />
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                {isVerifCustom ? (
                  <button
                    type="button"
                    onClick={() => {
                      resetVerification();
                      setEditingVerif(false);
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Set Semula Asal</span>
                  </button>
                ) : (
                  <span />
                )}
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingVerif(false)}
                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1 rounded-lg bg-[#0F2547] px-3.5 py-1.5 text-xs font-semibold text-white"
                  >
                    <Check className="h-3.5 w-3.5 text-[#E5C158]" />
                    <span>Simpan Rekod</span>
                  </button>
                </div>
              </div>
            </form>
          ) : (
            <>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {/* Disediakan Oleh */}
                <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
                  <div className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                    Disediakan Oleh (Guru Data EMIS)
                  </div>
                  <div className="mt-1.5">
                    {penyediaStaff ? (
                      <button
                        type="button"
                        onClick={() => onSelectStaff(penyediaStaff)}
                        className="inline-flex items-center gap-1.5 text-left text-sm font-bold text-[#0F2547] hover:underline"
                      >
                        <UserCheck className="h-4 w-4 shrink-0 text-[#C89B2B]" />
                        <span>{verification.disediakanOleh.toUpperCase()}</span>
                      </button>
                    ) : (
                      <div className="text-sm font-bold text-slate-900">
                        {verification.disediakanOleh.toUpperCase()}
                      </div>
                    )}
                  </div>
                  <div className="mt-2 inline-flex items-center gap-1.5 font-mono text-xs text-slate-600 tabular-nums">
                    <Calendar className="h-3.5 w-3.5 text-slate-400" />
                    <span>Tarikh Penyediaan: {verification.tarikhPenyediaan}</span>
                  </div>
                </div>

                {/* Disahkan Oleh */}
                <div className="rounded-lg border border-emerald-200 bg-emerald-50/50 p-4">
                  <div className="text-[11px] font-semibold tracking-wider text-emerald-800 uppercase">
                    Pengesahan Pentadbir Sekolah (Pengetua)
                  </div>
                  <div className="mt-1.5">
                    {pengesahStaff ? (
                      <button
                        type="button"
                        onClick={() => onSelectStaff(pengesahStaff)}
                        className="inline-flex items-center gap-1.5 text-left text-sm font-bold text-emerald-950 hover:underline"
                      >
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                        <span>{verification.disahkanOleh.toUpperCase()}</span>
                      </button>
                    ) : (
                      <div className="text-sm font-bold text-emerald-950">
                        {verification.disahkanOleh.toUpperCase()}
                      </div>
                    )}
                  </div>
                  <div className="mt-2 inline-flex items-center gap-1.5 font-mono text-xs text-emerald-900 tabular-nums">
                    <Calendar className="h-3.5 w-3.5 text-emerald-600" />
                    <span>Tarikh Pengesahan: {verification.tarikhPengesahan}</span>
                  </div>
                </div>
              </div>

              <div className="mt-4 rounded-lg border border-slate-200 bg-white p-4">
                <div className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                  Catatan Pengesah Data
                </div>
                <p className="mt-1 text-sm font-medium text-slate-800 italic">
                  “{verification.catatanPengesah}”
                </p>
                <p className="mt-2 text-xs text-slate-500">
                  Akuan Rasmi: Saya mengesahkan data yang disediakan oleh{' '}
                  {verification.disediakanOleh.toUpperCase()} pada{' '}
                  {verification.tarikhPenyediaan} adalah benar.
                </p>
              </div>
            </>
          )}
        </div>

        {/* Editable Data Fizikal EMIS Card (for Pages 1-5) */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 xl:col-span-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900">
                Profil Fizikal & Utiliti EMIS
              </h3>
              <p className="text-xs text-slate-500">
                Maklumat tapak, blok bangunan, kuarters & utiliti
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setDraftMetrics(metrics);
                setEditingMetrics((p) => !p);
              }}
              className="no-print inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Pencil className="h-3 w-3 text-[#C89B2B]" />
              <span>{editingMetrics ? 'Tutup' : 'Edit'}</span>
            </button>
          </div>

          {editingMetrics ? (
            <form onSubmit={handleSaveMetrics} className="mt-4 space-y-3">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 uppercase">
                    Jenis Sekolah
                  </label>
                  <input
                    type="text"
                    value={draftMetrics.jenisSekolah}
                    onChange={(e) =>
                      setDraftMetrics({ ...draftMetrics, jenisSekolah: e.target.value })
                    }
                    className="mt-1 h-8 w-full rounded-lg border border-slate-200 px-2.5 text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 uppercase">
                    Kod Sekolah
                  </label>
                  <input
                    type="text"
                    value={draftMetrics.kodSekolah}
                    onChange={(e) =>
                      setDraftMetrics({ ...draftMetrics, kodSekolah: e.target.value })
                    }
                    placeholder="cth: DEA2188"
                    className="mt-1 h-8 w-full rounded-lg border border-slate-200 px-2.5 text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 uppercase">
                    Keluasan Tanah / Tapak
                  </label>
                  <input
                    type="text"
                    value={draftMetrics.keluasanTanah}
                    onChange={(e) =>
                      setDraftMetrics({ ...draftMetrics, keluasanTanah: e.target.value })
                    }
                    placeholder="cth: 12.5 Ekar / Hektar"
                    className="mt-1 h-8 w-full rounded-lg border border-slate-200 px-2.5 text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 uppercase">
                    Bil. Blok Bangunan (EMIS)
                  </label>
                  <input
                    type="text"
                    value={draftMetrics.bilBlokBangunan}
                    onChange={(e) =>
                      setDraftMetrics({ ...draftMetrics, bilBlokBangunan: e.target.value })
                    }
                    placeholder="cth: 14 Blok"
                    className="mt-1 h-8 w-full rounded-lg border border-slate-200 px-2.5 text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 uppercase">
                    Bil. Kuarters Guru / Staf
                  </label>
                  <input
                    type="text"
                    value={draftMetrics.bilKuarters}
                    onChange={(e) =>
                      setDraftMetrics({ ...draftMetrics, bilKuarters: e.target.value })
                    }
                    placeholder="cth: 10 Unit"
                    className="mt-1 h-8 w-full rounded-lg border border-slate-200 px-2.5 text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 uppercase">
                    Capaian Internet
                  </label>
                  <input
                    type="text"
                    value={draftMetrics.statusCapaianInternet}
                    onChange={(e) =>
                      setDraftMetrics({
                        ...draftMetrics,
                        statusCapaianInternet: e.target.value,
                      })
                    }
                    placeholder="cth: Talian Fiber KPM / Aktif"
                    className="mt-1 h-8 w-full rounded-lg border border-slate-200 px-2.5 text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-semibold text-slate-600 uppercase">
                    Bekalan Air & Elektrik
                  </label>
                  <input
                    type="text"
                    value={draftMetrics.statusBekalanAirElektrik}
                    onChange={(e) =>
                      setDraftMetrics({
                        ...draftMetrics,
                        statusBekalanAirElektrik: e.target.value,
                      })
                    }
                    placeholder="cth: AKSB & TNB (Baik)"
                    className="mt-1 h-8 w-full rounded-lg border border-slate-200 px-2.5 text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 uppercase">
                  Catatan Fizikal Tambahan
                </label>
                <input
                  type="text"
                  value={draftMetrics.catatanFizikal}
                  onChange={(e) =>
                    setDraftMetrics({ ...draftMetrics, catatanFizikal: e.target.value })
                  }
                  placeholder="cth: Semua kemudahan dalam keadaan baik"
                  className="mt-1 h-8 w-full rounded-lg border border-slate-200 px-2.5 text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
                />
              </div>
              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setEditingMetrics(false)}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#0F2547] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#163464]"
                >
                  Simpan Data
                </button>
              </div>
            </form>
          ) : (
            <dl className="mt-4 divide-y divide-slate-100 text-xs">
              <div className="flex items-center justify-between py-2">
                <dt className="font-medium text-slate-500">Jenis Sekolah</dt>
                <dd className="font-semibold text-slate-900">{metrics.jenisSekolah}</dd>
              </div>
              <div className="flex items-center justify-between py-2">
                <dt className="font-medium text-slate-500">Kod Sekolah</dt>
                <dd className="font-mono font-semibold text-slate-900">
                  {metrics.kodSekolah || 'Belum diisi (Lampiran hlm. 1)'}
                </dd>
              </div>
              <div className="flex items-center justify-between py-2">
                <dt className="font-medium text-slate-500">Keluasan Tanah</dt>
                <dd className="font-semibold text-slate-900">
                  {metrics.keluasanTanah || 'Belum diisi'}
                </dd>
              </div>
              <div className="flex items-center justify-between py-2">
                <dt className="font-medium text-slate-500">Bil. Blok Bangunan (EMIS)</dt>
                <dd className="font-semibold text-slate-900">
                  {metrics.bilBlokBangunan || `${roomStats.blokCount} Kumpulan Blok Akademik`}
                </dd>
              </div>
              <div className="flex items-center justify-between py-2">
                <dt className="font-medium text-slate-500">Bil. Kuarters</dt>
                <dd className="font-semibold text-slate-900">
                  {metrics.bilKuarters || 'Belum diisi'}
                </dd>
              </div>
              <div className="flex items-center justify-between py-2">
                <dt className="font-medium text-slate-500">Capaian Internet</dt>
                <dd className="font-semibold text-slate-900">
                  {metrics.statusCapaianInternet || 'Belum diisi'}
                </dd>
              </div>
              <div className="flex items-center justify-between py-2">
                <dt className="font-medium text-slate-500">Bekalan Air & Elektrik</dt>
                <dd className="font-semibold text-slate-900">
                  {metrics.statusBekalanAirElektrik || 'Belum diisi'}
                </dd>
              </div>
              {metrics.catatanFizikal && (
                <div className="py-2">
                  <dt className="font-medium text-slate-500">Catatan</dt>
                  <dd className="mt-0.5 text-slate-800">{metrics.catatanFizikal}</dd>
                </div>
              )}
            </dl>
          )}
        </div>
      </div>

      {/* Visual Breakdown Dashboard */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-6">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Layers className="h-4 w-4 text-[#C89B2B]" />
            <div>
              <h3 className="font-display text-base font-bold text-slate-900">
                Pecahan Ruang Fizikal Mengikut Blok (Pelan 2026)
              </h3>
              <p className="text-xs text-slate-500">
                Jumlah {roomStats.totalRuang} ruang berdaftar merangkumi bilik darjah, makmal dan bilik sokongan
              </p>
            </div>
          </div>

          <div className="mt-4 space-y-4">
            {roomStats.blokBreakdown.map((b) => {
              const kelasPct = Math.round((b.kelas / Math.max(b.total, 1)) * 100);
              const makmalPct = Math.round((b.makmal / Math.max(b.total, 1)) * 100);
              const lainPct = Math.max(0, 100 - kelasPct - makmalPct);
              return (
                <div key={b.blok} className="space-y-1.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-xs font-bold text-slate-900">{b.blok}</span>
                    <span className="font-mono text-xs font-semibold text-[#0F2547] tabular-nums whitespace-nowrap">
                      {b.total} ruang ({b.arasCount} aras)
                    </span>
                  </div>
                  <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-100">
                    {b.kelas > 0 && (
                      <div
                        style={{ width: `${kelasPct}%` }}
                        className="bg-[#0F2547]"
                        title={`${b.kelas} Bilik Darjah`}
                      />
                    )}
                    {b.makmal > 0 && (
                      <div
                        style={{ width: `${makmalPct}%` }}
                        className="bg-[#C89B2B]"
                        title={`${b.makmal} Makmal / Bengkel`}
                      />
                    )}
                    {b.lain > 0 && (
                      <div
                        style={{ width: `${lainPct}%` }}
                        className="bg-slate-400"
                        title={`${b.lain} Bilik Khas / Sokongan`}
                      />
                    )}
                  </div>
                  <div className="flex flex-wrap gap-3 text-[11px] text-slate-500 tabular-nums">
                    <span className="inline-flex items-center gap-1">
                      <span className="h-2 w-2 rounded-full bg-[#0F2547]" />
                      {b.kelas} Bilik Darjah
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="h-2 w-2 rounded-full bg-[#C89B2B]" />
                      {b.makmal} Makmal / Bengkel
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="h-2 w-2 rounded-full bg-slate-400" />
                      {b.lain} Bilik Khas / Sokongan
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="space-y-6 lg:col-span-6">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <GraduationCap className="h-4 w-4 text-[#C89B2B]" />
              <div>
                <h3 className="font-display text-base font-bold text-slate-900">
                  Taburan Enrolmen Murid Mengikut Tingkatan
                </h3>
                <p className="text-xs text-slate-500">
                  Jumlah {enrolmentSummary.total} murid (MOEIS) merentasi {enrolmentSummary.kelasCount} kelas T1–T5
                </p>
              </div>
            </div>

            <div className="mt-4 space-y-3">
              {enrolmentSummary.byTingkatan.map((row) => {
                const lPct = Math.round((row.lelaki / Math.max(row.jumlah, 1)) * 100);
                const pPct = 100 - lPct;
                return (
                  <div key={row.tingkatan} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-900">
                        Tingkatan {row.tingkatan} ({row.kelas} kelas)
                      </span>
                      <span className="font-mono font-semibold text-slate-700 tabular-nums">
                        {row.jumlah} murid ({row.lelaki}L · {row.perempuan}P)
                      </span>
                    </div>
                    <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        style={{ width: `${lPct}%` }}
                        className="bg-[#0F2547]"
                        title={`Lelaki: ${row.lelaki}`}
                      />
                      <div
                        style={{ width: `${pPct}%` }}
                        className="bg-rose-500"
                        title={`Perempuan: ${row.perempuan}`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <BedDouble className="h-4 w-4 text-[#C89B2B]" />
              <div>
                <h3 className="font-display text-base font-bold text-slate-900">
                  Kemudahan Asrama & Kamar Sistem Rumah ({asramaStats.totalKamar} Kamar)
                </h3>
                <p className="text-xs text-slate-500">
                  Agihan kamar penginapan murid mengikut 4 Sistem Rumah SMACH
                </p>
              </div>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {asramaStats.houses.map((h) => (
                <div
                  key={h.id}
                  className="rounded-lg border border-slate-200 bg-slate-50 p-3"
                >
                  <div className="flex items-center gap-1.5">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: h.colorHex }}
                    />
                    <span className="truncate text-xs font-bold text-slate-900">{h.nama}</span>
                  </div>
                  <div className="font-display mt-1.5 text-lg font-bold text-[#0F2547] tabular-nums">
                    {h.kamarCount}{' '}
                    <span className="text-xs font-medium text-slate-500">Kamar</span>
                  </div>
                  <div className="text-[11px] text-slate-500 tabular-nums">
                    {h.mentorCount} Mentor
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Lampiran Pengesahan & Dokumen EMIS Repository */}
      <div className="rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-col gap-3 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-display text-base font-bold text-slate-900">
              Lampiran Pengesahan & Dokumen Sokongan EMIS ({docs.length})
            </h3>
            <p className="text-xs text-slate-500">
              Papar, edit, muat turun atau muat naik fail PDF/imej Lampiran Pengesahan Maklumat Sekolah (halaman 1–6)
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              if (uploadOpen) {
                setUploadOpen(false);
                resetDocForm();
              } else {
                resetDocForm();
                setUploadOpen(true);
              }
            }}
            className="no-print inline-flex h-9 items-center gap-1.5 self-start rounded-lg bg-[#0F2547] px-3.5 text-xs font-semibold text-white hover:bg-[#163464] sm:self-center"
          >
            <Plus className="h-4 w-4 text-[#E5C158]" />
            <span>Tambah Lampiran EMIS</span>
          </button>
        </div>

        {uploadOpen && (
          <form
            onSubmit={handleSaveDoc}
            className="no-print border-b border-slate-200 bg-slate-50/70 p-5"
          >
            <div className="mb-3 flex items-center justify-between">
              <div className="text-xs font-bold text-[#0F2547] uppercase">
                {editingDocId ? 'Kemaskini Lampiran EMIS' : 'Tambah Lampiran EMIS Baharu'}
              </div>
              <button
                type="button"
                onClick={() => {
                  setUploadOpen(false);
                  resetDocForm();
                }}
                className="rounded-md p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700">
                  Tajuk Lampiran EMIS
                </label>
                <input
                  type="text"
                  value={docTitle}
                  onChange={(e) => setDocTitle(e.target.value)}
                  placeholder="cth: Lampiran Pengesahan Maklumat Sekolah (Halaman 1–5)"
                  className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-[#0F2547] focus:outline-none"
                />
              </div>

              {docSourceType !== 'asset' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Sumber</label>
                  <select
                    value={docSourceType}
                    onChange={(e) => setDocSourceType(e.target.value as 'file' | 'url')}
                    className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-900 focus:border-[#0F2547] focus:outline-none"
                  >
                    <option value="file">Muat Naik Fail (PDF / Imej)</option>
                    <option value="url">Pautan URL / Google Drive</option>
                  </select>
                </div>
              )}

              {docSourceType !== 'asset' && (
                <div>
                  {docSourceType === 'file' ? (
                    <div key="emis-doc-file">
                      <label className="block text-xs font-semibold text-slate-700">
                        {editingDocId ? 'Ganti Fail (Pilihan)' : 'Pilih Fail'}
                      </label>
                      <input
                        key="emis-doc-file-input"
                        type="file"
                        accept=".pdf,.png,.jpg,.jpeg,.webp"
                        onChange={(e) => setDocFile(e.target.files?.[0] ?? null)}
                        className="mt-1 block w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700"
                      />
                    </div>
                  ) : (
                    <div key="emis-doc-url">
                      <label className="block text-xs font-semibold text-slate-700">
                        Pautan URL
                      </label>
                      <input
                        key="emis-doc-url-input"
                        type="url"
                        value={docUrl ?? ''}
                        onChange={(e) => setDocUrl(e.target.value)}
                        placeholder="https://drive.google.com/..."
                        className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-white px-3 font-mono text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
                      />
                    </div>
                  )}
                </div>
              )}

              <div className="sm:col-span-2 lg:col-span-4">
                <label className="block text-xs font-semibold text-slate-700">
                  Keterangan (Pilihan)
                </label>
                <input
                  type="text"
                  value={docDesc ?? ''}
                  onChange={(e) => setDocDesc(e.target.value)}
                  placeholder="cth: Maklumat asas, bangunan, bilik khas dan kuarters"
                  className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-[#0F2547] focus:outline-none"
                />
              </div>
            </div>

            {docError && (
              <div className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                {docError}
              </div>
            )}

            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setUploadOpen(false);
                  resetDocForm();
                }}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={savingDoc}
                className="rounded-lg bg-[#0F2547] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#163464] disabled:opacity-60"
              >
                {savingDoc
                  ? 'Menyimpan...'
                  : editingDocId
                  ? 'Simpan Perubahan'
                  : 'Simpan Lampiran'}
              </button>
            </div>
          </form>
        )}

        <div className="divide-y divide-slate-100">
          {docs.map((doc) => (
            <div
              key={doc.id}
              className="flex flex-col gap-3 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex min-w-0 items-start gap-3">
                <FileText className="mt-0.5 h-4 w-4 shrink-0 text-[#0F2547]" />
                <div className="min-w-0">
                  <div className="text-sm font-bold text-slate-900">{doc.title}</div>
                  <p className="mt-0.5 text-xs text-slate-600">{doc.description}</p>
                  {doc.fileName && (
                    <div className="mt-0.5 text-[11px] text-slate-400 tabular-nums">
                      {doc.fileName}
                      {doc.fileSize ? ` (${formatFileSize(doc.fileSize)})` : ''}
                    </div>
                  )}
                </div>
              </div>

              <div className="no-print flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => openEditDocForm(doc)}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-[#0F2547] hover:text-[#0F2547]"
                  title="Edit maklumat lampiran"
                >
                  <Pencil className="h-3 w-3 text-[#C89B2B]" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleViewDoc(doc)}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-[#0F2547] hover:border-[#0F2547]"
                >
                  <Eye className="h-3.5 w-3.5 text-[#C89B2B]" />
                  <span>View</span>
                </button>
                <button
                  type="button"
                  onClick={() => handlePrintDoc(doc)}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Printer className="h-3.5 w-3.5 text-[#0F2547]" />
                  <span>Cetak</span>
                </button>
                {doc.sourceType === 'url' && doc.url ? (
                  <a
                    href={doc.url}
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
                    onClick={() => handleDownloadDoc(doc)}
                    className="inline-flex items-center rounded-md border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                    title="Muat turun"
                  >
                    <Download className="h-3.5 w-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleDeleteDoc(doc)}
                  className="inline-flex items-center rounded-md border border-slate-200 bg-white p-1.5 text-slate-400 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                  title="Padam lampiran"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Ringkasan Ahli JK Pembangunan Fizikal Sekolah (#20) */}
      {committee && (
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex flex-col gap-2 border-b border-slate-100 pb-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900">
                {committee.number}. {committee.title}
              </h3>
              <p className="text-xs text-slate-500">
                Barisan jawatankuasa penyelaras pembangunan fizikal dan pengurusan data EMIS
              </p>
            </div>
            <button
              type="button"
              onClick={onBackToCommittee}
              className="no-print self-start rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-[#0F2547] hover:bg-slate-50"
            >
              Lihat / Edit Jawatankuasa
            </button>
          </div>

          <div className="mt-3 divide-y divide-slate-100">
            {committee.roles.map((row, idx) => (
              <div key={idx} className="grid grid-cols-1 gap-2 py-2.5 sm:grid-cols-12 sm:gap-4">
                <div className="text-xs font-semibold text-slate-500 uppercase sm:col-span-3">
                  {row.role}
                </div>
                <div className="flex flex-wrap gap-1.5 sm:col-span-9">
                  {row.members.map((member, mIdx) => {
                    const staff = findStaffByText(member);
                    return staff ? (
                      <button
                        key={mIdx}
                        type="button"
                        onClick={() => onSelectStaff(staff)}
                        className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-left text-xs font-medium text-slate-800 hover:border-[#0F2547] hover:text-[#0F2547]"
                      >
                        <UserCheck className="h-3.5 w-3.5 shrink-0 text-[#C89B2B]" />
                        <span>{member}</span>
                      </button>
                    ) : (
                      <span
                        key={mIdx}
                        className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700"
                      >
                        {member}
                      </span>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Preview Modal */}
      {previewState && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs"
          onClick={() => setPreviewState(null)}
        >
          <div
            className="flex h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
              <div className="min-w-0 pr-4">
                <h3 className="font-display truncate text-base font-bold text-slate-900">
                  {previewState.doc.title}
                </h3>
                <p className="truncate text-xs text-slate-500">
                  {previewState.doc.description}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => handlePrintDoc(previewState.doc)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F2547] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#163464]"
                >
                  <Printer className="h-3.5 w-3.5 text-[#E5C158]" />
                  <span>Cetak</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewState(null)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  aria-label="Tutup paparan"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-auto bg-slate-100 p-4">
              {previewState.mode === 'image-asset' && previewState.doc.assetPath && (
                <div className="flex justify-center">
                  <img
                    src={previewState.doc.assetPath}
                    alt={previewState.doc.title}
                    className="max-w-full rounded-lg border border-slate-200 bg-white shadow-sm"
                  />
                </div>
              )}

              {previewState.mode === 'blob-url' && previewState.blobUrl && (
                previewState.doc.fileMime?.startsWith('image/') ? (
                  <div className="flex justify-center">
                    <img
                      src={previewState.blobUrl}
                      alt={previewState.doc.title}
                      className="max-w-full rounded-lg border border-slate-200 bg-white shadow-sm"
                    />
                  </div>
                ) : (
                  <iframe
                    src={previewState.blobUrl}
                    title={previewState.doc.title}
                    className="h-full w-full rounded-lg border border-slate-200 bg-white"
                  />
                )
              )}

              {previewState.mode === 'external-url' && previewState.embedUrl && (
                <iframe
                  src={previewState.embedUrl}
                  title={previewState.doc.title}
                  className="h-full w-full rounded-lg border border-slate-200 bg-white"
                />
              )}

              {previewState.mode === 'text' && previewState.textContent !== undefined && (
                <pre className="whitespace-pre-wrap rounded-lg border border-slate-200 bg-white p-4 font-mono text-xs text-slate-800">
                  {previewState.textContent}
                </pre>
              )}

              {previewState.mode === 'office-info' && (
                <div className="flex h-full flex-col items-center justify-center rounded-lg border border-slate-200 bg-white p-8 text-center">
                  <FileText className="h-10 w-10 text-[#0F2547]" />
                  <h4 className="font-display mt-3 text-base font-bold text-slate-900">
                    {previewState.doc.fileName}
                  </h4>
                  <p className="mt-1 text-xs text-slate-500">
                    Format fail ini tidak dapat dipratonton terus di pelayar. Sila muat turun fail untuk membukanya.
                  </p>
                  <button
                    type="button"
                    onClick={() => handleDownloadDoc(previewState.doc)}
                    className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#0F2547] px-4 py-2 text-xs font-semibold text-white hover:bg-[#163464]"
                  >
                    <Download className="h-4 w-4 text-[#E5C158]" />
                    <span>Muat Turun Fail</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
