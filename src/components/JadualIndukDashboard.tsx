import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Calendar,
  Clock,
  GraduationCap,
  Layers,
  Search,
  UserCheck,
  Users,
} from 'lucide-react';
import {
  BIDANG_KURIKULUM_META,
  BidangKurikulumKey,
  JADUAL_INDUK_CLASSES,
  JADUAL_INDUK_DAYS,
  JADUAL_INDUK_PERIODS,
  JADUAL_SUBJECT_BIDANG,
  JADUAL_SUBJECT_NAMES,
  JadualDayKey,
  JadualIndukDataByDay,
} from '../data/jadualIndukData';
import { StaffMember } from '../data/types';
import { findStaffByText } from '../utils/staffLookup';

interface JadualIndukDashboardProps {
  timetableData: JadualIndukDataByDay;
  onSelectStaff: (staff: StaffMember) => void;
  onJumpToDay: (day: JadualDayKey) => void;
  onJumpToTeacher: (bil: number) => void;
  onJumpToSubject: (subjectCode: string) => void;
  onJumpToClass: (kelas: string) => void;
}

type LoadRankMode = 'tertinggi' | 'terendah' | 'semua';
type LoadTierFilter = 'semua' | 'tinggi' | 'sederhana' | 'ringan' | 'tiada';
type InspectorTab = 'ganti' | 'mengajar';

function parseSlot(raw?: string): { subject: string; kelas: string } | null {
  if (!raw || !raw.trim()) return null;
  const parts = raw.split('-').map((s) => s.trim());
  if (parts.length >= 2) {
    return { subject: parts[0], kelas: parts.slice(1).join(' - ') };
  }
  return { subject: raw.trim(), kelas: '' };
}

function getHeatmapCellStyle(count: number, isAssembly: boolean, isSelected: boolean): string {
  const ring = isSelected ? 'ring-2 ring-[#C89B2B] ring-offset-1' : '';
  if (isAssembly && count === 0) {
    return `bg-amber-50 text-amber-800 border-amber-200 ${ring}`;
  }
  if (count === 0) {
    return `bg-slate-50 text-slate-400 border-slate-200 ${ring}`;
  }
  if (count <= 10) {
    return `bg-sky-50 text-sky-900 border-sky-200 ${ring}`;
  }
  if (count <= 15) {
    return `bg-amber-100/80 text-amber-950 border-amber-300 ${ring}`;
  }
  if (count <= 19) {
    return `bg-[#1E3A6E]/80 text-white border-[#1E3A6E] ${ring}`;
  }
  return `bg-[#0F2547] text-white border-[#0F2547] ${ring}`;
}

