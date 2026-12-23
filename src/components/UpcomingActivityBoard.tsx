import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  BellRing,
  BookOpen,
  Building2,
  CalendarDays,
  Clock,
  RefreshCw,
  Trophy,
  Users,
} from 'lucide-react';
import {
  CUTI_PERAYAAN_2027,
  HARI_KELEPASAN_2026,
  HARI_KELEPASAN_2027,
  PENGGAL_PERSEKOLAHAN_2026,
  PENGGAL_PERSEKOLAHAN_2027,
  TAKWIM_EVENTS,
} from '../data/takwimData';
import { MainPillar, ManagementPillar } from '../data/types';
import {
  buildAcademicPeriodRanges,
  buildSynchronizedCalendarEntries,
  CalendarItemCategory,
  DAY_NAME_MY,
  getActiveAcademicPeriodsForWindow,
  MONTH_FULL_MY,
  SyncedDayEntry,
} from '../utils/academicCalendarSync';
import { useEditableSlice } from '../utils/editableDataStore';
import { syncTakwimFromLinkedFile, useTakwimFileSync } from '../utils/takwimFileSync';

interface UpcomingActivityBoardProps {
  onOpenFullTakwim: () => void;
  onNavigatePillar: (pillar: MainPillar, subTab?: string) => void;
}

type HorizonDays = 7 | 14 | 30;
type SectorFilter = 'semua' | CalendarItemCategory;

interface SectorDescriptor {
  id: ManagementPillar;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
  barHex: string;
  topBarClass: string;
  iconBgClass: string;
  iconTextClass: string;
  accentTextClass: string;
  activeSurfaceClass: string;
  dateHeaderClass: string;
  progressFillClass: string;
}

const FOUR_SECTORS: SectorDescriptor[] = [
  {
    id: 'pentadbiran',
    label: 'Pentadbiran',
    shortLabel: 'Pentadbiran',
    icon: Building2,
    barHex: '#0F2547',
    topBarClass: 'bg-[#0F2547]',
    iconBgClass: 'bg-[#0F2547]/10',
    iconTextClass: 'text-[#0F2547]',
    accentTextClass: 'text-[#0F2547]',
    activeSurfaceClass: 'bg-[#0F2547]/[0.045]',
    dateHeaderClass: 'bg-[#0F2547] text-[#E5C158]',
    progressFillClass: 'bg-[#0F2547]',
  },
  {
    id: 'kurikulum',
    label: 'Akademik',
    shortLabel: 'Akademik',
    icon: BookOpen,
    barHex: '#D97706',
    topBarClass: 'bg-amber-600',
    iconBgClass: 'bg-amber-100/80',
    iconTextClass: 'text-amber-700',
    accentTextClass: 'text-amber-700',
    activeSurfaceClass: 'bg-amber-50/75',
    dateHeaderClass: 'bg-amber-600 text-white',
    progressFillClass: 'bg-amber-500',
  },
  {
    id: 'hem',
    label: 'Hal Ehwal Murid',
    shortLabel: 'HEM',
    icon: Users,
    barHex: '#0D9488',
    topBarClass: 'bg-teal-600',
    iconBgClass: 'bg-teal-100/80',
    iconTextClass: 'text-teal-700',
    accentTextClass: 'text-teal-700',
    activeSurfaceClass: 'bg-teal-50/75',
    dateHeaderClass: 'bg-teal-600 text-white',
    progressFillClass: 'bg-teal-500',
  },
  {
    id: 'kokurikulum',
    label: 'Kokurikulum',
    shortLabel: 'Kokurikulum',
    icon: Trophy,
    barHex: '#7C3AED',
    topBarClass: 'bg-violet-600',
    iconBgClass: 'bg-violet-100/80',
    iconTextClass: 'text-violet-700',
    accentTextClass: 'text-violet-700',
    activeSurfaceClass: 'bg-violet-50/75',
    dateHeaderClass: 'bg-violet-600 text-white',
    progressFillClass: 'bg-violet-500',
  },
];

const CATEGORY_TEXT_STYLES: Record<
  CalendarItemCategory,
  { label: string; textClass: string; barClass: string }
> = {
  pentadbiran: { label: 'Pentadbiran', textClass: 'text-[#0F2547]', barClass: 'bg-[#0F2547]' },
  kurikulum: { label: 'Akademik', textClass: 'text-amber-700', barClass: 'bg-amber-500' },
  hem: { label: 'HEM', textClass: 'text-teal-700', barClass: 'bg-teal-500' },
  kokurikulum: { label: 'Kokurikulum', textClass: 'text-violet-700', barClass: 'bg-violet-500' },
  kalendar: { label: 'Cuti / KPM', textClass: 'text-rose-700', barClass: 'bg-rose-500' },
};

const HOLIDAY_TEXT_RE =
  /^(cuti\s+(akhir|penggal|pertengahan|tambahan|hari|umum|persekolahan)|tahun\s+baharu|hari\s+thaipusam|hari\s+raya|nuzul\s+al-?quran|hari\s+pekerja|hari\s+wesak|hari\s+keputeraan|awal\s+muharram|hari\s+kebangsaan|hari\s+malaysia|deepavali|krismas|maulidur\s+rasul|1\s+ramadh?an)/i;

