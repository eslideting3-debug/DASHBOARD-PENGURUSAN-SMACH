import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Download,
  ExternalLink,
  FileText,
  FolderOpen,
  Layers,
  Pencil,
  Plus,
  Printer,
  RotateCcw,
  Search,
  ShieldCheck,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import {
  PBS_COMPONENT_META,
  PBS_DOMAIN_META,
  PENJAMINAN_MUTU_DRIVE_AUDIT,
  PENJAMINAN_MUTU_DRIVE_FOLDER_URL,
  PENJAMINAN_MUTU_INSTRUMENTS,
  PENJAMINAN_MUTU_SCALE_LEGEND,
  PbsQualityComponent,
  PbsQualityDomain,
  PbsResponseType,
  PbsRoleTier,
  PenjaminanMutuInstrument,
} from '../data/penjaminanMutuPbsData';
import {
  DEFAULT_PROFIL_PBS_SEKOLAH,
  PROFIL_PBS_PDF_PATH,
} from '../data/profilPbsSekolahData';
import { StaffMember } from '../data/types';
import { useEditableSlice } from '../utils/editableDataStore';
import { printHtmlInHiddenIframe } from '../utils/filePreviewPrint';
import { findStaffByText } from '../utils/staffLookup';
import { ProfilPbsSekolahPanel } from './ProfilPbsSekolahPanel';

interface PenjaminanMutuDashboardProps {
  onSelectStaff: (staff: StaffMember) => void;
}

type DashboardView = 'dashboard' | 'penilaian' | 'repositori';

interface InstrumentAssessmentRecord {
  evaluatorName: string;
  evaluatorRole: string;
  date: string;
  generalNotes: string;
  responses: Record<string, number | 'Ya' | 'Tidak'>;
  itemNotes: Record<string, string>;
}

const COMPONENT_ORDER: PbsQualityComponent[] = ['PBD', 'PPsi', 'SEGAK', 'PAJSK'];
const ROLE_TIER_ORDER: PbsRoleTier[] = ['SLT', 'ML', 'Pelaksana'];
const DOMAIN_ORDER: PbsQualityDomain[] = [
  'peranan',
  'pengurusan',
  'pementoran',
  'pengesanan',
  'pemantauan',
  'penyelarasan',
];

const ROLE_TIER_LABELS: Record<PbsRoleTier, { title: string; subtitle: string }> = {
  SLT: { title: 'SLT (Kepimpinan Tertinggi)', subtitle: 'Pengetua / GPK' },
  ML: { title: 'ML (Kepimpinan Pertengahan)', subtitle: 'GKMP / KP / GPK HEM' },
  Pelaksana: { title: 'Pelaksana', subtitle: 'GMP / GBK / Guru Koko' },
};

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getInstrumentItems(inst: PenjaminanMutuInstrument) {
  return inst.sections.flatMap((s) =>
    s.items.map((it) => ({
      ...it,
      domain: s.domain,
      part: s.part,
      sectionTitle: s.title,
    }))
  );
}

function computeInstrumentScore(
  inst: PenjaminanMutuInstrument,
  record?: InstrumentAssessmentRecord
) {
  const allItems = getInstrumentItems(inst);
  const totalItems = allItems.length;
  const responses = record?.responses ?? {};

  let answeredCount = 0;
  let scoreRatioSum = 0;
  let scaleTotal = 0;
  let scaleAnswered = 0;
  let scaleSum = 0;
  let boolTotal = 0;
  let boolAnswered = 0;
  let boolYes = 0;

  const domainStats: Record<
    PbsQualityDomain,
    { total: number; answered: number; pct: number | null }
  > = {
    peranan: { total: 0, answered: 0, pct: null },
    pengurusan: { total: 0, answered: 0, pct: null },
    pementoran: { total: 0, answered: 0, pct: null },
    pengesanan: { total: 0, answered: 0, pct: null },
    pemantauan: { total: 0, answered: 0, pct: null },
    penyelarasan: { total: 0, answered: 0, pct: null },
  };

  const domainRatioSums: Record<PbsQualityDomain, number> = {
    peranan: 0,
    pengurusan: 0,
    pementoran: 0,
    pengesanan: 0,
    pemantauan: 0,
    penyelarasan: 0,
  };

  for (const item of allItems) {
    domainStats[item.domain].total += 1;
    const val = responses[item.id];

    if (item.responseType === 'scale') {
      scaleTotal += 1;
      if (typeof val === 'number' && val >= 1 && val <= 5) {
        const ratio = val / 5;
        answeredCount += 1;
        scaleAnswered += 1;
        scaleSum += val;
        scoreRatioSum += ratio;
        domainStats[item.domain].answered += 1;
        domainRatioSums[item.domain] += ratio;
      }
    } else {
      boolTotal += 1;
      if (val === 'Ya' || val === 'Tidak') {
        const ratio = val === 'Ya' ? 1 : 0;
        answeredCount += 1;
        boolAnswered += 1;
        if (val === 'Ya') boolYes += 1;
        scoreRatioSum += ratio;
        domainStats[item.domain].answered += 1;
        domainRatioSums[item.domain] += ratio;
      }
    }
  }

  for (const dom of DOMAIN_ORDER) {
    const d = domainStats[dom];
    d.pct = d.answered > 0 ? Math.round((domainRatioSums[dom] / d.answered) * 100) : null;
  }

  const overallPct = answeredCount > 0 ? Math.round((scoreRatioSum / answeredCount) * 100) : null;
  const completionPct = totalItems > 0 ? Math.round((answeredCount / totalItems) * 100) : 0;
  const avgScale = scaleAnswered > 0 ? +(scaleSum / scaleAnswered).toFixed(2) : null;
  const boolCompliancePct = boolAnswered > 0 ? Math.round((boolYes / boolAnswered) * 100) : null;

  return {
    totalItems,
    answeredCount,
    completionPct,
    overallPct,
    scaleTotal,
    scaleAnswered,
    avgScale,
    boolTotal,
    boolAnswered,
    boolYes,
    boolCompliancePct,
    domainStats,
  };
}

function getQualityBand(pct: number | null): { label: string; colorClass: string } {
  if (pct === null) return { label: 'Belum Dinilai', colorClass: 'text-slate-500' };
  if (pct >= 85) return { label: 'Cemerlang', colorClass: 'text-emerald-700' };
  if (pct >= 70) return { label: 'Baik', colorClass: 'text-[#0F2547]' };
  if (pct >= 50) return { label: 'Sederhana', colorClass: 'text-amber-700' };
  return { label: 'Perlu Intervensi', colorClass: 'text-rose-700' };
}