export const JadualIndukDashboard: React.FC<JadualIndukDashboardProps> = ({
  timetableData,
  onSelectStaff,
  onJumpToDay,
  onJumpToTeacher,
  onJumpToSubject,
  onJumpToClass,
}) => {
  const [selectedSlot, setSelectedSlot] = useState<{ day: JadualDayKey; period: number }>({
    day: 'isnin',
    period: 3,
  });
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>('ganti');
  const [loadRankMode, setLoadRankMode] = useState<LoadRankMode>('tertinggi');
  const [loadTierFilter, setLoadTierFilter] = useState<LoadTierFilter>('semua');
  const [teacherQuery, setTeacherQuery] = useState('');

  const analytics = useMemo(() => {
    const teacherMap = new Map<
      number,
      {
        bil: number;
        nama: string;
        total: number;
        byDay: Record<JadualDayKey, number>;
        subjects: Set<string>;
        classes: Set<string>;
      }
    >();

    // Seed all teachers from Ahad (or first available day)
    const baseTeachers = timetableData.ahad ?? [];
    for (const row of baseTeachers) {
      teacherMap.set(row.bil, {
        bil: row.bil,
        nama: row.nama,
        total: 0,
        byDay: { ahad: 0, isnin: 0, selasa: 0, rabu: 0, khamis: 0 },
        subjects: new Set(),
        classes: new Set(),
      });
    }

    const daySummaries: {
      key: JadualDayKey;
      label: string;
      totalSlots: number;
      activeTeachers: number;
      periodCounts: Record<number, number>;
    }[] = [];

    const subjectCounts = new Map<string, { count: number; teachers: Set<number>; classes: Set<string> }>();
    const classCounts = new Map<string, number>();
    const formCounts: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    const bidangCounts: Record<BidangKurikulumKey, number> = {
      bahasa: 0,
      'sains-matematik': 0,
      kemanusiaan: 0,
      'teknik-vokasional': 0,
    };

    let grandTotalSlots = 0;

    for (const dayMeta of JADUAL_INDUK_DAYS) {
      const rows = timetableData[dayMeta.key] ?? [];
      let daySlots = 0;
      let activeTeachers = 0;
      const periodCounts: Record<number, number> = {};
      for (const p of JADUAL_INDUK_PERIODS) periodCounts[p.period] = 0;

      for (const row of rows) {
        if (!teacherMap.has(row.bil)) {
          teacherMap.set(row.bil, {
            bil: row.bil,
            nama: row.nama,
            total: 0,
            byDay: { ahad: 0, isnin: 0, selasa: 0, rabu: 0, khamis: 0 },
            subjects: new Set(),
            classes: new Set(),
          });
        }
        const tRec = teacherMap.get(row.bil)!;
        let tDayCount = 0;

        for (const [pStr, rawVal] of Object.entries(row.slots)) {
          const parsed = parseSlot(rawVal);
          if (!parsed) continue;
          const pNum = Number(pStr);
          tDayCount += 1;
          daySlots += 1;
          grandTotalSlots += 1;
          periodCounts[pNum] = (periodCounts[pNum] ?? 0) + 1;

          tRec.total += 1;
          tRec.byDay[dayMeta.key] += 1;
          tRec.subjects.add(parsed.subject);
          if (parsed.kelas) tRec.classes.add(parsed.kelas);

          if (!subjectCounts.has(parsed.subject)) {
            subjectCounts.set(parsed.subject, {
              count: 0,
              teachers: new Set(),
              classes: new Set(),
            });
          }
          const sRec = subjectCounts.get(parsed.subject)!;
          sRec.count += 1;
          sRec.teachers.add(row.bil);
          if (parsed.kelas) sRec.classes.add(parsed.kelas);

          const bidang = JADUAL_SUBJECT_BIDANG[parsed.subject];
          if (bidang) bidangCounts[bidang] += 1;

          if (parsed.kelas) {
            classCounts.set(parsed.kelas, (classCounts.get(parsed.kelas) ?? 0) + 1);
            const formNum = Number(parsed.kelas.charAt(0));
            if (formNum >= 1 && formNum <= 5) {
              formCounts[formNum] += 1;
            }
          }
        }
        if (tDayCount > 0) activeTeachers += 1;
      }

      daySummaries.push({
        key: dayMeta.key,
        label: dayMeta.label,
        totalSlots: daySlots,
        activeTeachers,
        periodCounts,
      });
    }

    const teachers = Array.from(teacherMap.values()).map((t) => ({
      bil: t.bil,
      nama: t.nama,
      total: t.total,
      byDay: t.byDay,
      subjects: Array.from(t.subjects).sort(),
      classesCount: t.classes.size,
      tier:
        t.total === 0
          ? ('tiada' as const)
          : t.total <= 15
          ? ('ringan' as const)
          : t.total <= 22
          ? ('sederhana' as const)
          : ('tinggi' as const),
    }));

    const teachingTeachers = teachers.filter((t) => t.total > 0);
    const nonTeachingTeachers = teachers.filter((t) => t.total === 0);
    const maxTeacherLoad = teachingTeachers.reduce((m, t) => Math.max(m, t.total), 0);
    const minTeachingLoad = teachingTeachers.reduce(
      (m, t) => Math.min(m, t.total),
      teachingTeachers[0]?.total ?? 0
    );
    const avgTeachingLoad =
      teachingTeachers.length > 0 ? grandTotalSlots / teachingTeachers.length : 0;
    const avgAllLoad = teachers.length > 0 ? grandTotalSlots / teachers.length : 0;

    const topTeacher = [...teachingTeachers].sort((a, b) => b.total - a.total)[0];
    const heavyCount25Plus = teachingTeachers.filter((t) => t.total >= 25).length;

    const tierCounts = {
      tinggi: teachers.filter((t) => t.tier === 'tinggi').length,
      sederhana: teachers.filter((t) => t.tier === 'sederhana').length,
      ringan: teachers.filter((t) => t.tier === 'ringan').length,
      tiada: nonTeachingTeachers.length,
    };

    const subjectsRanked = Array.from(subjectCounts.entries())
      .map(([code, info]) => ({
        code,
        name: JADUAL_SUBJECT_NAMES[code] ?? code,
        bidang: JADUAL_SUBJECT_BIDANG[code],
        count: info.count,
        teacherCount: info.teachers.size,
        classCount: info.classes.size,
        pct: grandTotalSlots > 0 ? (info.count / grandTotalSlots) * 100 : 0,
      }))
      .sort((a, b) => b.count - a.count);

    const bidangBreakdown = (
      ['bahasa', 'sains-matematik', 'kemanusiaan', 'teknik-vokasional'] as BidangKurikulumKey[]
    ).map((key) => ({
      key,
      ...BIDANG_KURIKULUM_META[key],
      count: bidangCounts[key],
      pct: grandTotalSlots > 0 ? (bidangCounts[key] / grandTotalSlots) * 100 : 0,
    }));

    const formBreakdown = [1, 2, 3, 4, 5].map((f) => ({
      tingkatan: f,
      total: formCounts[f],
      classes: JADUAL_INDUK_CLASSES.filter((c) => c.startsWith(String(f))).map((cls) => ({
        kelas: cls,
        count: classCounts.get(cls) ?? 0,
      })),
    }));

    // Peak & lightest day
    const busiestDay = [...daySummaries].sort((a, b) => b.totalSlots - a.totalSlots)[0];
    const lightestDay = [...daySummaries].sort((a, b) => a.totalSlots - b.totalSlots)[0];

    // Peak cell across entire week
    let peakCell = { dayLabel: 'Ahad', period: 7, count: 0 };
    for (const ds of daySummaries) {
      for (const p of JADUAL_INDUK_PERIODS) {
        const c = ds.periodCounts[p.period] ?? 0;
        if (c > peakCell.count) {
          peakCell = { dayLabel: ds.label, period: p.period, count: c };
        }
      }
    }

    return {
      grandTotalSlots,
      totalTeachers: teachers.length,
      teachingCount: teachingTeachers.length,
      nonTeachingTeachers,
      maxTeacherLoad,
      minTeachingLoad,
      avgTeachingLoad,
      avgAllLoad,
      topTeacher,
      heavyCount25Plus,
      tierCounts,
      teachers,
      daySummaries,
      subjectsRanked,
      bidangBreakdown,
      formBreakdown,
      busiestDay,
      lightestDay,
      peakCell,
    };
  }, [timetableData]);

  // Live slot inspector for selected (day, period)
  const slotInspector = useMemo(() => {
    const dayMeta =
      JADUAL_INDUK_DAYS.find((d) => d.key === selectedSlot.day) ?? JADUAL_INDUK_DAYS[0];
    const periodMeta =
      JADUAL_INDUK_PERIODS.find((p) => p.period === selectedSlot.period) ??
      JADUAL_INDUK_PERIODS[0];
    const rows = timetableData[selectedSlot.day] ?? [];

    const teaching: { bil: number; nama: string; slot: string; subject: string; kelas: string }[] =
      [];
    const freeTeachingStaff: {
      bil: number;
      nama: string;
      dayLoad: number;
      weeklyLoad: number;
      subjects: string[];
    }[] = [];
    const nonTeachingStaff: { bil: number; nama: string }[] = [];

    const weeklyLookup = new Map(analytics.teachers.map((t) => [t.bil, t]));

    for (const row of rows) {
      const rawVal = row.slots[selectedSlot.period];
      const parsed = parseSlot(rawVal);
      const dayLoad = Object.values(row.slots).filter((v) => Boolean(v && v.trim())).length;
      const tInfo = weeklyLookup.get(row.bil);

      if (parsed) {
        teaching.push({
          bil: row.bil,
          nama: row.nama,
          slot: `${parsed.subject} - ${parsed.kelas}`,
          subject: parsed.subject,
          kelas: parsed.kelas,
        });
      } else if ((tInfo?.total ?? 0) === 0) {
        nonTeachingStaff.push({ bil: row.bil, nama: row.nama });
      } else {
        freeTeachingStaff.push({
          bil: row.bil,
          nama: row.nama,
          dayLoad,
          weeklyLoad: tInfo?.total ?? 0,
          subjects: tInfo?.subjects ?? [],
        });
      }
    }

    // Sort free relief candidates: teachers who are on campus (dayLoad > 0) with lightest daily load first, then those with 0 classes that day
    freeTeachingStaff.sort((a, b) => {
      const aHasDay = a.dayLoad > 0 ? 0 : 1;
      const bHasDay = b.dayLoad > 0 ? 0 : 1;
      if (aHasDay !== bHasDay) return aHasDay - bHasDay;
      if (a.dayLoad !== b.dayLoad) return a.dayLoad - b.dayLoad;
      return a.weeklyLoad - b.weeklyLoad;
    });

    teaching.sort((a, b) => a.kelas.localeCompare(b.kelas));

    return {
      dayMeta,
      periodMeta,
      isAhadAssembly: selectedSlot.day === 'ahad' && (selectedSlot.period === 1 || selectedSlot.period === 2),
      teaching,
      freeTeachingStaff,
      nonTeachingStaff,
    };
  }, [selectedSlot, timetableData, analytics.teachers]);

  // Filtered teacher workload list
  const displayedTeachers = useMemo(() => {
    const q = teacherQuery.trim().toLowerCase();
    let list = [...analytics.teachers];

    if (loadTierFilter !== 'semua') {
      list = list.filter((t) => t.tier === loadTierFilter);
    }
    if (q) {
      list = list.filter(
        (t) =>
          t.nama.toLowerCase().includes(q) ||
          t.subjects.some((s) => s.toLowerCase().includes(q))
      );
    }

    if (loadRankMode === 'tertinggi') {
      list.sort((a, b) => b.total - a.total || a.nama.localeCompare(b.nama));
      return q || loadTierFilter !== 'semua' ? list : list.slice(0, 10);
    }
    if (loadRankMode === 'terendah') {
      const activeOnly = loadTierFilter === 'tiada' ? list : list.filter((t) => t.total > 0);
      activeOnly.sort((a, b) => a.total - b.total || a.nama.localeCompare(b.nama));
      return q || loadTierFilter !== 'semua' ? activeOnly : activeOnly.slice(0, 10);
    }
    list.sort((a, b) => b.total - a.total || a.bil - b.bil);
    return list;
  }, [analytics.teachers, loadRankMode, loadTierFilter, teacherQuery]);

  const maxDaySlots = Math.max(...analytics.daySummaries.map((d) => d.totalSlots), 1);
  const maxSubjectSlots = Math.max(...analytics.subjectsRanked.map((s) => s.count), 1);
  const maxTeacherSlots = Math.max(analytics.maxTeacherLoad, 1);

  return (
    <div className="space-y-5">
      {/* KPI Strip — 4 Single-Elevation Metric Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Jumlah Waktu PdP Mingguan</span>
            <Clock className="h-4 w-4 text-[#C89B2B]" />
          </div>
          <div className="font-display mt-2 text-3xl font-bold text-[#0F2547] tabular-nums">
            {analytics.grandTotalSlots.toLocaleString('ms-MY')}
          </div>
          <div className="mt-1.5 text-xs text-slate-500 tabular-nums">
            5 hari · 20 kelas · purata {(analytics.grandTotalSlots / 5).toFixed(1)} waktu/hari
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Guru Terlibat PdP</span>
            <Users className="h-4 w-4 text-[#C89B2B]" />
          </div>
          <div className="font-display mt-2 flex items-baseline gap-1.5 tabular-nums">
            <span className="text-3xl font-bold text-[#0F2547]">{analytics.teachingCount}</span>
            <span className="text-sm font-semibold text-slate-400">/ {analytics.totalTeachers} guru</span>
          </div>
          <div className="mt-1.5 text-xs text-slate-500 tabular-nums">
            Purata {analytics.avgTeachingLoad.toFixed(1)} waktu/guru PdP · {analytics.nonTeachingTeachers.length} GBK/UBK
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Julat Beban Mingguan</span>
            <BarChart3 className="h-4 w-4 text-[#C89B2B]" />
          </div>
          <div className="font-display mt-2 text-3xl font-bold text-[#0F2547] tabular-nums">
            {analytics.minTeachingLoad} – {analytics.maxTeacherLoad}
            <span className="ml-1 text-sm font-semibold text-slate-400">waktu</span>
          </div>
          <div className="mt-1.5 truncate text-xs text-slate-500">
            Tertinggi: {analytics.topTeacher ? analytics.topTeacher.nama : '—'}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Waktu Puncak &amp; Rehat</span>
            <Layers className="h-4 w-4 text-[#C89B2B]" />
          </div>
          <div className="font-display mt-2 text-3xl font-bold text-[#0F2547] tabular-nums">
            {analytics.peakCell.count}
            <span className="ml-1 text-sm font-semibold text-slate-400">guru serentak</span>
          </div>
          <div className="mt-1.5 text-xs text-slate-500 tabular-nums">
            Puncak {analytics.peakCell.dayLabel} W{analytics.peakCell.period} · Rehat berperingkat W5–W6
          </div>
        </div>
      </div>

      {/* Row 2: Heatmap + Relief Inspector (7 cols) & Daily + 4 Bidang Distribution (5 cols) */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Left 7 Cols: Interactive 5x13 Density Heatmap + Guru Ganti Finder */}
        <div className="flex flex-col rounded-xl border border-slate-200 bg-white xl:col-span-7">
          <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-100 px-5 py-4">
            <div>
              <h4 className="font-display text-sm font-bold text-slate-900">
                Peta Kepadatan Waktu &amp; Semakan Guru Ganti (5 Hari × 13 Waktu)
              </h4>
              <p className="mt-0.5 text-xs text-slate-500">
                Angka dalam petak ialah bilangan guru aktif mengajar · Klik mana-mana petak untuk semak guru lapang &amp; cadangan guru ganti
              </p>
            </div>
            <div className="flex items-center gap-2 text-[11px] text-slate-500">
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-xs border border-amber-200 bg-amber-50" />
                PH
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-xs border border-sky-200 bg-sky-50" />
                1–10
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-xs border border-amber-300 bg-amber-100" />
                11–15
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-xs bg-[#0F2547]" />
                20+
              </span>
            </div>
          </div>

          <div className="overflow-x-auto px-5 pt-4 pb-3">
            <table className="w-full border-collapse text-center text-[11px]">
              <thead>
                <tr className="text-slate-500">
                  <th className="w-20 py-1.5 pr-2 text-left font-semibold">Hari</th>
                  {JADUAL_INDUK_PERIODS.map((p) => (
                    <th key={p.period} className="px-0.5 py-1.5 font-semibold tabular-nums">
                      <div>W{p.period}</div>
                      <div className="font-mono text-[9px] font-normal text-slate-400">
                        {p.time}
                      </div>
                    </th>
                  ))}
                  <th className="w-12 py-1.5 pl-2 text-right font-semibold tabular-nums">Jum</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {analytics.daySummaries.map((ds) => (
                  <tr key={ds.key}>
                    <td className="py-1.5 pr-2 text-left font-bold text-[#0F2547]">{ds.label}</td>
                    {JADUAL_INDUK_PERIODS.map((p) => {
                      const count = ds.periodCounts[p.period] ?? 0;
                      const isAssembly = ds.key === 'ahad' && (p.period === 1 || p.period === 2);
                      const isSelected =
                        selectedSlot.day === ds.key && selectedSlot.period === p.period;
                      return (
                        <td key={p.period} className="p-0.5">
                          <button
                            type="button"
                            onClick={() => setSelectedSlot({ day: ds.key, period: p.period })}
                            className={`h-8 w-full min-w-[30px] rounded border font-mono text-[11px] font-bold transition-transform hover:scale-[1.03] tabular-nums ${getHeatmapCellStyle(
                              count,
                              isAssembly,
                              isSelected
                            )}`}
                            title={`${ds.label} · Waktu ${p.period} (${p.time}–${p.endTime}): ${count} guru mengajar`}
                          >
                            {isAssembly && count === 0 ? 'PH' : count}
                          </button>
                        </td>
                      );
                    })}
                    <td className="py-1.5 pl-2 text-right font-mono text-xs font-bold text-slate-700 tabular-nums">
                      {ds.totalSlots}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Interactive Selected Slot Relief & Teaching Inspector */}
          <div className="mt-1 flex-1 border-t border-slate-100 bg-slate-50/70 px-5 py-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-xs font-bold text-[#0F2547] tabular-nums">
                  Semakan Slot: {slotInspector.dayMeta.label} · Waktu {slotInspector.periodMeta.period} ({slotInspector.periodMeta.time} – {slotInspector.periodMeta.endTime})
                </div>
                <div className="text-[11px] text-slate-500 tabular-nums">
                  {slotInspector.isAhadAssembly
                    ? 'Waktu Perhimpunan Rasmi Mingguan (tiada kelas PdP dijadualkan)'
                    : `${slotInspector.teaching.length} guru sedang mengajar · ${slotInspector.freeTeachingStaff.length} guru PdP lapang untuk guru ganti`}
                </div>
              </div>

              <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-0.5">
                <button
                  type="button"
                  onClick={() => setInspectorTab('ganti')}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                    inspectorTab === 'ganti'
                      ? 'bg-[#0F2547] text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Cadangan Guru Ganti ({slotInspector.freeTeachingStaff.length})
                </button>
                <button
                  type="button"
                  onClick={() => setInspectorTab('mengajar')}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                    inspectorTab === 'mengajar'
                      ? 'bg-[#0F2547] text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Sedang Mengajar ({slotInspector.teaching.length})
                </button>
              </div>
            </div>

            {inspectorTab === 'ganti' ? (
              <div className="mt-3 max-h-56 overflow-y-auto pr-1">
                <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                  {slotInspector.freeTeachingStaff.map((cand) => (
                    <button
                      key={cand.bil}
                      type="button"
                      onClick={() => onJumpToTeacher(cand.bil)}
                      className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-left transition-colors hover:border-[#0F2547]"
                    >
                      <div className="min-w-0">
                        <div className="truncate text-xs font-semibold text-slate-900">
                          {cand.nama}
                        </div>
                        <div className="truncate text-[11px] text-slate-500">
                          {cand.subjects.join(', ') || 'Guru PdP'}
                        </div>
                      </div>
                      <div className="shrink-0 text-right font-mono text-[11px] tabular-nums">
                        <div className="font-bold text-[#0F2547]">{cand.dayLoad}w hari ini</div>
                        <div className="text-[10px] text-slate-400">{cand.weeklyLoad}w/mgg</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="mt-3 max-h-56 overflow-y-auto pr-1">
                {slotInspector.teaching.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-slate-200 bg-white px-4 py-5 text-center text-xs text-slate-500">
                    Tiada kelas PdP berlangsung pada slot ini.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                    {slotInspector.teaching.map((item) => (
                      <button
                        key={`${item.bil}-${item.slot}`}
                        type="button"
                        onClick={() => onJumpToTeacher(item.bil)}
                        className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-left transition-colors hover:border-[#0F2547]"
                      >
                        <span className="truncate text-xs font-semibold text-slate-900">
                          {item.nama}
                        </span>
                        <span className="shrink-0 font-mono text-xs font-bold text-[#0F2547] tabular-nums">
                          {item.slot}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right 5 Cols: Daily Breakdown + 4 Bidang Kurikulum */}
        <div className="flex flex-col gap-5 xl:col-span-5">
          {/* Daily Comparison */}
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h4 className="font-display text-sm font-bold text-slate-900">
                  Taburan Waktu Mengikut Hari
                </h4>
                <p className="text-xs text-slate-500">
                  Klik mana-mana hari untuk buka jadual penuh hari tersebut
                </p>
              </div>
              <Calendar className="h-4 w-4 text-[#C89B2B]" />
            </div>

            <div className="mt-4 space-y-3">
              {analytics.daySummaries.map((ds) => {
                const widthPct = (ds.totalSlots / maxDaySlots) * 100;
                const isPeak = ds.totalSlots === analytics.busiestDay?.totalSlots;
                return (
                  <button
                    key={ds.key}
                    type="button"
                    onClick={() => onJumpToDay(ds.key)}
                    className="group block w-full text-left"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-800 group-hover:text-[#0F2547] group-hover:underline">
                        {ds.label}
                      </span>
                      <span className="font-mono text-slate-600 tabular-nums">
                        <strong className="text-[#0F2547]">{ds.totalSlots}</strong> waktu ·{' '}
                        {ds.activeTeachers} guru
                      </span>
                    </div>
                    <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${widthPct}%`,
                          backgroundColor: isPeak ? '#0F2547' : '#C89B2B',
                        }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4 Bidang Kurikulum Breakdown */}
          <div className="flex-1 rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h4 className="font-display text-sm font-bold text-slate-900">
                  Agihan Waktu Mengikut 4 Bidang Kurikulum
                </h4>
                <p className="text-xs text-slate-500">
                  Peratusan peruntukan waktu PdP mingguan merentas panitia
                </p>
              </div>
              <BookOpen className="h-4 w-4 text-[#C89B2B]" />
            </div>

            {/* Segmented proportion bar */}
            <div className="mt-4 flex h-3.5 w-full overflow-hidden rounded-lg bg-slate-100">
              {analytics.bidangBreakdown.map((b) => (
                <div
                  key={b.key}
                  style={{ width: `${b.pct}%`, backgroundColor: b.barHex }}
                  title={`${b.label}: ${b.count} waktu (${b.pct.toFixed(1)}%)`}
                />
              ))}
            </div>

            <div className="mt-4 divide-y divide-slate-100">
              {analytics.bidangBreakdown.map((b) => (
                <div key={b.key} className="flex items-center justify-between py-2.5 text-xs">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-xs"
                      style={{ backgroundColor: b.barHex }}
                    />
                    <span className="font-semibold text-slate-800">{b.label}</span>
                  </div>
                  <div className="font-mono text-slate-600 tabular-nums">
                    <strong className="text-slate-900">{b.count}</strong> waktu ·{' '}
                    <span>{b.pct.toFixed(1)}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Row 3: Teacher Workload Distribution (6 cols) & Subject + Form Breakdown (6 cols) */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Left 6 Cols: Teacher Workload Analysis */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 xl:col-span-6">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h4 className="font-display text-sm font-bold text-slate-900">
                Analisis Beban Waktu Mengajar Guru (57 Guru)
              </h4>
              <p className="mt-0.5 text-xs text-slate-500">
                Klik kategori beban atau nama guru untuk melihat jadual persendirian mingguan
              </p>
            </div>
            <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-0.5">
              {(
                [
                  { id: 'tertinggi', label: 'Top 10' },
                  { id: 'terendah', label: 'Terendah' },
                  { id: 'semua', label: 'Semua 57' },
                ] as { id: LoadRankMode; label: string }[]
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setLoadRankMode(m.id)}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                    loadRankMode === m.id
                      ? 'bg-[#0F2547] text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {/* Interactive Workload Tier Filter Strip */}
          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {(
              [
                {
                  id: 'tinggi',
                  label: 'Tinggi (23–28w)',
                  count: analytics.tierCounts.tinggi,
                  accent: 'text-rose-700',
                },
                {
                  id: 'sederhana',
                  label: 'Ideal (16–22w)',
                  count: analytics.tierCounts.sederhana,
                  accent: 'text-[#0F2547]',
                },
                {
                  id: 'ringan',
                  label: 'Ringan (1–15w)',
                  count: analytics.tierCounts.ringan,
                  accent: 'text-emerald-700',
                },
                {
                  id: 'tiada',
                  label: 'UBK / 0w',
                  count: analytics.tierCounts.tiada,
                  accent: 'text-slate-600',
                },
              ] as { id: LoadTierFilter; label: string; count: number; accent: string }[]
            ).map((tier) => {
              const active = loadTierFilter === tier.id;
              return (
                <button
                  key={tier.id}
                  type="button"
                  onClick={() => setLoadTierFilter(active ? 'semua' : tier.id)}
                  className={`rounded-lg border px-3 py-2 text-left transition-colors ${
                    active
                      ? 'border-[#0F2547] bg-[#0F2547]/5'
                      : 'border-slate-200 bg-slate-50/70 hover:border-slate-300'
                  }`}
                >
                  <div className={`font-display text-lg font-bold tabular-nums ${tier.accent}`}>
                    {tier.count}
                  </div>
                  <div className="text-[11px] font-medium text-slate-600">{tier.label}</div>
                </button>
              );
            })}
          </div>

          {/* Search input for teachers */}
          <div className="relative mt-3">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={teacherQuery}
              onChange={(e) => setTeacherQuery(e.target.value)}
              placeholder="Cari nama guru atau kod subjek (cth: BM, PI, FZ)..."
              className="h-8 w-full rounded-lg border border-slate-200 bg-slate-50 pr-3 pl-8 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#0F2547] focus:bg-white focus:outline-none"
            />
          </div>

          {/* Ranked Teacher List */}
          <div className="mt-3 max-h-[360px] divide-y divide-slate-100 overflow-y-auto pr-1">
            {displayedTeachers.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-500">
                Tiada guru sepadan dengan tapisan semasa.
              </div>
            ) : (
              displayedTeachers.map((t, idx) => {
                const widthPct = (t.total / maxTeacherSlots) * 100;
                const barColor =
                  t.total >= 25
                    ? '#BE123C'
                    : t.total >= 23
                    ? '#D97706'
                    : t.total >= 16
                    ? '#0F2547'
                    : '#059669';
                const staffMatch = findStaffByText(t.nama);
                return (
                  <div key={t.bil} className="py-2.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <div className="flex min-w-0 items-center gap-2">
                        <span className="w-5 shrink-0 font-mono text-[11px] text-slate-400 tabular-nums">
                          {idx + 1}.
                        </span>
                        <button
                          type="button"
                          onClick={() => onJumpToTeacher(t.bil)}
                          className="truncate text-left font-semibold text-slate-900 hover:text-[#0F2547] hover:underline"
                        >
                          {t.nama}
                        </button>
                        {staffMatch && (
                          <button
                            type="button"
                            onClick={() => onSelectStaff(staffMatch)}
                            className="shrink-0 text-slate-400 hover:text-[#C89B2B]"
                            title="Lihat profil staf"
                          >
                            <UserCheck className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                      <div className="shrink-0 font-mono text-xs font-bold text-[#0F2547] tabular-nums">
                        {t.total} waktu
                      </div>
                    </div>
                    <div className="mt-1 flex items-center gap-3 pl-7">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${widthPct}%`, backgroundColor: barColor }}
                        />
                      </div>
                      <span className="shrink-0 text-[10px] text-slate-500 tabular-nums">
                        {t.subjects.length > 0
                          ? `${t.subjects.join(', ')} · ${t.classesCount} kelas`
                          : 'Bimbingan & Kaunseling (Tiada slot PdP)'}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right 6 Cols: 20 Subjects Distribution + Form/Class Breakdown */}
        <div className="flex flex-col gap-5 xl:col-span-6">
          {/* 20 Subjects Ranked */}
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h4 className="font-display text-sm font-bold text-slate-900">
                  Taburan 20 Mata Pelajaran (Waktu Seminggu)
                </h4>
                <p className="mt-0.5 text-xs text-slate-500">
                  Klik mata pelajaran untuk tapis terus dalam Jadual Guru
                </p>
              </div>
              <span className="font-mono text-xs font-semibold text-slate-500 tabular-nums">
                {analytics.subjectsRanked.length} subjek
              </span>
            </div>

            <div className="mt-4 grid max-h-[250px] grid-cols-1 gap-x-5 gap-y-2.5 overflow-y-auto pr-1 sm:grid-cols-2">
              {analytics.subjectsRanked.map((subj) => {
                const widthPct = (subj.count / maxSubjectSlots) * 100;
                const barHex = subj.bidang
                  ? BIDANG_KURIKULUM_META[subj.bidang].barHex
                  : '#0F2547';
                return (
                  <button
                    key={subj.code}
                    type="button"
                    onClick={() => onJumpToSubject(subj.code)}
                    className="group block text-left"
                  >
                    <div className="flex items-baseline justify-between gap-2 text-xs">
                      <span className="truncate font-semibold text-slate-800 group-hover:text-[#0F2547] group-hover:underline">
                        <span className="font-mono font-bold text-[#0F2547]">{subj.code}</span> ·{' '}
                        {subj.name}
                      </span>
                      <span className="shrink-0 font-mono text-[11px] font-bold text-slate-700 tabular-nums">
                        {subj.count}w
                      </span>
                    </div>
                    <div className="mt-1 flex items-center gap-2">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${widthPct}%`, backgroundColor: barHex }}
                        />
                      </div>
                      <span className="w-12 shrink-0 text-right font-mono text-[10px] text-slate-400 tabular-nums">
                        {subj.teacherCount}g/{subj.classCount}k
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Form T1–T5 & 20 Classes Breakdown */}
          <div className="flex-1 rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h4 className="font-display text-sm font-bold text-slate-900">
                  Agihan Waktu Mengikut Tingkatan &amp; 20 Kelas
                </h4>
                <p className="mt-0.5 text-xs text-slate-500">
                  Klik kod kelas (cth: 5AF) untuk melihat jadual kelas berkenaan
                </p>
              </div>
              <GraduationCap className="h-4 w-4 text-[#C89B2B]" />
            </div>

            <div className="mt-3.5 divide-y divide-slate-100">
              {analytics.formBreakdown.map((form) => (
                <div
                  key={form.tingkatan}
                  className="flex flex-col gap-2 py-2.5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="font-display text-xs font-bold text-[#0F2547] tabular-nums">
                      Tingkatan {form.tingkatan}
                    </span>
                    <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                      {form.total} waktu
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {form.classes.map((c) => (
                      <button
                        key={c.kelas}
                        type="button"
                        onClick={() => onJumpToClass(c.kelas)}
                        className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-semibold text-slate-700 transition-colors hover:border-[#0F2547] hover:bg-[#0F2547] hover:text-white tabular-nums"
                      >
                        <span>{c.kelas}</span>
                        <span className="font-mono text-[10px] opacity-75">{c.count}w</span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Row 4: Executive Findings & Quick Actions */}
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <h4 className="font-display text-sm font-bold text-slate-900">
              Rumusan Analisis Unit Jadual Waktu &amp; Guru Ganti
            </h4>
            <p className="text-xs text-slate-500">
              Dapatan automatik daripada data Jadual Induk Guru (dikemas kini secara langsung apabila jadual diedit)
            </p>
          </div>
          <button
            type="button"
            onClick={() => onJumpToDay('ahad')}
            className="no-print inline-flex items-center gap-1.5 rounded-lg bg-[#0F2547] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#163464] whitespace-nowrap"
          >
            <span>Buka Matriks Jadual Penuh</span>
            <ArrowRight className="h-3.5 w-3.5 text-[#E5C158]" />
          </button>
        </div>

        <div className="mt-3.5 grid grid-cols-1 gap-3 md:grid-cols-3">
          <div className="rounded-lg bg-slate-50 p-3.5">
            <div className="text-xs font-bold text-[#0F2547]">1. Keseimbangan Harian</div>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 tabular-nums">
              Hari paling padat ialah <strong>{analytics.busiestDay?.label}</strong> ({analytics.busiestDay?.totalSlots} waktu), manakala hari paling ringan ialah <strong>{analytics.lightestDay?.label}</strong> ({analytics.lightestDay?.totalSlots} waktu) kerana Waktu 1–2 (7:40–8:40) diperuntukkan bagi Perhimpunan Rasmi Mingguan.
            </p>
          </div>

          <div className="rounded-lg bg-slate-50 p-3.5">
            <div className="text-xs font-bold text-[#0F2547]">2. Beban Mengajar Guru</div>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 tabular-nums">
              Purata beban guru PdP ialah <strong>{analytics.avgTeachingLoad.toFixed(1)} waktu/minggu</strong> dengan {analytics.tierCounts.sederhana} guru dalam julat ideal (16–22w). Terdapat {analytics.heavyCount25Plus} guru memikul 25 waktu ke atas yang wajar diberi keutamaan pengecualian guru ganti apabila perlu.
            </p>
          </div>

          <div className="rounded-lg bg-slate-50 p-3.5">
            <div className="text-xs font-bold text-[#0F2547]">3. Corak Rehat &amp; Puncak</div>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 tabular-nums">
              Waktu 5–6 (9:40–10:40) menunjukkan penurunan aktiviti PdP (7–14 guru aktif) selari waktu rehat berperingkat, manakala Waktu 7–12 mencatat puncak serentak sehingga {analytics.peakCell.count} guru termasuk kumpulan bahasa antarabangsa &amp; elektif.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
