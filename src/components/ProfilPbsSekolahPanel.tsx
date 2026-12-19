import React, { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Award,
  Brain,
  Check,
  ExternalLink,
  FileText,
  Pencil,
  RotateCcw,
  Scale,
  X,
} from 'lucide-react';
import {
  DEFAULT_PROFIL_PBS_SEKOLAH,
  HollandCodeItem,
  PROFIL_PBS_PDF_PATH,
  ProfilPbsSekolahData,
  TraitScoreItem,
} from '../data/profilPbsSekolahData';
import { useEditableSlice } from '../utils/editableDataStore';

type CohortKey = 't1' | 't2' | 't3' | 't4' | 't5';

const HollandBarChart: React.FC<{ items: HollandCodeItem[]; subtitle: string }> = ({
  items,
  subtitle,
}) => {
  const maxVal = Math.max(1, ...items.map((i) => i.count));
  return (
    <div>
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <div className="text-xs font-bold text-slate-900">Kod Holland Teratas (Top 12 · RIASEC)</div>
        <div className="text-[11px] text-slate-500">{subtitle}</div>
      </div>
      <div className="grid grid-cols-6 gap-2 sm:grid-cols-12">
        {items.map((item) => {
          const heightPct = Math.max(14, Math.round((item.count / maxVal) * 100));
          return (
            <div key={item.code} className="flex flex-col items-center">
              <div className="font-mono text-[11px] font-bold text-[#0F2547] tabular-nums">
                {item.count}
              </div>
              <div className="mt-1 flex h-28 w-full items-end justify-center rounded-md bg-slate-50 px-1 py-1">
                <div
                  className="w-full max-w-[26px] rounded-t bg-[#0F2547] transition-all"
                  style={{ height: `${heightPct}%` }}
                />
              </div>
              <div className="mt-1.5 font-mono text-[11px] font-semibold text-slate-700">
                {item.code}
              </div>
            </div>
          );
        })}
      </div>
      <p className="mt-3 text-[11px] text-slate-500">
        R = Realistik · I = Investigatif · A = Artistik · S = Sosial · E = Enterprising · K =
        Konvensional
      </p>
    </div>
  );
};