function getTodayIso(): string {
  const now = new Date();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${m}-${d}`;
}

const EMPTY_ASSESSMENTS: Record<string, InstrumentAssessmentRecord> = {};

export const PenjaminanMutuDashboard: React.FC<PenjaminanMutuDashboardProps> = ({
  onSelectStaff,
}) => {
  const [instruments, setInstruments, resetInstruments, isInstrumentsCustom] = useEditableSlice(
    'penjaminan_mutu_pbs_instruments_v3',
    PENJAMINAN_MUTU_INSTRUMENTS
  );
  const [assessments, setAssessments, resetAssessments, isAssessmentsCustom] = useEditableSlice<
    Record<string, InstrumentAssessmentRecord>
  >('penjaminan_mutu_pbs_assessments_v3', EMPTY_ASSESSMENTS);
  const [profilSekolah] = useEditableSlice('profil_pbs_sekolah_v1', DEFAULT_PROFIL_PBS_SEKOLAH);

  const syncedComponentOutcome: Record<PbsQualityComponent, string> = useMemo(() => {
    const gradeA = profilSekolah.pajsk.grades[0]?.pct ?? 74.22;
    return {
      PBD: `PBD ${profilSekolah.pbd.tp3Tp6Pct.toFixed(2)}% TP3–6 · UASA ${profilSekolah.uasa.overallMinCPct.toFixed(2)}% Min C`,
      PPsi: `${profilSekolah.psikometrik.totalAssessed} murid · ${profilSekolah.psikometrik.highestBandPct.toFixed(2)}% jalur tertinggi`,
      SEGAK: `SEGAK ${profilSekolah.segak.fitOrAbovePct.toFixed(2)}% cergas+ · BMI ${profilSekolah.bmi.normalPct.toFixed(2)}% normal`,
      PAJSK: `PAJSK ${gradeA.toFixed(2)}% Gred A · 100% A & B (${profilSekolah.pajsk.totalStudents})`,
    };
  }, [profilSekolah]);

  const [activeView, setActiveView] = useState<DashboardView>('dashboard');
  const [chartFilterComp, setChartFilterComp] = useState<PbsQualityComponent | 'semua'>('semua');
  const [selectedInstrumentId, setSelectedInstrumentId] = useState<string>(
    PENJAMINAN_MUTU_INSTRUMENTS[0]?.id ?? 'v3-slt-pbd'
  );
  const [repoFilterComp, setRepoFilterComp] = useState<PbsQualityComponent | 'semua'>('semua');
  const [repoQuery, setRepoQuery] = useState('');

  // Inline item editing state inside Penilaian tab
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [itemEditDraft, setItemEditDraft] = useState<{
    code: string;
    text: string;
    responseType: PbsResponseType;
  }>({ code: '', text: '', responseType: 'scale' });
  const [addingToSectionIdx, setAddingToSectionIdx] = useState<number | null>(null);
  const [newItemDraft, setNewItemDraft] = useState<{
    code: string;
    text: string;
    responseType: PbsResponseType;
  }>({ code: '', text: '', responseType: 'scale' });

  const selectedInstrument = useMemo(
    () => instruments.find((i) => i.id === selectedInstrumentId) ?? instruments[0],
    [instruments, selectedInstrumentId]
  );

  // Master analytics across all 11 instruments
  const analytics = useMemo(() => {
    let totalItems = 0;
    let totalScale = 0;
    let totalBool = 0;
    let assessedInstruments = 0;
    let completedInstruments = 0;
    let pctSum = 0;

    const byComponent: Record<
      PbsQualityComponent,
      {
        instruments: number;
        items: number;
        scale: number;
        bool: number;
        assessed: number;
        avgPct: number | null;
      }
    > = {
      PBD: { instruments: 0, items: 0, scale: 0, bool: 0, assessed: 0, avgPct: null },
      PPsi: { instruments: 0, items: 0, scale: 0, bool: 0, assessed: 0, avgPct: null },
      SEGAK: { instruments: 0, items: 0, scale: 0, bool: 0, assessed: 0, avgPct: null },
      PAJSK: { instruments: 0, items: 0, scale: 0, bool: 0, assessed: 0, avgPct: null },
    };

    const compPctAccum: Record<PbsQualityComponent, { sum: number; count: number }> = {
      PBD: { sum: 0, count: 0 },
      PPsi: { sum: 0, count: 0 },
      SEGAK: { sum: 0, count: 0 },
      PAJSK: { sum: 0, count: 0 },
    };

    const byRoleTier: Record<PbsRoleTier, { instruments: number; items: number }> = {
      SLT: { instruments: 0, items: 0 },
      ML: { instruments: 0, items: 0 },
      Pelaksana: { instruments: 0, items: 0 },
    };

    const scoreMap: Record<string, ReturnType<typeof computeInstrumentScore>> = {};

    for (const inst of instruments) {
      const score = computeInstrumentScore(inst, assessments[inst.id]);
      scoreMap[inst.id] = score;

      totalItems += score.totalItems;
      totalScale += score.scaleTotal;
      totalBool += score.boolTotal;

      byComponent[inst.component].instruments += 1;
      byComponent[inst.component].items += score.totalItems;
      byComponent[inst.component].scale += score.scaleTotal;
      byComponent[inst.component].bool += score.boolTotal;

      byRoleTier[inst.roleTier].instruments += 1;
      byRoleTier[inst.roleTier].items += score.totalItems;

      if (score.answeredCount > 0 && score.overallPct !== null) {
        assessedInstruments += 1;
        pctSum += score.overallPct;
        byComponent[inst.component].assessed += 1;
        compPctAccum[inst.component].sum += score.overallPct;
        compPctAccum[inst.component].count += 1;
      }
      if (score.completionPct === 100) {
        completedInstruments += 1;
      }
    }

    for (const comp of COMPONENT_ORDER) {
      const acc = compPctAccum[comp];
      byComponent[comp].avgPct = acc.count > 0 ? Math.round(acc.sum / acc.count) : null;
    }

    // Domain breakdown filtered by chartFilterComp
    const domainCounts: Record<PbsQualityDomain, { total: number; scale: number; bool: number }> = {
      peranan: { total: 0, scale: 0, bool: 0 },
      pengurusan: { total: 0, scale: 0, bool: 0 },
      pementoran: { total: 0, scale: 0, bool: 0 },
      pengesanan: { total: 0, scale: 0, bool: 0 },
      pemantauan: { total: 0, scale: 0, bool: 0 },
      penyelarasan: { total: 0, scale: 0, bool: 0 },
    };
    let filteredTotalItems = 0;

    for (const inst of instruments) {
      if (chartFilterComp !== 'semua' && inst.component !== chartFilterComp) continue;
      for (const sec of inst.sections) {
        for (const it of sec.items) {
          domainCounts[sec.domain].total += 1;
          filteredTotalItems += 1;
          if (it.responseType === 'scale') domainCounts[sec.domain].scale += 1;
          else domainCounts[sec.domain].bool += 1;
        }
      }
    }

    // Top 4P domain (excluding peranan & pengurusan)
    const fourPDomains: PbsQualityDomain[] = [
      'pementoran',
      'pengesanan',
      'pemantauan',
      'penyelarasan',
    ];
    const allDomainCounts: Record<PbsQualityDomain, number> = {
      peranan: 0,
      pengurusan: 0,
      pementoran: 0,
      pengesanan: 0,
      pemantauan: 0,
      penyelarasan: 0,
    };
    for (const inst of instruments) {
      for (const sec of inst.sections) {
        allDomainCounts[sec.domain] += sec.items.length;
      }
    }
    const topFourPDomain = fourPDomains.reduce((best, dom) =>
      allDomainCounts[dom] > allDomainCounts[best] ? dom : best
    );

    const compositeAvgPct = assessedInstruments > 0 ? Math.round(pctSum / assessedInstruments) : null;

    return {
      totalItems,
      totalScale,
      totalBool,
      assessedInstruments,
      completedInstruments,
      compositeAvgPct,
      byComponent,
      byRoleTier,
      scoreMap,
      domainCounts,
      filteredTotalItems,
      allDomainCounts,
      topFourPDomain,
    };
  }, [instruments, assessments, chartFilterComp]);

  const activeRecord: InstrumentAssessmentRecord = useMemo(() => {
    const existing = selectedInstrument ? assessments[selectedInstrument.id] : undefined;
    return (
      existing ?? {
        evaluatorName: '',
        evaluatorRole: selectedInstrument?.roleLabel ?? '',
        date: getTodayIso(),
        generalNotes: '',
        responses: {},
        itemNotes: {},
      }
    );
  }, [assessments, selectedInstrument]);

  const activeScore = useMemo(
    () =>
      selectedInstrument
        ? analytics.scoreMap[selectedInstrument.id] ??
          computeInstrumentScore(selectedInstrument, activeRecord)
        : null,
    [selectedInstrument, analytics.scoreMap, activeRecord]
  );

  const updateActiveRecord = (
    updater: (prev: InstrumentAssessmentRecord) => InstrumentAssessmentRecord
  ) => {
    if (!selectedInstrument) return;
    setAssessments((prev) => {
      const current: InstrumentAssessmentRecord = prev[selectedInstrument.id] ?? {
        evaluatorName: '',
        evaluatorRole: selectedInstrument.roleLabel,
        date: getTodayIso(),
        generalNotes: '',
        responses: {},
        itemNotes: {},
      };
      return {
        ...prev,
        [selectedInstrument.id]: updater(current),
      };
    });
  };

  const handleSetResponse = (itemId: string, value: number | 'Ya' | 'Tidak') => {
    updateActiveRecord((prev) => ({
      ...prev,
      responses: {
        ...prev.responses,
        [itemId]: prev.responses[itemId] === value ? (undefined as unknown as number) : value,
      },
    }));
  };

  const handleClearInstrumentAssessment = () => {
    if (!selectedInstrument) return;
    setAssessments((prev) => {
      const next = { ...prev };
      delete next[selectedInstrument.id];
      return next;
    });
  };

  const handleFillQuickSampleCompliant = () => {
    if (!selectedInstrument) return;
    const responses: Record<string, number | 'Ya' | 'Tidak'> = {};
    for (const sec of selectedInstrument.sections) {
      for (const it of sec.items) {
        responses[it.id] = it.responseType === 'scale' ? 4 : 'Ya';
      }
    }
    updateActiveRecord((prev) => ({
      ...prev,
      date: prev.date || getTodayIso(),
      responses,
    }));
  };

  const handleSaveEditedItem = (sectionIdx: number, itemId: string) => {
    if (!selectedInstrument) return;
    setInstruments((prev) =>
      prev.map((inst) => {
        if (inst.id !== selectedInstrument.id) return inst;
        return {
          ...inst,
          sections: inst.sections.map((sec, sIdx) => {
            if (sIdx !== sectionIdx) return sec;
            return {
              ...sec,
              items: sec.items.map((it) =>
                it.id === itemId
                  ? {
                      ...it,
                      code: itemEditDraft.code.trim() || it.code,
                      text: itemEditDraft.text.trim() || it.text,
                      responseType: itemEditDraft.responseType,
                    }
                  : it
              ),
            };
          }),
        };
      })
    );
    setEditingItemId(null);
  };

  const handleDeleteItem = (sectionIdx: number, itemId: string) => {
    if (!selectedInstrument) return;
    setInstruments((prev) =>
      prev.map((inst) => {
        if (inst.id !== selectedInstrument.id) return inst;
        return {
          ...inst,
          sections: inst.sections.map((sec, sIdx) =>
            sIdx === sectionIdx
              ? { ...sec, items: sec.items.filter((it) => it.id !== itemId) }
              : sec
          ),
        };
      })
    );
  };

  const handleAddNewItem = (sectionIdx: number) => {
    if (!selectedInstrument || !newItemDraft.text.trim()) return;
    const sec = selectedInstrument.sections[sectionIdx];
    const nextCode =
      newItemDraft.code.trim() || `${sec.code}.${sec.items.length + 1}`;
    const newId = `${selectedInstrument.id}-${sec.part.toLowerCase()}-custom-${Date.now()}`;
    setInstruments((prev) =>
      prev.map((inst) => {
        if (inst.id !== selectedInstrument.id) return inst;
        return {
          ...inst,
          sections: inst.sections.map((s, sIdx) =>
            sIdx === sectionIdx
              ? {
                  ...s,
                  items: [
                    ...s.items,
                    {
                      id: newId,
                      code: nextCode,
                      text: newItemDraft.text.trim(),
                      responseType: newItemDraft.responseType,
                    },
                  ],
                }
              : s
          ),
        };
      })
    );
    setAddingToSectionIdx(null);
    setNewItemDraft({ code: '', text: '', responseType: 'scale' });
  };

  const handlePrintInstrumentReport = () => {
    if (!selectedInstrument || !activeScore) return;
    const band = getQualityBand(activeScore.overallPct);
    const sectionsHtml = selectedInstrument.sections
      .map((sec) => {
        const rowsHtml = sec.items
          .map((it) => {
            const val = activeRecord.responses[it.id];
            const displayVal =
              val === undefined
                ? '—'
                : it.responseType === 'scale'
                  ? `${val} / 5`
                  : String(val);
            const note = activeRecord.itemNotes[it.id] || '';
            return `<tr>
              <td style="width:46px;font-weight:700;text-align:center;">${escapeHtml(it.code)}</td>
              <td>${escapeHtml(it.text)}</td>
              <td style="width:90px;text-align:center;font-weight:700;">${escapeHtml(displayVal)}</td>
              <td style="width:150px;">${escapeHtml(note)}</td>
            </tr>`;
          })
          .join('');
        return `
          <h3 style="margin:14px 0 6px;font-size:12px;color:#0F2547;text-transform:uppercase;">
            Bahagian ${sec.part} · ${escapeHtml(sec.code)}. ${escapeHtml(sec.title)}
          </h3>
          <table>
            <thead>
              <tr>
                <th>Bil.</th>
                <th>Perkara</th>
                <th>Skor / Semakan</th>
                <th>Catatan</th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>`;
      })
      .join('');

    const html = `<!doctype html><html lang="ms"><head><meta charset="utf-8" />
      <title>${escapeHtml(selectedInstrument.title)}</title>
      <style>
        @page { size: A4 portrait; margin: 14mm; }
        body { font-family: Arial, sans-serif; color: #0f172a; font-size: 11px; line-height: 1.4; }
        .head { border-bottom: 2px solid #0F2547; padding-bottom: 8px; margin-bottom: 12px; }
        .head h1 { margin: 0; font-size: 14px; color: #0F2547; }
        .head p { margin: 3px 0 0; font-size: 10px; color: #475569; }
        .meta { display: grid; grid-template-columns: repeat(2, 1fr); gap: 6px; margin-bottom: 12px; background: #f8fafc; padding: 8px; border: 1px solid #cbd5e1; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 8px; }
        th, td { border: 1px solid #cbd5e1; padding: 5px 6px; vertical-align: top; }
        th { background: #0F2547; color: #fff; font-size: 10px; text-align: left; }
      </style></head><body>
      <div class="head">
        <h1>${escapeHtml(selectedInstrument.title)}</h1>
        <p>SM Sains Machang · ${escapeHtml(selectedInstrument.code)} · Sumber: Instrumen Penjaminan Mutu PBS KPM V3</p>
      </div>
      <div class="meta">
        <div><strong>Nama Pegawai / Penilai:</strong> ${escapeHtml(activeRecord.evaluatorName || '—')}</div>
        <div><strong>Tarikh Penilaian:</strong> ${escapeHtml(activeRecord.date || '—')}</div>
        <div><strong>Jawatan / Peranan:</strong> ${escapeHtml(activeRecord.evaluatorRole || selectedInstrument.roleLabel)}</div>
        <div><strong>Rumusan Skor:</strong> ${activeScore.overallPct !== null ? `${activeScore.overallPct}% (${band.label})` : 'Belum Dinilai'} · ${activeScore.answeredCount}/${activeScore.totalItems} item</div>
      </div>
      ${sectionsHtml}
      ${activeRecord.generalNotes ? `<p style="margin-top:10px;"><strong>Catatan Umum:</strong> ${escapeHtml(activeRecord.generalNotes)}</p>` : ''}
      </body></html>`;
    printHtmlInHiddenIframe(html);
  };

  const openInstrumentEvaluator = (id: string) => {
    setSelectedInstrumentId(id);
    setActiveView('penilaian');
    setEditingItemId(null);
    setAddingToSectionIdx(null);
  };

  const filteredRepoInstruments = useMemo(() => {
    const q = repoQuery.trim().toLowerCase();
    return instruments.filter((inst) => {
      if (repoFilterComp !== 'semua' && inst.component !== repoFilterComp) return false;
      if (!q) return true;
      return (
        inst.title.toLowerCase().includes(q) ||
        inst.fileName.toLowerCase().includes(q) ||
        inst.roleLabel.toLowerCase().includes(q) ||
        inst.code.toLowerCase().includes(q)
      );
    });
  }, [instruments, repoFilterComp, repoQuery]);

  const maxDomainCount = useMemo(
    () => Math.max(1, ...DOMAIN_ORDER.map((d) => analytics.domainCounts[d].total)),
    [analytics.domainCounts]
  );

  return (
    <div className="space-y-6">
      {/* Executive Header & View Switcher */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <div className="text-xs font-semibold tracking-wider text-[#C89B2B] uppercase">
              Kurikulum · Analisis Data Rujukan Google Drive (KPM Versi 3)
            </div>
            <h2 className="font-display mt-1 text-xl font-bold text-slate-900">
              Dashboard Penjaminan Mutu PBS (PBD · PPsi · SEGAK · PAJSK)
            </h2>
            <p className="mt-1 max-w-3xl text-sm text-slate-600">
              Analisis menyeluruh <strong>{instruments.length} instrumen rasmi KPM V3</strong>{' '}
              ({analytics.totalItems} item penilaian) merangkumi 4 komponen PBS dan 3 lapis
              peranan kepimpinan serta pelaksana daripada folder rujukan Google Drive Kurikulum.
            </p>
          </div>

          <div className="no-print flex flex-wrap items-center gap-2">
            <a
              href={PROFIL_PBS_PDF_PATH}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0F2547] transition-colors hover:border-[#0F2547]"
            >
              <FileText className="h-3.5 w-3.5 text-[#C89B2B]" />
              <span>PDF Profil PBS (DEA2191)</span>
              <ExternalLink className="h-3 w-3 opacity-70" />
            </a>
            <a
              href={PENJAMINAN_MUTU_DRIVE_FOLDER_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F2547] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1A3563]"
            >
              <FolderOpen className="h-3.5 w-3.5 text-[#E5C158]" />
              <span>Folder Drive KPM V3</span>
              <ExternalLink className="h-3 w-3 opacity-80" />
            </a>
            {(isInstrumentsCustom || isAssessmentsCustom) && (
              <button
                type="button"
                onClick={() => {
                  resetInstruments();
                  resetAssessments();
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Set Semula Asal</span>
              </button>
            )}
          </div>
        </div>

        {/* Sub-view Switcher */}
        <div className="no-print mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <div className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 p-1">
            {[
              { id: 'dashboard' as DashboardView, label: 'Dashboard Analisis', icon: BarChart3 },
              {
                id: 'penilaian' as DashboardView,
                label: 'Borang Penilaian Digital (11 Instrumen)',
                icon: ClipboardCheck,
              },
              {
                id: 'repositori' as DashboardView,
                label: `Repositori Fail Drive (${instruments.length})`,
                icon: Layers,
              },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeView === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveView(tab.id)}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-[#0F2547] text-white'
                      : 'text-slate-600 hover:bg-white hover:text-slate-900'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="text-xs text-slate-500 tabular-nums">
            Audit Drive: {PENJAMINAN_MUTU_DRIVE_AUDIT.totalDriveFiles} fail dikesan ·{' '}
            {PENJAMINAN_MUTU_DRIVE_AUDIT.uniqueInstruments} instrumen unik · 1 fail pendua
            dibersihkan
          </div>
        </div>
      </section>

      {/* ==================== TAB 1: DASHBOARD ANALISIS ==================== */}
      {activeView === 'dashboard' && (
        <div className="space-y-6">
          {/* Synchronized Profil Prestasi PBS Sekolah (DEA2191 — PBD, UASA, PAJSK, SEGAK, BMI & Psikometrik T1–T5) */}
          <ProfilPbsSekolahPanel />

          {/* 4 KPI Cards — Kerangka Penjaminan Mutu KPM V3 */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="text-xs font-semibold text-slate-500">Instrumen Rasmi KPM V3</div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="font-display text-3xl font-bold text-[#0F2547] tabular-nums">
                  {instruments.length}
                </span>
                <span className="text-xs font-semibold text-[#C89B2B]">4 Komponen PBS</span>
              </div>
              <p className="mt-2 text-xs text-slate-600 tabular-nums">
                SLT: {analytics.byRoleTier.SLT.instruments} · ML:{' '}
                {analytics.byRoleTier.ML.instruments} · Pelaksana:{' '}
                {analytics.byRoleTier.Pelaksana.instruments}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="text-xs font-semibold text-slate-500">Jumlah Item Penjaminan Mutu</div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="font-display text-3xl font-bold text-[#0F2547] tabular-nums">
                  {analytics.totalItems}
                </span>
                <span className="text-xs font-semibold text-slate-500 tabular-nums">
                  item berstruktur
                </span>
              </div>
              <p className="mt-2 text-xs text-slate-600 tabular-nums">
                {analytics.totalScale} Skala 1–5 ({Math.round((analytics.totalScale / Math.max(1, analytics.totalItems)) * 100)}%) ·{' '}
                {analytics.totalBool} Ya/Tidak ({Math.round((analytics.totalBool / Math.max(1, analytics.totalItems)) * 100)}%)
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="text-xs font-semibold text-slate-500">
                Status Penilaian Kendiri Sekolah
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="font-display text-3xl font-bold text-[#0F2547] tabular-nums">
                  {analytics.assessedInstruments}/{instruments.length}
                </span>
                <span
                  className={`text-xs font-bold tabular-nums ${
                    getQualityBand(analytics.compositeAvgPct).colorClass
                  }`}
                >
                  {analytics.compositeAvgPct !== null
                    ? `Purata ${analytics.compositeAvgPct}%`
                    : 'Sedia Dinilai'}
                </span>
              </div>
              <p className="mt-2 text-xs text-slate-600 tabular-nums">
                {analytics.completedInstruments} instrumen lengkap 100% · Klik matriks di bawah
                untuk menilai
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="text-xs font-semibold text-slate-500">
                Domain 4P Terberat (KPM V3)
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="font-display text-2xl font-bold text-[#0F2547]">
                  {PBS_DOMAIN_META[analytics.topFourPDomain].shortLabel}
                </span>
                <span className="text-xs font-semibold text-teal-700 tabular-nums">
                  {analytics.allDomainCounts[analytics.topFourPDomain]} item
                </span>
              </div>
              <p className="mt-2 text-xs text-slate-600 tabular-nums">
                Bahagian B Peranan: {analytics.allDomainCounts.peranan} item (
                {Math.round(
                  (analytics.allDomainCounts.peranan / Math.max(1, analytics.totalItems)) * 100
                )}
                %)
              </p>
            </div>
          </div>

          {/* 4 x 3 Coverage & Self-Assessment Matrix */}
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-5 py-4">
              <div>
                <h3 className="font-display text-base font-bold text-slate-900">
                  Matriks Liputan Instrumen KPM V3 (4 Komponen PBS × 3 Lapis Peranan)
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  Klik mana-mana sel instrumen untuk membuka borang semakan & penilaian kendiri
                  digital.
                </p>
              </div>
              <span className="text-xs font-medium text-slate-500 tabular-nums">
                11 / 12 slot matriks aktif
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-600">
                  <tr>
                    <th className="w-56 px-5 py-3 font-bold">Komponen PBS</th>
                    {ROLE_TIER_ORDER.map((tier) => (
                      <th key={tier} className="px-4 py-3 font-bold">
                        <div>{ROLE_TIER_LABELS[tier].title}</div>
                        <div className="mt-0.5 font-normal normal-case text-slate-500">
                          {ROLE_TIER_LABELS[tier].subtitle}
                        </div>
                      </th>
                    ))}
                    <th className="w-32 px-4 py-3 text-right font-bold">Jumlah Item</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {COMPONENT_ORDER.map((comp) => {
                    const compMeta = PBS_COMPONENT_META[comp];
                    const compStats = analytics.byComponent[comp];
                    return (
                      <tr key={comp} className="align-top">
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2">
                            <span className={`h-2.5 w-2.5 rounded-full ${compMeta.dotClass}`} />
                            <span className="font-display text-sm font-bold text-slate-900">
                              {compMeta.name}
                            </span>
                          </div>
                          <div className="mt-0.5 text-xs text-slate-500">{compMeta.fullName}</div>
                          <div className="mt-1.5 text-[11px] font-medium text-slate-500 tabular-nums">
                            {compStats.scale} Skala · {compStats.bool} Ya/Tidak
                          </div>
                          <div className="mt-1.5 text-[11px] font-semibold text-emerald-700 tabular-nums">
                            {syncedComponentOutcome[comp]}
                          </div>
                        </td>

                        {ROLE_TIER_ORDER.map((tier) => {
                          const inst = instruments.find(
                            (i) => i.component === comp && i.roleTier === tier
                          );
                          if (!inst) {
                            return (
                              <td key={tier} className="px-4 py-4">
                                <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50/70 p-3 text-xs text-slate-400">
                                  Tiada instrumen {tier} berasingan dalam KPM V3 bagi {comp}
                                </div>
                              </td>
                            );
                          }
                          const score = analytics.scoreMap[inst.id];
                          const band = getQualityBand(score?.overallPct ?? null);
                          return (
                            <td key={tier} className="px-4 py-4">
                              <button
                                type="button"
                                onClick={() => openInstrumentEvaluator(inst.id)}
                                className="group block w-full rounded-lg border border-slate-200 bg-white p-3 text-left transition-colors hover:border-[#0F2547] hover:bg-slate-50/60"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="font-mono text-[11px] font-bold text-[#0F2547]">
                                    {inst.code}
                                  </span>
                                  <span className="text-[11px] font-semibold text-slate-500 tabular-nums">
                                    {score.totalItems} item
                                  </span>
                                </div>
                                <div className="mt-1 text-xs font-semibold text-slate-800 group-hover:text-[#0F2547]">
                                  {inst.roleShort}
                                </div>
                                <div className="mt-2 flex items-center justify-between gap-2 text-[11px] tabular-nums">
                                  <span className="text-slate-500">
                                    {score.scaleTotal}S · {score.boolTotal}YT
                                  </span>
                                  <span className={`font-bold ${band.colorClass}`}>
                                    {score.overallPct !== null
                                      ? `${score.overallPct}% (${score.answeredCount}/${score.totalItems})`
                                      : 'Nilai →'}
                                  </span>
                                </div>
                                {score.answeredCount > 0 && (
                                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                                    <div
                                      className="h-full rounded-full bg-[#0F2547]"
                                      style={{ width: `${score.completionPct}%` }}
                                    />
                                  </div>
                                )}
                              </button>
                            </td>
                          );
                        })}

                        <td className="px-4 py-4 text-right tabular-nums">
                          <div className="font-display text-lg font-bold text-[#0F2547]">
                            {compStats.items}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {Math.round((compStats.items / Math.max(1, analytics.totalItems)) * 100)}
                            % drp jumlah
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* 2-Column Analytical Breakdown: 6 Domains (Bhg B + C1–C5) & Format Ratio (Skala vs Ya/Tidak) */}
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
            {/* Domain Breakdown */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 xl:col-span-7">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <h3 className="font-display text-base font-bold text-slate-900">
                    Taburan Item Mengikut Domain Peranan & 4P
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Pemberatan kawalan mutu KPM V3 merentasi Bahagian B dan Bahagian C (C1–C5)
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-1">
                  {(['semua', ...COMPONENT_ORDER] as const).map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setChartFilterComp(c)}
                      className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                        chartFilterComp === c
                          ? 'bg-[#0F2547] text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {c === 'semua' ? 'Semua' : c}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-4 space-y-3.5">
                {DOMAIN_ORDER.map((dom) => {
                  const meta = PBS_DOMAIN_META[dom];
                  const stats = analytics.domainCounts[dom];
                  const pctOfFiltered =
                    analytics.filteredTotalItems > 0
                      ? Math.round((stats.total / analytics.filteredTotalItems) * 100)
                      : 0;
                  const barWidth = Math.round((stats.total / maxDomainCount) * 100);
                  return (
                    <div key={dom}>
                      <div className="flex items-baseline justify-between gap-2 text-xs">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[11px] font-semibold text-slate-400">
                            {meta.partLabel}
                          </span>
                          <span className="font-semibold text-slate-800">{meta.label}</span>
                        </div>
                        <div className="font-mono text-xs font-bold text-[#0F2547] tabular-nums">
                          {stats.total} item{' '}
                          <span className="font-normal text-slate-500">({pctOfFiltered}%)</span>
                        </div>
                      </div>
                      <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={`h-full rounded-full ${meta.bgClass}`}
                          style={{ width: `${barWidth}%` }}
                        />
                      </div>
                      <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500 tabular-nums">
                        <span>Skala 1–5: {stats.scale} item</span>
                        <span>Senarai Semak Ya/Tidak: {stats.bool} item</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Format Comparison & Executive Findings */}
            <div className="space-y-6 xl:col-span-5">
              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <h3 className="font-display text-base font-bold text-slate-900">
                  Nisbah Skala Penguasaan (1–5) vs Pematuhan (Ya/Tidak)
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  Perbandingan karakter instrumen bagi setiap komponen PBS
                </p>

                <div className="mt-4 space-y-4">
                  {COMPONENT_ORDER.map((comp) => {
                    const meta = PBS_COMPONENT_META[comp];
                    const st = analytics.byComponent[comp];
                    const scalePct =
                      st.items > 0 ? Math.round((st.scale / st.items) * 100) : 0;
                    const boolPct = 100 - scalePct;
                    return (
                      <div key={comp}>
                        <div className="flex items-baseline justify-between text-xs">
                          <span className="font-bold text-slate-900">{meta.name}</span>
                          <span className="font-mono text-[11px] text-slate-600 tabular-nums">
                            {scalePct}% Skala · {boolPct}% Ya/Tidak
                          </span>
                        </div>
                        <div className="mt-1.5 flex h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="bg-[#0F2547]"
                            style={{ width: `${scalePct}%` }}
                            title={`Skala 1–5: ${st.scale} item`}
                          />
                          <div
                            className="bg-[#C89B2B]"
                            style={{ width: `${boolPct}%` }}
                            title={`Ya/Tidak: ${st.bool} item`}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-slate-100 pt-3 text-[11px] text-slate-600">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-sm bg-[#0F2547]" />
                    <span>Skala 1–5 (Tahap Penguasaan)</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-sm bg-[#C89B2B]" />
                    <span>Senarai Semak Ya/Tidak (Pematuhan Prosedur)</span>
                  </span>
                </div>
              </div>

              {/* Executive Insights */}
              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-[#0F2547]" />
                  <h3 className="font-display text-base font-bold text-slate-900">
                    Dapatan Utama Analisis Data Drive
                  </h3>
                </div>
                <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-slate-700">
                  <li>
                    <strong>1. SEGAK & BMI paling ketat prosedur:</strong> Mengandungi{' '}
                    <span className="font-semibold tabular-nums">
                      {analytics.byComponent.SEGAK.items} item
                    </span>{' '}
                    tertinggi dengan{' '}
                    <span className="font-semibold tabular-nums">
                      {Math.round(
                        (analytics.byComponent.SEGAK.bool /
                          Math.max(1, analytics.byComponent.SEGAK.items)) *
                          100
                      )}
                      %
                    </span>{' '}
                    senarai semak pematuhan Ya/Tidak (keselamatan alatan, surat kebenaran, norma
                    BSSM & pelaporan 2 kali setahun).
                  </li>
                  <li>
                    <strong>2. PBD & PPsi berfokus penguasaan profesional:</strong> Lebih{' '}
                    <span className="font-semibold tabular-nums">60%</span> item menggunakan Skala
                    1–5 bagi menilai ketekalan pertimbangan profesional (TP1–TP6, JSU, intervensi &
                    kaunseling).
                  </li>
                  <li>
                    <strong>3. Pemantauan mendominasi komponen 4P:</strong> Dalam Bahagian C,{' '}
                    <span className="font-semibold">
                      {PBS_DOMAIN_META[analytics.topFourPDomain].shortLabel} (
                      {analytics.allDomainCounts[analytics.topFourPDomain]} item)
                    </span>{' '}
                    membentuk tumpuan terbesar diikuti Pengesanan (
                    {analytics.allDomainCounts.pengesanan} item), Pementoran (
                    {analytics.allDomainCounts.pementoran} item) & Penyelarasan (
                    {analytics.allDomainCounts.penyelarasan} item).
                  </li>
                  <li>
                    <strong>4. Audit kebersihan fail Drive:</strong> Fail{' '}
                    <span className="font-mono text-[11px]">
                      V3GMP_...SEGAK_DAN_BMI_5-9T (1).docx
                    </span>{' '}
                    dikesan sebagai salinan pendua 100% dan telah digabungkan secara bersih ke 11
                    instrumen unik.
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* SM Sains Machang PBS Coordinators Strip */}
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <h3 className="font-display text-base font-bold text-slate-900">
              Penyelaras Pelaksanaan & Penjaminan Mutu PBS SM Sains Machang
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Klik nama pegawai untuk melihat profil penuh serta jadual waktu individu.
            </p>
            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
              {COMPONENT_ORDER.map((comp) => {
                const meta = PBS_COMPONENT_META[comp];
                return (
                  <div
                    key={comp}
                    className="rounded-lg border border-slate-200 bg-slate-50/50 p-3.5"
                  >
                    <div className="flex items-center gap-2">
                      <span className={`h-2 w-2 rounded-full ${meta.dotClass}`} />
                      <span className="text-xs font-bold text-slate-900">{meta.name}</span>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-500">{meta.scopeNote}</p>
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {meta.coordinators.map((name) => {
                        const found = findStaffByText(name);
                        return found ? (
                          <button
                            key={name}
                            type="button"
                            onClick={() => onSelectStaff(found)}
                            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-left text-[11px] font-medium text-slate-800 hover:border-[#0F2547] hover:text-[#0F2547]"
                          >
                            <UserCheck className="h-3 w-3 shrink-0 text-[#C89B2B]" />
                            <span>{name}</span>
                          </button>
                        ) : (
                          <span
                            key={name}
                            className="inline-flex items-center rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-700"
                          >
                            {name}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 2: BORANG PENILAIAN DIGITAL ==================== */}
      {activeView === 'penilaian' && selectedInstrument && activeScore && (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          {/* Left Rail: 11 Instruments Picker */}
          <aside className="rounded-xl border border-slate-200 bg-white p-4 xl:col-span-4">
            <div className="border-b border-slate-100 pb-3">
              <h3 className="font-display text-sm font-bold text-slate-900">
                Pilih Instrumen KPM V3 ({instruments.length})
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                Semua skor disimpan automatik ke dashboard.
              </p>
            </div>
            <div className="mt-3 space-y-4">
              {COMPONENT_ORDER.map((comp) => {
                const compInsts = instruments.filter((i) => i.component === comp);
                const compMeta = PBS_COMPONENT_META[comp];
                return (
                  <div key={comp}>
                    <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold tracking-wide text-slate-500 uppercase">
                      <span className={`h-2 w-2 rounded-full ${compMeta.dotClass}`} />
                      <span>
                        {compMeta.name} ({compInsts.length})
                      </span>
                    </div>
                    <div className="space-y-1.5">
                      {compInsts.map((inst) => {
                        const sc = analytics.scoreMap[inst.id];
                        const isSelected = inst.id === selectedInstrument.id;
                        return (
                          <button
                            key={inst.id}
                            type="button"
                            onClick={() => openInstrumentEvaluator(inst.id)}
                            className={`flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left transition-colors ${
                              isSelected
                                ? 'border-[#0F2547] bg-[#0F2547] text-white'
                                : 'border-slate-200 bg-white text-slate-800 hover:border-[#0F2547]/50 hover:bg-slate-50'
                            }`}
                          >
                            <div className="min-w-0">
                              <div
                                className={`font-mono text-[10px] font-bold ${
                                  isSelected ? 'text-[#E5C158]' : 'text-slate-400'
                                }`}
                              >
                                {inst.code}
                              </div>
                              <div className="truncate text-xs font-semibold">{inst.roleShort}</div>
                            </div>
                            <div
                              className={`shrink-0 text-right font-mono text-[11px] font-bold tabular-nums ${
                                isSelected
                                  ? 'text-white'
                                  : sc.overallPct !== null
                                    ? 'text-emerald-700'
                                    : 'text-slate-400'
                              }`}
                            >
                              {sc.overallPct !== null
                                ? `${sc.overallPct}%`
                                : `${sc.totalItems} item`}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </aside>

          {/* Right Main Evaluator */}
          <div className="space-y-5 xl:col-span-8">
            {/* Instrument Summary & Action Header */}
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="font-mono text-xs font-bold text-[#C89B2B]">
                    {selectedInstrument.code} · {selectedInstrument.component} ·{' '}
                    {selectedInstrument.roleTier}
                  </div>
                  <h3 className="font-display mt-1 text-lg font-bold text-slate-900">
                    {selectedInstrument.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {selectedInstrument.roleLabel} · {activeScore.totalItems} item (
                    {activeScore.scaleTotal} Skala 1–5 · {activeScore.boolTotal} Ya/Tidak)
                  </p>
                </div>

                <div className="no-print flex flex-wrap items-center gap-2">
                  <a
                    href={selectedInstrument.driveViewUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-[#0F2547] hover:text-[#0F2547]"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>Fail Asal (.docx)</span>
                  </a>
                  <a
                    href={selectedInstrument.driveDownloadUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-[#0F2547] hover:text-[#0F2547]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Muat Turun</span>
                  </a>
                  <button
                    type="button"
                    onClick={handlePrintInstrumentReport}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#0F2547] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1A3563]"
                  >
                    <Printer className="h-3.5 w-3.5 text-[#E5C158]" />
                    <span>Cetak Rumusan A4</span>
                  </button>
                </div>
              </div>

              {/* Live Score Strip */}
              <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4 sm:grid-cols-4">
                <div className="rounded-lg bg-slate-50 p-3">
                  <div className="text-[11px] font-medium text-slate-500">Skor Komposit</div>
                  <div
                    className={`mt-1 font-display text-xl font-bold tabular-nums ${
                      getQualityBand(activeScore.overallPct).colorClass
                    }`}
                  >
                    {activeScore.overallPct !== null ? `${activeScore.overallPct}%` : '—'}
                  </div>
                  <div className="text-[11px] font-semibold text-slate-500">
                    {getQualityBand(activeScore.overallPct).label}
                  </div>
                </div>
                <div className="rounded-lg bg-slate-50 p-3">
                  <div className="text-[11px] font-medium text-slate-500">Item Dinilai</div>
                  <div className="mt-1 font-display text-xl font-bold text-[#0F2547] tabular-nums">
                    {activeScore.answeredCount}/{activeScore.totalItems}
                  </div>
                  <div className="text-[11px] text-slate-500 tabular-nums">
                    {activeScore.completionPct}% selesai
                  </div>
                </div>
                <div className="rounded-lg bg-slate-50 p-3">
                  <div className="text-[11px] font-medium text-slate-500">Purata Skala (1–5)</div>
                  <div className="mt-1 font-display text-xl font-bold text-[#0F2547] tabular-nums">
                    {activeScore.avgScale !== null ? `${activeScore.avgScale} / 5` : '—'}
                  </div>
                  <div className="text-[11px] text-slate-500 tabular-nums">
                    {activeScore.scaleAnswered}/{activeScore.scaleTotal} item
                  </div>
                </div>
                <div className="rounded-lg bg-slate-50 p-3">
                  <div className="text-[11px] font-medium text-slate-500">Pematuhan Ya/Tidak</div>
                  <div className="mt-1 font-display text-xl font-bold text-[#0F2547] tabular-nums">
                    {activeScore.boolCompliancePct !== null
                      ? `${activeScore.boolCompliancePct}%`
                      : '—'}
                  </div>
                  <div className="text-[11px] text-slate-500 tabular-nums">
                    {activeScore.boolYes} Ya drp {activeScore.boolAnswered} dinilai
                  </div>
                </div>
              </div>

              {/* Bahagian A: Evaluator Info */}
              <div className="mt-4 grid grid-cols-1 gap-3 border-t border-slate-100 pt-4 sm:grid-cols-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600">
                    Nama Pegawai / Penilai (Bahagian A)
                  </label>
                  <input
                    type="text"
                    value={activeRecord.evaluatorName}
                    onChange={(e) =>
                      updateActiveRecord((prev) => ({ ...prev, evaluatorName: e.target.value }))
                    }
                    placeholder="cth: En. Ahmad Sahli b. Mohd Hasan"
                    className="mt-1 h-9 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600">
                    Jawatan / Bidang
                  </label>
                  <input
                    type="text"
                    value={activeRecord.evaluatorRole}
                    onChange={(e) =>
                      updateActiveRecord((prev) => ({ ...prev, evaluatorRole: e.target.value }))
                    }
                    placeholder={selectedInstrument.roleLabel}
                    className="mt-1 h-9 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600">
                    Tarikh Penilaian
                  </label>
                  <input
                    type="date"
                    value={activeRecord.date}
                    onChange={(e) =>
                      updateActiveRecord((prev) => ({ ...prev, date: e.target.value }))
                    }
                    className="mt-1 h-9 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
                  />
                </div>
              </div>

              {/* Scale Legend + Quick Actions */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                <div className="text-[11px] text-slate-600">
                  <strong>Skala:</strong>{' '}
                  {PENJAMINAN_MUTU_SCALE_LEGEND.map((s) => `${s.value}-${s.short}`).join(' · ')}
                </div>
                <div className="no-print flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleFillQuickSampleCompliant}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-[#0F2547] hover:border-[#0F2547]"
                  >
                    <CheckCircle2 className="h-3 w-3 text-[#C89B2B]" />
                    <span>Isi Pantas (Tahap 4 / Ya)</span>
                  </button>
                  {activeScore.answeredCount > 0 && (
                    <button
                      type="button"
                      onClick={handleClearInstrumentAssessment}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:border-rose-300 hover:text-rose-700"
                    >
                      <RotateCcw className="h-3 w-3" />
                      <span>Kosongkan Skor</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Sections & Verbatim Items */}
            {selectedInstrument.sections.map((section, sectionIdx) => {
              const domMeta = PBS_DOMAIN_META[section.domain];
              const domScore = activeScore.domainStats[section.domain];
              return (
                <div
                  key={`${selectedInstrument.id}-sec-${sectionIdx}`}
                  className="overflow-hidden rounded-xl border border-slate-200 bg-white"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50/70 px-5 py-3.5">
                    <div>
                      <div className="flex items-center gap-2 text-[11px] font-bold text-[#C89B2B] uppercase">
                        <span>Bahagian {section.part}</span>
                        <span>·</span>
                        <span>{domMeta.label}</span>
                      </div>
                      <h4 className="mt-0.5 text-sm font-bold text-slate-900">
                        {section.code}. {section.title}
                      </h4>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[#0F2547] tabular-nums">
                        {domScore.pct !== null
                          ? `${domScore.pct}% (${domScore.answered}/${domScore.total})`
                          : `${section.items.length} item`}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setAddingToSectionIdx(
                            addingToSectionIdx === sectionIdx ? null : sectionIdx
                          );
                          setNewItemDraft({
                            code: `${section.code}.${section.items.length + 1}`,
                            text: '',
                            responseType: section.items[0]?.responseType ?? 'scale',
                          });
                        }}
                        className="no-print inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-[#0F2547] hover:border-[#0F2547]"
                      >
                        <Plus className="h-3 w-3" />
                        <span>Tambah Item</span>
                      </button>
                    </div>
                  </div>

                  {addingToSectionIdx === sectionIdx && (
                    <div className="no-print border-b border-slate-200 bg-amber-50/40 p-4">
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
                        <input
                          type="text"
                          value={newItemDraft.code}
                          onChange={(e) =>
                            setNewItemDraft({ ...newItemDraft, code: e.target.value })
                          }
                          placeholder="Kod (cth: 1.9)"
                          className="h-8 rounded border border-slate-300 bg-white px-2 font-mono text-xs sm:col-span-2"
                        />
                        <input
                          type="text"
                          value={newItemDraft.text}
                          onChange={(e) =>
                            setNewItemDraft({ ...newItemDraft, text: e.target.value })
                          }
                          placeholder="Penyataan item baharu..."
                          className="h-8 rounded border border-slate-300 bg-white px-2.5 text-xs sm:col-span-7"
                        />
                        <select
                          value={newItemDraft.responseType}
                          onChange={(e) =>
                            setNewItemDraft({
                              ...newItemDraft,
                              responseType: e.target.value as PbsResponseType,
                            })
                          }
                          className="h-8 rounded border border-slate-300 bg-white px-2 text-xs sm:col-span-3"
                        >
                          <option value="scale">Skala 1–5</option>
                          <option value="boolean">Ya / Tidak</option>
                        </select>
                      </div>
                      <div className="mt-2 flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setAddingToSectionIdx(null)}
                          className="rounded border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-600"
                        >
                          Batal
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAddNewItem(sectionIdx)}
                          className="rounded bg-[#0F2547] px-3 py-1 text-xs font-semibold text-white"
                        >
                          Simpan Item
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="divide-y divide-slate-100">
                    {section.items.map((item) => {
                      const val = activeRecord.responses[item.id];
                      const isEditing = editingItemId === item.id;
                      return (
                        <div key={item.id} className="px-5 py-3.5">
                          {isEditing ? (
                            <div className="space-y-2">
                              <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
                                <input
                                  type="text"
                                  value={itemEditDraft.code}
                                  onChange={(e) =>
                                    setItemEditDraft({ ...itemEditDraft, code: e.target.value })
                                  }
                                  className="h-8 rounded border border-slate-300 px-2 font-mono text-xs sm:col-span-2"
                                />
                                <input
                                  type="text"
                                  value={itemEditDraft.text}
                                  onChange={(e) =>
                                    setItemEditDraft({ ...itemEditDraft, text: e.target.value })
                                  }
                                  className="h-8 rounded border border-slate-300 px-2.5 text-xs sm:col-span-7"
                                />
                                <select
                                  value={itemEditDraft.responseType}
                                  onChange={(e) =>
                                    setItemEditDraft({
                                      ...itemEditDraft,
                                      responseType: e.target.value as PbsResponseType,
                                    })
                                  }
                                  className="h-8 rounded border border-slate-300 px-2 text-xs sm:col-span-3"
                                >
                                  <option value="scale">Skala 1–5</option>
                                  <option value="boolean">Ya / Tidak</option>
                                </select>
                              </div>
                              <div className="flex justify-end gap-2">
                                <button
                                  type="button"
                                  onClick={() => setEditingItemId(null)}
                                  className="inline-flex items-center gap-1 rounded border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-600"
                                >
                                  <X className="h-3 w-3" />
                                  <span>Batal</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleSaveEditedItem(sectionIdx, item.id)}
                                  className="inline-flex items-center gap-1 rounded bg-[#0F2547] px-3 py-1 text-xs font-semibold text-white"
                                >
                                  <Check className="h-3 w-3" />
                                  <span>Simpan</span>
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                              <div className="flex min-w-0 flex-1 items-start gap-2.5">
                                <span className="mt-0.5 w-8 shrink-0 font-mono text-xs font-bold text-[#0F2547] tabular-nums">
                                  {item.code}
                                </span>
                                <div className="min-w-0 flex-1">
                                  <p className="text-sm leading-snug text-slate-800">{item.text}</p>
                                  <input
                                    type="text"
                                    value={activeRecord.itemNotes[item.id] ?? ''}
                                    onChange={(e) =>
                                      updateActiveRecord((prev) => ({
                                        ...prev,
                                        itemNotes: {
                                          ...prev.itemNotes,
                                          [item.id]: e.target.value,
                                        },
                                      }))
                                    }
                                    placeholder="Catatan / eviden ringkas (pilihan)..."
                                    className="mt-1.5 w-full rounded border border-transparent bg-slate-50 px-2 py-1 text-[11px] text-slate-700 placeholder:text-slate-400 focus:border-slate-300 focus:bg-white focus:outline-none"
                                  />
                                </div>
                              </div>

                              <div className="flex shrink-0 items-center justify-between gap-2 lg:justify-end">
                                {item.responseType === 'scale' ? (
                                  <div
                                    className="inline-flex items-center gap-1"
                                    role="group"
                                    aria-label={`Skala item ${item.code}`}
                                  >
                                    {[1, 2, 3, 4, 5].map((n) => (
                                      <button
                                        key={n}
                                        type="button"
                                        onClick={() => handleSetResponse(item.id, n)}
                                        className={`h-8 w-8 rounded-md border font-mono text-xs font-bold transition-colors tabular-nums ${
                                          val === n
                                            ? 'border-[#0F2547] bg-[#0F2547] text-white'
                                            : 'border-slate-200 bg-white text-slate-700 hover:border-[#0F2547]'
                                        }`}
                                      >
                                        {n}
                                      </button>
                                    ))}
                                  </div>
                                ) : (
                                  <div
                                    className="inline-flex items-center gap-1"
                                    role="group"
                                    aria-label={`Semakan item ${item.code}`}
                                  >
                                    {(['Ya', 'Tidak'] as const).map((opt) => (
                                      <button
                                        key={opt}
                                        type="button"
                                        onClick={() => handleSetResponse(item.id, opt)}
                                        className={`h-8 rounded-md border px-3 text-xs font-bold transition-colors ${
                                          val === opt
                                            ? opt === 'Ya'
                                              ? 'border-emerald-700 bg-emerald-700 text-white'
                                              : 'border-rose-700 bg-rose-700 text-white'
                                            : 'border-slate-200 bg-white text-slate-700 hover:border-[#0F2547]'
                                        }`}
                                      >
                                        {opt}
                                      </button>
                                    ))}
                                  </div>
                                )}

                                <div className="no-print flex items-center gap-0.5 pl-1">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditingItemId(item.id);
                                      setItemEditDraft({
                                        code: item.code,
                                        text: item.text,
                                        responseType: item.responseType,
                                      });
                                    }}
                                    title="Edit item"
                                    className="rounded p-1.5 text-slate-400 hover:bg-slate-100 hover:text-[#0F2547]"
                                  >
                                    <Pencil className="h-3.5 w-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteItem(sectionIdx, item.id)}
                                    title="Padam item"
                                    className="rounded p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}

            {/* General Notes */}
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <label className="block text-xs font-bold text-slate-900">
                Rumusan & Cadangan Penambahbaikan Keseluruhan
              </label>
              <textarea
                rows={3}
                value={activeRecord.generalNotes}
                onChange={(e) =>
                  updateActiveRecord((prev) => ({ ...prev, generalNotes: e.target.value }))
                }
                placeholder="Rekodkan dapatan pementoran/pemantauan atau tindakan susulan sekolah bagi instrumen ini..."
                className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-800 focus:border-[#0F2547] focus:outline-none"
              />
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 3: REPOSITORI FAIL DRIVE ==================== */}
      {activeView === 'repositori' && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="flex flex-col gap-3 border-b border-slate-200 px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900">
                Repositori 11 Instrumen Rasmi KPM V3 (Google Drive Kurikulum)
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                Pautan terus ke setiap fail `.docx` asal di Google Drive berserta status penilaian
                digital.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="pointer-events-none absolute top-2.5 left-2.5 h-3.5 w-3.5 text-slate-400" />
                <input
                  type="text"
                  value={repoQuery}
                  onChange={(e) => setRepoQuery(e.target.value)}
                  placeholder="Cari instrumen / peranan..."
                  className="h-8 rounded-lg border border-slate-200 bg-slate-50 pr-3 pl-8 text-xs focus:border-[#0F2547] focus:bg-white focus:outline-none"
                />
              </div>
              <select
                value={repoFilterComp}
                onChange={(e) =>
                  setRepoFilterComp(e.target.value as PbsQualityComponent | 'semua')
                }
                className="h-8 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-semibold text-slate-700 focus:border-[#0F2547] focus:outline-none"
              >
                <option value="semua">Semua Komponen</option>
                {COMPONENT_ORDER.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 uppercase text-slate-600">
                <tr>
                  <th className="px-5 py-3 font-bold">Kod & Komponen</th>
                  <th className="px-4 py-3 font-bold">Nama Instrumen & Fail Drive</th>
                  <th className="px-4 py-3 font-bold">Lapis Peranan</th>
                  <th className="px-4 py-3 text-center font-bold">Item (Skala / YT)</th>
                  <th className="px-4 py-3 text-center font-bold">Status Penilaian</th>
                  <th className="px-5 py-3 text-right font-bold">Tindakan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredRepoInstruments.map((inst) => {
                  const sc = analytics.scoreMap[inst.id];
                  const compMeta = PBS_COMPONENT_META[inst.component];
                  const band = getQualityBand(sc.overallPct);
                  return (
                    <tr key={inst.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3.5">
                        <div className="font-mono font-bold text-[#0F2547]">{inst.code}</div>
                        <div className="mt-0.5 inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-600">
                          <span className={`h-2 w-2 rounded-full ${compMeta.dotClass}`} />
                          <span>{compMeta.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-semibold text-slate-900">{inst.title}</div>
                        <div className="mt-0.5 flex items-center gap-1 font-mono text-[11px] text-slate-500">
                          <FileText className="h-3 w-3 shrink-0 text-slate-400" />
                          <span>{inst.fileName}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-semibold text-slate-800">{inst.roleTier}</div>
                        <div className="text-[11px] text-slate-500">{inst.roleShort}</div>
                      </td>
                      <td className="px-4 py-3.5 text-center font-mono tabular-nums">
                        <div className="font-bold text-slate-900">{sc.totalItems} item</div>
                        <div className="text-[11px] text-slate-500">
                          {sc.scaleTotal}S · {sc.boolTotal}YT
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-center tabular-nums">
                        <span className={`font-bold ${band.colorClass}`}>
                          {sc.overallPct !== null ? `${sc.overallPct}% · ${band.label}` : 'Belum Dinilai'}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openInstrumentEvaluator(inst.id)}
                            className="rounded-md bg-[#0F2547] px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-[#1A3563]"
                          >
                            Nilai Digital
                          </button>
                          <a
                            href={inst.driveViewUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:border-[#0F2547] hover:text-[#0F2547]"
                          >
                            Papar Drive
                          </a>
                          <a
                            href={inst.driveDownloadUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Muat turun fail .docx asal"
                            className="rounded-md border border-slate-200 bg-white p-1.5 text-slate-600 hover:border-[#0F2547] hover:text-[#0F2547]"
                          >
                            <Download className="h-3.5 w-3.5" />
                          </a>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="border-t border-slate-200 bg-slate-50 px-5 py-3 text-[11px] text-slate-600">
            Nota Audit Drive: Folder sumber mengandungi 12 fail `.docx`. Fail{' '}
            <span className="font-mono">{PENJAMINAN_MUTU_DRIVE_AUDIT.duplicateFileName}</span> telah
            disahkan identik (MD5 sepadan) dengan{' '}
            <span className="font-mono">{PENJAMINAN_MUTU_DRIVE_AUDIT.duplicateOf}</span> dan
            disatukan supaya statistik kekal tepat pada 11 instrumen unik.
          </div>
        </div>
      )}
    </div>
  );
};