function isHolidayText(text: string): boolean {
  return HOLIDAY_TEXT_RE.test(text.trim());
}

function formatActivityTitle(text: string): string {
  const trimmed = text.trim();
  if (!trimmed) return trimmed;
  // Capitalize all-lowercase entries (e.g. "latihan merentas desa") cleanly
  if (trimmed === trimmed.toLowerCase()) {
    return trimmed.replace(/(^|\s)([a-z])/g, (_, sep, ch) => `${sep}${ch.toUpperCase()}`);
  }
  return trimmed;
}

function startOfLocalDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function addDays(d: Date, days: number): Date {
  const next = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  next.setDate(next.getDate() + days);
  return next;
}

function diffInDays(target: Date, base: Date): number {
  const utcTarget = Date.UTC(target.getFullYear(), target.getMonth(), target.getDate());
  const utcBase = Date.UTC(base.getFullYear(), base.getMonth(), base.getDate());
  return Math.round((utcTarget - utcBase) / 86400000);
}

function formatTodayMalay(d: Date): string {
  const dayName = DAY_NAME_MY[d.getDay()];
  const monthName = MONTH_FULL_MY[d.getMonth()];
  return `${dayName}, ${d.getDate()} ${monthName} ${d.getFullYear()}`;
}

function formatClockMalay(iso: string | null): string {
  if (!iso) return 'Sedia disegerak';
  try {
    const dt = new Date(iso);
    if (Number.isNaN(dt.getTime())) return 'Sedia disegerak';
    return dt.toLocaleTimeString('ms-MY', { hour: '2-digit', minute: '2-digit' });
  } catch {
    return 'Sedia disegerak';
  }
}

function getCountdownInfo(
  targetDate: Date,
  today: Date
): { days: number; label: string; urgency: 'today' | 'soon' | 'upcoming' | 'past' } {
  const delta = diffInDays(targetDate, today);
  if (delta === 0) return { days: 0, label: 'Hari Ini', urgency: 'today' };
  if (delta === 1) return { days: 1, label: 'Esok', urgency: 'soon' };
  if (delta === 2) return { days: 2, label: 'Lusa', urgency: 'soon' };
  if (delta > 2 && delta <= 7)
    return { days: delta, label: `Dalam ${delta} hari`, urgency: 'soon' };
  if (delta > 7) return { days: delta, label: `Dalam ${delta} hari`, urgency: 'upcoming' };
  if (delta === -1) return { days: delta, label: 'Semalam', urgency: 'past' };
  return { days: delta, label: `${Math.abs(delta)} hari lalu`, urgency: 'past' };
}

interface GroupedTimelineRow {
  key: string;
  isSchoolWide: boolean;
  category: CalendarItemCategory;
  label: string;
  textClass: string;
  barClass: string;
  text: string;
  targetPillar: MainPillar;
  sectorsIncluded?: ManagementPillar[];
}

function groupDayItemsForDisplay(
  items: SyncedDayEntry['items'],
  selectedSector: SectorFilter
): GroupedTimelineRow[] {
  if (selectedSector !== 'semua') {
    return items.map((item, idx) => {
      const meta = CATEGORY_TEXT_STYLES[item.category];
      return {
        key: `${item.category}-${idx}`,
        isSchoolWide: false,
        category: item.category,
        label: item.category === 'kalendar' && item.subLabel ? item.subLabel : meta.label,
        textClass: meta.textClass,
        barClass: meta.barClass,
        text: formatActivityTitle(item.text),
        targetPillar: item.category === 'kalendar' ? 'utama' : item.category,
      };
    });
  }

  // Collapse identical text shared by 3–4 management sectors into one clean "Semua Bahagian" entry
  const mgmtByNormalized = new Map<
    string,
    { rawText: string; sectors: ManagementPillar[]; firstIdx: number }
  >();
  items.forEach((item, idx) => {
    if (item.category === 'kalendar') return;
    const norm = item.text.trim().toLowerCase();
    const existing = mgmtByNormalized.get(norm);
    if (existing) {
      if (!existing.sectors.includes(item.category)) {
        existing.sectors.push(item.category);
      }
    } else {
      mgmtByNormalized.set(norm, {
        rawText: item.text,
        sectors: [item.category],
        firstIdx: idx,
      });
    }
  });

  const rows: GroupedTimelineRow[] = [];
  const emittedShared = new Set<string>();

  items.forEach((item, idx) => {
    if (item.category !== 'kalendar') {
      const norm = item.text.trim().toLowerCase();
      const group = mgmtByNormalized.get(norm);
      if (group && group.sectors.length >= 3) {
        if (!emittedShared.has(norm)) {
          emittedShared.add(norm);
          const holiday = isHolidayText(group.rawText);
          rows.push({
            key: `shared-${idx}`,
            isSchoolWide: true,
            category: holiday ? 'kalendar' : 'pentadbiran',
            label: holiday ? 'Cuti Sekolah' : 'Semua Bahagian',
            textClass: holiday ? 'text-rose-700' : 'text-[#0F2547]',
            barClass: holiday ? 'bg-rose-500' : 'bg-[#C89B2B]',
            text: formatActivityTitle(group.rawText),
            targetPillar: 'utama',
            sectorsIncluded: group.sectors,
          });
        }
        return;
      }
    }

    const meta = CATEGORY_TEXT_STYLES[item.category];
    rows.push({
      key: `${item.category}-${idx}`,
      isSchoolWide: false,
      category: item.category,
      label: item.category === 'kalendar' && item.subLabel ? item.subLabel : meta.label,
      textClass: meta.textClass,
      barClass: meta.barClass,
      text: formatActivityTitle(item.text),
      targetPillar: item.category === 'kalendar' ? 'utama' : item.category,
    });
  });

  return rows;
}