const TraitListGrid: React.FC<{ items: TraitScoreItem[]; accentClass?: string }> = ({
  items,
  accentClass = 'bg-emerald-600',
}) => {
  return (
    <div className="grid grid-cols-1 gap-x-6 gap-y-2.5 md:grid-cols-2">
      {items.map((item) => {
        const barColor =
          item.highPct >= 75
            ? accentClass
            : item.highPct >= 50
              ? 'bg-amber-500'
              : 'bg-rose-500';
        return (
          <div key={item.trait}>
            <div className="flex items-baseline justify-between text-xs">
              <span className="font-medium text-slate-800">{item.trait}</span>
              <span className="font-mono font-bold text-slate-900 tabular-nums">
                {item.highPct.toFixed(2)}%
              </span>
            </div>
            <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className={`h-full rounded-full ${barColor}`}
                style={{ width: `${Math.min(100, Math.max(2, item.highPct))}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};

export const ProfilPbsSekolahPanel: React.FC = () => {
  const [profil, setProfil, resetProfil, isProfilCustom] = useEditableSlice<ProfilPbsSekolahData>(
    'profil_pbs_sekolah_v1',
    DEFAULT_PROFIL_PBS_SEKOLAH
  );

  const [selectedCohort, setSelectedCohort] = useState<CohortKey>('t5');
  const [editingSummary, setEditingSummary] = useState(false);
  const [draft, setDraft] = useState({
    pbdTotalRecords: profil.pbd.totalRecords,
    pbdTp3Tp6Pct: profil.pbd.tp3Tp6Pct,
    uasaTotalRecords: profil.uasa.totalRecords,
    uasaOverallMinCPct: profil.uasa.overallMinCPct,
    uasaMatMinCPct: profil.uasa.subjects.find((s) => s.subject === 'Matematik')?.minCPct ?? 56.75,
    pajskTotalStudents: profil.pajsk.totalStudents,
    pajskGradeAPct: profil.pajsk.grades[0]?.pct ?? 74.22,
    segakTotalTested: profil.segak.totalTested,
    segakFitPct: profil.segak.fitOrAbovePct,
    bmiNormalPct: profil.bmi.normalPct,
    bmiOverweightObesePct: profil.bmi.overweightObesePct,
    ppsiHighestBandPct: profil.psikometrik.highestBandPct,
  });

  const openEditor = () => {
    setDraft({
      pbdTotalRecords: profil.pbd.totalRecords,
      pbdTp3Tp6Pct: profil.pbd.tp3Tp6Pct,
      uasaTotalRecords: profil.uasa.totalRecords,
      uasaOverallMinCPct: profil.uasa.overallMinCPct,
      uasaMatMinCPct: profil.uasa.subjects.find((s) => s.subject === 'Matematik')?.minCPct ?? 56.75,
      pajskTotalStudents: profil.pajsk.totalStudents,
      pajskGradeAPct: profil.pajsk.grades[0]?.pct ?? 74.22,
      segakTotalTested: profil.segak.totalTested,
      segakFitPct: profil.segak.fitOrAbovePct,
      bmiNormalPct: profil.bmi.normalPct,
      bmiOverweightObesePct: profil.bmi.overweightObesePct,
      ppsiHighestBandPct: profil.psikometrik.highestBandPct,
    });
    setEditingSummary(true);
  };

  const handleSaveDraft = (e: React.FormEvent) => {
    e.preventDefault();
    const tp3 = Math.min(100, Math.max(0, Number(draft.pbdTp3Tp6Pct) || 0));
    const gradeA = Math.min(100, Math.max(0, Number(draft.pajskGradeAPct) || 0));
    const pajskCount = Math.max(0, Number(draft.pajskTotalStudents) || 0);
    const countA = Math.round((gradeA / 100) * pajskCount);
    const countB = Math.max(0, pajskCount - countA);

    setProfil((prev) => ({
      ...prev,
      pbd: {
        ...prev.pbd,
        totalRecords: Number(draft.pbdTotalRecords) || prev.pbd.totalRecords,
        tp3Tp6Pct: tp3,
        tp1Tp2Pct: +(100 - tp3).toFixed(2),
      },
      uasa: {
        ...prev.uasa,
        totalRecords: Number(draft.uasaTotalRecords) || prev.uasa.totalRecords,
        overallMinCPct: Number(draft.uasaOverallMinCPct) || 0,
        subjects: prev.uasa.subjects.map((s) =>
          s.subject === 'Matematik'
            ? { ...s, minCPct: Math.min(100, Math.max(0, Number(draft.uasaMatMinCPct) || 0)) }
            : s
        ),
      },
      pajsk: {
        ...prev.pajsk,
        totalStudents: pajskCount,
        grades: prev.pajsk.grades.map((g, idx) =>
          idx === 0
            ? { ...g, pct: gradeA, count: countA }
            : idx === 1
              ? { ...g, pct: +(100 - gradeA).toFixed(2), count: countB }
              : g
        ),
      },
      segak: {
        ...prev.segak,
        totalTested: Number(draft.segakTotalTested) || prev.segak.totalTested,
        fitOrAbovePct: Math.min(100, Math.max(0, Number(draft.segakFitPct) || 0)),
      },
      bmi: {
        ...prev.bmi,
        normalPct: Math.min(100, Math.max(0, Number(draft.bmiNormalPct) || 0)),
        overweightObesePct: Math.min(100, Math.max(0, Number(draft.bmiOverweightObesePct) || 0)),
      },
      psikometrik: {
        ...prev.psikometrik,
        highestBandPct: Math.min(100, Math.max(0, Number(draft.ppsiHighestBandPct) || 0)),
      },
    }));
    setEditingSummary(false);
  };

  const uasaMat = profil.uasa.subjects.find((s) => s.subject === 'Matematik');
  const pbdMat = profil.pbd.subjects.find((s) => s.subject === 'Matematik');
  const matGap =
    pbdMat && uasaMat ? +(pbdMat.tp3Tp6Pct - uasaMat.minCPct).toFixed(2) : 43.25;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <div className="text-xs font-semibold tracking-wider text-[#C89B2B] uppercase">
              Profil Pentaksiran Sekolah · {profil.schoolCode} · {profil.schoolType} · {profil.ppd}
            </div>
            <h3 className="font-display mt-1 text-lg font-bold text-slate-900">
              Analisis Prestasi Sebenar PBS Sekolah ({profil.schoolName})
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Sumber: {profil.sourceLabel} · Dijana pada {profil.generatedAt} · Disegerakkan terus
              bersama Instrumen Penjaminan Mutu KPM V3
            </p>
          </div>

          <div className="no-print flex flex-wrap items-center gap-2">
            <a
              href={PROFIL_PBS_PDF_PATH}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-[#0F2547] hover:border-[#0F2547]"
            >
              <FileText className="h-3.5 w-3.5 text-[#C89B2B]" />
              <span>Buka PDF Profil Rasmi</span>
              <ExternalLink className="h-3 w-3 opacity-70" />
            </a>
            {isProfilCustom && (
              <button
                type="button"
                onClick={resetProfil}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Asal</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => (editingSummary ? setEditingSummary(false) : openEditor())}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-[#0F2547]"
            >
              <Pencil className="h-3.5 w-3.5 text-[#C89B2B]" />
              <span>{editingSummary ? 'Tutup Edit' : 'Edit Metrik Profil'}</span>
            </button>
          </div>
        </div>

        {/* Inline Editable Metrics Form */}
        {editingSummary && (
          <form
            onSubmit={handleSaveDraft}
            className="no-print mt-4 rounded-lg border border-slate-200 bg-slate-50 p-4"
          >
            <div className="mb-3 text-xs font-bold text-[#0F2547]">
              Suntingan Pantas Metrik Utama Profil PBS Sekolah
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              <label className="text-[11px] font-semibold text-slate-600">
                PBD Rekod
                <input
                  type="number"
                  value={draft.pbdTotalRecords}
                  onChange={(e) => setDraft({ ...draft, pbdTotalRecords: Number(e.target.value) })}
                  className="mt-1 h-8 w-full rounded border border-slate-300 bg-white px-2 font-mono text-xs text-slate-900"
                />
              </label>
              <label className="text-[11px] font-semibold text-slate-600">
                PBD TP3–TP6 (%)
                <input
                  type="number"
                  step="0.01"
                  value={draft.pbdTp3Tp6Pct}
                  onChange={(e) => setDraft({ ...draft, pbdTp3Tp6Pct: Number(e.target.value) })}
                  className="mt-1 h-8 w-full rounded border border-slate-300 bg-white px-2 font-mono text-xs text-slate-900"
                />
              </label>
              <label className="text-[11px] font-semibold text-slate-600">
                UASA Min. C (%)
                <input
                  type="number"
                  step="0.01"
                  value={draft.uasaOverallMinCPct}
                  onChange={(e) =>
                    setDraft({ ...draft, uasaOverallMinCPct: Number(e.target.value) })
                  }
                  className="mt-1 h-8 w-full rounded border border-slate-300 bg-white px-2 font-mono text-xs text-slate-900"
                />
              </label>
              <label className="text-[11px] font-semibold text-slate-600">
                UASA Matematik Min. C (%)
                <input
                  type="number"
                  step="0.01"
                  value={draft.uasaMatMinCPct}
                  onChange={(e) => setDraft({ ...draft, uasaMatMinCPct: Number(e.target.value) })}
                  className="mt-1 h-8 w-full rounded border border-slate-300 bg-white px-2 font-mono text-xs text-slate-900"
                />
              </label>
              <label className="text-[11px] font-semibold text-slate-600">
                PAJSK Gred A (%)
                <input
                  type="number"
                  step="0.01"
                  value={draft.pajskGradeAPct}
                  onChange={(e) => setDraft({ ...draft, pajskGradeAPct: Number(e.target.value) })}
                  className="mt-1 h-8 w-full rounded border border-slate-300 bg-white px-2 font-mono text-xs text-slate-900"
                />
              </label>
              <label className="text-[11px] font-semibold text-slate-600">
                SEGAK Cergas+ (%)
                <input
                  type="number"
                  step="0.01"
                  value={draft.segakFitPct}
                  onChange={(e) => setDraft({ ...draft, segakFitPct: Number(e.target.value) })}
                  className="mt-1 h-8 w-full rounded border border-slate-300 bg-white px-2 font-mono text-xs text-slate-900"
                />
              </label>
              <label className="text-[11px] font-semibold text-slate-600">
                BMI Normal (%)
                <input
                  type="number"
                  step="0.01"
                  value={draft.bmiNormalPct}
                  onChange={(e) => setDraft({ ...draft, bmiNormalPct: Number(e.target.value) })}
                  className="mt-1 h-8 w-full rounded border border-slate-300 bg-white px-2 font-mono text-xs text-slate-900"
                />
              </label>
              <label className="text-[11px] font-semibold text-slate-600">
                PPsi Jalur Tertinggi (%)
                <input
                  type="number"
                  step="0.01"
                  value={draft.ppsiHighestBandPct}
                  onChange={(e) =>
                    setDraft({ ...draft, ppsiHighestBandPct: Number(e.target.value) })
                  }
                  className="mt-1 h-8 w-full rounded border border-slate-300 bg-white px-2 font-mono text-xs text-slate-900"
                />
              </label>
            </div>
            <div className="mt-3 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingSummary(false)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700"
              >
                <X className="h-3.5 w-3.5" />
                <span>Batal</span>
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-lg bg-[#0F2547] px-3.5 py-1.5 text-xs font-semibold text-white"
              >
                <Check className="h-3.5 w-3.5 text-[#E5C158]" />
                <span>Simpan Profil</span>
              </button>
            </div>
          </form>
        )}

        {/* 6 Core School Assessment KPIs */}
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
          <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5">
            <div className="text-[11px] font-semibold text-slate-500">PBD (TP3–TP6)</div>
            <div className="mt-1 font-display text-2xl font-bold text-emerald-700 tabular-nums">
              {profil.pbd.tp3Tp6Pct.toFixed(2)}%
            </div>
            <div className="mt-0.5 text-[11px] text-slate-600 tabular-nums">
              {profil.pbd.totalRecords.toLocaleString()} rekod · TP1–2: {profil.pbd.tp1Tp2Pct}%
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5">
            <div className="text-[11px] font-semibold text-slate-500">UASA (Min. C)</div>
            <div className="mt-1 font-display text-2xl font-bold text-[#0F2547] tabular-nums">
              {profil.uasa.overallMinCPct.toFixed(2)}%
            </div>
            <div className="mt-0.5 text-[11px] text-slate-600 tabular-nums">
              {profil.uasa.totalRecords.toLocaleString()} rekod · Gred A: {profil.uasa.grades.A}%
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5">
            <div className="text-[11px] font-semibold text-slate-500">PAJSK (Gred A)</div>
            <div className="mt-1 font-display text-2xl font-bold text-violet-700 tabular-nums">
              {profil.pajsk.grades[0]?.pct.toFixed(2)}%
            </div>
            <div className="mt-0.5 text-[11px] text-slate-600 tabular-nums">
              100% Gred A & B · {profil.pajsk.totalStudents} murid
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5">
            <div className="text-[11px] font-semibold text-slate-500">SEGAK (Cergas+)</div>
            <div className="mt-1 font-display text-2xl font-bold text-amber-700 tabular-nums">
              {profil.segak.fitOrAbovePct.toFixed(2)}%
            </div>
            <div className="mt-0.5 text-[11px] text-slate-600 tabular-nums">
              {profil.segak.totalTested} diuji · 33 perlu bimbingan
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5">
            <div className="text-[11px] font-semibold text-slate-500">BMI Normal</div>
            <div className="mt-1 font-display text-2xl font-bold text-teal-700 tabular-nums">
              {profil.bmi.normalPct.toFixed(2)}%
            </div>
            <div className="mt-0.5 text-[11px] text-rose-700 font-medium tabular-nums">
              {profil.bmi.overweightObesePct.toFixed(2)}% berlebihan + obes
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5">
            <div className="text-[11px] font-semibold text-slate-500">Psikometrik (PPsi)</div>
            <div className="mt-1 font-display text-2xl font-bold text-[#0F2547] tabular-nums">
              {profil.psikometrik.highestBandPct.toFixed(2)}%
            </div>
            <div className="mt-0.5 text-[11px] text-slate-600 tabular-nums">
              {profil.psikometrik.totalAssessed} murid · T5: {profil.psikometrik.t5DominantImk}
            </div>
          </div>
        </div>
      </div>

      {/* Actionable Alert: PBD vs UASA Matematik Discrepancy */}
      <div className="rounded-xl border border-amber-200 bg-amber-50/75 px-5 py-4">
        <div className="flex items-start gap-3">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
          <div className="text-xs leading-relaxed text-slate-800">
            <span className="font-bold text-slate-900">
              Fokus Intervensi Penjaminan Mutu (Penyelarasan PBD vs UASA):
            </span>{' '}
            Pencapaian PBD Matematik mencatat{' '}
            <strong className="tabular-nums">{pbdMat?.tp3Tp6Pct.toFixed(2)}% (TP3–TP6)</strong>,
            namun UASA Matematik tahap minimum C berada pada{' '}
            <strong className="text-rose-700 tabular-nums">
              {uasaMat?.minCPct.toFixed(2)}%
            </strong>{' '}
            (jurang <strong className="tabular-nums">{matGap.toFixed(2)}%</strong> berbanding BM{' '}
            99.69%, BI 97.85% & Sejarah 97.55%). Disyorkan penyelarasan skor & audit item oleh
            Panitia Matematik (Instrumen <strong>V3-ML-PBD</strong> & <strong>V3-GMP-PBD</strong>)
            serta intervensi berfokus bersama program pemakanan sihat bagi{' '}
            <strong className="tabular-nums">{profil.bmi.overweightObesePct.toFixed(2)}%</strong>{' '}
            murid kategori BMI berlebihan/obes.
          </div>
        </div>
      </div>

      {/* Row 1: PBD vs UASA Side-by-Side Comparison */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* PBD Card */}
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3.5">
            <div>
              <h4 className="font-display text-base font-bold text-slate-900">
                PBD — Pentaksiran Bilik Darjah
              </h4>
              <p className="mt-0.5 text-xs text-slate-500">
                Taburan mengikut kategori Tahap Penguasaan (TP)
              </p>
            </div>
            <span className="font-mono text-xs font-bold text-[#0F2547] tabular-nums">
              {profil.pbd.totalRecords.toLocaleString()} rekod
            </span>
          </div>

          <div className="mt-4">
            <div className="flex items-baseline justify-between">
              <div className="flex items-baseline gap-2">
                <span className="font-display text-3xl font-bold text-emerald-700 tabular-nums">
                  {profil.pbd.tp3Tp6Pct.toFixed(2)}%
                </span>
                <span className="text-xs font-medium text-slate-600">murid pada TP3–TP6</span>
              </div>
              <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                TP1–TP2: {profil.pbd.tp1Tp2Pct.toFixed(2)}% · TD: {profil.pbd.tdPct.toFixed(2)}%
              </span>
            </div>
            <div className="mt-2 flex h-3 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="bg-rose-500"
                style={{ width: `${Math.max(profil.pbd.tp1Tp2Pct, 0.3)}%` }}
              />
              <div className="bg-emerald-600" style={{ width: `${profil.pbd.tp3Tp6Pct}%` }} />
            </div>
          </div>

          <div className="mt-5 space-y-3">
            {profil.pbd.subjects.map((sub) => (
              <div key={sub.subject}>
                <div className="flex items-baseline justify-between text-xs">
                  <span className="font-semibold text-slate-800">{sub.subject}</span>
                  <span className="font-mono text-xs font-bold text-emerald-700 tabular-nums">
                    {sub.tp3Tp6Pct.toFixed(2)}% TP3–TP6
                    <span className="ml-2 font-normal text-slate-400">
                      (TP1–2: {sub.tp1Tp2Pct.toFixed(2)}%)
                    </span>
                  </span>
                </div>
                <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-emerald-600"
                    style={{ width: `${sub.tp3Tp6Pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* UASA Card */}
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3.5">
            <div>
              <h4 className="font-display text-base font-bold text-slate-900">
                UASA — Ujian Akhir Sesi Akademik
              </h4>
              <p className="mt-0.5 text-xs text-slate-500">
                Taburan gred keseluruhan & pencapaian minimum C (BM, BI, MAT, SEJ)
              </p>
            </div>
            <span className="font-mono text-xs font-bold text-[#0F2547] tabular-nums">
              {profil.uasa.totalRecords.toLocaleString()} rekod
            </span>
          </div>

          <div className="mt-4">
            <div className="flex items-baseline gap-2">
              <span className="font-display text-3xl font-bold text-[#0F2547] tabular-nums">
                {profil.uasa.overallMinCPct.toFixed(2)}%
              </span>
              <span className="text-xs font-medium text-slate-600">
                minimum C (BM, BI, MAT, SEJ)
              </span>
            </div>

            {/* Stacked Grade Bar */}
            <div className="mt-2 flex h-3 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="bg-emerald-700"
                style={{ width: `${profil.uasa.grades.A}%` }}
                title={`Gred A: ${profil.uasa.grades.A}%`}
              />
              <div
                className="bg-emerald-500"
                style={{ width: `${profil.uasa.grades.B}%` }}
                title={`Gred B: ${profil.uasa.grades.B}%`}
              />
              <div
                className="bg-lime-500"
                style={{ width: `${profil.uasa.grades.C}%` }}
                title={`Gred C: ${profil.uasa.grades.C}%`}
              />
              <div
                className="bg-amber-400"
                style={{ width: `${profil.uasa.grades.D}%` }}
                title={`Gred D: ${profil.uasa.grades.D}%`}
              />
              <div
                className="bg-orange-500"
                style={{ width: `${profil.uasa.grades.E}%` }}
                title={`Gred E: ${profil.uasa.grades.E}%`}
              />
              <div
                className="bg-rose-600"
                style={{ width: `${Math.max(profil.uasa.grades.F, 0.5)}%` }}
                title={`Gred F: ${profil.uasa.grades.F}%`}
              />
            </div>

            <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 font-mono text-[11px] text-slate-600 tabular-nums">
              <span>A: {profil.uasa.grades.A.toFixed(2)}%</span>
              <span>B: {profil.uasa.grades.B.toFixed(2)}%</span>
              <span>C: {profil.uasa.grades.C.toFixed(2)}%</span>
              <span>D: {profil.uasa.grades.D.toFixed(2)}%</span>
              <span>E: {profil.uasa.grades.E.toFixed(2)}%</span>
              <span>F: {profil.uasa.grades.F.toFixed(2)}%</span>
              <span>TD: {profil.uasa.grades.TD.toFixed(2)}%</span>
            </div>
          </div>

          <div className="mt-4 space-y-3">
            {profil.uasa.subjects.map((sub) => {
              const isAlert = sub.minCPct < 75;
              return (
                <div key={sub.subject}>
                  <div className="flex items-baseline justify-between text-xs">
                    <span className="font-semibold text-slate-800">{sub.subject}</span>
                    <span
                      className={`font-mono text-xs font-bold tabular-nums ${
                        isAlert ? 'text-rose-700' : 'text-emerald-700'
                      }`}
                    >
                      {sub.minCPct.toFixed(2)}% Min. C
                      {isAlert ? ' · Perlu Intervensi' : ''}
                    </span>
                  </div>
                  <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full ${isAlert ? 'bg-amber-500' : 'bg-[#0F2547]'}`}
                      style={{ width: `${sub.minCPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Row 2: PAJSK, SEGAK & BMI (3-Column Breakdown) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* PAJSK */}
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <Award className="h-4 w-4 text-[#C89B2B]" />
              <div>
                <h4 className="font-display text-sm font-bold text-slate-900">
                  PAJSK — Kokurikulum
                </h4>
                <p className="text-[11px] text-slate-500">Taburan gred · {profil.pajsk.year}</p>
              </div>
            </div>
            <span className="font-mono text-xs font-bold text-[#0F2547] tabular-nums">
              {profil.pajsk.totalStudents} murid
            </span>
          </div>

          <div className="mt-3.5 space-y-2.5">
            {profil.pajsk.grades.map((g, i) => (
              <div key={g.label}>
                <div className="flex items-baseline justify-between text-xs">
                  <span className="font-semibold text-slate-800">{g.label}</span>
                  <span className="font-mono text-slate-700 tabular-nums">
                    <strong>{g.pct.toFixed(2)}%</strong> ({g.count})
                  </span>
                </div>
                <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full ${i === 0 ? 'bg-[#0F2547]' : 'bg-[#C89B2B]'}`}
                    style={{ width: `${g.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* SEGAK */}
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-rose-600" />
              <div>
                <h4 className="font-display text-sm font-bold text-slate-900">
                  SEGAK — Kecergasan Fizikal
                </h4>
                <p className="text-[11px] text-slate-500">
                  {profil.segak.fitOrAbovePct.toFixed(2)}% Cergas ke atas
                </p>
              </div>
            </div>
            <span className="font-mono text-xs font-bold text-[#0F2547] tabular-nums">
              {profil.segak.totalTested} diuji
            </span>
          </div>

          <div className="mt-3.5 space-y-2.5">
            {profil.segak.levels.map((lvl, idx) => {
              const barColor =
                idx <= 1
                  ? 'bg-emerald-600'
                  : idx === 2
                    ? 'bg-lime-600'
                    : idx === 3
                      ? 'bg-amber-500'
                      : 'bg-rose-600';
              return (
                <div key={lvl.label}>
                  <div className="flex items-baseline justify-between text-xs">
                    <span className="font-semibold text-slate-800">{lvl.label}</span>
                    <span className="font-mono text-slate-700 tabular-nums">
                      <strong>{lvl.pct.toFixed(2)}%</strong> ({lvl.count})
                    </span>
                  </div>
                  <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full ${barColor}`}
                      style={{ width: `${Math.max(lvl.pct, lvl.count > 0 ? 1.5 : 0)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* BMI */}
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <Scale className="h-4 w-4 text-teal-700" />
              <div>
                <h4 className="font-display text-sm font-bold text-slate-900">
                  BMI — Status Berat Badan
                </h4>
                <p className="text-[11px] text-slate-500">Jalur 10 tahun ke atas</p>
              </div>
            </div>
            <span className="font-mono text-xs font-bold text-[#0F2547] tabular-nums">
              {profil.bmi.totalRecords} rekod
            </span>
          </div>

          <div className="mt-3.5 flex items-baseline justify-between">
            <div>
              <div className="font-display text-2xl font-bold text-emerald-700 tabular-nums">
                {profil.bmi.normalPct.toFixed(2)}%
              </div>
              <div className="text-[11px] text-slate-500">Berat badan normal</div>
            </div>
            <div className="text-right">
              <div className="font-display text-xl font-bold text-amber-700 tabular-nums">
                {profil.bmi.overweightObesePct.toFixed(2)}%
              </div>
              <div className="text-[11px] text-slate-500">Berlebihan + Obes</div>
            </div>
          </div>

          <div className="mt-3 flex h-3 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="bg-sky-500"
              style={{ width: `${profil.bmi.kurusPct}%` }}
              title={`Kurus: ${profil.bmi.kurusPct}%`}
            />
            <div
              className="bg-emerald-600"
              style={{ width: `${profil.bmi.normalPct}%` }}
              title={`Normal: ${profil.bmi.normalPct}%`}
            />
            <div
              className="bg-amber-500"
              style={{ width: `${profil.bmi.berlebihanPct}%` }}
              title={`Berlebihan: ${profil.bmi.berlebihanPct}%`}
            />
            <div
              className="bg-rose-600"
              style={{ width: `${profil.bmi.obesPct}%` }}
              title={`Obes: ${profil.bmi.obesPct}%`}
            />
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2 text-xs tabular-nums">
            <div className="rounded-md bg-slate-50 px-2.5 py-1.5">
              <span className="text-slate-500">Kurus: </span>
              <strong className="text-sky-700">{profil.bmi.kurusPct.toFixed(2)}%</strong>
            </div>
            <div className="rounded-md bg-slate-50 px-2.5 py-1.5">
              <span className="text-slate-500">Normal: </span>
              <strong className="text-emerald-700">{profil.bmi.normalPct.toFixed(2)}%</strong>
            </div>
            <div className="rounded-md bg-slate-50 px-2.5 py-1.5">
              <span className="text-slate-500">Berlebihan: </span>
              <strong className="text-amber-700">{profil.bmi.berlebihanPct.toFixed(2)}%</strong>
            </div>
            <div className="rounded-md bg-slate-50 px-2.5 py-1.5">
              <span className="text-slate-500">Obes: </span>
              <strong className="text-rose-700">{profil.bmi.obesPct.toFixed(2)}%</strong>
            </div>
          </div>

          <div className="mt-3 border-t border-slate-100 pt-2.5 text-[11px] text-slate-500">
            Umur 5–9 tahun: {profil.bmi.age5to9Note}
          </div>
        </div>
      </div>

      {/* Row 3: Psikometrik (PPsi) Interactive 5-Cohort Explorer */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-200 bg-slate-50/70 px-5 py-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-2.5">
              <Brain className="mt-0.5 h-5 w-5 shrink-0 text-[#0F2547]" />
              <div>
                <h4 className="font-display text-base font-bold text-slate-900">
                  Psikometrik (PPsi) — Analisis Mengikut Kohort Tingkatan 1 hingga 5
                </h4>
                <p className="mt-0.5 text-xs text-slate-600 tabular-nums">
                  {profil.psikometrik.instrumentCount} Instrumen (IMK · ITP · IKP) ·{' '}
                  {profil.psikometrik.cohortCount} Kohort · {profil.psikometrik.totalAssessed} Murid
                  Ditaksir · {profil.psikometrik.highestBandPct.toFixed(2)}% pada jalur tertinggi ·
                  IMK T5 Dominan: <strong>{profil.psikometrik.t5DominantImk}</strong>
                </p>
              </div>
            </div>

            {/* Cohort Switcher */}
            <div className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-slate-200 bg-white p-1">
              {(
                [
                  { id: 't1', label: `T1 (${profil.psikometrik.t1.students})` },
                  { id: 't2', label: `T2 (${profil.psikometrik.t2.students})` },
                  { id: 't3', label: `T3 (${profil.psikometrik.t3.students})` },
                  { id: 't4', label: `T4 (${profil.psikometrik.t4.students})` },
                  { id: 't5', label: `T5 (${profil.psikometrik.t5.students})` },
                ] as { id: CohortKey; label: string }[]
              ).map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelectedCohort(c.id)}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors tabular-nums ${
                    selectedCohort === c.id
                      ? 'bg-[#0F2547] text-white'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="p-5">
          {selectedCohort === 't1' && (
            <HollandBarChart
              items={profil.psikometrik.t1.hollandTop12}
              subtitle={`Tingkatan 1 · ${profil.psikometrik.t1.students} murid · Minat Kerjaya (IMK)`}
            />
          )}

          {selectedCohort === 't2' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <div className="text-sm font-bold text-slate-900">
                    Tingkatan 2 · ITP (Inventori Tret Personaliti)
                  </div>
                  <div className="text-xs text-slate-500 tabular-nums">
                    {profil.psikometrik.t2.students} murid ·{' '}
                    <strong className="text-emerald-700">
                      {profil.psikometrik.t2.itpHighPct.toFixed(2)}%
                    </strong>{' '}
                    tahap tinggi · Ketelusan:{' '}
                    <strong className="text-[#0F2547]">
                      {profil.psikometrik.t2.ketelusanPct.toFixed(2)}%
                    </strong>
                  </div>
                </div>
                <span className="text-[11px] text-slate-500">
                  Terkuat: Analitikal (87.50%), Autonomi & Menolong (85.58%)
                </span>
              </div>
              <TraitListGrid items={profil.psikometrik.t2.traits} />
            </div>
          )}

          {selectedCohort === 't3' && (
            <div className="space-y-6">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div>
                    <div className="text-sm font-bold text-slate-900">
                      Tingkatan 3 · IKP (Inventori Kecerdasan Pelbagai)
                    </div>
                    <div className="text-xs text-slate-500 tabular-nums">
                      {profil.psikometrik.t3.students} murid ·{' '}
                      <strong className="text-emerald-700">
                        {profil.psikometrik.t3.ikpHighPct.toFixed(2)}%
                      </strong>{' '}
                      tahap tinggi merentas 10 kecerdasan
                    </div>
                  </div>
                  <span className="text-[11px] text-slate-500">
                    Terkuat: Intrapersonal (92.17%), Eksistensial & Interpersonal (91.30%)
                  </span>
                </div>
                <TraitListGrid items={profil.psikometrik.t3.ikpConstructs} />
              </div>

              <div className="border-t border-slate-100 pt-5">
                <HollandBarChart
                  items={profil.psikometrik.t3.hollandTop12}
                  subtitle={`Tingkatan 3 · ${profil.psikometrik.t3.students} murid · Minat Kerjaya (IMK)`}
                />
              </div>
            </div>
          )}

          {selectedCohort === 't4' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <div className="text-sm font-bold text-slate-900">
                    Tingkatan 4 · ITP (Inventori Tret Personaliti)
                  </div>
                  <div className="text-xs text-slate-500 tabular-nums">
                    {profil.psikometrik.t4.students} murid ·{' '}
                    <strong className="text-emerald-700">
                      {profil.psikometrik.t4.itpHighPct.toFixed(2)}%
                    </strong>{' '}
                    tahap tinggi (+14.18% berbanding T2) · Ketelusan:{' '}
                    <strong className="text-[#0F2547]">
                      {profil.psikometrik.t4.ketelusanPct.toFixed(2)}%
                    </strong>
                  </div>
                </div>
                <span className="text-[11px] text-slate-500">
                  Terkuat: Intelektual (96.49%), Analitikal, Menolong & Pencapaian (92.98%)
                </span>
              </div>
              <TraitListGrid items={profil.psikometrik.t4.traits} />
            </div>
          )}

          {selectedCohort === 't5' && (
            <HollandBarChart
              items={profil.psikometrik.t5.hollandTop12}
              subtitle={`Tingkatan 5 · ${profil.psikometrik.t5.students} murid · Dominan: ${profil.psikometrik.t5DominantImk} (STEM / Penyelidikan)`}
            />
          )}
        </div>
      </div>
    </div>
  );
};
