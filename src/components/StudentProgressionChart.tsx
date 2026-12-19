import React, { useEffect, useId, useMemo, useState } from 'react';
import { ArrowDownRight, ArrowUpRight, Minus, TrendingUp } from 'lucide-react';
import { StudentExamRecord } from '../utils/examSpreadsheetParser';

export interface StudentProgressionChartProps {
  studentName: string;
  latestTingkatan: number;
  latestKelas: string;
  records: StudentExamRecord[];
  availableSubjects: string[];
  selectedSubject: string;
  onSelectSubject: (subject: string) => void;
}

type ProgressionViewMode = 'tingkatan' | 'peperiksaan';
type ProgressionMetric = 'purata' | 'gps' | 'bilA';

interface TingkatanMilestone {
  tingkatan: number;
  label: string;
  shortLabel: string;
  hasData: boolean;
  examCount: number;
  tahunLabel: string;
  kelasLabel: string;
  latestExamName: string;
  purata: number | null;
  gps: number | null;
  avgBilA: number | null;
  latestBilA: number | null;
  latestBilAmbil: number | null;
  peratusLulus: number | null;
  subjectMark: number | null;
  subjectLatestGrade: string | null;
  subjectExamCount: number;
}

interface ChartPlotPoint {
  id: string;
  tingkatan: number;
  xLabel: string;
  subLabel: string;
  value: number | null;
  badgeText: string;
  hasData: boolean;
  detailTitle: string;
  detailMeta: string;
  purata: number | null;
  gps: number | null;
  bilAText: string;
  lulusText: string;
  subjectGrade: string | null;
}

function getGradeToneClass(grade: string | null): string {
  if (!grade) return 'text-slate-400';
  if (grade === 'A+' || grade === 'A' || grade === 'A-') return 'text-emerald-700';
  if (grade === 'B+' || grade === 'B') return 'text-[#0F2547]';
  if (grade === 'C+' || grade === 'C' || grade === 'D' || grade === 'E') return 'text-amber-700';
  return 'text-red-700';
}

function formatDeltaText(
  delta: number | null,
  metric: ProgressionMetric,
  isSubjectMode: boolean
): {
  text: string;
  descriptor: string;
  direction: 'up' | 'down' | 'flat';
  colorClass: string;
} {
  if (delta === null || Math.abs(delta) < 0.005) {
    return {
      text: isSubjectMode || metric === 'purata' ? '0.0%' : metric === 'gps' ? '0.00' : '0',
      descriptor: 'Stabil',
      direction: 'flat',
      colorClass: 'text-slate-500',
    };
  }

  if (!isSubjectMode && metric === 'gps') {
    // Lower GPS is better
    const improved = delta < 0;
    const sign = delta > 0 ? '+' : '';
    return {
      text: `${sign}${delta.toFixed(2)}`,
      descriptor: improved ? 'Meningkat' : 'Menurun',
      direction: improved ? 'up' : 'down',
      colorClass: improved ? 'text-emerald-700' : 'text-red-600',
    };
  }

  const improved = delta > 0;
  const sign = delta > 0 ? '+' : '';
  const formatted =
    isSubjectMode || metric === 'purata'
      ? `${sign}${delta.toFixed(1)}%`
      : `${sign}${Number.isInteger(delta) ? delta : delta.toFixed(1)}`;

  return {
    text: formatted,
    descriptor: improved ? 'Meningkat' : 'Menurun',
    direction: improved ? 'up' : 'down',
    colorClass: improved ? 'text-emerald-700' : 'text-red-600',
  };
}

