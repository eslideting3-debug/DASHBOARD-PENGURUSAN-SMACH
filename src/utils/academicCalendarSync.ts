import {
  CutiPerayaan2027Item,
  ManagementPillar,
  PenggalItem,
  PublicHoliday,
  TakwimDayEvent,
} from '../data/types';

export type CalendarItemCategory = ManagementPillar | 'kalendar';

export interface SyncedProgramItem {
  category: CalendarItemCategory;
  text: string;
  subLabel?: string;
}

export interface SyncedDayEntry {
  date: Date;
  dateKey: string;
  hari: string;
  tarikh: number;
  bulanShort: string;
  bulanFull: string;
  year: number;
  items: SyncedProgramItem[];
}

export interface AcademicPeriodRange {
  year: number;
  penggal: number;
  perkara: string;
  start: Date;
  end: Date;
  bilHari: number;
  bilMinggu?: number;
  isBreak: boolean;
}

export const MONTH_SHORT_MY = [
  'Jan',
  'Feb',
  'Mac',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Ogo',
  'Sep',
  'Okt',
  'Nov',
  'Dis',
];

export const MONTH_FULL_MY = [
  'Januari',
  'Februari',
  'Mac',
  'April',
  'Mei',
  'Jun',
  'Julai',
  'Ogos',
  'September',
  'Oktober',
  'November',
  'Disember',
];

export const DAY_NAME_MY = ['Ahad', 'Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu'];

const MONTH_NAME_TO_INDEX: Record<string, number> = {
  januari: 0,
  jan: 0,
  februari: 1,
  feb: 1,
  mac: 2,
  mar: 2,
  april: 3,
  apr: 3,
  mei: 4,
  may: 4,
  jun: 5,
  julai: 6,
  jul: 6,
  ogos: 7,
  ogo: 7,
  aug: 7,
  september: 8,
  sept: 8,
  sep: 8,
  oktober: 9,
  okt: 9,
  oct: 9,
  november: 10,
  nov: 10,
  disember: 11,
  dis: 11,
  dec: 11,
};

export function toDateKey(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

export function parseDotDate(str: string): Date | null {
  const match = str.match(/(\d{1,2})\.(\d{1,2})\.(\d{4})/);
  if (!match) return null;
  const day = Number(match[1]);
  const month = Number(match[2]) - 1;
  const year = Number(match[3]);
  if (month < 0 || month > 11 || day < 1 || day > 31) return null;
  return new Date(year, month, day);
}

export function extractAllDotDates(str: string): Date[] {
  const results: Date[] = [];
  const regex = /(\d{1,2})\.(\d{1,2})\.(\d{4})/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(str)) !== null) {
    const day = Number(match[1]);
    const month = Number(match[2]) - 1;
    const year = Number(match[3]);
    if (month >= 0 && month <= 11 && day >= 1 && day <= 31) {
      results.push(new Date(year, month, day));
    }
  }
  return results;
}

export function parsePublicHolidayDates(tarikhText: string, fallbackYear: number): Date[] {
  // First try DD.MM.YYYY matches if user edited in dot format
  const dotDates = extractAllDotDates(tarikhText);
  if (dotDates.length > 0) return dotDates;

  // Match Malay formats like "06 & 07 Februari 2027", "7 Mac 2026", "29 & 30 September 2027"
  const normalized = tarikhText.trim().toLowerCase();
  const yearMatch = normalized.match(/\b(20\d{2})\b/);
  const year = yearMatch ? Number(yearMatch[1]) : fallbackYear;

  let monthIdx = -1;
  for (const [name, idx] of Object.entries(MONTH_NAME_TO_INDEX)) {
    const wordRegex = new RegExp(`\\b${name}\\b`, 'i');
    if (wordRegex.test(normalized)) {
      monthIdx = idx;
      break;
    }
  }
  if (monthIdx === -1) return [];

  // Extract day numbers appearing before the month name
  const beforeYear = normalized.replace(/\b20\d{2}\b/, '');
  const dayMatches = beforeYear.match(/\b(\d{1,2})\b/g) || [];
  const dates: Date[] = [];

  for (const dStr of dayMatches) {
    const day = Number(dStr);
    if (day >= 1 && day <= 31) {
      dates.push(new Date(year, monthIdx, day));
    }
  }
  return dates;
}

