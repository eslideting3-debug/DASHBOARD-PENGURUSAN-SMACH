import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowDownRight,
  ArrowLeft,
  ArrowUpRight,
  Award,
  BarChart3,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Download,
  ExternalLink,
  FileSpreadsheet,
  FolderOpen,
  GraduationCap,
  Minus,
  Printer,
  RefreshCw,
  Search,
  TrendingUp,
  Upload,
  User,
  Users,
} from 'lucide-react';
import { UNIT_PEPERIKSAAN_DRIVE_FOLDER_URL } from '../data/bundledExamData';
import { ExamAnalysisEntry } from '../utils/examFileStore';
import {
  compareStudentExamRecordsChrono,
  downloadExamTemplateXlsx,
  exportStudentReportCsv,
  GRADE_ORDER,
  normalizeStudentNameKey,
  ParsedExamDataset,
  parseLinkedExamEntries,
  StudentExamRecord,
  SubjectAggregateRow,
  UPPER_SECONDARY_SUBJECTS,
} from '../utils/examSpreadsheetParser';
import { StudentProgressionChart } from './StudentProgressionChart';

interface ExamInfographicDashboardProps {
  mode: 'infografik' | 'carian-murid';
  onSwitchMode: (mode: 'infografik' | 'carian-murid' | 'analisis') => void;
  entries: ExamAnalysisEntry[];
  onQuickUploadFiles: (files: FileList) => Promise<void>;
}

interface StudentProfileSummary {
  studentKey: string;
  nama: string;
  noKp?: string;
  latestKelas: string;
  latestTingkatan: number;
  tingkatans: number[];
  records: StudentExamRecord[];
  latestRecord: StudentExamRecord;
  overallPurata: number | null;
  latestGps: number | null;
  previousGps: number | null;
  totalA: number;
}

interface SubjectMetricSummary {
  subject: string;
  bilCalon: number;
  gpmp: number | null;
  peratusLulus: number | null;
  purataMarkah: number | null;
  bilA: number;
}

interface TingkatanInfographicRow {
  tingkatan: number;
  label: string;
  bilCalon: number;
  bilRekod: number;
  examCount: number;
  gps: number | null;
  peratusLulus: number | null;
  purataMarkah: number | null;
  bilA: number;
  totalSubjectEntries: number;
}

function getGradeColorClass(grade: string): string {
  if (grade === 'A+' || grade === 'A' || grade === 'A-') return 'text-emerald-700';
  if (grade === 'B+' || grade === 'B') return 'text-[#0F2547]';
  if (grade === 'C+' || grade === 'C' || grade === 'D' || grade === 'E') return 'text-amber-700';
  return 'text-red-700';
}

function getGradeBarColor(grade: string): string {
  if (grade === 'A+' || grade === 'A' || grade === 'A-') return '#059669';
  if (grade === 'B+' || grade === 'B') return '#0F2547';
  if (grade === 'C+' || grade === 'C') return '#C89B2B';
  if (grade === 'D' || grade === 'E') return '#D97706';
  return '#DC2626';
}

function getGpsDescriptor(gps: number | null): { label: string; colorClass: string } {
  if (gps === null) return { label: 'Tiada Data', colorClass: 'text-slate-500' };
  if (gps <= 2.0) return { label: 'Cemerlang', colorClass: 'text-emerald-700' };
  if (gps <= 3.5) return { label: 'Sangat Baik', colorClass: 'text-[#0F2547]' };
  if (gps <= 5.0) return { label: 'Baik', colorClass: 'text-amber-700' };
  return { label: 'Perlu Intervensi', colorClass: 'text-red-700' };
}

