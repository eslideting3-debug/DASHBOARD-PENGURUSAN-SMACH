import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Bell,
  CalendarClock,
  CalendarDays,
  CalendarPlus,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  Edit3,
  MessageCircle,
  RotateCcw,
  Send,
} from 'lucide-react';
import {
  CUTI_PERAYAAN_2027,
  HARI_KELEPASAN_2026,
  HARI_KELEPASAN_2027,
  PENGGAL_PERSEKOLAHAN_2026,
  PENGGAL_PERSEKOLAHAN_2027,
  TAKWIM_EVENTS,
} from '../data/takwimData';
import {
  AcademicPeriodRange,
  buildAcademicPeriodRanges,
  buildSynchronizedCalendarEntries,
  CalendarItemCategory,
  getActiveAcademicPeriodsForWindow,
  MONTH_SHORT_MY,
  SyncedDayEntry,
  toDateKey,
} from '../utils/academicCalendarSync';
import { useEditableSlice } from '../utils/editableDataStore';

interface WeeklyProgramNoticeProps {
  onOpenTakwim: () => void;
}

type CategoryFilter = 'semua' | CalendarItemCategory;

interface SaturdayReminderConfig {
  enabled: boolean;
  time: string;
  lastSentWeekKey: string | null;
}

const WHATSAPP_ADMIN_PHONE = '60193815877';
const WHATSAPP_ADMIN_DISPLAY = '019-3815877';
const REMINDER_STORAGE_KEY = 'smach_saturday_wa_reminder_v1';

const DEFAULT_REMINDER_CONFIG: SaturdayReminderConfig = {
  enabled: true,
  time: '08:00',
  lastSentWeekKey: null,
};

const SATURDAY_TIME_OPTIONS = [
  { value: '07:30', label: '07:30 pagi' },
  { value: '08:00', label: '08:00 pagi' },
  { value: '09:00', label: '09:00 pagi' },
  { value: '10:00', label: '10:00 pagi' },
  { value: '17:00', label: '05:00 petang' },
  { value: '20:00', label: '08:00 malam' },
];

const CATEGORY_ORDER: CalendarItemCategory[] = [
  'pentadbiran',
  'kurikulum',
  'hem',
  'kokurikulum',
  'kalendar',
];

const CATEGORY_META: Record<
  CalendarItemCategory,
  { label: string; shortLabel: string; dotClass: string; textClass: string }
> = {
  pentadbiran: {
    label: 'Pengurusan',
    shortLabel: 'Pengurusan',
    dotClass: 'bg-[#0F2547]',
    textClass: 'text-[#0F2547]',
  },
  kurikulum: {
    label: 'Kurikulum',
    shortLabel: 'Kurikulum',
    dotClass: 'bg-amber-600',
    textClass: 'text-amber-700',
  },
  hem: {
    label: 'HEM',
    shortLabel: 'HEM',
    dotClass: 'bg-teal-600',
    textClass: 'text-teal-700',
  },
  kokurikulum: {
    label: 'Kokurikulum',
    shortLabel: 'Kokurikulum',
    dotClass: 'bg-violet-600',
    textClass: 'text-violet-700',
  },
  kalendar: {
    label: 'Cuti Umum & Kalendar KPM',
    shortLabel: 'Cuti / KPM',
    dotClass: 'bg-rose-600',
    textClass: 'text-rose-700',
  },
};

function loadReminderConfig(): SaturdayReminderConfig {
  try {
    const raw = window.localStorage.getItem(REMINDER_STORAGE_KEY);
    if (!raw) return DEFAULT_REMINDER_CONFIG;
    const parsed = JSON.parse(raw) as Partial<SaturdayReminderConfig>;
    return {
      enabled: typeof parsed.enabled === 'boolean' ? parsed.enabled : true,
      time:
        typeof parsed.time === 'string' && /^\d{2}:\d{2}$/.test(parsed.time)
          ? parsed.time
          : '08:00',
      lastSentWeekKey: typeof parsed.lastSentWeekKey === 'string' ? parsed.lastSentWeekKey : null,
    };
  } catch {
    return DEFAULT_REMINDER_CONFIG;
  }
}