export function takwimEventToDate(ev: TakwimDayEvent): Date {
  const parts = ev.bulan.trim().toLowerCase().split(/\s+/);
  const parsedMonth = parts[0] ? MONTH_NAME_TO_INDEX[parts[0]] : undefined;
  const parsedYear = parts[1] && /^20\d{2}$/.test(parts[1]) ? Number(parts[1]) : undefined;
  if (parsedMonth !== undefined && parsedYear !== undefined) {
    return new Date(parsedYear, parsedMonth, ev.tarikh);
  }
  const year = 2027 + Math.floor(ev.bulanIndex / 12);
  const month = ev.bulanIndex % 12;
  return new Date(year, month, ev.tarikh);
}

function normalizeForDedup(text: string): string {
  return text
    .toLowerCase()
    .replace(/\(.*?\)/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function buildAcademicPeriodRanges(
  penggal2026: PenggalItem[],
  penggal2027: PenggalItem[]
): AcademicPeriodRange[] {
  const ranges: AcademicPeriodRange[] = [];

  const processList = (list: PenggalItem[], defaultYear: number) => {
    for (const item of list) {
      const start = parseDotDate(item.mula);
      const end = parseDotDate(item.akhir);
      if (!start || !end) continue;
      const isBreak = item.perkara.toLowerCase().includes('cuti');
      ranges.push({
        year: start.getFullYear() || defaultYear,
        penggal: item.penggal,
        perkara: item.perkara,
        start,
        end,
        bilHari: item.bilHari,
        bilMinggu: item.bilMinggu,
        isBreak,
      });
    }
  };

  processList(penggal2026, 2026);
  processList(penggal2027, 2027);

  return ranges.sort((a, b) => a.start.getTime() - b.start.getTime());
}

export function getActiveAcademicPeriodsForWindow(
  ranges: AcademicPeriodRange[],
  windowStart: Date,
  windowEnd: Date
): AcademicPeriodRange[] {
  const s = windowStart.getTime();
  const e = windowEnd.getTime();
  return ranges.filter((r) => r.start.getTime() <= e && r.end.getTime() >= s);
}

export function buildSynchronizedCalendarEntries(params: {
  takwimEvents: TakwimDayEvent[];
  penggal2026: PenggalItem[];
  penggal2027: PenggalItem[];
  cutiPerayaan2027: CutiPerayaan2027Item[];
  hariKelepasan2026: PublicHoliday[];
  hariKelepasan2027: PublicHoliday[];
}): SyncedDayEntry[] {
  const dayMap = new Map<string, SyncedDayEntry>();

  const addEntryItem = (date: Date, item: SyncedProgramItem) => {
    const key = toDateKey(date);
    let existing = dayMap.get(key);
    if (!existing) {
      existing = {
        date,
        dateKey: key,
        hari: DAY_NAME_MY[date.getDay()],
        tarikh: date.getDate(),
        bulanShort: MONTH_SHORT_MY[date.getMonth()],
        bulanFull: MONTH_FULL_MY[date.getMonth()],
        year: date.getFullYear(),
        items: [],
      };
      dayMap.set(key, existing);
    }

    // Avoid duplicate identical or near-identical calendar/holiday lines on the same date
    const normNew = normalizeForDedup(item.text);
    const isDup = existing.items.some((prev) => {
      if (prev.category !== item.category) return false;
      const normPrev = normalizeForDedup(prev.text);
      return (
        normPrev === normNew ||
        (item.category === 'kalendar' &&
          normPrev.length > 6 &&
          normNew.length > 6 &&
          (normPrev.includes(normNew) || normNew.includes(normPrev)))
      );
    });

    if (!isDup) {
      existing.items.push(item);
    }
  };

  // 1. Takwim Sekolah (Pengurusan, Kurikulum, HEM, Kokurikulum)
  for (const ev of params.takwimEvents) {
    const date = takwimEventToDate(ev);
    if (ev.pentadbiran?.trim()) {
      addEntryItem(date, { category: 'pentadbiran', text: ev.pentadbiran.trim() });
    }
    if (ev.kurikulum?.trim()) {
      addEntryItem(date, { category: 'kurikulum', text: ev.kurikulum.trim() });
    }
    if (ev.hem?.trim()) {
      addEntryItem(date, { category: 'hem', text: ev.hem.trim() });
    }
    if (ev.kokurikulum?.trim()) {
      addEntryItem(date, { category: 'kokurikulum', text: ev.kokurikulum.trim() });
    }
  }

  // 2. Hari Kelepasan Am 2026 & 2027 (Cuti Umum Persekutuan & Negeri Kelantan)
  const addPublicHolidays = (holidays: PublicHoliday[], year: number) => {
    for (const h of holidays) {
      const dates = parsePublicHolidayDates(h.tarikh, year);
      for (const date of dates) {
        addEntryItem(date, {
          category: 'kalendar',
          subLabel: `Cuti Umum (${h.kategori})`,
          text: `${h.nama} — Cuti Umum ${h.kategori}`,
        });
      }
    }
  };
  addPublicHolidays(params.hariKelepasan2026, 2026);
  addPublicHolidays(params.hariKelepasan2027, 2027);

  // 3. Cuti Perayaan & Cuti Tambahan KPM 2027 (Lampiran C KPM Kumpulan A)
  for (const c of params.cutiPerayaan2027) {
    const perayaanDates = extractAllDotDates(c.tarikhPerayaan);
    for (const date of perayaanDates) {
      addEntryItem(date, {
        category: 'kalendar',
        subLabel: 'Cuti Perayaan KPM 2027',
        text: `Cuti Perayaan: ${c.perayaan}`,
      });
    }
    for (const extra of c.cutiTambahanKpm) {
      const extraDates = extractAllDotDates(extra);
      for (const date of extraDates) {
        addEntryItem(date, {
          category: 'kalendar',
          subLabel: 'Cuti Tambahan KPM 2027',
          text: `Cuti Tambahan KPM (${c.perayaan}) — Kumpulan A Kelantan`,
        });
      }
    }
  }

  // 4. Tarikh Penting Penggal Persekolahan & Cuti Penggal 2026 & 2027 (Kalendar Akademik KPM)
  const allPeriods = buildAcademicPeriodRanges(params.penggal2026, params.penggal2027);
  for (const p of allPeriods) {
    if (p.isBreak) {
      addEntryItem(p.start, {
        category: 'kalendar',
        subLabel: `Kalendar KPM ${p.year}`,
        text: `Mula ${p.perkara} (${p.start.getDate()} ${MONTH_SHORT_MY[p.start.getMonth()]} – ${p.end.getDate()} ${MONTH_SHORT_MY[p.end.getMonth()]} ${p.year} · ${p.bilHari} hari)`,
      });
    } else {
      addEntryItem(p.start, {
        category: 'kalendar',
        subLabel: `Kalendar KPM ${p.year}`,
        text: `Mula Penggal ${p.penggal} · ${p.perkara} (${p.year})`,
      });
      addEntryItem(p.end, {
        category: 'kalendar',
        subLabel: `Kalendar KPM ${p.year}`,
        text: `Hari Akhir Penggal ${p.penggal} · ${p.perkara} (${p.year})`,
      });
    }
  }

  // Sort items within each day in consistent institutional order
  const orderRank: Record<CalendarItemCategory, number> = {
    kalendar: 0,
    pentadbiran: 1,
    kurikulum: 2,
    hem: 3,
    kokurikulum: 4,
  };

  return Array.from(dayMap.values())
    .map((day) => ({
      ...day,
      items: [...day.items].sort((a, b) => orderRank[a.category] - orderRank[b.category]),
    }))
    .sort((a, b) => a.date.getTime() - b.date.getTime());
}