export const ExamInfographicDashboard: React.FC<ExamInfographicDashboardProps> = ({
  mode,
  onSwitchMode,
  entries,
  onQuickUploadFiles,
}) => {
  const [dataset, setDataset] = useState<ParsedExamDataset | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [sourcesExpanded, setSourcesExpanded] = useState(false);

  // Infographic filters (defaults to 2026 so current cohort T1–T5 metrics show cleanly on open)
  const [selectedTingkatan, setSelectedTingkatan] = useState<number | 'semua'>('semua');
  const [selectedExam, setSelectedExam] = useState<string>('semua');
  const [selectedYear, setSelectedYear] = useState<string>('2026');

  // Individual Student Search state
  const [studentQuery, setStudentQuery] = useState('');
  const [studentTingFilter, setStudentTingFilter] = useState<number | 'semua'>('semua');
  const [selectedStudentKey, setSelectedStudentKey] = useState<string | null>(null);
  const [chartSubject, setChartSubject] = useState<string>('PURATA');

  const fileInputRef = useRef<HTMLInputElement>(null);

  const runSync = async (targetEntries: ExamAnalysisEntry[]) => {
    setSyncing(true);
    try {
      const parsed = await parseLinkedExamEntries(targetEntries);
      setDataset(parsed);
    } finally {
      setSyncing(false);
    }
  };

  useEffect(() => {
    void runSync(entries);
  }, [entries]);

  const handleFilePicked = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      await onQuickUploadFiles(files);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const studentRecords = dataset?.studentRecords ?? [];
  const subjectSummaries = dataset?.subjectSummaries ?? [];
  const sources = dataset?.sources ?? [];
  const hasAnyData = studentRecords.length > 0 || subjectSummaries.length > 0;

  // Unique available filters
  const availableYears = useMemo(() => {
    const set = new Set<string>();
    studentRecords.forEach((r) => set.add(r.tahun));
    subjectSummaries.forEach((s) => set.add(s.tahun));
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [studentRecords, subjectSummaries]);

  const availableExams = useMemo(() => {
    const map = new Map<string, number>();
    studentRecords.forEach((r) => {
      if (selectedYear !== 'semua' && r.tahun !== selectedYear) return;
      if (selectedTingkatan !== 'semua' && r.tingkatan !== selectedTingkatan) return;
      if (!map.has(r.examName) || (map.get(r.examName) ?? 0) > r.examOrder) {
        map.set(r.examName, r.examOrder);
      }
    });
    subjectSummaries.forEach((s) => {
      if (selectedYear !== 'semua' && s.tahun !== selectedYear) return;
      if (selectedTingkatan !== 'semua' && s.tingkatan !== selectedTingkatan) return;
      if (!map.has(s.examName) || (map.get(s.examName) ?? 0) > s.examOrder) {
        map.set(s.examName, s.examOrder);
      }
    });
    return Array.from(map.entries())
      .sort((a, b) => a[1] - b[1])
      .map(([name]) => name);
  }, [studentRecords, subjectSummaries, selectedYear, selectedTingkatan]);

  useEffect(() => {
    if (selectedYear !== 'semua' && availableYears.length > 0 && !availableYears.includes(selectedYear)) {
      setSelectedYear(availableYears[0] ?? 'semua');
    }
  }, [availableYears, selectedYear]);

  useEffect(() => {
    if (selectedExam !== 'semua' && !availableExams.includes(selectedExam)) {
      setSelectedExam('semua');
    }
  }, [availableExams, selectedExam]);

  // Filtered datasets for Infographic
  const filteredStudentRecords = useMemo(() => {
    return studentRecords.filter((r) => {
      if (selectedTingkatan !== 'semua' && r.tingkatan !== selectedTingkatan) return false;
      if (selectedYear !== 'semua' && r.tahun !== selectedYear) return false;
      if (selectedExam !== 'semua' && r.examName !== selectedExam) return false;
      return true;
    });
  }, [studentRecords, selectedTingkatan, selectedYear, selectedExam]);

  const filteredSummaries = useMemo(() => {
    return subjectSummaries.filter((s) => {
      if (selectedTingkatan !== 'semua' && s.tingkatan !== selectedTingkatan) return false;
      if (selectedYear !== 'semua' && s.tahun !== selectedYear) return false;
      if (selectedExam !== 'semua' && s.examName !== selectedExam) return false;
      return true;
    });
  }, [subjectSummaries, selectedTingkatan, selectedYear, selectedExam]);

  // Helper to aggregate KPIs from a set of StudentExamRecords + SubjectAggregateRows
  const computeMetrics = (
    recs: StudentExamRecord[],
    sums: SubjectAggregateRow[]
  ): {
    uniqueStudents: number;
    bilRekod: number;
    gps: number | null;
    peratusLulus: number | null;
    purataMarkah: number | null;
    bilA: number;
    totalSubjectEntries: number;
    lulusSemuaCount: number;
    gradeCounts: Record<string, number>;
    subjects: SubjectMetricSummary[];
  } => {
    const gradeCounts: Record<string, number> = {};
    for (const g of GRADE_ORDER) gradeCounts[g] = 0;

    if (recs.length > 0) {
      const uniqueKeys = new Set<string>();
      let gpSum = 0;
      let gpCount = 0;
      let markSum = 0;
      let markCount = 0;
      let passedEntries = 0;
      let totalEntries = 0;
      let bilA = 0;
      let lulusSemuaCount = 0;

      const subjMap = new Map<
        string,
        {
          bilCalon: number;
          gpSum: number;
          gpCount: number;
          passCount: number;
          markSum: number;
          markCount: number;
          bilA: number;
        }
      >();

      for (const rec of recs) {
        uniqueKeys.add(rec.studentKey);
        if (rec.lulusSemua) lulusSemuaCount += 1;

        for (const sc of rec.scores) {
          gradeCounts[sc.grade] = (gradeCounts[sc.grade] ?? 0) + 1;
          if (sc.grade === 'TH') continue;

          totalEntries += 1;
          if (sc.passed) passedEntries += 1;
          if (sc.grade === 'A+' || sc.grade === 'A' || sc.grade === 'A-') bilA += 1;
          if (sc.gradePoint !== null) {
            gpSum += sc.gradePoint;
            gpCount += 1;
          }
          if (sc.mark !== null) {
            markSum += sc.mark;
            markCount += 1;
          }

          const existing = subjMap.get(sc.subject) ?? {
            bilCalon: 0,
            gpSum: 0,
            gpCount: 0,
            passCount: 0,
            markSum: 0,
            markCount: 0,
            bilA: 0,
          };
          existing.bilCalon += 1;
          if (sc.gradePoint !== null) {
            existing.gpSum += sc.gradePoint;
            existing.gpCount += 1;
          }
          if (sc.passed) existing.passCount += 1;
          if (sc.mark !== null) {
            existing.markSum += sc.mark;
            existing.markCount += 1;
          }
          if (sc.grade === 'A+' || sc.grade === 'A' || sc.grade === 'A-') {
            existing.bilA += 1;
          }
          subjMap.set(sc.subject, existing);
        }
      }

      const subjects: SubjectMetricSummary[] = Array.from(subjMap.entries())
        .map(([subject, st]) => ({
          subject,
          bilCalon: st.bilCalon,
          gpmp: st.gpCount > 0 ? Number((st.gpSum / st.gpCount).toFixed(2)) : null,
          peratusLulus:
            st.bilCalon > 0 ? Number(((st.passCount / st.bilCalon) * 100).toFixed(1)) : null,
          purataMarkah:
            st.markCount > 0 ? Number((st.markSum / st.markCount).toFixed(1)) : null,
          bilA: st.bilA,
        }))
        .sort((a, b) => (a.gpmp ?? 99) - (b.gpmp ?? 99));

      return {
        uniqueStudents: uniqueKeys.size,
        bilRekod: recs.length,
        gps: gpCount > 0 ? Number((gpSum / gpCount).toFixed(2)) : null,
        peratusLulus:
          totalEntries > 0 ? Number(((passedEntries / totalEntries) * 100).toFixed(1)) : null,
        purataMarkah: markCount > 0 ? Number((markSum / markCount).toFixed(1)) : null,
        bilA,
        totalSubjectEntries: totalEntries,
        lulusSemuaCount,
        gradeCounts,
        subjects,
      };
    }

    // Fallback: Subject Aggregate Summary sheets only
    let weightedGpSum = 0;
    let weightedGpCalon = 0;
    let weightedLulusSum = 0;
    let weightedLulusCalon = 0;
    let weightedMarkSum = 0;
    let weightedMarkCalon = 0;
    let maxCalon = 0;
    let totalEntries = 0;
    let bilA = 0;

    const subjMap = new Map<
      string,
      {
        bilCalon: number;
        gpWeighted: number;
        gpWeight: number;
        lulusWeighted: number;
        lulusWeight: number;
        markWeighted: number;
        markWeight: number;
        bilA: number;
      }
    >();

    for (const row of sums) {
      const w = Math.max(row.bilCalon, 1);
      if (row.bilCalon > maxCalon) maxCalon = row.bilCalon;
      totalEntries += row.bilCalon;

      for (const [g, c] of Object.entries(row.gradeCounts)) {
        gradeCounts[g] = (gradeCounts[g] ?? 0) + c;
        if (g === 'A+' || g === 'A' || g === 'A-') bilA += c;
      }

      if (row.gpmp !== null) {
        weightedGpSum += row.gpmp * w;
        weightedGpCalon += w;
      }
      if (row.peratusLulus !== null) {
        weightedLulusSum += row.peratusLulus * w;
        weightedLulusCalon += w;
      }
      if (row.purataMarkah !== null) {
        weightedMarkSum += row.purataMarkah * w;
        weightedMarkCalon += w;
      }

      const existing = subjMap.get(row.subject) ?? {
        bilCalon: 0,
        gpWeighted: 0,
        gpWeight: 0,
        lulusWeighted: 0,
        lulusWeight: 0,
        markWeighted: 0,
        markWeight: 0,
        bilA: 0,
      };
      existing.bilCalon += row.bilCalon;
      if (row.gpmp !== null) {
        existing.gpWeighted += row.gpmp * w;
        existing.gpWeight += w;
      }
      if (row.peratusLulus !== null) {
        existing.lulusWeighted += row.peratusLulus * w;
        existing.lulusWeight += w;
      }
      if (row.purataMarkah !== null) {
        existing.markWeighted += row.purataMarkah * w;
        existing.markWeight += w;
      }
      existing.bilA +=
        (row.gradeCounts['A+'] ?? 0) + (row.gradeCounts['A'] ?? 0) + (row.gradeCounts['A-'] ?? 0);
      subjMap.set(row.subject, existing);
    }

    const subjects: SubjectMetricSummary[] = Array.from(subjMap.entries())
      .map(([subject, st]) => ({
        subject,
        bilCalon: st.bilCalon,
        gpmp: st.gpWeight > 0 ? Number((st.gpWeighted / st.gpWeight).toFixed(2)) : null,
        peratusLulus:
          st.lulusWeight > 0 ? Number((st.lulusWeighted / st.lulusWeight).toFixed(1)) : null,
        purataMarkah:
          st.markWeight > 0 ? Number((st.markWeighted / st.markWeight).toFixed(1)) : null,
        bilA: st.bilA,
      }))
      .sort((a, b) => (a.gpmp ?? 99) - (b.gpmp ?? 99));

    return {
      uniqueStudents: maxCalon,
      bilRekod: sums.length,
      gps: weightedGpCalon > 0 ? Number((weightedGpSum / weightedGpCalon).toFixed(2)) : null,
      peratusLulus:
        weightedLulusCalon > 0
          ? Number((weightedLulusSum / weightedLulusCalon).toFixed(1))
          : null,
      purataMarkah:
        weightedMarkCalon > 0 ? Number((weightedMarkSum / weightedMarkCalon).toFixed(1)) : null,
      bilA,
      totalSubjectEntries: totalEntries,
      lulusSemuaCount: 0,
      gradeCounts,
      subjects,
    };
  };

  const activeMetrics = useMemo(
    () => computeMetrics(filteredStudentRecords, filteredSummaries),
    [filteredStudentRecords, filteredSummaries]
  );

  // Per-Tingkatan (T1–T5) infographic comparison cards (respecting Year & Exam filters)
  const tingkatanRows = useMemo<TingkatanInfographicRow[]>(() => {
    return [1, 2, 3, 4, 5].map((t) => {
      const tRecs = studentRecords.filter(
        (r) =>
          r.tingkatan === t &&
          (selectedYear === 'semua' || r.tahun === selectedYear) &&
          (selectedExam === 'semua' || r.examName === selectedExam)
      );
      const tSums = subjectSummaries.filter(
        (s) =>
          s.tingkatan === t &&
          (selectedYear === 'semua' || s.tahun === selectedYear) &&
          (selectedExam === 'semua' || s.examName === selectedExam)
      );
      const m = computeMetrics(tRecs, tSums);
      const examNames = new Set<string>([
        ...tRecs.map((r) => `${r.tahun}-${r.examName}`),
        ...tSums.map((s) => `${s.tahun}-${s.examName}`),
      ]);
      return {
        tingkatan: t,
        label: `Tingkatan ${t}`,
        bilCalon: m.uniqueStudents,
        bilRekod: m.bilRekod,
        examCount: examNames.size,
        gps: m.gps,
        peratusLulus: m.peratusLulus,
        purataMarkah: m.purataMarkah,
        bilA: m.bilA,
        totalSubjectEntries: m.totalSubjectEntries,
      };
    });
  }, [studentRecords, subjectSummaries, selectedYear, selectedExam]);

  // Cross-exam trend points (respecting selectedTingkatan & selectedYear)
  const examTrendPoints = useMemo(() => {
    const groups = new Map<
      string,
      { label: string; order: number; recs: StudentExamRecord[]; sums: SubjectAggregateRow[] }
    >();

    for (const r of studentRecords) {
      if (selectedTingkatan !== 'semua' && r.tingkatan !== selectedTingkatan) continue;
      if (selectedYear !== 'semua' && r.tahun !== selectedYear) continue;
      const key = `${r.tahun}|${r.examName}`;
      const g = groups.get(key) ?? {
        label: `${r.examName} (${r.tahun})`,
        order: r.examOrder,
        recs: [],
        sums: [],
      };
      g.recs.push(r);
      if (r.examOrder < g.order) g.order = r.examOrder;
      groups.set(key, g);
    }

    for (const s of subjectSummaries) {
      if (selectedTingkatan !== 'semua' && s.tingkatan !== selectedTingkatan) continue;
      if (selectedYear !== 'semua' && s.tahun !== selectedYear) continue;
      const key = `${s.tahun}|${s.examName}`;
      const g = groups.get(key) ?? {
        label: `${s.examName} (${s.tahun})`,
        order: s.examOrder,
        recs: [],
        sums: [],
      };
      g.sums.push(s);
      if (s.examOrder < g.order) g.order = s.examOrder;
      groups.set(key, g);
    }

    return Array.from(groups.values())
      .sort((a, b) => a.order - b.order)
      .map((g) => {
        const m = computeMetrics(g.recs, g.sums);
        return {
          label: g.label,
          gps: m.gps,
          purata: m.purataMarkah,
          lulus: m.peratusLulus,
          calon: m.uniqueStudents,
        };
      });
  }, [studentRecords, subjectSummaries, selectedTingkatan, selectedYear]);

  // Top 10 students in current Infographic filter
  const topStudents = useMemo(() => {
    return [...filteredStudentRecords]
      .sort((a, b) => {
        const ga = a.gps ?? 99;
        const gb = b.gps ?? 99;
        if (ga !== gb) return ga - gb;
        return (b.purata ?? -1) - (a.purata ?? -1);
      })
      .slice(0, 10);
  }, [filteredStudentRecords]);

  // Unique student profiles across ALL Tingkatan (T1 -> Tingkatan Semasa) & ALL Exams
  // Unifies records where older historical sheets (e.g. T1–T3) lack No. KP while newer sheets include it
  const allStudentProfiles = useMemo<StudentProfileSummary[]>(() => {
    const kpSetByName = new Map<string, Set<string>>();
    for (const rec of studentRecords) {
      if (rec.noKp) {
        const nk = normalizeStudentNameKey(rec.nama);
        if (nk) {
          const set = kpSetByName.get(nk) ?? new Set<string>();
          set.add(rec.noKp);
          kpSetByName.set(nk, set);
        }
      }
    }

    const map = new Map<string, StudentExamRecord[]>();
    for (const rec of studentRecords) {
      let canonicalKey = rec.studentKey;
      if (!rec.noKp) {
        const nk = normalizeStudentNameKey(rec.nama);
        const matchingKps = nk ? kpSetByName.get(nk) : undefined;
        if (matchingKps && matchingKps.size === 1) {
          const [onlyKp] = Array.from(matchingKps);
          canonicalKey = `kp:${onlyKp}`;
        }
      }
      const list = map.get(canonicalKey) ?? [];
      list.push(rec);
      map.set(canonicalKey, list);
    }

    const profiles: StudentProfileSummary[] = [];
    for (const [studentKey, recs] of map.entries()) {
      const sorted = [...recs].sort(compareStudentExamRecordsChrono);
      const latestRecord = sorted[sorted.length - 1];
      const previousRecord = sorted.length >= 2 ? sorted[sorted.length - 2] : undefined;
      const tingkatans = Array.from(
        new Set(sorted.map((r) => r.tingkatan).filter((t) => t > 0))
      ).sort((a, b) => a - b);

      const puratas = sorted.map((r) => r.purata).filter((v): v is number => v !== null);
      const overallPurata =
        puratas.length > 0
          ? Number((puratas.reduce((acc, v) => acc + v, 0) / puratas.length).toFixed(1))
          : null;
      const totalA = sorted.reduce((acc, r) => acc + r.bilA, 0);
      const bestKp = sorted.find((r) => r.noKp)?.noKp;

      profiles.push({
        studentKey,
        nama: latestRecord.nama,
        noKp: bestKp,
        latestKelas: latestRecord.kelas,
        latestTingkatan:
          tingkatans.length > 0 ? tingkatans[tingkatans.length - 1] : latestRecord.tingkatan,
        tingkatans,
        records: sorted,
        latestRecord,
        overallPurata,
        latestGps: latestRecord.gps,
        previousGps: previousRecord?.gps ?? null,
        totalA,
      });
    }

    return profiles.sort((a, b) => a.nama.localeCompare(b.nama, 'ms'));
  }, [studentRecords]);

  const filteredStudentProfiles = useMemo(() => {
    const q = studentQuery.trim().toLowerCase();
    return allStudentProfiles.filter((p) => {
      if (studentTingFilter !== 'semua' && !p.tingkatans.includes(studentTingFilter)) {
        return false;
      }
      if (!q) return true;
      return (
        p.nama.toLowerCase().includes(q) ||
        (p.noKp?.toLowerCase().includes(q) ?? false) ||
        p.latestKelas.toLowerCase().includes(q) ||
        p.records.some(
          (r) =>
            r.kelas.toLowerCase().includes(q) ||
            r.examName.toLowerCase().includes(q) ||
            r.tingkatanLabel.toLowerCase().includes(q)
        )
      );
    });
  }, [allStudentProfiles, studentQuery, studentTingFilter]);

  const selectedProfile = useMemo(() => {
    if (selectedStudentKey) {
      const exact = allStudentProfiles.find(
        (p) =>
          p.studentKey === selectedStudentKey ||
          p.records.some((r) => r.studentKey === selectedStudentKey)
      );
      if (exact) return exact;
    }
    return filteredStudentProfiles[0] ?? null;
  }, [allStudentProfiles, filteredStudentProfiles, selectedStudentKey]);

  // All subjects taken by the selected student across all Tingkatan & exams
  const selectedStudentSubjects = useMemo(() => {
    if (!selectedProfile) return [];
    const set = new Set<string>();
    selectedProfile.records.forEach((r) => r.scores.forEach((s) => set.add(s.subject)));
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'ms'));
  }, [selectedProfile]);

  useEffect(() => {
    if (chartSubject !== 'PURATA' && !selectedStudentSubjects.includes(chartSubject)) {
      setChartSubject('PURATA');
    }
  }, [chartSubject, selectedStudentSubjects]);

  const parsedSourceCount = sources.filter((s) => s.status === 'parsed').length;
  const issueSourceCount = sources.filter((s) => s.status !== 'parsed').length;

  const openStudentProfile = (studentKey: string) => {
    setSelectedStudentKey(studentKey);
    setChartSubject('PURATA');
    onSwitchMode('carian-murid');
  };

  // Grade chart active grades (hide grades with 0 count unless core A-G)
  const visibleGrades = useMemo(() => {
    const counts = activeMetrics.gradeCounts;
    const active = GRADE_ORDER.filter((g) => (counts[g] ?? 0) > 0);
    return active.length > 0 ? active : (['A+', 'A', 'A-', 'B+', 'B', 'C+', 'C', 'D', 'E', 'G'] as const);
  }, [activeMetrics.gradeCounts]);

  const maxGradeCount = Math.max(
    1,
    ...visibleGrades.map((g) => activeMetrics.gradeCounts[g] ?? 0)
  );

  // SVG Donut ring helper for % Lulus
  const lulusPct = activeMetrics.peratusLulus ?? 0;
  const ringRadius = 26;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - Math.min(100, Math.max(0, lulusPct)) / 100);

  return (
    <div className="space-y-5">
      {/* Hidden multi-file Excel/CSV input */}
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept=".xlsx,.xls,.csv"
        onChange={handleFilePicked}
        className="hidden"
      />

      {/* Top Executive Action Bar */}
      <div className="no-print flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="text-[11px] font-semibold tracking-wider text-[#C89B2B] uppercase">
            {mode === 'infografik'
              ? 'Rumusan Visual Keputusan Ujian & Peperiksaan'
              : 'Profil Prestasi Longitudinal Murid · Semua Tingkatan & Peperiksaan'}
          </div>
          <h3 className="font-display mt-0.5 text-base font-bold text-slate-900">
            {mode === 'infografik'
              ? 'Dashboard Infografik Peperiksaan (Tingkatan 1 – 5)'
              : 'Carian Murid Individu (Semua Mata Pelajaran · T1 – T5)'}
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {mode === 'infografik' ? (
            <button
              type="button"
              onClick={() => onSwitchMode('carian-murid')}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0F2547] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#163464] whitespace-nowrap"
            >
              <Search className="h-3.5 w-3.5 text-[#E5C158]" />
              <span>Carian Murid Individu</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onSwitchMode('infografik')}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-semibold text-[#0F2547] transition-colors hover:bg-slate-50 whitespace-nowrap"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Kembali ke Infografik</span>
            </button>
          )}

          <button
            type="button"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#C89B2B] px-3.5 text-xs font-bold text-[#0B1930] transition-colors hover:bg-[#E5C158] disabled:opacity-60 whitespace-nowrap"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>{uploading ? 'Memuat Naik...' : 'Muat Naik Excel / CSV'}</span>
          </button>

          <a
            href={UNIT_PEPERIKSAAN_DRIVE_FOLDER_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap"
            title="Buka folder rasmi Google Drive Unit Peperiksaan & Penilaian"
          >
            <ExternalLink className="h-3.5 w-3.5 text-[#C89B2B]" />
            <span>Folder Drive</span>
          </a>

          <button
            type="button"
            onClick={downloadExamTemplateXlsx}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap"
            title="Muat turun templat Excel rasmi SMACH"
          >
            <Download className="h-3.5 w-3.5 text-[#0F2547]" />
            <span>Templat Excel</span>
          </button>

          <button
            type="button"
            onClick={() => void runSync(entries)}
            disabled={syncing}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-60 whitespace-nowrap"
            title="Segerak semula semua fail dipautkan"
          >
            <RefreshCw className={`h-3.5 w-3.5 text-[#0F2547] ${syncing ? 'animate-spin' : ''}`} />
            <span>Segerak</span>
          </button>

          {hasAnyData && (
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap"
            >
              <Printer className="h-3.5 w-3.5 text-[#0F2547]" />
              <span>Cetak</span>
            </button>
          )}
        </div>
      </div>

      {/* Linked Files Sync Status Strip */}
      <div className="no-print rounded-xl border border-slate-200 bg-white px-4 py-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
              <FileSpreadsheet className="h-4 w-4 text-[#C89B2B]" />
              Sumber Fail Dipautkan:
            </span>
            <span className="font-mono tabular-nums text-slate-700">
              {entries.length} fail dipautkan
            </span>
            <span className="text-slate-300">·</span>
            <span className="font-mono tabular-nums font-semibold text-emerald-700">
              {parsedSourceCount} dianalisis
            </span>
            {studentRecords.length > 0 && (
              <>
                <span className="text-slate-300">·</span>
                <span className="font-mono tabular-nums text-slate-700">
                  {allStudentProfiles.length} murid unik ({studentRecords.length} rekod peperiksaan)
                </span>
              </>
            )}
            {issueSourceCount > 0 && (
              <>
                <span className="text-slate-300">·</span>
                <span className="font-mono tabular-nums text-amber-700">
                  {issueSourceCount} perlu semakan format/akses
                </span>
              </>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onSwitchMode('analisis')}
              className="text-xs font-semibold text-[#0F2547] hover:underline"
            >
              Urus Fail Dipautkan
            </button>
            {sources.length > 0 && (
              <button
                type="button"
                onClick={() => setSourcesExpanded((p) => !p)}
                className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-1 text-[11px] font-semibold text-slate-600 hover:bg-slate-50"
              >
                <span>{sourcesExpanded ? 'Sembunyi Status' : 'Lihat Status Fail'}</span>
                {sourcesExpanded ? (
                  <ChevronUp className="h-3.5 w-3.5" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5" />
                )}
              </button>
            )}
          </div>
        </div>

        <div className="mt-2 border-t border-slate-100 pt-2 text-[11px] text-slate-500">
          <strong className="font-semibold text-[#0F2547]">Skop Tingkatan 4 & 5:</strong> Analisis
          hanya mengambil kira 9 mata pelajaran sahaja — Bahasa Melayu, Bahasa Inggeris, Sejarah,
          Pendidikan Islam, Matematik, Fizik, Kimia, Biologi & Matematik Tambahan (mata pelajaran lain
          diabaikan secara automatik).
        </div>

        {sourcesExpanded && sources.length > 0 && (
          <div className="mt-3 divide-y divide-slate-100 border-t border-slate-100 pt-2">
            {sources.map((src) => (
              <div
                key={src.entryId}
                className="flex flex-col gap-1 py-2 text-xs sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-2">
                  {src.status === 'parsed' ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                  ) : (
                    <AlertCircle className="h-4 w-4 shrink-0 text-amber-600" />
                  )}
                  <span className="font-semibold text-slate-800">{src.title}</span>
                  {src.fileName && (
                    <span className="font-mono text-[11px] text-slate-400">({src.fileName})</span>
                  )}
                </div>
                <div className="text-[11px] text-slate-600">{src.message}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ================================================================= */}
      {/* EMPTY STATE (No parseable exam spreadsheet data linked yet)       */}
      {/* ================================================================= */}
      {!hasAnyData && (
        <div className="rounded-xl border border-slate-200 bg-white px-6 py-12 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0F2547] text-[#E5C158]">
            <BarChart3 className="h-7 w-7" />
          </div>
          <h3 className="font-display mt-4 text-lg font-bold text-slate-900">
            {syncing
              ? 'Sedang menganalisis fail peperiksaan dipautkan...'
              : 'Sedia Menjana Infografik & Carian Murid Daripada Fail Peperiksaan'}
          </h3>
          <p className="mx-auto mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-600">
            Dashboard Infografik dan Carian Murid Individu membaca data markah sebenar secara automatik
            daripada fail <span className="font-semibold text-slate-800">Excel (.xlsx / .xls)</span>,{' '}
            <span className="font-semibold text-slate-800">CSV</span>, atau pautan{' '}
            <span className="font-semibold text-slate-800">Google Sheets awam</span> yang dipautkan dalam
            Unit Pentaksiran & Peperiksaan.
          </p>

          <div className="mx-auto mt-6 grid max-w-3xl grid-cols-1 gap-3 text-left sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <div className="font-mono text-xs font-bold text-[#C89B2B]">LANGKAH 01</div>
              <div className="mt-1 text-sm font-bold text-slate-900">Fail Markah SAPS / IDME</div>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Gunakan fail markah sedia ada (kolum Nama Murid, No. KP, Kelas & subjek) atau muat turun
                Templat Excel SMACH.
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <div className="font-mono text-xs font-bold text-[#C89B2B]">LANGKAH 02</div>
              <div className="mt-1 text-sm font-bold text-slate-900">Muat Naik / Paut Google Sheets</div>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Muat naik satu atau banyak fail Tingkatan 1–5 terus di sini. Fail disimpan secara automatik
                dalam repositori Analisis Peperiksaan.
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <div className="font-mono text-xs font-bold text-[#C89B2B]">LANGKAH 03</div>
              <div className="mt-1 text-sm font-bold text-slate-900">Infografik & Carian Murid</div>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                GPS, % Lulus, GPMP subjek, taburan gred T1–T5 dan rekod prestasi individu merentas semua
                tingkatan & peperiksaan dijana serta-merta.
              </p>
            </div>
          </div>

          <div className="no-print mt-7 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#0F2547] px-5 text-xs font-semibold text-white transition-colors hover:bg-[#163464]"
            >
              <Upload className="h-4 w-4 text-[#E5C158]" />
              <span>Muat Naik Fail Markah (.xlsx / .csv)</span>
            </button>
            <button
              type="button"
              onClick={downloadExamTemplateXlsx}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50"
            >
              <Download className="h-4 w-4 text-[#C89B2B]" />
              <span>Muat Turun Templat Excel SMACH</span>
            </button>
            <button
              type="button"
              onClick={() => onSwitchMode('analisis')}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
            >
              <FolderOpen className="h-4 w-4 text-[#0F2547]" />
              <span>Buka Senarai Fail Dipautkan ({entries.length})</span>
            </button>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* MODE 1: DASHBOARD INFOGRAFIK KEPUTUSAN PEPERIKSAAN (T1 – T5)      */}
      {/* ================================================================= */}
      {hasAnyData && mode === 'infografik' && (
        <div className="space-y-5">
          {/* Tingkatan & Exam Filter Bar */}
          <div className="no-print flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedTingkatan('semua')}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  selectedTingkatan === 'semua'
                    ? 'bg-[#0F2547] text-white'
                    : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                Semua Tingkatan
              </button>
              {tingkatanRows.map((row) => {
                const isSelected = selectedTingkatan === row.tingkatan;
                const hasData = row.bilRekod > 0;
                return (
                  <button
                    key={row.tingkatan}
                    type="button"
                    onClick={() => setSelectedTingkatan(row.tingkatan)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                      isSelected
                        ? 'bg-[#0F2547] text-white'
                        : hasData
                        ? 'border border-slate-200 bg-white text-slate-800 hover:border-[#0F2547]'
                        : 'border border-slate-200/70 bg-slate-50 text-slate-400 hover:text-slate-600'
                    }`}
                  >
                    T{row.tingkatan}
                    {hasData ? (
                      <span className="ml-1 font-mono text-[11px] opacity-80">
                        ({row.bilCalon})
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={selectedExam}
                onChange={(e) => setSelectedExam(e.target.value)}
                className="h-9 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-800 focus:border-[#0F2547] focus:outline-none"
                aria-label="Tapis peperiksaan"
              >
                <option value="semua">Semua Ujian & Peperiksaan ({availableExams.length})</option>
                {availableExams.map((ex) => (
                  <option key={ex} value={ex}>
                    {ex}
                  </option>
                ))}
              </select>

              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
                className="h-9 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-800 focus:border-[#0F2547] focus:outline-none"
                aria-label="Tapis tahun peperiksaan"
              >
                <option value="semua">Semua Tahun</option>
                {availableYears.map((y) => (
                  <option key={y} value={y}>
                    Tahun {y}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* 4 Executive Infographic KPI Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {/* KPI 1: GPS */}
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                  Gred Purata (GPS)
                </span>
                <Award className="h-4 w-4 text-[#C89B2B]" />
              </div>
              <div className="mt-2 flex items-baseline gap-2.5">
                <span className="font-mono text-3xl font-bold text-[#0F2547] tabular-nums">
                  {activeMetrics.gps !== null ? activeMetrics.gps.toFixed(2) : '—'}
                </span>
                <span className={`text-xs font-semibold ${getGpsDescriptor(activeMetrics.gps).colorClass}`}>
                  {getGpsDescriptor(activeMetrics.gps).label}
                </span>
              </div>
              {/* GPS linear scale gauge (0.00 best -> 9.00) */}
              <div className="mt-3">
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-[#0F2547] transition-all"
                    style={{
                      width:
                        activeMetrics.gps !== null
                          ? `${Math.max(6, Math.min(100, ((9 - activeMetrics.gps) / 9) * 100))}%`
                          : '0%',
                    }}
                  />
                </div>
                <div className="mt-1.5 flex justify-between font-mono text-[10px] text-slate-400">
                  <span>0.00 (Terbaik)</span>
                  <span>9.00</span>
                </div>
              </div>
            </div>

            {/* KPI 2: Peratus Lulus with SVG Donut Ring */}
            <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-5">
              <div>
                <div className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                  Peratus Lulus
                </div>
                <div className="mt-2 font-mono text-3xl font-bold text-emerald-700 tabular-nums">
                  {activeMetrics.peratusLulus !== null ? `${activeMetrics.peratusLulus.toFixed(1)}%` : '—'}
                </div>
                <div className="mt-1 text-xs text-slate-500 tabular-nums">
                  {activeMetrics.lulusSemuaCount > 0
                    ? `${activeMetrics.lulusSemuaCount} / ${activeMetrics.bilRekod} rekod lulus semua subjek`
                    : `${activeMetrics.totalSubjectEntries.toLocaleString()} entri mata pelajaran`}
                </div>
              </div>
              <svg className="h-16 w-16 shrink-0 -rotate-90" viewBox="0 0 64 64" aria-hidden="true">
                <circle
                  cx="32"
                  cy="32"
                  r={ringRadius}
                  fill="none"
                  stroke="#E2E8F0"
                  strokeWidth="6"
                />
                <circle
                  cx="32"
                  cy="32"
                  r={ringRadius}
                  fill="none"
                  stroke="#059669"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                />
              </svg>
            </div>

            {/* KPI 3: Purata Markah & Calon */}
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                  Purata Markah & Calon
                </span>
                <Users className="h-4 w-4 text-[#0F2547]" />
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="font-mono text-3xl font-bold text-slate-900 tabular-nums">
                  {activeMetrics.purataMarkah !== null ? `${activeMetrics.purataMarkah.toFixed(1)}%` : '—'}
                </span>
              </div>
              <div className="mt-2 text-xs text-slate-600 tabular-nums">
                <span className="font-semibold text-slate-800">{activeMetrics.uniqueStudents}</span>{' '}
                calon ·{' '}
                <span className="font-semibold text-slate-800">{activeMetrics.subjects.length}</span>{' '}
                mata pelajaran
              </div>
            </div>

            {/* KPI 4: Pencapaian Gred A */}
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                  Pencapaian Gred A (A+ / A / A-)
                </span>
                <GraduationCap className="h-4 w-4 text-[#C89B2B]" />
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="font-mono text-3xl font-bold text-[#C89B2B] tabular-nums">
                  {activeMetrics.totalSubjectEntries > 0
                    ? `${((activeMetrics.bilA / activeMetrics.totalSubjectEntries) * 100).toFixed(1)}%`
                    : '—'}
                </span>
              </div>
              <div className="mt-2 text-xs text-slate-600 tabular-nums">
                <span className="font-semibold text-slate-800">
                  {activeMetrics.bilA.toLocaleString()}
                </span>{' '}
                daripada {activeMetrics.totalSubjectEntries.toLocaleString()} gred mata pelajaran
              </div>
            </div>
          </div>

          {/* Per-Tingkatan (T1–T5) Infographic Rumusan Cards */}
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <h4 className="font-display text-sm font-bold text-slate-900">
                  Rumusan Infografik Mengikut Setiap Tingkatan (Tingkatan 1 – 5)
                </h4>
                <p className="text-xs text-slate-500">
                  Klik mana-mana kad Tingkatan untuk menapis graf taburan gred, GPMP subjek dan senarai murid
                </p>
              </div>
              {selectedTingkatan !== 'semua' && (
                <button
                  type="button"
                  onClick={() => setSelectedTingkatan('semua')}
                  className="text-xs font-semibold text-[#0F2547] hover:underline"
                >
                  Papar Semua Tingkatan
                </button>
              )}
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {tingkatanRows.map((row) => {
                const isSelected = selectedTingkatan === row.tingkatan;
                const hasData = row.bilRekod > 0;
                const pctLulus = row.peratusLulus ?? 0;
                const pctA =
                  row.totalSubjectEntries > 0
                    ? Number(((row.bilA / row.totalSubjectEntries) * 100).toFixed(1))
                    : 0;

                return (
                  <button
                    key={row.tingkatan}
                    type="button"
                    onClick={() =>
                      setSelectedTingkatan(isSelected ? 'semua' : row.tingkatan)
                    }
                    className={`rounded-xl border p-4 text-left transition-colors ${
                      isSelected
                        ? 'border-[#0F2547] bg-[#0F2547] text-white'
                        : hasData
                        ? 'border-slate-200 bg-slate-50/50 text-slate-900 hover:border-[#0F2547]'
                        : 'border-dashed border-slate-200 bg-slate-50/30 text-slate-400'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`font-display text-sm font-bold ${
                          isSelected ? 'text-[#E5C158]' : hasData ? 'text-[#0F2547]' : 'text-slate-400'
                        }`}
                      >
                        {row.label}
                      </span>
                      <span
                        className={`font-mono text-[11px] tabular-nums ${
                          isSelected ? 'text-slate-300' : 'text-slate-500'
                        }`}
                      >
                        {hasData ? `${row.bilCalon} calon` : 'Tiada data'}
                      </span>
                    </div>

                    {hasData ? (
                      <>
                        <div className="mt-3 grid grid-cols-2 gap-2">
                          <div>
                            <div
                              className={`text-[10px] font-semibold uppercase ${
                                isSelected ? 'text-slate-300' : 'text-slate-500'
                              }`}
                            >
                              GPS
                            </div>
                            <div className="font-mono text-xl font-bold tabular-nums">
                              {row.gps !== null ? row.gps.toFixed(2) : '—'}
                            </div>
                          </div>
                          <div>
                            <div
                              className={`text-[10px] font-semibold uppercase ${
                                isSelected ? 'text-slate-300' : 'text-slate-500'
                              }`}
                            >
                              Purata
                            </div>
                            <div className="font-mono text-xl font-bold tabular-nums">
                              {row.purataMarkah !== null ? `${row.purataMarkah.toFixed(1)}%` : '—'}
                            </div>
                          </div>
                        </div>

                        <div className="mt-3">
                          <div className="flex items-center justify-between text-[11px] tabular-nums">
                            <span className={isSelected ? 'text-slate-300' : 'text-slate-500'}>
                              Lulus
                            </span>
                            <span className="font-mono font-semibold">
                              {row.peratusLulus !== null ? `${row.peratusLulus.toFixed(1)}%` : '—'}
                            </span>
                          </div>
                          <div
                            className={`mt-1 h-1.5 w-full overflow-hidden rounded-full ${
                              isSelected ? 'bg-white/20' : 'bg-slate-200'
                            }`}
                          >
                            <div
                              className={`h-full rounded-full ${
                                isSelected ? 'bg-[#E5C158]' : 'bg-emerald-600'
                              }`}
                              style={{ width: `${Math.min(100, Math.max(0, pctLulus))}%` }}
                            />
                          </div>
                        </div>

                        <div
                          className={`mt-2.5 flex items-center justify-between font-mono text-[10px] tabular-nums ${
                            isSelected ? 'text-slate-300' : 'text-slate-500'
                          }`}
                        >
                          <span>Gred A: {pctA}%</span>
                          <span>{row.examCount} peperiksaan</span>
                        </div>
                      </>
                    ) : (
                      <div className="mt-4 text-xs text-slate-400">
                        Muat naik fail markah T{row.tingkatan} untuk rumusan
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2-Column Infographic Charts: Grade Distribution + Subject GPMP Ranking */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Grade Distribution Vertical Bar Infographic */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-5">
              <div className="border-b border-slate-100 pb-3">
                <h4 className="font-display text-sm font-bold text-slate-900">
                  Taburan Gred Keseluruhan
                </h4>
                <p className="text-xs text-slate-500">
                  Bilangan perolehan gred merentas semua mata pelajaran{' '}
                  {selectedTingkatan === 'semua'
                    ? '(Tingkatan 1 – 5)'
                    : `(Tingkatan ${selectedTingkatan})`}
                </p>
              </div>

              <div className="mt-5 flex h-56 items-end justify-between gap-2 pt-4">
                {visibleGrades.map((grade) => {
                  const count = activeMetrics.gradeCounts[grade] ?? 0;
                  const heightPct = Math.round((count / maxGradeCount) * 100);
                  return (
                    <div
                      key={grade}
                      className="flex h-full flex-1 flex-col items-center justify-end gap-1.5"
                    >
                      <span className="font-mono text-[11px] font-semibold text-slate-700 tabular-nums">
                        {count}
                      </span>
                      <div className="flex w-full flex-1 items-end justify-center">
                        <div
                          className="w-full max-w-[34px] rounded-t-md transition-all"
                          style={{
                            height: `${Math.max(count > 0 ? 6 : 2, heightPct)}%`,
                            backgroundColor: getGradeBarColor(grade),
                          }}
                          title={`Gred ${grade}: ${count}`}
                        />
                      </div>
                      <span className="font-mono text-xs font-bold text-slate-700">{grade}</span>
                    </div>
                  );
                })}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 border-t border-slate-100 pt-3 text-[11px] text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-emerald-600" /> Cemerlang (A+/A/A-)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-[#0F2547]" /> Kepujian (B+/B)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-[#C89B2B]" /> Lulus (C–E)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-red-600" /> Gagal / TH
                </span>
              </div>
            </div>

            {/* Subject GPMP & % Lulus Ranked Horizontal Bars */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-7">
              {(() => {
                const isUpperSecFilter =
                  selectedTingkatan === 4 || selectedTingkatan === 5;
                const displayedSubjects: SubjectMetricSummary[] = isUpperSecFilter
                  ? [
                      ...activeMetrics.subjects,
                      ...UPPER_SECONDARY_SUBJECTS.filter(
                        (name) => !activeMetrics.subjects.some((s) => s.subject === name)
                      ).map((name) => ({
                        subject: name,
                        bilCalon: 0,
                        gpmp: null,
                        peratusLulus: null,
                        purataMarkah: null,
                        bilA: 0,
                      })),
                    ]
                  : activeMetrics.subjects;

                return (
                  <>
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                      <div>
                        <h4 className="font-display text-sm font-bold text-slate-900">
                          Analisis Prestasi & GPMP Mengikut Mata Pelajaran
                        </h4>
                        <p className="text-xs text-slate-500">
                          {isUpperSecFilter
                            ? `9 mata pelajaran Tingkatan ${selectedTingkatan} (BM, BI, PI, Sejarah, Matematik, Fizik, Kimia, Biologi & Mat. Tambahan)`
                            : 'Disusun daripada GPMP terbaik · Bar menunjukkan % Lulus dan purata markah subjek'}
                        </p>
                      </div>
                      <span className="font-mono text-xs text-slate-500 tabular-nums whitespace-nowrap">
                        {isUpperSecFilter
                          ? `${activeMetrics.subjects.length} / 9 subjek`
                          : `${activeMetrics.subjects.length} subjek`}
                      </span>
                    </div>

                    {displayedSubjects.length === 0 ? (
                      <div className="py-12 text-center text-xs text-slate-500">
                        Tiada data mata pelajaran bagi penapis semasa.
                      </div>
                    ) : (
                      <div className="mt-3 space-y-3">
                        {displayedSubjects.map((sub) => {
                          const hasSubData = sub.bilCalon > 0;
                          const lulusVal = sub.peratusLulus ?? 0;
                          const barColor = !hasSubData
                            ? 'bg-slate-200'
                            : lulusVal >= 90
                            ? 'bg-emerald-600'
                            : lulusVal >= 75
                            ? 'bg-[#0F2547]'
                            : lulusVal >= 50
                            ? 'bg-[#C89B2B]'
                            : 'bg-red-600';

                          return (
                            <div key={sub.subject} className="space-y-1">
                              <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
                                <span
                                  className={`font-semibold ${
                                    hasSubData ? 'text-slate-800' : 'text-slate-400'
                                  }`}
                                >
                                  {sub.subject}
                                </span>
                                {hasSubData ? (
                                  <div className="flex items-center gap-2 font-mono text-[11px] tabular-nums text-slate-600">
                                    <span>
                                      GPMP:{' '}
                                      <strong className="text-[#0F2547]">
                                        {sub.gpmp !== null ? sub.gpmp.toFixed(2) : '—'}
                                      </strong>
                                    </span>
                                    <span className="text-slate-300">·</span>
                                    <span>
                                      Lulus:{' '}
                                      <strong className="text-emerald-700">
                                        {sub.peratusLulus !== null
                                          ? `${sub.peratusLulus.toFixed(1)}%`
                                          : '—'}
                                      </strong>
                                    </span>
                                    {sub.purataMarkah !== null && (
                                      <>
                                        <span className="text-slate-300">·</span>
                                        <span>Purata {sub.purataMarkah.toFixed(1)}%</span>
                                      </>
                                    )}
                                    <span className="text-slate-300">·</span>
                                    <span className="text-slate-400">{sub.bilCalon} calon</span>
                                  </div>
                                ) : (
                                  <span className="font-mono text-[11px] text-slate-400">
                                    Tiada markah dalam fail dipautkan
                                  </span>
                                )}
                              </div>
                              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                                <div
                                  className={`h-full rounded-full transition-all ${barColor}`}
                                  style={{
                                    width: hasSubData
                                      ? `${Math.min(100, Math.max(4, lulusVal))}%`
                                      : '0%',
                                  }}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </>
                );
              })()}
            </div>
          </div>

          {/* Cross-Exam Trend Chart (shown when >= 2 exams exist) */}
          {examTrendPoints.length >= 2 && (
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <h4 className="font-display text-sm font-bold text-slate-900">
                    Trend Prestasi Merentas Ujian & Peperiksaan
                  </h4>
                  <p className="text-xs text-slate-500">
                    Perbandingan Purata Markah (%) dan GPS bagi setiap peperiksaan mengikut kronologi
                  </p>
                </div>
                <TrendingUp className="h-4 w-4 text-[#C89B2B]" />
              </div>

              <div className="mt-4 overflow-x-auto">
                <svg
                  viewBox={`0 0 ${Math.max(640, examTrendPoints.length * 140)} 210`}
                  className="h-52 w-full min-w-[560px]"
                  role="img"
                  aria-label="Graf trend purata markah merentas peperiksaan"
                >
                  {[20, 40, 60, 80, 100].map((v) => {
                    const y = 165 - (v / 100) * 135;
                    return (
                      <g key={v}>
                        <line
                          x1="44"
                          x2={Math.max(620, examTrendPoints.length * 140 - 20)}
                          y1={y}
                          y2={y}
                          stroke={v === 40 ? '#FCA5A5' : '#E2E8F0'}
                          strokeDasharray={v === 40 ? '4 4' : undefined}
                        />
                        <text
                          x="36"
                          y={y + 4}
                          textAnchor="end"
                          className="fill-slate-400 font-mono text-[10px]"
                        >
                          {v}%
                        </text>
                      </g>
                    );
                  })}

                  {(() => {
                    const width = Math.max(640, examTrendPoints.length * 140);
                    const usableW = width - 110;
                    const step =
                      examTrendPoints.length > 1 ? usableW / (examTrendPoints.length - 1) : 0;
                    const pts = examTrendPoints.map((p, idx) => {
                      const val = p.purata ?? p.lulus ?? 0;
                      return {
                        ...p,
                        x: 68 + idx * step,
                        y: 165 - (Math.min(100, Math.max(0, val)) / 100) * 135,
                        val,
                      };
                    });
                    const poly = pts.map((p) => `${p.x},${p.y}`).join(' ');

                    return (
                      <>
                        <polyline
                          fill="none"
                          stroke="#0F2547"
                          strokeWidth="2.5"
                          points={poly}
                        />
                        {pts.map((p, i) => (
                          <g key={i}>
                            <circle
                              cx={p.x}
                              cy={p.y}
                              r="5"
                              fill="#C89B2B"
                              stroke="#0F2547"
                              strokeWidth="2"
                            />
                            <text
                              x={p.x}
                              y={p.y - 10}
                              textAnchor="middle"
                              className="fill-[#0F2547] font-mono text-[11px] font-bold"
                            >
                              {p.val.toFixed(1)}%
                            </text>
                            {p.gps !== null && (
                              <text
                                x={p.x}
                                y={p.y + 18}
                                textAnchor="middle"
                                className="fill-slate-500 font-mono text-[10px]"
                              >
                                GPS {p.gps.toFixed(2)}
                              </text>
                            )}
                            <text
                              x={p.x}
                              y={192}
                              textAnchor="middle"
                              className="fill-slate-700 text-[10px] font-semibold"
                            >
                              {p.label.length > 22 ? `${p.label.slice(0, 21)}…` : p.label}
                            </text>
                          </g>
                        ))}
                      </>
                    );
                  })()}
                </svg>
              </div>
            </div>
          )}

          {/* Top 10 High-Performing Students (Click to open Individual Student Search) */}
          {topStudents.length > 0 && (
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-5 py-4">
                <div>
                  <h4 className="font-display text-sm font-bold text-slate-900">
                    Senarai 10 Murid Cemerlang (Klik Nama untuk Analisis Individu Penuh)
                  </h4>
                  <p className="text-xs text-slate-500">
                    Disusun mengikut GPS terbaik dan purata markah tertinggi bagi penapis semasa
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onSwitchMode('carian-murid')}
                  className="no-print inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F2547] hover:underline"
                >
                  <Search className="h-3.5 w-3.5 text-[#C89B2B]" />
                  <span>Cari Semua {allStudentProfiles.length} Murid</span>
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold tracking-wider text-slate-500 uppercase">
                    <tr>
                      <th className="px-4 py-3 text-center">Ked.</th>
                      <th className="px-4 py-3">Nama Murid</th>
                      <th className="px-4 py-3">Kelas / Tingkatan</th>
                      <th className="px-4 py-3">Peperiksaan</th>
                      <th className="px-4 py-3 text-right">Bil. A</th>
                      <th className="px-4 py-3 text-right">Purata (%)</th>
                      <th className="px-4 py-3 text-right">GPS</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {topStudents.map((rec, idx) => (
                      <tr
                        key={rec.id}
                        onClick={() => openStudentProfile(rec.studentKey)}
                        className="cursor-pointer transition-colors hover:bg-slate-50"
                      >
                        <td className="px-4 py-3 text-center font-mono text-xs font-bold text-[#0F2547] tabular-nums">
                          {idx + 1}
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-semibold text-slate-900 hover:text-[#0F2547] hover:underline">
                            {rec.nama}
                          </div>
                          {rec.noKp && (
                            <div className="font-mono text-[11px] text-slate-400">{rec.noKp}</div>
                          )}
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-700 whitespace-nowrap">
                          {rec.kelas} · {rec.tingkatanLabel}
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-600 whitespace-nowrap">
                          {rec.examName} ({rec.tahun})
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-xs font-bold text-emerald-700 tabular-nums">
                          {rec.bilA} / {rec.bilAmbil}
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-xs font-semibold text-slate-800 tabular-nums">
                          {rec.purata !== null ? `${rec.purata.toFixed(1)}%` : '—'}
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-xs font-bold text-[#0F2547] tabular-nums">
                          {rec.gps !== null ? rec.gps.toFixed(2) : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ================================================================= */}
      {/* MODE 2: CARIAN MURID INDIVIDU (SEMUA MATA PELAJARAN · T1 – T5)    */}
      {/* ================================================================= */}
      {hasAnyData && mode === 'carian-murid' && (
        <div className="space-y-5">
          {allStudentProfiles.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white px-6 py-10 text-center">
              <User className="mx-auto h-10 w-10 text-slate-400" />
              <h4 className="font-display mt-3 text-base font-bold text-slate-900">
                Tiada Rekod Markah Individu Murid Dikesan
              </h4>
              <p className="mx-auto mt-1 max-w-lg text-xs leading-relaxed text-slate-600">
                Fail yang dipautkan ketika ini hanya mengandungi rumusan subjek. Untuk menggunakan{' '}
                <strong>Carian Murid Individu</strong>, muat naik fail Excel/CSV yang mempunyai lajur{' '}
                <strong>NAMA MURID</strong> (dan sebaiknya <strong>NO KP</strong>) berserta markah mata
                pelajaran.
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0F2547] px-4 text-xs font-semibold text-white hover:bg-[#163464]"
                >
                  <Upload className="h-3.5 w-3.5 text-[#E5C158]" />
                  <span>Muat Naik Fail Markah Murid</span>
                </button>
                <button
                  type="button"
                  onClick={downloadExamTemplateXlsx}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Download className="h-3.5 w-3.5 text-[#C89B2B]" />
                  <span>Muat Turun Templat Excel</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              {/* Left Sidebar: Student Search & Selection List */}
              <div className="no-print flex flex-col rounded-xl border border-slate-200 bg-white lg:col-span-4">
                <div className="space-y-3 border-b border-slate-200 p-4">
                  <div className="relative">
                    <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={studentQuery}
                      onChange={(e) => setStudentQuery(e.target.value)}
                      placeholder="Cari Nama Murid, No. KP atau Kelas..."
                      className="h-10 w-full rounded-lg border border-slate-200 bg-white pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F2547] focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-1">
                    {(['semua', 1, 2, 3, 4, 5] as const).map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setStudentTingFilter(t)}
                        className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                          studentTingFilter === t
                            ? 'bg-[#0F2547] text-white'
                            : 'bg-slate-100 text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {t === 'semua' ? 'Semua' : `T${t}`}
                      </button>
                    ))}
                  </div>

                  <div className="text-[11px] text-slate-500 tabular-nums">
                    Menunjukkan <strong>{filteredStudentProfiles.length}</strong> daripada{' '}
                    {allStudentProfiles.length} murid
                  </div>
                </div>

                <div className="max-h-[620px] divide-y divide-slate-100 overflow-y-auto">
                  {filteredStudentProfiles.length === 0 ? (
                    <div className="px-4 py-8 text-center text-xs text-slate-500">
                      Tiada murid sepadan dengan &ldquo;{studentQuery}&rdquo;.
                    </div>
                  ) : (
                    filteredStudentProfiles.map((profile) => {
                      const isSelected = selectedProfile?.studentKey === profile.studentKey;
                      const tingSpan =
                        profile.tingkatans.length > 1
                          ? `T${profile.tingkatans[0]}–T${profile.tingkatans[profile.tingkatans.length - 1]}`
                          : profile.tingkatans.length === 1
                          ? `T${profile.tingkatans[0]}`
                          : 'Umum';

                      return (
                        <button
                          key={profile.studentKey}
                          type="button"
                          onClick={() => setSelectedStudentKey(profile.studentKey)}
                          className={`flex w-full items-start justify-between gap-2 px-4 py-3 text-left transition-colors ${
                            isSelected ? 'bg-[#0F2547] text-white' : 'hover:bg-slate-50'
                          }`}
                        >
                          <div className="min-w-0">
                            <div
                              className={`truncate text-xs font-bold ${
                                isSelected ? 'text-white' : 'text-slate-900'
                              }`}
                            >
                              {profile.nama}
                            </div>
                            <div
                              className={`mt-0.5 truncate text-[11px] ${
                                isSelected ? 'text-slate-300' : 'text-slate-500'
                              }`}
                            >
                              {profile.latestKelas} · {tingSpan} · {profile.records.length}{' '}
                              peperiksaan
                            </div>
                            {profile.noKp && (
                              <div
                                className={`font-mono text-[10px] ${
                                  isSelected ? 'text-[#E5C158]' : 'text-slate-400'
                                }`}
                              >
                                {profile.noKp}
                              </div>
                            )}
                          </div>
                          <div className="shrink-0 text-right font-mono tabular-nums">
                            <div
                              className={`text-xs font-bold ${
                                isSelected ? 'text-[#E5C158]' : 'text-[#0F2547]'
                              }`}
                            >
                              {profile.latestGps !== null
                                ? `GPS ${profile.latestGps.toFixed(2)}`
                                : '—'}
                            </div>
                            <div
                              className={`text-[11px] ${
                                isSelected ? 'text-slate-300' : 'text-slate-500'
                              }`}
                            >
                              {profile.overallPurata !== null
                                ? `${profile.overallPurata.toFixed(1)}%`
                                : '—'}
                            </div>
                          </div>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Right Panel: Selected Student Longitudinal Performance Report */}
              <div className="space-y-5 lg:col-span-8">
                {selectedProfile && (
                  <>
                    {/* Student Profile Identity & KPI Header */}
                    <div className="rounded-xl border border-slate-200 bg-white p-5">
                      <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-start sm:justify-between">
                        <div>
                          <div className="text-[11px] font-semibold tracking-wider text-[#C89B2B] uppercase">
                            Rekod Prestasi Akademik Individu · SM Sains Machang
                          </div>
                          <h3 className="font-display mt-1 text-xl font-bold text-slate-900">
                            {selectedProfile.nama}
                          </h3>
                          <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-600">
                            {selectedProfile.noKp && (
                              <>
                                <span className="font-mono font-semibold text-slate-800">
                                  KP: {selectedProfile.noKp}
                                </span>
                                <span className="text-slate-300">·</span>
                              </>
                            )}
                            <span>
                              Kelas Terkini:{' '}
                              <strong className="text-slate-800">{selectedProfile.latestKelas}</strong>
                            </span>
                            <span className="text-slate-300">·</span>
                            <span>
                              Sejarah Tingkatan:{' '}
                              <strong className="text-slate-800">
                                {selectedProfile.tingkatans.length > 0
                                  ? selectedProfile.tingkatans.map((t) => `T${t}`).join(' → ')
                                  : 'Umum'}
                              </strong>
                            </span>
                            <span className="text-slate-300">·</span>
                            <span className="font-mono tabular-nums">
                              {selectedProfile.records.length} peperiksaan direkod
                            </span>
                          </div>
                        </div>

                        <div className="no-print flex flex-wrap items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() =>
                              exportStudentReportCsv(
                                selectedProfile.nama,
                                selectedProfile.noKp,
                                selectedProfile.records
                              )
                            }
                            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                          >
                            <Download className="h-3.5 w-3.5 text-[#0F2547]" />
                            <span>Eksport CSV</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => window.print()}
                            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#0F2547] px-3 text-xs font-semibold text-white hover:bg-[#163464]"
                          >
                            <Printer className="h-3.5 w-3.5 text-[#E5C158]" />
                            <span>Cetak Slip</span>
                          </button>
                        </div>
                      </div>

                      {/* 4 Student Summary Metrics */}
                      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                        <div className="rounded-lg bg-slate-50 p-3.5">
                          <div className="text-[10px] font-semibold tracking-wider text-slate-500 uppercase">
                            GPS Terkini
                          </div>
                          <div className="mt-1 flex items-baseline gap-2">
                            <span className="font-mono text-2xl font-bold text-[#0F2547] tabular-nums">
                              {selectedProfile.latestGps !== null
                                ? selectedProfile.latestGps.toFixed(2)
                                : '—'}
                            </span>
                            {selectedProfile.latestGps !== null &&
                              selectedProfile.previousGps !== null && (
                                <span
                                  className={`inline-flex items-center font-mono text-[11px] font-semibold ${
                                    selectedProfile.latestGps < selectedProfile.previousGps
                                      ? 'text-emerald-700'
                                      : selectedProfile.latestGps > selectedProfile.previousGps
                                      ? 'text-red-600'
                                      : 'text-slate-500'
                                  }`}
                                >
                                  {selectedProfile.latestGps < selectedProfile.previousGps ? (
                                    <ArrowUpRight className="h-3.5 w-3.5" />
                                  ) : selectedProfile.latestGps > selectedProfile.previousGps ? (
                                    <ArrowDownRight className="h-3.5 w-3.5" />
                                  ) : (
                                    <Minus className="h-3 w-3" />
                                  )}
                                  {Math.abs(
                                    selectedProfile.latestGps - selectedProfile.previousGps
                                  ).toFixed(2)}
                                </span>
                              )}
                          </div>
                        </div>

                        <div className="rounded-lg bg-slate-50 p-3.5">
                          <div className="text-[10px] font-semibold tracking-wider text-slate-500 uppercase">
                            Purata Keseluruhan
                          </div>
                          <div className="mt-1 font-mono text-2xl font-bold text-slate-900 tabular-nums">
                            {selectedProfile.overallPurata !== null
                              ? `${selectedProfile.overallPurata.toFixed(1)}%`
                              : '—'}
                          </div>
                        </div>

                        <div className="rounded-lg bg-slate-50 p-3.5">
                          <div className="text-[10px] font-semibold tracking-wider text-slate-500 uppercase">
                            Jumlah Gred A
                          </div>
                          <div className="mt-1 font-mono text-2xl font-bold text-emerald-700 tabular-nums">
                            {selectedProfile.totalA}
                          </div>
                        </div>

                        <div className="rounded-lg bg-slate-50 p-3.5">
                          <div className="text-[10px] font-semibold tracking-wider text-slate-500 uppercase">
                            Subjek Terkini
                          </div>
                          <div className="mt-1 font-mono text-2xl font-bold text-slate-900 tabular-nums">
                            {selectedProfile.latestRecord.bilLulus}/
                            {selectedProfile.latestRecord.bilAmbil}
                          </div>
                          <div className="text-[10px] text-slate-500">
                            {selectedProfile.latestRecord.lulusSemua
                              ? 'Lulus Semua Subjek'
                              : 'Ada Subjek Perlu Perhatian'}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Longitudinal Progression Graph & Data (Tingkatan 1 -> Tingkatan Semasa) */}
                    <StudentProgressionChart
                      studentName={selectedProfile.nama}
                      latestTingkatan={selectedProfile.latestTingkatan}
                      latestKelas={selectedProfile.latestKelas}
                      records={selectedProfile.records}
                      availableSubjects={selectedStudentSubjects}
                      selectedSubject={chartSubject}
                      onSelectSubject={setChartSubject}
                    />

                    {/* Full Matrix: Every Subject × Every Tingkatan & Exam */}
                    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                      <div className="border-b border-slate-200 px-5 py-4">
                        <h4 className="font-display text-sm font-bold text-slate-900">
                          Matriks Prestasi Setiap Mata Pelajaran (Semua Tingkatan & Semua Peperiksaan)
                        </h4>
                        <p className="text-xs text-slate-500">
                          Paparan markah, gred, purata subjek dan perubahan markah merentas keseluruhan rekod
                          murid
                        </p>
                      </div>

                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                          <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                            <tr>
                              <th className="sticky left-0 z-10 bg-slate-50 px-4 py-3">
                                Mata Pelajaran
                              </th>
                              {selectedProfile.records.map((rec) => (
                                <th
                                  key={rec.id}
                                  className="px-3 py-3 text-center whitespace-nowrap"
                                >
                                  <div className="text-[#0F2547]">
                                    {rec.tingkatan > 0 ? `T${rec.tingkatan}` : 'Umum'} · {rec.examName}
                                  </div>
                                  <div className="font-mono text-[10px] font-normal text-slate-400">
                                    {rec.kelas} · {rec.tahun}
                                  </div>
                                </th>
                              ))}
                              <th className="px-3 py-3 text-right whitespace-nowrap">Purata</th>
                              <th className="px-3 py-3 text-right whitespace-nowrap">Trend</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {selectedStudentSubjects.map((subject) => {
                              const marksChrono: number[] = [];
                              const cells = selectedProfile.records.map((rec) => {
                                const sc = rec.scores.find((s) => s.subject === subject);
                                if (sc?.mark !== null && sc?.mark !== undefined) {
                                  marksChrono.push(sc.mark);
                                }
                                return { recId: rec.id, sc };
                              });

                              const avg =
                                marksChrono.length > 0
                                  ? marksChrono.reduce((a, b) => a + b, 0) / marksChrono.length
                                  : null;
                              const delta =
                                marksChrono.length >= 2
                                  ? marksChrono[marksChrono.length - 1] - marksChrono[0]
                                  : null;

                              return (
                                <tr key={subject} className="hover:bg-slate-50/70">
                                  <td className="sticky left-0 z-10 bg-white px-4 py-2.5 font-semibold text-slate-800 whitespace-nowrap">
                                    {subject}
                                  </td>
                                  {cells.map(({ recId, sc }) => (
                                    <td
                                      key={recId}
                                      className="px-3 py-2.5 text-center font-mono tabular-nums whitespace-nowrap"
                                    >
                                      {sc ? (
                                        <span>
                                          <span className="font-bold text-slate-900">
                                            {sc.mark !== null ? sc.mark : '—'}
                                          </span>{' '}
                                          <span
                                            className={`font-bold ${getGradeColorClass(sc.grade)}`}
                                          >
                                            {sc.grade}
                                          </span>
                                        </span>
                                      ) : (
                                        <span className="text-slate-300">—</span>
                                      )}
                                    </td>
                                  ))}
                                  <td className="px-3 py-2.5 text-right font-mono font-semibold text-slate-800 tabular-nums">
                                    {avg !== null ? `${avg.toFixed(1)}%` : '—'}
                                  </td>
                                  <td className="px-3 py-2.5 text-right font-mono font-semibold tabular-nums whitespace-nowrap">
                                    {delta !== null ? (
                                      <span
                                        className={
                                          delta > 0
                                            ? 'text-emerald-700'
                                            : delta < 0
                                            ? 'text-red-600'
                                            : 'text-slate-500'
                                        }
                                      >
                                        {delta > 0 ? `+${delta.toFixed(1)}` : delta.toFixed(1)}
                                      </span>
                                    ) : (
                                      <span className="text-slate-300">—</span>
                                    )}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                          <tfoot className="border-t-2 border-slate-200 bg-slate-50/80 font-mono text-xs font-bold tabular-nums">
                            <tr>
                              <td className="sticky left-0 z-10 bg-slate-50 px-4 py-2.5 font-sans text-slate-700 uppercase">
                                Purata Markah (%)
                              </td>
                              {selectedProfile.records.map((rec) => (
                                <td key={rec.id} className="px-3 py-2.5 text-center text-slate-900">
                                  {rec.purata !== null ? `${rec.purata.toFixed(1)}%` : '—'}
                                </td>
                              ))}
                              <td className="px-3 py-2.5 text-right text-[#0F2547]">
                                {selectedProfile.overallPurata !== null
                                  ? `${selectedProfile.overallPurata.toFixed(1)}%`
                                  : '—'}
                              </td>
                              <td className="px-3 py-2.5" />
                            </tr>
                            <tr className="border-t border-slate-200">
                              <td className="sticky left-0 z-10 bg-slate-50 px-4 py-2.5 font-sans text-[#0F2547] uppercase">
                                GPS Individu
                              </td>
                              {selectedProfile.records.map((rec) => (
                                <td key={rec.id} className="px-3 py-2.5 text-center text-[#0F2547]">
                                  {rec.gps !== null ? rec.gps.toFixed(2) : '—'}
                                </td>
                              ))}
                              <td colSpan={2} className="px-3 py-2.5 text-right text-emerald-700">
                                Jumlah A: {selectedProfile.totalA}
                              </td>
                            </tr>
                          </tfoot>
                        </table>
                      </div>
                    </div>

                    {/* Chronological Per-Exam Breakdown Cards */}
                    <div className="space-y-3">
                      <h4 className="font-display text-sm font-bold text-slate-900">
                        Ringkasan Terperinci Setiap Ujian & Peperiksaan ({selectedProfile.records.length})
                      </h4>
                      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                        {selectedProfile.records.map((rec) => (
                          <div
                            key={rec.id}
                            className="rounded-xl border border-slate-200 bg-white p-4"
                          >
                            <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-2.5">
                              <div>
                                <div className="text-[11px] font-semibold text-[#C89B2B] uppercase">
                                  {rec.tingkatanLabel} · Kelas {rec.kelas} · {rec.tahun}
                                </div>
                                <div className="font-display text-sm font-bold text-slate-900">
                                  {rec.examName}
                                </div>
                              </div>
                              <div className="text-right font-mono tabular-nums">
                                <div className="text-sm font-bold text-[#0F2547]">
                                  GPS {rec.gps !== null ? rec.gps.toFixed(2) : '—'}
                                </div>
                                <div className="text-[11px] text-slate-500">
                                  Purata {rec.purata !== null ? `${rec.purata.toFixed(1)}%` : '—'}
                                </div>
                              </div>
                            </div>

                            <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-600 tabular-nums">
                              <span>
                                Lulus:{' '}
                                <strong className="text-emerald-700">
                                  {rec.bilLulus}/{rec.bilAmbil}
                                </strong>
                              </span>
                              <span className="text-slate-300">·</span>
                              <span>
                                Gred A: <strong className="text-slate-900">{rec.bilA}</strong>
                              </span>
                              {rec.kedudukan !== undefined && (
                                <>
                                  <span className="text-slate-300">·</span>
                                  <span>
                                    Kedudukan:{' '}
                                    <strong className="text-[#0F2547]">#{rec.kedudukan}</strong>
                                  </span>
                                </>
                              )}
                            </div>

                            <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1 border-t border-slate-100 pt-2.5 text-[11px]">
                              {rec.scores.map((sc) => (
                                <div
                                  key={sc.subject}
                                  className="flex items-center justify-between gap-2"
                                >
                                  <span className="truncate text-slate-600">{sc.subject}</span>
                                  <span className="font-mono font-semibold tabular-nums whitespace-nowrap">
                                    <span className="text-slate-800">
                                      {sc.mark !== null ? sc.mark : '—'}
                                    </span>{' '}
                                    <span className={getGradeColorClass(sc.grade)}>{sc.grade}</span>
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