function saveReminderConfig(config: SaturdayReminderConfig): void {
  try {
    window.localStorage.setItem(REMINDER_STORAGE_KEY, JSON.stringify(config));
  } catch {
    // Ignore storage quota errors
  }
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

function getKelantanWeekStart(d: Date): Date {
  const base = startOfLocalDay(d);
  // Kelantan school week starts on Sunday (getDay() === 0)
  return addDays(base, -base.getDay());
}

function getNextSaturday(d: Date): Date {
  const base = startOfLocalDay(d);
  const daysUntilSat = (6 - base.getDay() + 7) % 7;
  return addDays(base, daysUntilSat);
}

function formatDateRangeMy(start: Date, end: Date): string {
  const sDay = start.getDate();
  const sMon = MONTH_SHORT_MY[start.getMonth()];
  const sYear = start.getFullYear();

  const eDay = end.getDate();
  const eMon = MONTH_SHORT_MY[end.getMonth()];
  const eYear = end.getFullYear();

  if (sYear === eYear && start.getMonth() === end.getMonth()) {
    return `${sDay} – ${eDay} ${eMon} ${eYear}`;
  }
  if (sYear === eYear) {
    return `${sDay} ${sMon} – ${eDay} ${eMon} ${eYear}`;
  }
  return `${sDay} ${sMon} ${sYear} – ${eDay} ${eMon} ${eYear}`;
}

function formatTimeMy(time24: string): string {
  const found = SATURDAY_TIME_OPTIONS.find((opt) => opt.value === time24);
  return found ? found.label : time24;
}

function getRelativeDayLabel(date: Date, today: Date): { label: string; isToday: boolean } {
  const delta = diffInDays(date, today);
  if (delta === 0) return { label: 'Hari Ini', isToday: true };
  if (delta === 1) return { label: 'Esok', isToday: false };
  if (delta === 2) return { label: 'Lusa', isToday: false };
  if (delta > 2) return { label: `Dalam ${delta} hari`, isToday: false };
  if (delta === -1) return { label: 'Semalam', isToday: false };
  return { label: `${Math.abs(delta)} hari lalu`, isToday: false };
}

function formatAcademicPeriodSummary(periods: AcademicPeriodRange[]): string {
  if (periods.length === 0) return '';
  return periods
    .map((p) => {
      if (p.isBreak) {
        return `${p.perkara} (${formatDateRangeMy(p.start, p.end)})`;
      }
      return `Penggal ${p.penggal} ${p.year} · ${p.perkara}`;
    })
    .join(' / ');
}

function collectEntriesInRange(
  indexedEvents: SyncedDayEntry[],
  rangeStart: Date,
  rangeEnd: Date
): SyncedDayEntry[] {
  const startMs = rangeStart.getTime();
  const endMs = rangeEnd.getTime();
  return indexedEvents.filter((entry) => {
    const t = entry.date.getTime();
    return t >= startMs && t <= endMs;
  });
}

function buildWhatsAppMessage(
  entries: SyncedDayEntry[],
  windowStart: Date,
  windowEnd: Date,
  activeFilter: CategoryFilter,
  activePeriods: AcademicPeriodRange[]
): string {
  const rangeText = formatDateRangeMy(windowStart, windowEnd);
  const scopeLabel =
    activeFilter === 'semua'
      ? 'Pengurusan, Kurikulum, HEM, Kokurikulum & Cuti Umum / Kalendar KPM'
      : CATEGORY_META[activeFilter].label;
  const academicStatus = formatAcademicPeriodSummary(activePeriods);

  const lines: string[] = [
    '*MAKLUMAN PROGRAM MINGGUAN — SM SAINS MACHANG*',
    `Tempoh: ${rangeText}`,
    ...(academicStatus ? [`Status Kalendar Akademik: ${academicStatus}`] : []),
    `Sektor: ${scopeLabel}`,
    '',
  ];

  if (entries.length === 0) {
    if (activePeriods.some((p) => p.isBreak)) {
      lines.push(
        `Minggu ini berada dalam ${academicStatus}. Tiada aktiviti harian tambahan dijadualkan.`
      );
    } else {
      lines.push('Tiada program atau cuti umum dijadualkan dalam takwim bagi tempoh ini.');
    }
  } else {
    entries.forEach((day) => {
      lines.push(`*${day.hari}, ${day.tarikh} ${day.bulanFull} ${day.year}*`);
      day.items.forEach((item) => {
        const tag =
          item.category === 'kalendar'
            ? item.subLabel || 'Cuti Umum / Kalendar KPM'
            : CATEGORY_META[item.category].label;
        lines.push(`• [${tag}] ${item.text}`);
      });
      lines.push('');
    });
  }

  lines.push('Mohon perhatian dan makluman pihak pentadbir. Terima kasih.');
  lines.push('— Portal Pengurusan Digital SM Sains Machang');

  return lines.join('\n').trim();
}

function formatIcsDateTime(d: Date, hourStr: string, addMinutes = 0): string {
  const [hRaw, mRaw] = hourStr.split(':');
  const dt = new Date(
    d.getFullYear(),
    d.getMonth(),
    d.getDate(),
    Number(hRaw) || 8,
    (Number(mRaw) || 0) + addMinutes,
    0
  );
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${dt.getFullYear()}${pad(dt.getMonth() + 1)}${pad(dt.getDate())}T${pad(dt.getHours())}${pad(dt.getMinutes())}00`;
}

function downloadSaturdayIcsReminder(nextSaturday: Date, time24: string): void {
  const dtStart = formatIcsDateTime(nextSaturday, time24, 0);
  const dtEnd = formatIcsDateTime(nextSaturday, time24, 15);
  const nowUtc = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
  const portalUrl = typeof window !== 'undefined' ? window.location.origin : '';

  const description = [
    'Peringatan Mingguan Hari Sabtu — SM Sains Machang.',
    'Buka Portal Pengurusan Digital untuk semak program & cuti umum minggu hadapan (Ahad hingga Sabtu, Kalendar Akademik 2026–2027) dan klik 1-Klik Hantar ke WhatsApp Admin (019-3815877).',
    portalUrl ? `Portal: ${portalUrl}` : '',
    `WhatsApp Admin: https://wa.me/${WHATSAPP_ADMIN_PHONE}`,
  ]
    .filter(Boolean)
    .join('\\n');

  const icsLines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//SM Sains Machang//Portal Pengurusan Digital//MS',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:smsm-saturday-wa-reminder-${dtStart}@smsm.edu.my`,
    `DTSTAMP:${nowUtc}`,
    `DTSTART;TZID=Asia/Kuala_Lumpur:${dtStart}`,
    `DTEND;TZID=Asia/Kuala_Lumpur:${dtEnd}`,
    'RRULE:FREQ=WEEKLY;BYDAY=SA',
    'SUMMARY:Hantar Makluman Program Mingguan (SMSM) ke WhatsApp Admin',
    `DESCRIPTION:${description}`,
    portalUrl ? `URL:${portalUrl}` : '',
    'BEGIN:VALARM',
    'TRIGGER:PT0M',
    'ACTION:DISPLAY',
    'DESCRIPTION:Masa untuk hantar makluman program mingguan SM Sains Machang ke WhatsApp Admin (019-3815877).',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].filter(Boolean);

  const blob = new Blob([icsLines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'Peringatan_WhatsApp_Sabtu_SMSM.ics';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const WeeklyProgramNotice: React.FC<WeeklyProgramNoticeProps> = ({ onOpenTakwim }) => {
  // Synchronize with ALL live editable Takwim, Kalendar Akademik 2026–2027 & Public Holiday slices
  const [takwimEvents] = useEditableSlice('takwim_events', TAKWIM_EVENTS);
  const [penggal2026] = useEditableSlice('penggal_2026', PENGGAL_PERSEKOLAHAN_2026);
  const [penggal2027] = useEditableSlice('penggal_2027', PENGGAL_PERSEKOLAHAN_2027);
  const [cutiPerayaan2027] = useEditableSlice('cuti_perayaan_2027', CUTI_PERAYAAN_2027);
  const [hariKelepasan2026] = useEditableSlice('hari_kelepasan_2026', HARI_KELEPASAN_2026);
  const [hariKelepasan2027] = useEditableSlice('hari_kelepasan_2027', HARI_KELEPASAN_2027);

  const today = useMemo(() => startOfLocalDay(new Date()), []);
  const isRealSaturday = today.getDay() === 6;

  const [reminderConfig, setReminderConfig] = useState<SaturdayReminderConfig>(() =>
    loadReminderConfig()
  );
  const [previewSaturdayMode, setPreviewSaturdayMode] = useState(false);
  const [showSchedulePanel, setShowSchedulePanel] = useState(false);
  const [icsDownloaded, setIcsDownloaded] = useState(false);

  const isSaturdayActive = isRealSaturday || previewSaturdayMode;

  useEffect(() => {
    saveReminderConfig(reminderConfig);
  }, [reminderConfig]);

  // Unified synchronized 2026–2027 calendar entries (School Takwim + KPM Penggal + Cuti Perayaan & Tambahan KPM + Federal/Kelantan Public Holidays)
  const indexedEvents = useMemo(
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

  // Base Sunday: current week if inside 2026–2027 Takwim range, otherwise nearest active week
  const { baseSunday, isAnchoredOutsideCurrentDate } = useMemo(() => {
    const currentSunday = getKelantanWeekStart(today);
    if (indexedEvents.length === 0) {
      return { baseSunday: currentSunday, isAnchoredOutsideCurrentDate: false };
    }
    const firstDate = indexedEvents[0].date;
    const lastDate = indexedEvents[indexedEvents.length - 1].date;

    if (today >= addDays(firstDate, -7) && today <= addDays(lastDate, 7)) {
      return { baseSunday: currentSunday, isAnchoredOutsideCurrentDate: false };
    }
    const anchorEvent =
      today < firstDate ? indexedEvents[0] : indexedEvents[indexedEvents.length - 1];
    return {
      baseSunday: getKelantanWeekStart(anchorEvent.date),
      isAnchoredOutsideCurrentDate: true,
    };
  }, [indexedEvents, today]);

  // Next Saturday & the upcoming week (Sunday–Saturday) that Saturday's alert covers
  const nextSaturday = useMemo(() => getNextSaturday(today), [today]);
  const daysUntilSaturday = useMemo(() => diffInDays(nextSaturday, today), [nextSaturday, today]);
  const saturdayTargetWeekStart = useMemo(() => addDays(nextSaturday, 1), [nextSaturday]);
  const saturdayTargetWeekEnd = useMemo(() => addDays(nextSaturday, 7), [nextSaturday]);
  const saturdayTargetWeekKey = useMemo(
    () => toDateKey(saturdayTargetWeekStart),
    [saturdayTargetWeekStart]
  );

  const saturdayTargetEntries = useMemo(
    () => collectEntriesInRange(indexedEvents, saturdayTargetWeekStart, saturdayTargetWeekEnd),
    [indexedEvents, saturdayTargetWeekStart, saturdayTargetWeekEnd]
  );

  const saturdayTargetPeriods = useMemo(
    () =>
      getActiveAcademicPeriodsForWindow(
        academicPeriods,
        saturdayTargetWeekStart,
        saturdayTargetWeekEnd
      ),
    [academicPeriods, saturdayTargetWeekStart, saturdayTargetWeekEnd]
  );

  const saturdayTargetActivityCount = useMemo(
    () => saturdayTargetEntries.reduce((sum, d) => sum + d.items.length, 0),
    [saturdayTargetEntries]
  );

  const saturdayTargetMessage = useMemo(
    () =>
      buildWhatsAppMessage(
        saturdayTargetEntries,
        saturdayTargetWeekStart,
        saturdayTargetWeekEnd,
        'semua',
        saturdayTargetPeriods
      ),
    [
      saturdayTargetEntries,
      saturdayTargetWeekStart,
      saturdayTargetWeekEnd,
      saturdayTargetPeriods,
    ]
  );

  const saturdayTargetWaHref = useMemo(
    () =>
      `https://wa.me/${WHATSAPP_ADMIN_PHONE}?text=${encodeURIComponent(saturdayTargetMessage)}`,
    [saturdayTargetMessage]
  );

  const isSaturdayAlreadySent = reminderConfig.lastSentWeekKey === saturdayTargetWeekKey;

  // On Saturday with reminder enabled, default straight to next week (+1 = Ahad esok – Sabtu depan)
  const [weekOffset, setWeekOffset] = useState<number>(() =>
    isRealSaturday && loadReminderConfig().enabled ? 1 : 0
  );
  const [windowSpanDays, setWindowSpanDays] = useState<7 | 14>(7);
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('semua');
  const [showMessageEditor, setShowMessageEditor] = useState(false);
  const [customMessage, setCustomMessage] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const windowStart = useMemo(() => addDays(baseSunday, weekOffset * 7), [baseSunday, weekOffset]);
  const windowEnd = useMemo(
    () => addDays(windowStart, windowSpanDays - 1),
    [windowStart, windowSpanDays]
  );

  const activeWindowPeriods = useMemo(
    () => getActiveAcademicPeriodsForWindow(academicPeriods, windowStart, windowEnd),
    [academicPeriods, windowStart, windowEnd]
  );

  const windowDayEntries = useMemo(
    () => collectEntriesInRange(indexedEvents, windowStart, windowEnd),
    [indexedEvents, windowStart, windowEnd]
  );

  // Counts per category within this week
  const categoryCounts = useMemo(() => {
    const counts: Record<CategoryFilter, number> = {
      semua: 0,
      pentadbiran: 0,
      kurikulum: 0,
      hem: 0,
      kokurikulum: 0,
      kalendar: 0,
    };
    for (const day of windowDayEntries) {
      for (const item of day.items) {
        counts.semua += 1;
        counts[item.category] += 1;
      }
    }
    return counts;
  }, [windowDayEntries]);

  // Filtered day entries based on selected category
  const filteredDayEntries = useMemo(() => {
    if (selectedCategory === 'semua') return windowDayEntries;
    return windowDayEntries
      .map((day) => ({
        ...day,
        items: day.items.filter((item) => item.category === selectedCategory),
      }))
      .filter((day) => day.items.length > 0);
  }, [windowDayEntries, selectedCategory]);

  // Next available event after current window (for quick jump on quiet weeks)
  const nextUpcomingEvent = useMemo(() => {
    const endMs = windowEnd.getTime();
    return indexedEvents.find((e) => e.date.getTime() > endMs) || null;
  }, [indexedEvents, windowEnd]);

  const defaultMessage = useMemo(
    () =>
      buildWhatsAppMessage(
        filteredDayEntries,
        windowStart,
        windowEnd,
        selectedCategory,
        activeWindowPeriods
      ),
    [filteredDayEntries, windowStart, windowEnd, selectedCategory, activeWindowPeriods]
  );

  // Reset custom message automatically when week/span/category changes
  useEffect(() => {
    setCustomMessage(null);
  }, [weekOffset, windowSpanDays, selectedCategory]);

  const activeMessage = customMessage !== null ? customMessage : defaultMessage;
  const whatsappHref = useMemo(
    () => `https://wa.me/${WHATSAPP_ADMIN_PHONE}?text=${encodeURIComponent(activeMessage)}`,
    [activeMessage]
  );

  const handleCopyMessage = async () => {
    try {
      await navigator.clipboard.writeText(activeMessage);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = activeMessage;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    }
  };

  const handleJumpToDate = (targetDate: Date) => {
    const targetSunday = getKelantanWeekStart(targetDate);
    const diffWeeks = Math.round(diffInDays(targetSunday, baseSunday) / 7);
    setWeekOffset(diffWeeks);
  };

  const handleJumpToSesi2027 = () => {
    const sesi2027Start =
      academicPeriods.find((p) => p.year === 2027 && !p.isBreak)?.start || new Date(2027, 0, 4);
    handleJumpToDate(sesi2027Start);
  };

  const handleMarkSaturdaySent = () => {
    setReminderConfig((prev) => ({
      ...prev,
      lastSentWeekKey: saturdayTargetWeekKey,
    }));
  };

  const handleResetSaturdaySent = () => {
    setReminderConfig((prev) => ({
      ...prev,
      lastSentWeekKey: null,
    }));
  };

  const handleTogglePreviewSaturday = () => {
    setPreviewSaturdayMode((prev) => {
      const next = !prev;
      if (next) {
        handleJumpToDate(saturdayTargetWeekStart);
      } else {
        setWeekOffset(isRealSaturday && reminderConfig.enabled ? 1 : 0);
      }
      return next;
    });
  };

  const handleDownloadIcs = () => {
    downloadSaturdayIcsReminder(nextSaturday, reminderConfig.time);
    setIcsDownloaded(true);
    window.setTimeout(() => setIcsDownloaded(false), 2600);
  };

  const rangeLabel = formatDateRangeMy(windowStart, windowEnd);
  const academicStatusLabel = formatAcademicPeriodSummary(activeWindowPeriods);
  const isWindowInBreak = activeWindowPeriods.some((p) => p.isBreak);
  const isViewing2027 = windowStart.getFullYear() === 2027 || windowEnd.getFullYear() === 2027;
  const saturdayTargetRangeLabel = formatDateRangeMy(
    saturdayTargetWeekStart,
    saturdayTargetWeekEnd
  );
  const nextSaturdayLabel = `Sabtu, ${nextSaturday.getDate()} ${MONTH_SHORT_MY[nextSaturday.getMonth()]} ${nextSaturday.getFullYear()}`;

  return (
    <section
      aria-label="Makluman Program Terdekat Mingguan"
      className="overflow-hidden rounded-xl border border-slate-200 bg-white"
    >
      {/* Header Bar */}
      <div className="border-b border-slate-200 bg-slate-50/70 px-5 py-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#0F2547] text-[#E5C158]">
              <Bell className="h-4 w-4" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <h2 className="font-display text-base font-bold text-slate-900 sm:text-lg">
                  Makluman Program Terdekat (Mingguan)
                </h2>
                <span className="text-xs font-semibold text-[#C89B2B] tabular-nums">
                  · {categoryCounts.semua} makluman
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-600 tabular-nums">
                Takwim & Kalendar Akademik 2026–2027 ({rangeLabel})
                {academicStatusLabel ? (
                  <span
                    className={`font-semibold ${
                      isWindowInBreak ? 'text-rose-700' : 'text-[#0F2547]'
                    }`}
                  >
                    {' '}
                    · {academicStatusLabel}
                  </span>
                ) : null}
                {isAnchoredOutsideCurrentDate ? ' · Paparan minggu aktif takwim' : ''}
              </p>
            </div>
          </div>

          {/* Week Switcher, Sesi 2027 Quick Jump & Takwim Link */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center rounded-lg border border-slate-200 bg-white p-0.5">
              <button
                type="button"
                onClick={() => setWindowSpanDays(7)}
                className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                  windowSpanDays === 7
                    ? 'bg-[#0F2547] text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                7 Hari
              </button>
              <button
                type="button"
                onClick={() => setWindowSpanDays(14)}
                className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                  windowSpanDays === 14
                    ? 'bg-[#0F2547] text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                14 Hari
              </button>
            </div>

            <div className="inline-flex items-center rounded-lg border border-slate-200 bg-white">
              <button
                type="button"
                onClick={() => setWeekOffset((w) => w - 1)}
                title="Minggu Sebelumnya"
                className="inline-flex items-center justify-center px-2 py-1.5 text-slate-600 transition-colors hover:bg-slate-50 hover:text-[#0F2547]"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setWeekOffset(0)}
                disabled={weekOffset === 0}
                className={`border-x border-slate-200 px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                  weekOffset === 0
                    ? 'cursor-default text-[#0F2547]'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-[#0F2547]'
                }`}
              >
                Minggu Ini
              </button>
              <button
                type="button"
                onClick={() => setWeekOffset((w) => w + 1)}
                title="Minggu Seterusnya"
                className="inline-flex items-center justify-center px-2 py-1.5 text-slate-600 transition-colors hover:bg-slate-50 hover:text-[#0F2547]"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleJumpToSesi2027}
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors tabular-nums ${
                isViewing2027
                  ? 'border-[#0F2547] bg-[#0F2547] text-white'
                  : 'border-slate-200 bg-white text-[#0F2547] hover:border-[#0F2547] hover:bg-slate-50'
              }`}
            >
              <span>Sesi 2027</span>
            </button>

            <button
              type="button"
              onClick={onOpenTakwim}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#0F2547] transition-colors hover:border-[#0F2547] hover:bg-slate-50"
            >
              <CalendarDays className="h-3.5 w-3.5" />
              <span>Takwim Penuh</span>
            </button>
          </div>
        </div>

        {/* 5-Category Filter Tabs (4 Pillars + Cuti Umum & Kalendar KPM) */}
        <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedCategory('semua')}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors tabular-nums ${
              selectedCategory === 'semua'
                ? 'bg-[#0F2547] text-white'
                : 'border border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900'
            }`}
          >
            <span>Semua</span>
            <span className={selectedCategory === 'semua' ? 'text-[#E5C158]' : 'text-slate-400'}>
              {categoryCounts.semua}
            </span>
          </button>

          {CATEGORY_ORDER.map((cat) => {
            const meta = CATEGORY_META[cat];
            const count = categoryCounts[cat];
            const isActive = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors tabular-nums ${
                  isActive
                    ? 'bg-[#0F2547] text-white'
                    : 'border border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:text-slate-900'
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${isActive ? 'bg-[#E5C158]' : meta.dotClass}`}
                />
                <span>{meta.label}</span>
                <span className={isActive ? 'text-[#E5C158]' : 'text-slate-400'}>{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Automatic Saturday 1-Click Reminder Banner (Active every Saturday or when previewed) */}
      {reminderConfig.enabled && isSaturdayActive && (
        <div
          className={`border-b px-5 py-3.5 ${
            isSaturdayAlreadySent
              ? 'border-emerald-200 bg-emerald-50/60'
              : 'border-amber-200 bg-amber-50/75'
          }`}
        >
          {isSaturdayAlreadySent ? (
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]" />
                <div>
                  <div className="text-xs font-bold text-slate-900">
                    Makluman Hari Sabtu Telah Dihantar
                    {previewSaturdayMode ? ' (Mod Pratonton)' : ''}
                  </div>
                  <p className="text-xs text-slate-600 tabular-nums">
                    Program & cuti minggu hadapan ({saturdayTargetRangeLabel}) telah ditanda selesai.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={saturdayTargetWaHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#15803D] hover:bg-emerald-50"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>Hantar Semula</span>
                </a>
                <button
                  type="button"
                  onClick={handleResetSaturdaySent}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-slate-900"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Set Semula Status</span>
                </button>
                {previewSaturdayMode && (
                  <button
                    type="button"
                    onClick={handleTogglePreviewSaturday}
                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900"
                  >
                    Tamat Pratonton
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-2.5">
                <CalendarClock className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                <div>
                  <div className="text-xs font-bold text-slate-900">
                    Peringatan Hari Sabtu · Masa untuk Hantar Makluman Minggu Hadapan
                    {previewSaturdayMode ? ' (Mod Pratonton)' : ''}
                  </div>
                  <p className="mt-0.5 text-xs text-slate-700 tabular-nums">
                    Tempoh {saturdayTargetRangeLabel} · {saturdayTargetActivityCount} makluman
                    (termasuk cuti umum & kalendar KPM) sedia dihantar ke WhatsApp Admin (
                    {WHATSAPP_ADMIN_DISPLAY}).
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={saturdayTargetWaHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleMarkSaturdaySent}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#15803D] px-3.5 py-1.5 text-xs font-bold text-white transition-colors hover:bg-[#166534]"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>1-Klik Hantar WhatsApp Minggu Hadapan</span>
                </a>
                <button
                  type="button"
                  onClick={handleMarkSaturdaySent}
                  className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-amber-400 hover:text-slate-900"
                >
                  <Check className="h-3.5 w-3.5" />
                  <span>Tanda Selesai</span>
                </button>
                {previewSaturdayMode && (
                  <button
                    type="button"
                    onClick={handleTogglePreviewSaturday}
                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900"
                  >
                    Tamat Pratonton
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Program & Holiday List */}
      {filteredDayEntries.length > 0 ? (
        <div className="divide-y divide-slate-100">
          {filteredDayEntries.map((day) => {
            const rel = getRelativeDayLabel(day.date, today);
            const hasHoliday = day.items.some((i) => i.category === 'kalendar');
            return (
              <div
                key={day.dateKey}
                className={`flex flex-col gap-2.5 px-5 py-3.5 sm:flex-row sm:items-start sm:gap-5 ${
                  rel.isToday
                    ? 'bg-amber-50/40'
                    : hasHoliday && day.items.every((i) => i.category === 'kalendar')
                      ? 'bg-rose-50/30'
                      : 'bg-white'
                }`}
              >
                {/* Date Column */}
                <div className="flex shrink-0 items-baseline justify-between gap-2 sm:w-44 sm:flex-col sm:gap-0.5">
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-mono text-sm font-bold text-[#0F2547] tabular-nums">
                      {day.tarikh} {day.bulanShort} {day.year}
                    </span>
                    <span className="text-xs font-medium text-slate-500">{day.hari}</span>
                  </div>
                  <span
                    className={`text-[11px] font-semibold tabular-nums ${
                      rel.isToday ? 'text-[#B45309]' : 'text-slate-400'
                    }`}
                  >
                    {rel.label}
                  </span>
                </div>

                {/* Programs & Holidays Column */}
                <div className="min-w-0 flex-1 space-y-2">
                  {day.items.map((item, idx) => {
                    const meta = CATEGORY_META[item.category];
                    return (
                      <div
                        key={`${day.dateKey}-${item.category}-${idx}`}
                        className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-2.5"
                      >
                        <div className="inline-flex w-32 shrink-0 items-center gap-1.5">
                          <span className={`h-2 w-2 shrink-0 rounded-full ${meta.dotClass}`} />
                          <span
                            className={`text-[11px] font-bold tracking-wide uppercase ${meta.textClass}`}
                          >
                            {meta.shortLabel}
                          </span>
                        </div>
                        <p className="text-sm leading-snug font-medium text-slate-800">
                          {item.text}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="px-5 py-7 text-center">
          <p className="text-sm font-medium text-slate-700">
            Tiada makluman{' '}
            {selectedCategory === 'semua' ? '' : `${CATEGORY_META[selectedCategory].label} `}
            dijadualkan dalam tempoh {rangeLabel}.
          </p>
          {academicStatusLabel && (
            <p className="mt-1 text-xs font-medium text-slate-500">
              Status Kalendar Akademik: {academicStatusLabel}
            </p>
          )}
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
            {selectedCategory !== 'semua' && categoryCounts.semua > 0 && (
              <button
                type="button"
                onClick={() => setSelectedCategory('semua')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#0F2547] hover:border-[#0F2547]"
              >
                <span>Papar Semua Sektor ({categoryCounts.semua})</span>
              </button>
            )}
            {nextUpcomingEvent && (
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('semua');
                  handleJumpToDate(nextUpcomingEvent.date);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F2547] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1A3563]"
              >
                <span>
                  Ke Minggu Seterusnya ({nextUpcomingEvent.tarikh} {nextUpcomingEvent.bulanShort}{' '}
                  {nextUpcomingEvent.year})
                </span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* WhatsApp Admin Alert Bar, Saturday Schedule & Inline Message Editor */}
      <div className="border-t border-slate-200 bg-slate-50 px-5 py-3.5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-2.5">
            <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]" />
            <div>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-bold text-slate-900">
                <span>Mesej Makluman ke WhatsApp Admin ({WHATSAPP_ADMIN_DISPLAY})</span>
                {reminderConfig.enabled && (
                  <span className="font-semibold text-[#0F2547] tabular-nums">
                    · Peringatan Sabtu: {nextSaturdayLabel}, {formatTimeMy(reminderConfig.time)}
                    {daysUntilSaturday > 0 ? ` (Dalam ${daysUntilSaturday} hari)` : ' (Hari Ini)'}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-600">
                Disegerakkan dengan Takwim Sekolah, Kalendar Akademik KPM 2026–2027, Cuti Perayaan
                & Cuti Umum Kelantan.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowSchedulePanel((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                showSchedulePanel
                  ? 'border-[#0F2547] bg-[#0F2547] text-white'
                  : 'border-slate-300 bg-white text-slate-700 hover:border-[#0F2547] hover:text-[#0F2547]'
              }`}
            >
              <CalendarClock className="h-3.5 w-3.5" />
              <span>Jadual Sabtu & Kalendar</span>
            </button>

            <button
              type="button"
              onClick={() => setShowMessageEditor((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-[#0F2547] hover:text-[#0F2547]"
            >
              <Edit3 className="h-3.5 w-3.5" />
              <span>{showMessageEditor ? 'Tutup Pratonton' : 'Semak / Edit Mesej'}</span>
            </button>

            <button
              type="button"
              onClick={handleCopyMessage}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-[#0F2547] hover:text-[#0F2547]"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#15803D]" />
                  <span className="text-[#15803D]">Disalin</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Salin Mesej</span>
                </>
              )}
            </button>

            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#15803D] px-3.5 py-1.5 text-xs font-bold text-white transition-colors hover:bg-[#166534]"
            >
              <Send className="h-3.5 w-3.5" />
              <span>Hantar ke WhatsApp Admin</span>
            </a>
          </div>
        </div>

        {/* Collapsible Saturday Reminder & Recurring Calendar (.ics) Settings */}
        {showSchedulePanel && (
          <div className="mt-3.5 border-t border-slate-200 pt-3.5">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-3">
                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-bold text-slate-900">
                    <input
                      type="checkbox"
                      checked={reminderConfig.enabled}
                      onChange={(e) =>
                        setReminderConfig((prev) => ({
                          ...prev,
                          enabled: e.target.checked,
                        }))
                      }
                      className="h-4 w-4 rounded border-slate-300 accent-[#0F2547]"
                    />
                    <span>Aktifkan Peringatan Automatik Setiap Hari Sabtu</span>
                  </label>

                  <div className="inline-flex items-center gap-1.5 text-xs text-slate-600">
                    <span>Masa:</span>
                    <select
                      aria-label="Masa peringatan hari Sabtu"
                      value={reminderConfig.time}
                      onChange={(e) =>
                        setReminderConfig((prev) => ({
                          ...prev,
                          time: e.target.value,
                        }))
                      }
                      className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs font-semibold text-slate-800 focus:border-[#0F2547] focus:outline-none"
                    >
                      {SATURDAY_TIME_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <p className="text-[11px] leading-relaxed text-slate-600">
                  Setiap hari Sabtu, portal akan terus memaparkan program & cuti minggu hadapan
                  (Ahad–Sabtu) bersama butang 1-Klik ke WhatsApp Admin. Muat turun fail kalendar
                  berulang (.ics) di sebelah untuk menerima notifikasi automatik pada telefon anda
                  setiap Sabtu.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {!isRealSaturday && (
                  <button
                    type="button"
                    onClick={handleTogglePreviewSaturday}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                      previewSaturdayMode
                        ? 'border-amber-400 bg-amber-50 text-amber-800'
                        : 'border-slate-300 bg-white text-slate-700 hover:border-[#0F2547] hover:text-[#0F2547]'
                    }`}
                  >
                    <Bell className="h-3.5 w-3.5" />
                    <span>
                      {previewSaturdayMode ? 'Tutup Pratonton Sabtu' : 'Uji Paparan Hari Sabtu'}
                    </span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleDownloadIcs}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F2547] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#1A3563]"
                >
                  {icsDownloaded ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#E5C158]" />
                      <span>Fail Kalendar Dimuat Turun (.ics)</span>
                    </>
                  ) : (
                    <>
                      <CalendarPlus className="h-3.5 w-3.5 text-[#E5C158]" />
                      <span>Muat Turun Peringatan Kalendar Setiap Sabtu (.ics)</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Collapsible Message Preview / Editor */}
        {showMessageEditor && (
          <div className="mt-3 border-t border-slate-200 pt-3">
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label
                htmlFor="wa-weekly-message"
                className="text-[11px] font-semibold text-slate-700"
              >
                Pratonton & Suntingan Mesej WhatsApp (Penerima: https://wa.me/
                {WHATSAPP_ADMIN_PHONE})
              </label>
              <div className="flex items-center gap-2">
                {customMessage !== null && (
                  <button
                    type="button"
                    onClick={() => setCustomMessage(null)}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0F2547] hover:underline"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Set Semula Asal</span>
                  </button>
                )}
                <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                  {activeMessage.length} aksara
                </span>
              </div>
            </div>
            <textarea
              id="wa-weekly-message"
              rows={8}
              value={activeMessage}
              onChange={(e) => setCustomMessage(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs leading-relaxed text-slate-800 focus:border-[#0F2547] focus:outline-none"
            />
          </div>
        )}
      </div>
    </section>
  );
};