export const UpcomingActivityBoard: React.FC<UpcomingActivityBoardProps> = ({
  onOpenFullTakwim,
  onNavigatePillar,
}) => {
  const [takwimEvents] = useEditableSlice('takwim_events', TAKWIM_EVENTS);
  const [penggal2026] = useEditableSlice('penggal_2026', PENGGAL_PERSEKOLAHAN_2026);
  const [penggal2027] = useEditableSlice('penggal_2027', PENGGAL_PERSEKOLAHAN_2027);
  const [cutiPerayaan2027] = useEditableSlice('cuti_perayaan_2027', CUTI_PERAYAAN_2027);
  const [hariKelepasan2026] = useEditableSlice('hari_kelepasan_2026', HARI_KELEPASAN_2026);
  const [hariKelepasan2027] = useEditableSlice('hari_kelepasan_2027', HARI_KELEPASAN_2027);

  const { config: takwimConfig, state: takwimSyncState } = useTakwimFileSync();

  const [now, setNow] = useState<Date>(() => new Date());
  const [horizonDays, setHorizonDays] = useState<HorizonDays>(30);
  const [selectedSector, setSelectedSector] = useState<SectorFilter>('semua');
  const [showAllDates, setShowAllDates] = useState(false);
  const [isManualRefreshing, setIsManualRefreshing] = useState(false);

  useEffect(() => {
    const refreshClock = () => setNow(new Date());
    const timer = window.setInterval(refreshClock, 60_000);
    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        refreshClock();
      }
    };
    window.addEventListener('focus', refreshClock);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', refreshClock);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  const today = useMemo(() => startOfLocalDay(now), [now]);

  const allEntries = useMemo(
    () =>
      buildSynchronizedCalendarEntries({
        takwimEvents,
        penggal2026,
        penggal2027,
        cutiPerayaan2027,
        hariKelepasan2026,
        hariKelepasan2027,
      }),
    [
      takwimEvents,
      penggal2026,
      penggal2027,
      cutiPerayaan2027,
      hariKelepasan2026,
      hariKelepasan2027,
    ]
  );

  const academicPeriods = useMemo(
    () => buildAcademicPeriodRanges(penggal2026, penggal2027),
    [penggal2026, penggal2027]
  );

  const currentPeriods = useMemo(
    () => getActiveAcademicPeriodsForWindow(academicPeriods, today, today),
    [academicPeriods, today]
  );

  const currentPeriodLabel = useMemo(() => {
    if (currentPeriods.length === 0) return 'Takwim Persekolahan 2027';
    const first = currentPeriods[0];
    return first.isBreak ? first.perkara : `Penggal ${first.penggal} ${first.year}`;
  }, [currentPeriods]);

  const { upcomingFromToday, referenceDate, isAfterCalendarEnd } = useMemo(() => {
    const todayMs = today.getTime();
    const future = allEntries.filter((e) => e.date.getTime() >= todayMs);
    if (future.length > 0) {
      return { upcomingFromToday: future, referenceDate: today, isAfterCalendarEnd: false };
    }
    const tail = allEntries.slice(-14);
    return {
      upcomingFromToday: tail,
      referenceDate: tail[0]?.date ?? today,
      isAfterCalendarEnd: true,
    };
  }, [allEntries, today]);

  const horizonEnd = useMemo(
    () => addDays(referenceDate, horizonDays),
    [referenceDate, horizonDays]
  );

  const horizonEntries = useMemo(() => {
    const startMs = referenceDate.getTime();
    const endMs = horizonEnd.getTime();
    return upcomingFromToday.filter((entry) => {
      const t = entry.date.getTime();
      return t >= startMs && t <= endMs;
    });
  }, [upcomingFromToday, referenceDate, horizonEnd]);

  const { effectiveEntries, usingNearestFallback } = useMemo(() => {
    if (horizonEntries.length > 0) {
      return { effectiveEntries: horizonEntries, usingNearestFallback: false };
    }
    return {
      effectiveEntries: upcomingFromToday.slice(0, 6),
      usingNearestFallback: upcomingFromToday.length > 0,
    };
  }, [horizonEntries, upcomingFromToday]);

  // Spotlight: nearest non-holiday operational milestone (falls back to very first upcoming entry)
  const spotlightEvent = useMemo(() => {
    for (const day of upcomingFromToday) {
      const nonHoliday = day.items.find(
        (item) => item.category !== 'kalendar' && !isHolidayText(item.text)
      );
      if (nonHoliday) {
        const sameTextCount = day.items.filter(
          (i) =>
            i.category !== 'kalendar' &&
            i.text.trim().toLowerCase() === nonHoliday.text.trim().toLowerCase()
        ).length;
        return {
          day,
          title: formatActivityTitle(nonHoliday.text),
          sectorLabel:
            sameTextCount >= 3
              ? 'Semua Bahagian SMACH'
              : CATEGORY_TEXT_STYLES[nonHoliday.category].label,
          targetPillar: (sameTextCount >= 3 ? 'utama' : nonHoliday.category) as MainPillar,
        };
      }
    }
    const first = upcomingFromToday[0];
    if (!first || first.items.length === 0) return null;
    const item = first.items[0];
    return {
      day: first,
      title: formatActivityTitle(item.text),
      sectorLabel: CATEGORY_TEXT_STYLES[item.category].label,
      targetPillar: (item.category === 'kalendar' ? 'utama' : item.category) as MainPillar,
    };
  }, [upcomingFromToday]);

  // Smart per-sector summary: count operational activities + prioritize sector's specific upcoming program
  const sectorSummaries = useMemo(() => {
    const raw = FOUR_SECTORS.map((sector) => {
      let inWindowCount = 0;
      let operationalInWindow = 0;

      for (const day of effectiveEntries) {
        for (const item of day.items) {
          if (item.category === sector.id) {
            inWindowCount += 1;
            if (!isHolidayText(item.text)) {
              operationalInWindow += 1;
            }
          }
        }
      }

      // First pass: find nearest specific (non-holiday, non-all-4-identical) program for this sector
      let specificMatch: { entry: SyncedDayEntry; text: string; extraOnSameDay: number } | null =
        null;
      let nonHolidayMatch: { entry: SyncedDayEntry; text: string; extraOnSameDay: number } | null =
        null;
      let fallbackMatch: { entry: SyncedDayEntry; text: string; extraOnSameDay: number } | null =
        null;

      for (const day of upcomingFromToday) {
        const matched = day.items.filter((item) => item.category === sector.id);
        if (matched.length === 0) continue;

        if (!fallbackMatch) {
          fallbackMatch = {
            entry: day,
            text: formatActivityTitle(matched[0].text),
            extraOnSameDay: matched.length - 1,
          };
        }

        const nonHol = matched.filter((m) => !isHolidayText(m.text));
        if (nonHol.length > 0) {
          if (!nonHolidayMatch) {
            nonHolidayMatch = {
              entry: day,
              text: formatActivityTitle(nonHol[0].text),
              extraOnSameDay: nonHol.length - 1,
            };
          }

          // Check if this text is distinct (not identical across all 4 management sectors)
          const distinct = nonHol.find((m) => {
            const norm = m.text.trim().toLowerCase();
            const sameAcrossMgmt = day.items.filter(
              (other) => other.category !== 'kalendar' && other.text.trim().toLowerCase() === norm
            ).length;
            return sameAcrossMgmt < 4;
          });

          if (distinct && !specificMatch) {
            specificMatch = {
              entry: day,
              text: formatActivityTitle(distinct.text),
              extraOnSameDay: nonHol.length - 1,
            };
            break;
          }
        }
      }

      const nextMatch = specificMatch ?? nonHolidayMatch ?? fallbackMatch;

      return {
        sector,
        inWindowCount,
        operationalInWindow,
        nextMatch,
      };
    });

    const maxCount = Math.max(1, ...raw.map((r) => r.inWindowCount));
    const totalFourSectors = raw.reduce((sum, r) => sum + r.inWindowCount, 0);

    return raw.map((item) => ({
      ...item,
      relativePct: Math.round((item.inWindowCount / maxCount) * 100),
      sharePct:
        totalFourSectors > 0 ? Math.round((item.inWindowCount / totalFourSectors) * 100) : 25,
    }));
  }, [effectiveEntries, upcomingFromToday]);

  const totalFourSectorCount = useMemo(
    () => sectorSummaries.reduce((sum, s) => sum + s.inWindowCount, 0),
    [sectorSummaries]
  );

  // Category counts for the timeline filter bar
  const timelineCounts = useMemo(() => {
    const counts: Record<SectorFilter, number> = {
      semua: 0,
      pentadbiran: 0,
      kurikulum: 0,
      hem: 0,
      kokurikulum: 0,
      kalendar: 0,
    };
    for (const day of effectiveEntries) {
      for (const item of day.items) {
        counts.semua += 1;
        counts[item.category] += 1;
      }
    }
    return counts;
  }, [effectiveEntries]);

  // Filtered chronological timeline
  const filteredTimeline = useMemo(() => {
    if (selectedSector === 'semua') return effectiveEntries;
    const withinEffective = effectiveEntries
      .map((day) => ({
        ...day,
        items: day.items.filter((item) => item.category === selectedSector),
      }))
      .filter((day) => day.items.length > 0);

    if (withinEffective.length > 0) return withinEffective;

    return upcomingFromToday
      .map((day) => ({
        ...day,
        items: day.items.filter((item) => item.category === selectedSector),
      }))
      .filter((day) => day.items.length > 0)
      .slice(0, 6);
  }, [effectiveEntries, selectedSector, upcomingFromToday]);

  const visibleTimeline = showAllDates ? filteredTimeline : filteredTimeline.slice(0, 6);

  const urgentCount = useMemo(() => {
    let count = 0;
    for (const day of upcomingFromToday) {
      const delta = diffInDays(day.date, today);
      if (delta >= 0 && delta <= 3) {
        count += day.items.length;
      }
    }
    return count;
  }, [upcomingFromToday, today]);

  const handleManualSync = async () => {
    setIsManualRefreshing(true);
    setNow(new Date());
    try {
      await syncTakwimFromLinkedFile({ forceApply: false });
    } finally {
      setIsManualRefreshing(false);
    }
  };

  const spotlightCountdown = spotlightEvent
    ? getCountdownInfo(spotlightEvent.day.date, today)
    : null;

  return (
    <div className="divide-y divide-slate-200 bg-white">
      {/* 1. Top Command Strip */}
      <div className="flex flex-col gap-3 px-5 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#0F2547] text-[#E5C158]">
              <BellRing className="h-4 w-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-base font-bold tracking-tight text-slate-900">
                Infografik Makluman &amp; Perancangan Aktiviti Terdekat
              </h2>
              <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                <span className="font-semibold text-slate-700">{formatTodayMalay(today)}</span>
                <span aria-hidden="true">·</span>
                <span>{currentPeriodLabel}</span>
                {takwimConfig.autoSyncEnabled && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      Auto-segerak ({formatClockMalay(takwimSyncState.lastSyncedAt)})
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div
            className="inline-flex items-center rounded-lg bg-slate-100 p-0.5"
            role="group"
            aria-label="Tempoh paparan aktiviti terdekat"
          >
            {([7, 14, 30] as HorizonDays[]).map((days) => {
              const active = horizonDays === days;
              return (
                <button
                  key={days}
                  type="button"
                  onClick={() => {
                    setHorizonDays(days);
                    setShowAllDates(false);
                  }}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-white text-[#0F2547] shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {days} Hari
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleManualSync}
            disabled={isManualRefreshing || takwimSyncState.status === 'syncing'}
            className="no-print inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition-colors hover:border-[#0F2547] hover:text-[#0F2547] disabled:opacity-60 whitespace-nowrap shrink-0"
            title="Segerak semula takwim daripada Google Sheets"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${
                isManualRefreshing || takwimSyncState.status === 'syncing' ? 'animate-spin' : ''
              }`}
            />
            <span>Segerak</span>
          </button>

          <button
            type="button"
            onClick={onOpenFullTakwim}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#0F2547] px-3 text-xs font-semibold text-white transition-colors hover:bg-[#163464] whitespace-nowrap shrink-0"
          >
            <CalendarDays className="h-3.5 w-3.5 text-[#E5C158]" />
            <span>Takwim Penuh</span>
          </button>
        </div>
      </div>

      {/* 2. Infographic Spotlight & Distribution Overview Band */}
      <div className="grid grid-cols-1 divide-y divide-slate-200 bg-slate-50/60 lg:grid-cols-12 lg:divide-x lg:divide-y-0">
        {/* Left: Primary Countdown Spotlight (Next Operational Milestone) */}
        <div className="flex items-center gap-4 px-5 py-4 sm:px-6 lg:col-span-6">
          {spotlightEvent && spotlightCountdown ? (
            <>
              {/* Visual Calendar Tear-Off Graphic */}
              <div className="flex w-16 shrink-0 flex-col overflow-hidden rounded-xl bg-white text-center shadow-xs ring-1 ring-slate-200">
                <div className="bg-[#0F2547] py-1 font-mono text-[10px] font-bold tracking-wider text-[#E5C158] uppercase">
                  {spotlightEvent.day.bulanShort}
                </div>
                <div className="py-1.5 font-display text-2xl leading-none font-extrabold text-slate-900 tabular-nums">
                  {String(spotlightEvent.day.tarikh).padStart(2, '0')}
                </div>
                <div className="border-t border-slate-100 bg-slate-50 py-0.5 text-[10px] font-semibold text-slate-500">
                  {spotlightEvent.day.hari}
                </div>
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-semibold">
                  <span className="text-[#C89B2B]">Fokus Utama Terdekat</span>
                  <span aria-hidden="true" className="text-slate-300">
                    ·
                  </span>
                  <span className="text-slate-600">{spotlightEvent.sectorLabel}</span>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigatePillar(spotlightEvent.targetPillar, 'takwim')}
                  className="mt-0.5 block text-left font-display text-sm font-bold text-slate-900 transition-colors hover:text-[#0F2547] hover:underline sm:text-base"
                >
                  {spotlightEvent.title}
                </button>
                <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-600 tabular-nums">
                  <span
                    className={`inline-flex items-center gap-1 font-bold ${
                      spotlightCountdown.urgency === 'today'
                        ? 'text-rose-700'
                        : spotlightCountdown.urgency === 'soon'
                        ? 'text-amber-700'
                        : 'text-[#0F2547]'
                    }`}
                  >
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{spotlightCountdown.label}</span>
                  </span>
                  <span aria-hidden="true" className="text-slate-300">
                    ·
                  </span>
                  <span>
                    {urgentCount > 0
                      ? `${urgentCount} peringatan dalam 3 hari`
                      : `${filteredTimeline.length} tarikh aktif dalam paparan`}
                  </span>
                </div>
              </div>
            </>
          ) : (
            <p className="text-xs text-slate-500">
              Tiada aktiviti berjadual dalam takwim semasa.
            </p>
          )}
        </div>

        {/* Right: Infographic Stacked Proportion Bar across the 4 Sectors */}
        <div className="flex flex-col justify-center px-5 py-4 sm:px-6 lg:col-span-6">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-xs font-bold text-slate-800">
              Taburan Aktiviti 4 Bahagian ({horizonDays} Hari)
            </span>
            <span className="font-mono text-xs font-bold text-[#0F2547] tabular-nums">
              {totalFourSectorCount} aktiviti
            </span>
          </div>

          {/* Interactive Multi-Segment Infographic Bar */}
          <div
            className="mt-2.5 flex h-3 w-full overflow-hidden rounded-md bg-slate-200/80"
            role="group"
            aria-label="Carta bar taburan aktiviti mengikut bahagian"
          >
            {sectorSummaries.map(({ sector, inWindowCount, sharePct }) => {
              if (inWindowCount === 0) return null;
              const isDimmed = selectedSector !== 'semua' && selectedSector !== sector.id;
              return (
                <button
                  key={sector.id}
                  type="button"
                  onClick={() =>
                    setSelectedSector((prev) => (prev === sector.id ? 'semua' : sector.id))
                  }
                  className={`h-full transition-opacity ${sector.progressFillClass} ${
                    isDimmed ? 'opacity-25 hover:opacity-60' : 'opacity-100 hover:opacity-85'
                  }`}
                  style={{ flexGrow: Math.max(inWindowCount, 1), flexBasis: 0 }}
                  title={`${sector.label}: ${inWindowCount} aktiviti (${sharePct}%)`}
                  aria-label={`Tapis ${sector.label}: ${inWindowCount} aktiviti`}
                />
              );
            })}
          </div>

          {/* Clean Color-Keyed Legend (Unboxed Metadata, Clickable to Filter) */}
          <div className="mt-2.5 grid grid-cols-2 gap-x-4 gap-y-1 sm:grid-cols-4">
            {sectorSummaries.map(({ sector, inWindowCount, sharePct }) => {
              const active = selectedSector === sector.id;
              return (
                <button
                  key={sector.id}
                  type="button"
                  onClick={() =>
                    setSelectedSector((prev) => (prev === sector.id ? 'semua' : sector.id))
                  }
                  className={`flex items-center justify-between gap-1 text-left text-[11px] transition-colors ${
                    active ? 'font-bold text-slate-900' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-1.5">
                    <span
                      className={`h-2 w-2 shrink-0 rounded-xs ${sector.progressFillClass}`}
                      aria-hidden="true"
                    />
                    <span className="truncate font-medium">{sector.shortLabel}</span>
                  </span>
                  <span className="font-mono font-semibold text-slate-900 tabular-nums shrink-0">
                    {inWindowCount}
                    <span className="text-slate-400"> ({sharePct}%)</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 3. Four-Pillar Infographic Grid (Pentadbiran · Akademik · HEM · Kokurikulum) */}
      <div className="grid grid-cols-1 divide-y divide-slate-200 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
        {sectorSummaries.map(({ sector, inWindowCount, relativePct, nextMatch }, idx) => {
          const Icon = sector.icon;
          const isSelected = selectedSector === sector.id;
          const countdown = nextMatch ? getCountdownInfo(nextMatch.entry.date, today) : null;
          const urgencyClass =
            countdown?.urgency === 'today'
              ? 'text-rose-700 font-bold'
              : countdown?.urgency === 'soon'
              ? 'text-amber-700 font-bold'
              : 'text-slate-600 font-semibold';

          return (
            <div
              key={sector.id}
              className={`relative flex flex-col justify-between transition-colors ${
                idx >= 2 ? 'sm:border-t sm:border-slate-200 lg:border-t-0' : ''
              } ${idx === 1 || idx === 3 ? 'sm:border-l sm:border-slate-200 lg:border-l-0' : ''} ${
                isSelected ? sector.activeSurfaceClass : 'bg-white hover:bg-slate-50/70'
              }`}
            >
              {/* Signature Infographic Top Bar (3px crisp horizontal cap) */}
              <div className={`h-1 w-full ${sector.topBarClass}`} aria-hidden="true" />

              <div className="flex flex-1 flex-col justify-between p-4">
                <div>
                  {/* Pillar Header with Icon Medallion & Big Tabular Activity KPI */}
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedSector((prev) => (prev === sector.id ? 'semua' : sector.id))
                      }
                      className="flex min-w-0 items-center gap-2.5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F2547]"
                    >
                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${sector.iconBgClass} ${sector.iconTextClass}`}
                      >
                        <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <div
                          className={`truncate font-display text-sm font-bold ${sector.accentTextClass}`}
                        >
                          {sector.label}
                        </div>
                        <div className="font-mono text-[11px] text-slate-500 tabular-nums">
                          {horizonDays} hari akan datang
                        </div>
                      </div>
                    </button>

                    <div className="text-right shrink-0">
                      <div
                        className={`font-display text-2xl leading-none font-extrabold tabular-nums ${sector.accentTextClass}`}
                      >
                        {inWindowCount}
                      </div>
                      <div className="mt-0.5 text-[10px] font-medium text-slate-400">rekod</div>
                    </div>
                  </div>

                  {/* Mini Infographic Activity Load Bar (Vector SVG) */}
                  <div className="mt-3">
                    <svg
                      viewBox="0 0 100 6"
                      preserveAspectRatio="none"
                      className="h-1.5 w-full overflow-hidden rounded-full"
                      aria-hidden="true"
                    >
                      <rect x="0" y="0" width="100" height="6" rx="3" fill="#F1F5F9" />
                      {inWindowCount > 0 && (
                        <rect
                          x="0"
                          y="0"
                          width={Math.max(relativePct, 14)}
                          height="6"
                          rx="3"
                          fill={sector.barHex}
                        />
                      )}
                    </svg>
                  </div>

                  {/* Nearest Specific Activity with Mini Calendar Tile */}
                  {nextMatch ? (
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedSector((prev) => (prev === sector.id ? 'semua' : sector.id))
                      }
                      className="mt-3.5 flex w-full items-start gap-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F2547]"
                    >
                      <div className="flex w-11 shrink-0 flex-col overflow-hidden rounded-lg bg-slate-50 text-center ring-1 ring-slate-200/90">
                        <div
                          className={`py-0.5 font-mono text-[9px] font-bold tracking-wider uppercase ${sector.dateHeaderClass}`}
                        >
                          {nextMatch.entry.bulanShort}
                        </div>
                        <div className="py-1 font-display text-base leading-none font-extrabold text-slate-900 tabular-nums">
                          {String(nextMatch.entry.tarikh).padStart(2, '0')}
                        </div>
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-1.5 text-[11px] tabular-nums">
                          <span className="text-slate-500">{nextMatch.entry.hari}</span>
                          {countdown && (
                            <>
                              <span aria-hidden="true" className="text-slate-300">
                                ·
                              </span>
                              <span className={urgencyClass}>{countdown.label}</span>
                            </>
                          )}
                        </div>
                        <p className="mt-0.5 line-clamp-2 text-xs leading-snug font-semibold text-slate-800">
                          {nextMatch.text}
                        </p>
                        {nextMatch.extraOnSameDay > 0 && (
                          <p className="mt-0.5 font-mono text-[10px] text-slate-500 tabular-nums">
                            +{nextMatch.extraOnSameDay} lagi pada tarikh sama
                          </p>
                        )}
                      </div>
                    </button>
                  ) : (
                    <p className="mt-3.5 text-xs text-slate-500">
                      Tiada aktiviti baharu berjadual dalam takwim semasa.
                    </p>
                  )}
                </div>

                {/* Footer Controls */}
                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-2.5 text-[11px]">
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedSector((prev) => (prev === sector.id ? 'semua' : sector.id))
                    }
                    className={`font-semibold transition-colors whitespace-nowrap ${
                      isSelected
                        ? `${sector.accentTextClass} underline underline-offset-2`
                        : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    {isSelected ? 'Tapisan Aktif' : 'Tapis Senarai'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigatePillar(sector.id, 'takwim')}
                    className="inline-flex items-center gap-0.5 font-semibold text-slate-600 transition-colors hover:text-[#0F2547] whitespace-nowrap"
                  >
                    <span>Takwim {sector.shortLabel}</span>
                    <ArrowUpRight className="h-3 w-3" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* 4. Visual Infographic Timeline Feed */}
      <div className="px-5 py-4 sm:px-6">
        <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <h3 className="font-display text-sm font-bold text-slate-900">
              {usingNearestFallback
                ? 'Garis Masa Aktiviti Terdekat Seterusnya'
                : isAfterCalendarEnd
                ? 'Rekod Garis Masa Terkini Takwim'
                : `Garis Masa Aktiviti ${horizonDays} Hari Akan Datang`}
            </h3>
            {usingNearestFallback && (
              <span className="text-xs text-slate-500">
                · Memaparkan tarikh terdekat seterusnya
              </span>
            )}
          </div>

          {/* Interactive Sector Filter Bar */}
          <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-0.5">
            {(
              [
                { id: 'semua', label: 'Semua' },
                { id: 'pentadbiran', label: 'Pentadbiran' },
                { id: 'kurikulum', label: 'Akademik' },
                { id: 'hem', label: 'HEM' },
                { id: 'kokurikulum', label: 'Kokurikulum' },
                { id: 'kalendar', label: 'Cuti / KPM' },
              ] as { id: SectorFilter; label: string }[]
            ).map((opt) => {
              const active = selectedSector === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setSelectedSector(opt.id);
                    setShowAllDates(false);
                  }}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                    active
                      ? 'bg-white text-[#0F2547] shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {opt.label} ({timelineCounts[opt.id]})
                </button>
              );
            })}
          </div>
        </div>

        {visibleTimeline.length === 0 ? (
          <div className="mt-3 flex flex-col items-start justify-between gap-3 rounded-lg bg-slate-50 px-4 py-3 sm:flex-row sm:items-center">
            <p className="text-xs text-slate-600">
              Tiada aktiviti berjadual bagi penapis yang dipilih dalam tempoh ini.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedSector('semua');
                setHorizonDays(30);
              }}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#0F2547] hover:border-[#0F2547] whitespace-nowrap"
            >
              Papar Semua (30 Hari)
            </button>
          </div>
        ) : (
          <div className="mt-4 divide-y divide-slate-100 border-t border-slate-200/80">
            {visibleTimeline.map((day, dayIndex) => {
              const countdown = getCountdownInfo(day.date, today);
              const groupedRows = groupDayItemsForDisplay(day.items, selectedSector);
              const isToday = countdown.urgency === 'today';
              const isSoon = countdown.urgency === 'soon';

              const dateBoxHeader = isToday
                ? 'bg-rose-600 text-white'
                : isSoon
                ? 'bg-amber-600 text-white'
                : 'bg-slate-800 text-white';

              const countdownTextClass = isToday
                ? 'text-rose-700 font-bold'
                : isSoon
                ? 'text-amber-700 font-bold'
                : 'text-slate-500 font-medium';

              const nodeFill = isToday
                ? 'bg-rose-600 ring-rose-100'
                : isSoon
                ? 'bg-amber-500 ring-amber-100'
                : 'bg-[#0F2547] ring-slate-100';

              return (
                <div
                  key={day.dateKey}
                  className="grid grid-cols-1 gap-2.5 py-3 sm:grid-cols-[152px_20px_1fr] sm:items-start sm:gap-3"
                >
                  {/* Visual Date Column */}
                  <div className="flex items-center gap-2.5">
                    <div className="flex w-10 shrink-0 flex-col overflow-hidden rounded-lg bg-white text-center ring-1 ring-slate-200">
                      <div
                        className={`py-0.5 font-mono text-[8px] font-bold tracking-wider uppercase ${dateBoxHeader}`}
                      >
                        {day.bulanShort}
                      </div>
                      <div className="py-0.5 font-display text-sm leading-tight font-extrabold text-slate-900 tabular-nums">
                        {String(day.tarikh).padStart(2, '0')}
                      </div>
                    </div>

                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900">
                        {day.hari}{' '}
                        <span className="font-mono font-normal text-slate-400 tabular-nums">
                          {day.year}
                        </span>
                      </div>
                      <div className={`text-[11px] tabular-nums ${countdownTextClass}`}>
                        {countdown.label}
                      </div>
                    </div>
                  </div>

                  {/* Timeline Spine Node (Desktop/Tablet) */}
                  <div className="relative hidden h-full flex-col items-center pt-2 sm:flex">
                    <span
                      className={`z-10 h-2.5 w-2.5 shrink-0 rounded-full ring-4 ${nodeFill}`}
                      aria-hidden="true"
                    />
                    {dayIndex < visibleTimeline.length - 1 && (
                      <span
                        className="mt-1 min-h-6 w-px flex-1 bg-slate-200"
                        aria-hidden="true"
                      />
                    )}
                  </div>

                  {/* Deduplicated Activity Items */}
                  <div className="space-y-1">
                    {groupedRows.map((row) => (
                      <button
                        key={`${day.dateKey}-${row.key}`}
                        type="button"
                        onClick={() => onNavigatePillar(row.targetPillar, 'takwim')}
                        className="group flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-slate-50"
                      >
                        <span
                          className={`w-28 shrink-0 text-xs font-bold whitespace-nowrap ${row.textClass}`}
                        >
                          {row.label}
                        </span>
                        <span className="min-w-0 flex-1 text-xs leading-relaxed font-medium text-slate-800 group-hover:text-[#0F2547]">
                          {row.text}
                        </span>
                        <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#0F2547]" />
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {filteredTimeline.length > 6 && (
          <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs">
            <span className="text-slate-500 tabular-nums">
              Memaparkan {visibleTimeline.length} daripada {filteredTimeline.length} tarikh
              berjadual
            </span>
            <button
              type="button"
              onClick={() => setShowAllDates((prev) => !prev)}
              className="font-semibold text-[#0F2547] hover:underline whitespace-nowrap"
            >
              {showAllDates
                ? 'Ringkaskan Paparan'
                : `Lihat Semua (${filteredTimeline.length} Tarikh)`}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