export const StudentProgressionChart: React.FC<StudentProgressionChartProps> = ({
  studentName,
  latestTingkatan,
  latestKelas,
  records,
  availableSubjects,
  selectedSubject,
  onSelectSubject,
}) => {
  const gradientBaseId = useId().replace(/:/g, '');
  const isSubjectMode = selectedSubject !== 'PURATA';

  // Determine Tingkatan span: always starts from Tingkatan 1 up to current Tingkatan (1..5)
  const currentTingkatan = useMemo(() => {
    const maxInRecords = records.reduce(
      (max, r) => (r.tingkatan > max ? r.tingkatan : max),
      0
    );
    const resolved = Math.max(latestTingkatan || 0, maxInRecords);
    return resolved >= 1 && resolved <= 5 ? resolved : 1;
  }, [latestTingkatan, records]);

  const distinctTingkatanCount = useMemo(() => {
    return new Set(records.map((r) => r.tingkatan).filter((t) => t >= 1 && t <= 5)).size;
  }, [records]);

  const [viewMode, setViewMode] = useState<ProgressionViewMode>(() =>
    distinctTingkatanCount >= 2 ? 'tingkatan' : 'peperiksaan'
  );
  const [metric, setMetric] = useState<ProgressionMetric>('purata');
  const [activePointId, setActivePointId] = useState<string | null>(null);

  // Reset active point & pick most informative default view when switching student
  useEffect(() => {
    setActivePointId(null);
    setViewMode(distinctTingkatanCount >= 2 ? 'tingkatan' : 'peperiksaan');
  }, [studentName, distinctTingkatanCount]);

  // Build Tingkatan 1 -> Tingkatan Semasa milestones (always starting at Tingkatan 1)
  const tingkatanMilestones = useMemo<TingkatanMilestone[]>(() => {
    const forms: number[] = [];
    for (let t = 1; t <= currentTingkatan; t += 1) {
      forms.push(t);
    }

    return forms.map((t) => {
      const tRecs = records.filter((r) => r.tingkatan === t);
      if (tRecs.length === 0) {
        return {
          tingkatan: t,
          label: `Tingkatan ${t}`,
          shortLabel: `T${t}`,
          hasData: false,
          examCount: 0,
          tahunLabel: '—',
          kelasLabel: '—',
          latestExamName: 'Tiada rekod',
          purata: null,
          gps: null,
          avgBilA: null,
          latestBilA: null,
          latestBilAmbil: null,
          peratusLulus: null,
          subjectMark: null,
          subjectLatestGrade: null,
          subjectExamCount: 0,
        };
      }

      const years = Array.from(new Set(tRecs.map((r) => r.tahun).filter(Boolean))).sort();
      const latestRec = tRecs[tRecs.length - 1];

      const puratas = tRecs
        .map((r) => r.purata)
        .filter((v): v is number => v !== null);
      const gpsVals = tRecs
        .map((r) => r.gps)
        .filter((v): v is number => v !== null);

      const totalLulus = tRecs.reduce((acc, r) => acc + r.bilLulus, 0);
      const totalAmbil = tRecs.reduce((acc, r) => acc + r.bilAmbil, 0);
      const avgBilA =
        tRecs.length > 0
          ? Number((tRecs.reduce((acc, r) => acc + r.bilA, 0) / tRecs.length).toFixed(1))
          : null;

      // Subject-specific values for this Tingkatan
      const subjScores = isSubjectMode
        ? tRecs
            .map((r) => r.scores.find((s) => s.subject === selectedSubject))
            .filter((s): s is NonNullable<typeof s> => Boolean(s))
        : [];
      const subjMarks = subjScores
        .map((s) => s.mark)
        .filter((m): m is number => m !== null);

      return {
        tingkatan: t,
        label: `Tingkatan ${t}`,
        shortLabel: `T${t}`,
        hasData: true,
        examCount: tRecs.length,
        tahunLabel: years.length > 0 ? years.join('/') : '—',
        kelasLabel: latestRec.kelas || `T${t}`,
        latestExamName: latestRec.examName,
        purata:
          puratas.length > 0
            ? Number((puratas.reduce((a, b) => a + b, 0) / puratas.length).toFixed(1))
            : null,
        gps:
          gpsVals.length > 0
            ? Number((gpsVals.reduce((a, b) => a + b, 0) / gpsVals.length).toFixed(2))
            : null,
        avgBilA,
        latestBilA: latestRec.bilA,
        latestBilAmbil: latestRec.bilAmbil,
        peratusLulus:
          totalAmbil > 0 ? Number(((totalLulus / totalAmbil) * 100).toFixed(1)) : null,
        subjectMark:
          subjMarks.length > 0
            ? Number((subjMarks.reduce((a, b) => a + b, 0) / subjMarks.length).toFixed(1))
            : null,
        subjectLatestGrade:
          subjScores.length > 0 ? subjScores[subjScores.length - 1].grade : null,
        subjectExamCount: subjScores.length,
      };
    });
  }, [currentTingkatan, records, isSubjectMode, selectedSubject]);

  // Build plotted points according to viewMode & active metric/subject
  const plotPoints = useMemo<ChartPlotPoint[]>(() => {
    if (viewMode === 'tingkatan') {
      return tingkatanMilestones.map((m) => {
        if (isSubjectMode) {
          return {
            id: `t-${m.tingkatan}`,
            tingkatan: m.tingkatan,
            xLabel: `Tingkatan ${m.tingkatan}`,
            subLabel: m.hasData
              ? `${m.tahunLabel} · ${m.subjectExamCount} ujian`
              : 'Tiada data',
            value: m.subjectMark,
            badgeText:
              m.subjectMark !== null
                ? `${m.subjectMark.toFixed(1)}%${m.subjectLatestGrade ? ` (${m.subjectLatestGrade})` : ''}`
                : m.subjectLatestGrade ?? '—',
            hasData: m.hasData && (m.subjectMark !== null || m.subjectLatestGrade !== null),
            detailTitle: `${m.label} · ${selectedSubject}`,
            detailMeta: m.hasData
              ? `Kelas ${m.kelasLabel} · Tahun ${m.tahunLabel} · ${m.subjectExamCount} peperiksaan`
              : `Belum ada rekod peperiksaan bagi ${m.label}`,
            purata: m.purata,
            gps: m.gps,
            bilAText:
              m.latestBilA !== null && m.latestBilAmbil !== null
                ? `${m.latestBilA}/${m.latestBilAmbil}`
                : '—',
            lulusText: m.peratusLulus !== null ? `${m.peratusLulus.toFixed(1)}%` : '—',
            subjectGrade: m.subjectLatestGrade,
          };
        }

        const val =
          metric === 'purata' ? m.purata : metric === 'gps' ? m.gps : m.avgBilA;
        const badgeText =
          val === null
            ? '—'
            : metric === 'purata'
            ? `${val.toFixed(1)}%`
            : metric === 'gps'
            ? val.toFixed(2)
            : `${Number.isInteger(val) ? val : val.toFixed(1)} A`;

        return {
          id: `t-${m.tingkatan}`,
          tingkatan: m.tingkatan,
          xLabel: `Tingkatan ${m.tingkatan}`,
          subLabel: m.hasData
            ? `${m.tahunLabel} · ${m.examCount} pep.`
            : 'Tiada data',
          value: val,
          badgeText,
          hasData: m.hasData && val !== null,
          detailTitle: `${m.label} (Purata ${m.examCount} Peperiksaan)`,
          detailMeta: m.hasData
            ? `Kelas ${m.kelasLabel} · Tahun ${m.tahunLabel} · Terkini: ${m.latestExamName}`
            : `Belum ada rekod peperiksaan dipautkan bagi ${m.label}`,
          purata: m.purata,
          gps: m.gps,
          bilAText:
            m.latestBilA !== null && m.latestBilAmbil !== null
              ? `${m.latestBilA}/${m.latestBilAmbil} (Purata ${m.avgBilA ?? 0})`
              : '—',
          lulusText: m.peratusLulus !== null ? `${m.peratusLulus.toFixed(1)}%` : '—',
          subjectGrade: null,
        };
      });
    }

    // Per-exam chronological mode (T1 -> Tingkatan Semasa)
    return records.map((rec) => {
      if (isSubjectMode) {
        const sc = rec.scores.find((s) => s.subject === selectedSubject);
        return {
          id: rec.id,
          tingkatan: rec.tingkatan || currentTingkatan,
          xLabel: `T${rec.tingkatan || '?'} · ${rec.examName}`,
          subLabel: rec.tahun,
          value: sc?.mark ?? null,
          badgeText:
            sc?.mark !== null && sc?.mark !== undefined
              ? `${sc.mark.toFixed(0)} (${sc.grade})`
              : sc?.grade ?? '—',
          hasData: Boolean(sc && (sc.mark !== null || sc.grade)),
          detailTitle: `${rec.tingkatanLabel} · ${rec.examName} (${rec.tahun})`,
          detailMeta: `Kelas ${rec.kelas} · ${selectedSubject}`,
          purata: rec.purata,
          gps: rec.gps,
          bilAText: `${rec.bilA}/${rec.bilAmbil}`,
          lulusText:
            rec.bilAmbil > 0
              ? `${((rec.bilLulus / rec.bilAmbil) * 100).toFixed(1)}%`
              : '—',
          subjectGrade: sc?.grade ?? null,
        };
      }

      const val =
        metric === 'purata' ? rec.purata : metric === 'gps' ? rec.gps : rec.bilA;
      const badgeText =
        val === null
          ? '—'
          : metric === 'purata'
          ? `${val.toFixed(1)}%`
          : metric === 'gps'
          ? val.toFixed(2)
          : `${val} A`;

      return {
        id: rec.id,
        tingkatan: rec.tingkatan || currentTingkatan,
        xLabel: `T${rec.tingkatan || '?'} · ${rec.examName}`,
        subLabel: rec.tahun,
        value: val,
        badgeText,
        hasData: val !== null,
        detailTitle: `${rec.tingkatanLabel} · ${rec.examName} (${rec.tahun})`,
        detailMeta: `Kelas ${rec.kelas}${rec.kedudukan ? ` · Kedudukan #${rec.kedudukan}` : ''}`,
        purata: rec.purata,
        gps: rec.gps,
        bilAText: `${rec.bilA}/${rec.bilAmbil}`,
        lulusText:
          rec.bilAmbil > 0
            ? `${((rec.bilLulus / rec.bilAmbil) * 100).toFixed(1)}%`
            : '—',
        subjectGrade: null,
      };
    });
  }, [viewMode, tingkatanMilestones, records, isSubjectMode, selectedSubject, metric, currentTingkatan]);

  // Progression summary stats from T1 (or earliest recorded Tingkatan) to Tingkatan Semasa
  const progressionStats = useMemo(() => {
    const valid = plotPoints.filter((p) => p.value !== null);
    const first = valid[0] ?? null;
    const last = valid.length > 0 ? valid[valid.length - 1] : null;
    const netDelta =
      first && last && valid.length >= 2 && first.value !== null && last.value !== null
        ? Number((last.value - first.value).toFixed(2))
        : null;

    let bestPoint: ChartPlotPoint | null = null;
    for (const p of valid) {
      if (p.value === null) continue;
      if (!bestPoint || bestPoint.value === null) {
        bestPoint = p;
      } else if (!isSubjectMode && metric === 'gps') {
        if (p.value < bestPoint.value) bestPoint = p;
      } else if (p.value > bestPoint.value) {
        bestPoint = p;
      }
    }

    const coveredTingkatans = tingkatanMilestones
      .filter((m) => m.hasData)
      .map((m) => m.tingkatan);
    const missingTingkatans = tingkatanMilestones
      .filter((m) => !m.hasData)
      .map((m) => m.tingkatan);

    return {
      first,
      last,
      netDelta,
      bestPoint,
      coveredTingkatans,
      missingTingkatans,
      hasTingkatan1: coveredTingkatans.includes(1),
    };
  }, [plotPoints, isSubjectMode, metric, tingkatanMilestones]);

  const activePoint = useMemo(() => {
    if (activePointId) {
      const found = plotPoints.find((p) => p.id === activePointId);
      if (found) return found;
    }
    // Default to latest point with data
    const withData = plotPoints.filter((p) => p.hasData);
    return withData.length > 0 ? withData[withData.length - 1] : plotPoints[0] ?? null;
  }, [activePointId, plotPoints]);

  // Chart scale config
  const chartConfig = useMemo(() => {
    if (!isSubjectMode && metric === 'gps') {
      return {
        min: 0,
        max: 9,
        invertY: true,
        ticks: [0, 2, 4, 6, 8],
        stroke: '#C89B2B',
        fillStop: '#C89B2B',
        nodeFill: '#0F2547',
        nodeStroke: '#C89B2B',
        benchmarks: [
          { value: 2, label: 'Cemerlang (2.00)', color: '#10B981' },
          { value: 5, label: 'Baik (5.00)', color: '#F59E0B' },
        ],
        formatTick: (v: number) => v.toFixed(1),
      };
    }

    if (!isSubjectMode && metric === 'bilA') {
      const maxVal = Math.max(
        10,
        ...plotPoints.map((p) => (p.value !== null ? Math.ceil(p.value) : 0))
      );
      const roundedMax = Math.ceil(maxVal / 2) * 2;
      const step = Math.max(2, Math.round(roundedMax / 5));
      const ticks: number[] = [];
      for (let v = 0; v <= roundedMax; v += step) ticks.push(v);
      if (ticks[ticks.length - 1] !== roundedMax) ticks.push(roundedMax);
      return {
        min: 0,
        max: roundedMax,
        invertY: false,
        ticks,
        stroke: '#059669',
        fillStop: '#059669',
        nodeFill: '#FFFFFF',
        nodeStroke: '#059669',
        benchmarks: [],
        formatTick: (v: number) => `${v}`,
      };
    }

    return {
      min: 0,
      max: 100,
      invertY: false,
      ticks: [20, 40, 60, 80, 100],
      stroke: '#0F2547',
      fillStop: '#0F2547',
      nodeFill: '#C89B2B',
      nodeStroke: '#0F2547',
      benchmarks: [
        { value: 80, label: '80% Cemerlang', color: '#10B981' },
        { value: 40, label: '40% Lulus', color: '#EF4444' },
      ],
      formatTick: (v: number) => `${v}`,
    };
  }, [isSubjectMode, metric, plotPoints]);

  // SVG Geometry
  const svgHeight = 235;
  const padTop = 34;
  const padBottom = 52;
  const padLeft = 44;
  const padRight = 32;
  const plotH = svgHeight - padTop - padBottom;
  const svgWidth = Math.max(580, plotPoints.length * (viewMode === 'tingkatan' ? 128 : 118));
  const plotW = svgWidth - padLeft - padRight;

  const valueToY = (v: number): number => {
    const clamped = Math.min(chartConfig.max, Math.max(chartConfig.min, v));
    const ratio = (clamped - chartConfig.min) / (chartConfig.max - chartConfig.min || 1);
    return chartConfig.invertY ? padTop + ratio * plotH : padTop + (1 - ratio) * plotH;
  };

  const plottedNodes = useMemo(() => {
    const count = plotPoints.length;
    const step = count > 1 ? plotW / (count - 1) : 0;
    return plotPoints.map((p, idx) => ({
      ...p,
      x: count === 1 ? padLeft + plotW / 2 : padLeft + idx * step,
      y: p.value !== null ? valueToY(p.value) : null,
    }));
  }, [plotPoints, plotW, chartConfig]);

  // Build vertical Tingkatan phase bands for visual clarity
  const tingkatanBands = useMemo(() => {
    if (plottedNodes.length === 0) return [];
    const bands: { tingkatan: number; x1: number; x2: number; idx: number }[] = [];
    const halfStep =
      plottedNodes.length > 1
        ? (plottedNodes[1].x - plottedNodes[0].x) / 2
        : plotW / 2;

    for (const node of plottedNodes) {
      const last = bands[bands.length - 1];
      const left = Math.max(padLeft, node.x - halfStep);
      const right = Math.min(svgWidth - padRight, node.x + halfStep);
      if (last && last.tingkatan === node.tingkatan) {
        last.x2 = right;
      } else {
        bands.push({
          tingkatan: node.tingkatan,
          x1: left,
          x2: right,
          idx: bands.length,
        });
      }
    }
    return bands;
  }, [plottedNodes, plotW, svgWidth]);

  // Build contiguous solid segments + dashed gap bridges across missing Tingkatan slots
  const lineSegments = useMemo(() => {
    const solids: { x1: number; y1: number; x2: number; y2: number }[] = [];
    const dashed: { x1: number; y1: number; x2: number; y2: number }[] = [];

    let prevValidIndex = -1;
    for (let i = 0; i < plottedNodes.length; i += 1) {
      const curr = plottedNodes[i];
      if (curr.y === null) continue;
      if (prevValidIndex !== -1) {
        const prev = plottedNodes[prevValidIndex];
        if (prev.y !== null) {
          const seg = { x1: prev.x, y1: prev.y, x2: curr.x, y2: curr.y };
          if (i - prevValidIndex === 1) {
            solids.push(seg);
          } else {
            dashed.push(seg);
          }
        }
      }
      prevValidIndex = i;
    }
    return { solids, dashed };
  }, [plottedNodes]);

  // Area polygon path for valid plotted nodes
  const areaPath = useMemo(() => {
    const valid = plottedNodes.filter((n): n is typeof n & { y: number } => n.y !== null);
    if (valid.length < 2) return '';
    const baselineY = padTop + plotH;
    const topPart = valid.map((n, i) => `${i === 0 ? 'M' : 'L'} ${n.x} ${n.y}`).join(' ');
    return `${topPart} L ${valid[valid.length - 1].x} ${baselineY} L ${valid[0].x} ${baselineY} Z`;
  }, [plottedNodes, plotH]);

  const netDeltaInfo = formatDeltaText(progressionStats.netDelta, metric, isSubjectMode);

  const formatMetricValue = (v: number | null): string => {
    if (v === null) return '—';
    if (isSubjectMode || metric === 'purata') return `${v.toFixed(1)}%`;
    if (metric === 'gps') return v.toFixed(2);
    return `${Number.isInteger(v) ? v : v.toFixed(1)} A`;
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white">
      {/* Header & Interactive Controls */}
      <div className="flex flex-col gap-3 border-b border-slate-100 p-5 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#C89B2B]">
            <TrendingUp className="h-3.5 w-3.5 shrink-0" />
            <span>
              Perkembangan Longitudinal · Tingkatan 1 hingga Tingkatan {currentTingkatan}
            </span>
          </div>
          <h4 className="font-display mt-1 text-base font-bold text-slate-900">
            Graf Perkembangan Prestasi Akademik (T1 – T{currentTingkatan})
          </h4>
          <p className="mt-0.5 text-xs text-slate-500">
            Menjejak evolusi pencapaian bermula Tingkatan 1 hingga tingkatan semasa ({latestKelas})
          </p>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2">
          {/* View Granularity Segmented Control */}
          <div
            className="inline-flex items-center rounded-lg bg-slate-100 p-1"
            role="group"
            aria-label="Mod graf perkembangan"
          >
            <button
              type="button"
              onClick={() => setViewMode('tingkatan')}
              className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                viewMode === 'tingkatan'
                  ? 'bg-white text-[#0F2547] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Mengikut Tingkatan (T1–T{currentTingkatan})
            </button>
            <button
              type="button"
              onClick={() => setViewMode('peperiksaan')}
              className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                viewMode === 'peperiksaan'
                  ? 'bg-white text-[#0F2547] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Semua Ujian ({records.length})
            </button>
          </div>

          {/* Subject Selector */}
          <select
            value={selectedSubject}
            onChange={(e) => onSelectSubject(e.target.value)}
            className="h-8 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-800 focus:border-[#0F2547] focus:outline-none"
            aria-label="Pilih subjek untuk graf perkembangan murid"
          >
            <option value="PURATA">Prestasi Keseluruhan</option>
            {availableSubjects.map((s) => (
              <option key={s} value={s}>
                Subjek: {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Metric Selector Row (when viewing Overall Performance) */}
      {!isSubjectMode && (
        <div className="no-print flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/60 px-5 py-2.5">
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] font-semibold text-slate-500">Metrik Graf:</span>
            <div className="inline-flex items-center gap-1 rounded-lg bg-slate-200/70 p-0.5">
              {(
                [
                  { id: 'purata', label: 'Purata Markah (%)' },
                  { id: 'gps', label: 'GPS Individu' },
                  { id: 'bilA', label: 'Bilangan Gred A' },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMetric(m.id)}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                    metric === m.id
                      ? 'bg-[#0F2547] text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <div className="text-[11px] text-slate-500">
            {metric === 'gps'
              ? 'Skala GPS songsang: nilai lebih rendah di bahagian atas menandakan prestasi lebih baik'
              : metric === 'purata'
              ? 'Garis rujukan: 80% (Cemerlang) · 40% (Lulus)'
              : 'Purata / bilangan gred A (A+, A, A-) bagi setiap fasa'}
          </div>
        </div>
      )}

      {/* Progression KPI Summary Strip (Baseline T1 -> Tingkatan Semasa) */}
      <div className="grid grid-cols-2 divide-y divide-slate-100 border-b border-slate-100 sm:grid-cols-4 sm:divide-x sm:divide-y-0">
        <div className="px-5 py-3.5">
          <div className="text-[11px] font-medium text-slate-500">
            {progressionStats.hasTingkatan1
              ? 'Mula (Tingkatan 1)'
              : progressionStats.first
              ? `Mula Direkod (T${progressionStats.first.tingkatan})`
              : 'Mula (Tingkatan 1)'}
          </div>
          <div className="mt-1 font-mono text-lg font-bold text-slate-900 tabular-nums">
            {formatMetricValue(progressionStats.first?.value ?? null)}
          </div>
          <div className="mt-0.5 truncate text-[11px] text-slate-500">
            {progressionStats.first
              ? `${progressionStats.first.xLabel} · ${progressionStats.first.subLabel}`
              : 'Belum ada rekod'}
          </div>
        </div>

        <div className="px-5 py-3.5">
          <div className="text-[11px] font-medium text-slate-500">
            Tingkatan Semasa (T{currentTingkatan})
          </div>
          <div className="mt-1 font-mono text-lg font-bold text-[#0F2547] tabular-nums">
            {formatMetricValue(progressionStats.last?.value ?? null)}
          </div>
          <div className="mt-0.5 truncate text-[11px] text-slate-500">
            {progressionStats.last
              ? `${progressionStats.last.xLabel} · ${progressionStats.last.subLabel}`
              : 'Belum ada rekod'}
          </div>
        </div>

        <div className="px-5 py-3.5">
          <div className="text-[11px] font-medium text-slate-500">
            Perubahan (T{progressionStats.first?.tingkatan ?? 1} → T{currentTingkatan})
          </div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span
              className={`inline-flex items-center gap-0.5 font-mono text-lg font-bold tabular-nums ${netDeltaInfo.colorClass}`}
            >
              {netDeltaInfo.direction === 'up' ? (
                <ArrowUpRight className="h-4 w-4 shrink-0" />
              ) : netDeltaInfo.direction === 'down' ? (
                <ArrowDownRight className="h-4 w-4 shrink-0" />
              ) : (
                <Minus className="h-3.5 w-3.5 shrink-0" />
              )}
              {progressionStats.netDelta !== null ? netDeltaInfo.text : '—'}
            </span>
            {progressionStats.netDelta !== null && (
              <span className={`text-[11px] font-semibold ${netDeltaInfo.colorClass}`}>
                {netDeltaInfo.descriptor}
              </span>
            )}
          </div>
          <div className="mt-0.5 text-[11px] text-slate-500">
            {progressionStats.bestPoint
              ? `Terbaik: ${formatMetricValue(progressionStats.bestPoint.value)} (T${progressionStats.bestPoint.tingkatan})`
              : 'Perlu sekurang-kurangnya 2 rekod'}
          </div>
        </div>

        <div className="px-5 py-3.5">
          <div className="text-[11px] font-medium text-slate-500">
            Liputan Data T1 – T{currentTingkatan}
          </div>
          <div className="mt-1 font-mono text-lg font-bold text-slate-900 tabular-nums">
            {progressionStats.coveredTingkatans.length} / {currentTingkatan}{' '}
            <span className="font-sans text-xs font-medium text-slate-500">Tingkatan</span>
          </div>
          <div className="mt-0.5 truncate text-[11px] text-slate-500">
            {progressionStats.missingTingkatans.length === 0
              ? `Lengkap T1 hingga T${currentTingkatan}`
              : `Tiada fail: ${progressionStats.missingTingkatans.map((t) => `T${t}`).join(', ')}`}
          </div>
        </div>
      </div>

      {/* Main SVG Progression Graph */}
      <div className="p-5">
        <div className="overflow-x-auto">
          <svg
            viewBox={`0 0 ${svgWidth} ${svgHeight}`}
            className="h-60 w-full min-w-[520px]"
            role="img"
            aria-label={`Graf perkembangan prestasi ${studentName} dari Tingkatan 1 hingga Tingkatan ${currentTingkatan}`}
          >
            <defs>
              <linearGradient id={`prog-fill-${gradientBaseId}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={chartConfig.fillStop} stopOpacity="0.16" />
                <stop offset="100%" stopColor={chartConfig.fillStop} stopOpacity="0.01" />
              </linearGradient>
            </defs>

            {/* Tingkatan Phase Background Bands (T1 -> Tingkatan Semasa) */}
            {tingkatanBands.map((band) => (
              <g key={`band-${band.tingkatan}-${band.idx}`}>
                <rect
                  x={band.x1}
                  y={padTop}
                  width={Math.max(0, band.x2 - band.x1)}
                  height={plotH}
                  fill={band.idx % 2 === 0 ? '#F8FAFC' : '#FFFFFF'}
                />
                {band.idx > 0 && (
                  <line
                    x1={band.x1}
                    x2={band.x1}
                    y1={padTop - 16}
                    y2={padTop + plotH}
                    stroke="#E2E8F0"
                    strokeDasharray="3 3"
                  />
                )}
                <text
                  x={(band.x1 + band.x2) / 2}
                  y={16}
                  textAnchor="middle"
                  className="fill-slate-500 font-mono text-[10px] font-bold"
                >
                  T{band.tingkatan}
                </text>
              </g>
            ))}

            {/* Horizontal Gridlines & Y-axis Labels */}
            {chartConfig.ticks.map((tick) => {
              const y = valueToY(tick);
              return (
                <g key={`tick-${tick}`}>
                  <line
                    x1={padLeft}
                    x2={svgWidth - padRight}
                    y1={y}
                    y2={y}
                    stroke="#E2E8F0"
                    strokeWidth="1"
                  />
                  <text
                    x={padLeft - 8}
                    y={y + 3.5}
                    textAnchor="end"
                    className="fill-slate-400 font-mono text-[10px]"
                  >
                    {chartConfig.formatTick(tick)}
                  </text>
                </g>
              );
            })}

            {/* Benchmark Reference Lines */}
            {chartConfig.benchmarks.map((bm) => {
              const y = valueToY(bm.value);
              return (
                <g key={`bm-${bm.value}`}>
                  <line
                    x1={padLeft}
                    x2={svgWidth - padRight}
                    y1={y}
                    y2={y}
                    stroke={bm.color}
                    strokeOpacity="0.45"
                    strokeWidth="1.2"
                    strokeDasharray="4 4"
                  />
                </g>
              );
            })}

            {/* Area Fill */}
            {areaPath && <path d={areaPath} fill={`url(#prog-fill-${gradientBaseId})`} />}

            {/* Dashed Bridge Segments (across Tingkatan with missing data) */}
            {lineSegments.dashed.map((seg, i) => (
              <line
                key={`dash-${i}`}
                x1={seg.x1}
                y1={seg.y1}
                x2={seg.x2}
                y2={seg.y2}
                stroke={chartConfig.stroke}
                strokeWidth="2"
                strokeOpacity="0.45"
                strokeDasharray="5 5"
              />
            ))}

            {/* Solid Contiguous Progression Segments */}
            {lineSegments.solids.map((seg, i) => (
              <line
                key={`solid-${i}`}
                x1={seg.x1}
                y1={seg.y1}
                x2={seg.x2}
                y2={seg.y2}
                stroke={chartConfig.stroke}
                strokeWidth="2.75"
                strokeLinecap="round"
              />
            ))}

            {/* Plotted Nodes & X-Axis Labels */}
            {plottedNodes.map((node) => {
              const isSelected = activePoint?.id === node.id;
              return (
                <g
                  key={node.id}
                  onMouseEnter={() => setActivePointId(node.id)}
                  onClick={() => setActivePointId(node.id)}
                  className="cursor-pointer"
                >
                  {/* Vertical hover guide line when selected */}
                  {isSelected && node.y !== null && (
                    <line
                      x1={node.x}
                      x2={node.x}
                      y1={padTop}
                      y2={padTop + plotH}
                      stroke={chartConfig.stroke}
                      strokeOpacity="0.2"
                      strokeWidth="1.5"
                    />
                  )}

                  {node.y !== null ? (
                    <>
                      {isSelected && (
                        <circle
                          cx={node.x}
                          cy={node.y}
                          r="10"
                          fill={chartConfig.stroke}
                          fillOpacity="0.12"
                        />
                      )}
                      <circle
                        cx={node.x}
                        cy={node.y}
                        r={isSelected ? 6 : 5}
                        fill={chartConfig.nodeFill}
                        stroke={chartConfig.nodeStroke}
                        strokeWidth="2.2"
                      />
                      <text
                        x={node.x}
                        y={Math.max(padTop + 10, node.y - 11)}
                        textAnchor="middle"
                        className="fill-[#0F2547] font-mono text-[11px] font-bold"
                      >
                        {node.badgeText}
                      </text>
                    </>
                  ) : (
                    <>
                      <circle
                        cx={node.x}
                        cy={padTop + plotH - 8}
                        r="4"
                        fill="#FFFFFF"
                        stroke="#CBD5E1"
                        strokeWidth="1.5"
                        strokeDasharray="2 2"
                      />
                      <text
                        x={node.x}
                        y={padTop + plotH - 18}
                        textAnchor="middle"
                        className="fill-slate-400 text-[9px]"
                      >
                        Tiada data
                      </text>
                    </>
                  )}

                  <text
                    x={node.x}
                    y={svgHeight - 28}
                    textAnchor="middle"
                    className={`text-[10px] font-semibold ${
                      isSelected ? 'fill-[#0F2547]' : 'fill-slate-700'
                    }`}
                  >
                    {node.xLabel.length > 18 ? `${node.xLabel.slice(0, 17)}…` : node.xLabel}
                  </text>
                  <text
                    x={node.x}
                    y={svgHeight - 13}
                    textAnchor="middle"
                    className="fill-slate-400 font-mono text-[9px]"
                  >
                    {node.subLabel}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Interactive Point Readout Bar */}
        {activePoint && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs">
            <div>
              <span className="font-semibold text-slate-900">{activePoint.detailTitle}</span>
              <span className="mx-2 text-slate-300" aria-hidden="true">
                ·
              </span>
              <span className="text-slate-500">{activePoint.detailMeta}</span>
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] tabular-nums">
              {isSubjectMode ? (
                <>
                  <span className="text-slate-600">
                    Markah:{' '}
                    <strong className="text-slate-900">
                      {activePoint.value !== null ? `${activePoint.value.toFixed(1)}%` : '—'}
                    </strong>
                  </span>
                  <span className="text-slate-300" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-slate-600">
                    Gred:{' '}
                    <strong className={getGradeToneClass(activePoint.subjectGrade)}>
                      {activePoint.subjectGrade ?? '—'}
                    </strong>
                  </span>
                </>
              ) : (
                <>
                  <span className="text-slate-600">
                    Purata:{' '}
                    <strong className="text-slate-900">
                      {activePoint.purata !== null ? `${activePoint.purata.toFixed(1)}%` : '—'}
                    </strong>
                  </span>
                  <span className="text-slate-300" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-slate-600">
                    GPS:{' '}
                    <strong className="text-[#0F2547]">
                      {activePoint.gps !== null ? activePoint.gps.toFixed(2) : '—'}
                    </strong>
                  </span>
                  <span className="text-slate-300" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-slate-600">
                    Gred A: <strong className="text-emerald-700">{activePoint.bilAText}</strong>
                  </span>
                  <span className="text-slate-300" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-slate-600">
                    Lulus: <strong className="text-slate-900">{activePoint.lulusText}</strong>
                  </span>
                </>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Tingkatan 1 -> Tingkatan Semasa Structured Progression Data Table */}
      <div className="border-t border-slate-200">
        <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50/70 px-5 py-3">
          <div>
            <h5 className="text-xs font-bold text-slate-900">
              Data Ringkasan Perkembangan Mengikut Tingkatan (Tingkatan 1 – Tingkatan{' '}
              {currentTingkatan})
            </h5>
            <p className="text-[11px] text-slate-500">
              {isSubjectMode
                ? `Perbandingan pencapaian mata pelajaran ${selectedSubject} bagi setiap tingkatan hingga tingkatan semasa`
                : 'Perbandingan purata markah, GPS, bilangan gred A dan perubahan antara tingkatan bermula Tingkatan 1'}
            </p>
          </div>
          {progressionStats.missingTingkatans.length > 0 && (
            <div className="text-[11px] text-amber-700">
              Muat naik fail peperiksaan{' '}
              <strong>
                {progressionStats.missingTingkatans.map((t) => `Tingkatan ${t}`).join(', ')}
              </strong>{' '}
              untuk melengkapkan graf T1–T{currentTingkatan}
            </div>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-y border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-500">
              <tr>
                <th className="px-4 py-2.5">Tingkatan</th>
                <th className="px-3 py-2.5">Tahun / Kelas</th>
                <th className="px-3 py-2.5 text-center">Bil. Ujian</th>
                {isSubjectMode ? (
                  <>
                    <th className="px-3 py-2.5 text-right">Purata Markah</th>
                    <th className="px-3 py-2.5 text-center">Gred Terkini</th>
                  </>
                ) : (
                  <>
                    <th className="px-3 py-2.5 text-right">Purata (%)</th>
                    <th className="px-3 py-2.5 text-right">GPS</th>
                    <th className="px-3 py-2.5 text-right">Gred A (Terkini)</th>
                    <th className="px-3 py-2.5 text-right">% Lulus</th>
                  </>
                )}
                <th className="px-4 py-2.5 text-right">Perubahan (Δ)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {(() => {
                let prevMetricVal: number | null = null;
                return tingkatanMilestones.map((m) => {
                  const currVal = isSubjectMode
                    ? m.subjectMark
                    : metric === 'gps'
                    ? m.gps
                    : metric === 'bilA'
                    ? m.avgBilA
                    : m.purata;

                  const stepDelta =
                    currVal !== null && prevMetricVal !== null
                      ? Number((currVal - prevMetricVal).toFixed(2))
                      : null;
                  if (currVal !== null) {
                    prevMetricVal = currVal;
                  }

                  const deltaInfo = formatDeltaText(stepDelta, metric, isSubjectMode);
                  const isCurrent = m.tingkatan === currentTingkatan;

                  return (
                    <tr
                      key={m.tingkatan}
                      onClick={() => {
                        if (viewMode === 'tingkatan') setActivePointId(`t-${m.tingkatan}`);
                      }}
                      className={`transition-colors ${
                        m.hasData
                          ? 'hover:bg-slate-50 cursor-pointer'
                          : 'bg-slate-50/40 text-slate-400'
                      }`}
                    >
                      <td className="px-4 py-2.5 whitespace-nowrap">
                        <span
                          className={`font-semibold ${
                            m.hasData ? 'text-slate-900' : 'text-slate-400'
                          }`}
                        >
                          {m.label}
                        </span>
                        {isCurrent && (
                          <span className="ml-1.5 text-[10px] font-semibold text-[#C89B2B]">
                            · Semasa
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-2.5 whitespace-nowrap">
                        {m.hasData ? (
                          <span className="text-slate-700">
                            <span className="font-mono">{m.tahunLabel}</span> · {m.kelasLabel}
                          </span>
                        ) : (
                          <span className="text-[11px] italic text-slate-400">
                            Belum ada fail peperiksaan dipautkan
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-2.5 text-center font-mono tabular-nums">
                        {m.hasData
                          ? isSubjectMode
                            ? m.subjectExamCount
                            : m.examCount
                          : '—'}
                      </td>

                      {isSubjectMode ? (
                        <>
                          <td className="px-3 py-2.5 text-right font-mono font-semibold text-slate-900 tabular-nums">
                            {m.subjectMark !== null ? `${m.subjectMark.toFixed(1)}%` : '—'}
                          </td>
                          <td
                            className={`px-3 py-2.5 text-center font-mono font-bold ${getGradeToneClass(
                              m.subjectLatestGrade
                            )}`}
                          >
                            {m.subjectLatestGrade ?? '—'}
                          </td>
                        </>
                      ) : (
                        <>
                          <td className="px-3 py-2.5 text-right font-mono font-semibold text-slate-900 tabular-nums">
                            {m.purata !== null ? `${m.purata.toFixed(1)}%` : '—'}
                          </td>
                          <td className="px-3 py-2.5 text-right font-mono font-bold text-[#0F2547] tabular-nums">
                            {m.gps !== null ? m.gps.toFixed(2) : '—'}
                          </td>
                          <td className="px-3 py-2.5 text-right font-mono font-semibold text-emerald-700 tabular-nums">
                            {m.latestBilA !== null && m.latestBilAmbil !== null
                              ? `${m.latestBilA}/${m.latestBilAmbil}`
                              : '—'}
                          </td>
                          <td className="px-3 py-2.5 text-right font-mono text-slate-700 tabular-nums">
                            {m.peratusLulus !== null ? `${m.peratusLulus.toFixed(1)}%` : '—'}
                          </td>
                        </>
                      )}

                      <td className="px-4 py-2.5 text-right font-mono font-semibold tabular-nums whitespace-nowrap">
                        {stepDelta !== null ? (
                          <span className={deltaInfo.colorClass}>
                            {deltaInfo.text}{' '}
                            <span className="font-sans text-[10px] font-medium">
                              ({deltaInfo.descriptor})
                            </span>
                          </span>
                        ) : m.hasData ? (
                          <span className="font-sans text-[11px] font-normal text-slate-400">
                            Asas
                          </span>
                        ) : (
                          <span className="text-slate-300">—</span>
                        )}
                      </td>
                    </tr>
                  );
                });
              })()}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
