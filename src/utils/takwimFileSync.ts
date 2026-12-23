import { useEffect, useState } from 'react';
import * as XLSX from 'xlsx';
import {
  TAKWIM_EVENTS,
  TAKWIM_LINKED_BASELINE_HASH,
  TAKWIM_LINKED_SHEET_URL,
  TAKWIM_LINKED_SOURCE_PATH,
  TAKWIM_MONTHS,
} from '../data/takwimData';
import { TakwimDayEvent } from '../data/types';
import { resetEditableSlice, saveEditableSlice } from './editableDataStore';

export const DEFAULT_TAKWIM_SOURCE_PATH = TAKWIM_LINKED_SOURCE_PATH;
export const DEFAULT_TAKWIM_SHEET_URL = TAKWIM_LINKED_SHEET_URL;
export const DEFAULT_TAKWIM_SOURCE_LABEL = 'Google Sheets · Takwim Persekolahan 2027';

export const TAKWIM_SYNC_EVENT = 'smach-takwim-file-sync-updated';

const CONFIG_KEY = 'smach_takwim_file_sync_config_v1';
const STATE_KEY = 'smach_takwim_file_sync_state_v1';
const BASELINE_APPLIED_KEY = 'smach_takwim_baseline_applied_v1';

const LEGACY_SOURCE_PATHS = new Set<string>([
  '/assets/aistudio/TAKWIM_PERSEKOLAHAN_2027_bb7c1884',
]);

export const TAKWIM_MANAGED_SLICE_KEYS = new Set<string>([
  'takwim_events',
  'penggal_2026',
  'hari_kelepasan_2026',
  'hari_kelepasan_2027',
]);

export interface ParsedTakwimDocument {
  events: TakwimDayEvent[];
  monthsPresent: string[];
  totalRows: number;
}

export interface TakwimFileSyncConfig {
  sourceUrl: string;
  sourceLabel: string;
  autoSyncEnabled: boolean;
  syncIntervalMinutes: number;
}

export interface TakwimFileSyncState {
  status: 'idle' | 'syncing' | 'synced' | 'error';
  lastSyncedAt: string | null;
  lastChangedAt: string | null;
  contentHash: string | null;
  monthsSynced: string[];
  syncedEventsCount: number;
  totalEventsCount: number;
  errorMessage: string | null;
}

export const DEFAULT_TAKWIM_SYNC_CONFIG: TakwimFileSyncConfig = {
  sourceUrl: DEFAULT_TAKWIM_SOURCE_PATH,
  sourceLabel: DEFAULT_TAKWIM_SOURCE_LABEL,
  autoSyncEnabled: true,
  syncIntervalMinutes: 2,
};

export const DEFAULT_TAKWIM_SYNC_STATE: TakwimFileSyncState = {
  status: 'idle',
  lastSyncedAt: null,
  lastChangedAt: null,
  contentHash: null,
  monthsSynced: [...TAKWIM_MONTHS],
  syncedEventsCount: TAKWIM_EVENTS.length,
  totalEventsCount: TAKWIM_EVENTS.length,
  errorMessage: null,
};

function notifyTakwimSyncUpdated(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(TAKWIM_SYNC_EVENT));
  }
}

export function hashTakwimContent(text: string): string {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

function hashArrayBuffer(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf);
  let h = 2166136261;
  for (let i = 0; i < bytes.length; i++) {
    h ^= bytes[i];
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

export function getTakwimOpenUrl(sourceUrl: string): string {
  const trimmed = sourceUrl.trim();
  const sheetMatch = trimmed.match(/\/spreadsheets\/d\/([a-zA-Z0-9_-]+)/);
  if (trimmed.includes('docs.google.com') && sheetMatch) {
    return `https://docs.google.com/spreadsheets/d/${sheetMatch[1]}/edit?usp=sharing`;
  }
  return trimmed || DEFAULT_TAKWIM_SHEET_URL;
}

export function normalizeTakwimSourceUrl(rawUrl: string): {
  valid: boolean;
  normalized: string;
  error?: string;
} {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { valid: false, normalized: '', error: 'Sila masukkan pautan fail takwim.' };
  }

  // Allow local workspace asset paths
  if (trimmed.startsWith('/assets/')) {
    return { valid: true, normalized: trimmed };
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return {
        valid: false,
        normalized: '',
        error: 'Pautan mesti bermula dengan https:// atau laluan /assets/.',
      };
    }

    // Auto-convert Google Sheets link to multi-tab XLSX export URL so all 12 months of 2027 sync together
    const sheetMatch = parsed.pathname.match(/\/spreadsheets\/d\/([a-zA-Z0-9_-]+)/);
    if (parsed.hostname.includes('docs.google.com') && sheetMatch) {
      const sheetId = sheetMatch[1];
      if (!parsed.pathname.includes('/export') && !parsed.pathname.includes('/pub')) {
        return {
          valid: true,
          normalized: `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=xlsx`,
        };
      }
    }

    return { valid: true, normalized: parsed.toString() };
  } catch {
    return {
      valid: false,
      normalized: '',
      error: 'Format pautan tidak sah.',
    };
  }
}

export function loadTakwimSyncConfig(): TakwimFileSyncConfig {
  try {
    const raw = localStorage.getItem(CONFIG_KEY);
    if (!raw) return DEFAULT_TAKWIM_SYNC_CONFIG;
    const parsed = JSON.parse(raw) as Partial<TakwimFileSyncConfig>;
    const rawSource = parsed.sourceUrl ?? DEFAULT_TAKWIM_SOURCE_PATH;
    // Automatically migrate legacy single-month local CSV link to the official 2027 Google Sheets workbook
    if (LEGACY_SOURCE_PATHS.has(rawSource.trim())) {
      return DEFAULT_TAKWIM_SYNC_CONFIG;
    }
    const check = normalizeTakwimSourceUrl(rawSource);
    if (!check.valid) return DEFAULT_TAKWIM_SYNC_CONFIG;
    return {
      sourceUrl: check.normalized,
      sourceLabel:
        typeof parsed.sourceLabel === 'string' && parsed.sourceLabel.trim()
          ? parsed.sourceLabel.trim()
          : DEFAULT_TAKWIM_SOURCE_LABEL,
      autoSyncEnabled:
        typeof parsed.autoSyncEnabled === 'boolean' ? parsed.autoSyncEnabled : true,
      syncIntervalMinutes:
        typeof parsed.syncIntervalMinutes === 'number' && parsed.syncIntervalMinutes >= 0
          ? parsed.syncIntervalMinutes
          : 2,
    };
  } catch {
    return DEFAULT_TAKWIM_SYNC_CONFIG;
  }
}

export function saveTakwimSyncConfig(config: TakwimFileSyncConfig): void {
  try {
    localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
  } catch {
    // Ignore storage quota errors
  }
  notifyTakwimSyncUpdated();
}

export function loadTakwimSyncState(): TakwimFileSyncState {
  try {
    const raw = localStorage.getItem(STATE_KEY);
    if (!raw) return DEFAULT_TAKWIM_SYNC_STATE;
    const parsed = JSON.parse(raw) as Partial<TakwimFileSyncState>;
    return {
      status: parsed.status ?? 'idle',
      lastSyncedAt: typeof parsed.lastSyncedAt === 'string' ? parsed.lastSyncedAt : null,
      lastChangedAt: typeof parsed.lastChangedAt === 'string' ? parsed.lastChangedAt : null,
      contentHash: typeof parsed.contentHash === 'string' ? parsed.contentHash : null,
      monthsSynced: Array.isArray(parsed.monthsSynced) ? parsed.monthsSynced : [],
      syncedEventsCount:
        typeof parsed.syncedEventsCount === 'number' ? parsed.syncedEventsCount : 0,
      totalEventsCount:
        typeof parsed.totalEventsCount === 'number' ? parsed.totalEventsCount : TAKWIM_EVENTS.length,
      errorMessage: typeof parsed.errorMessage === 'string' ? parsed.errorMessage : null,
    };
  } catch {
    return DEFAULT_TAKWIM_SYNC_STATE;
  }
}

function saveTakwimSyncState(state: TakwimFileSyncState): void {
  try {
    localStorage.setItem(STATE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
  notifyTakwimSyncUpdated();
}

// ---------- Month Normalization (2027 Only) ----------

const MONTH_NAME_MAP: Record<string, { label: string; indexInYear: number }> = {
  JANUARI: { label: 'Januari', indexInYear: 0 },
  JANUARY: { label: 'Januari', indexInYear: 0 },
  JAN: { label: 'Januari', indexInYear: 0 },
  FEBRUARI: { label: 'Februari', indexInYear: 1 },
  FEBRUARY: { label: 'Februari', indexInYear: 1 },
  FEB: { label: 'Februari', indexInYear: 1 },
  MAC: { label: 'Mac', indexInYear: 2 },
  MARCH: { label: 'Mac', indexInYear: 2 },
  MAR: { label: 'Mac', indexInYear: 2 },
  APRIL: { label: 'April', indexInYear: 3 },
  APR: { label: 'April', indexInYear: 3 },
  MEI: { label: 'Mei', indexInYear: 4 },
  MAY: { label: 'Mei', indexInYear: 4 },
  JUN: { label: 'Jun', indexInYear: 5 },
  JUNE: { label: 'Jun', indexInYear: 5 },
  JULAI: { label: 'Julai', indexInYear: 6 },
  JULY: { label: 'Julai', indexInYear: 6 },
  JUL: { label: 'Julai', indexInYear: 6 },
  OGOS: { label: 'Ogos', indexInYear: 7 },
  AUGUST: { label: 'Ogos', indexInYear: 7 },
  AUG: { label: 'Ogos', indexInYear: 7 },
  OGO: { label: 'Ogos', indexInYear: 7 },
  SEPTEMBER: { label: 'September', indexInYear: 8 },
  SEPT: { label: 'September', indexInYear: 8 },
  SEP: { label: 'September', indexInYear: 8 },
  OKTOBER: { label: 'Oktober', indexInYear: 9 },
  OCTOBER: { label: 'Oktober', indexInYear: 9 },
  OKT: { label: 'Oktober', indexInYear: 9 },
  OCT: { label: 'Oktober', indexInYear: 9 },
  NOVEMBER: { label: 'November', indexInYear: 10 },
  NOV: { label: 'November', indexInYear: 10 },
  DISEMBER: { label: 'Disember', indexInYear: 11 },
  DECEMBER: { label: 'Disember', indexInYear: 11 },
  DIS: { label: 'Disember', indexInYear: 11 },
  DEC: { label: 'Disember', indexInYear: 11 },
};

function cleanCellValue(val: unknown): string | undefined {
  if (val === undefined || val === null) return undefined;
  const cleaned = String(val)
    .replace(/\r?\n+/g, ' · ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned || cleaned === '-' || cleaned === '—') return undefined;
  return cleaned;
}

function mergeText(a: string | undefined, b: string | undefined): string | undefined {
  if (!a) return b;
  if (!b) return a;
  if (a.toLowerCase() === b.toLowerCase()) return a;
  return `${a} · ${b}`;
}

function resolveSheetMonth2027(sheetName: string): { bulan: string; bulanIndex: number } | null {
  const upper = sheetName.trim().toUpperCase().replace(/\s+/g, ' ');
  if (!upper) return null;
  // Explicitly skip non-2027 tabs such as "JAN 2028"
  const explicitYear = upper.match(/\b(20\d{2})\b/);
  if (explicitYear && Number(explicitYear[1]) !== 2027) {
    return null;
  }
  const monthToken = upper.replace(/\b2027\b/g, '').trim();
  const mInfo = MONTH_NAME_MAP[monthToken];
  if (!mInfo) return null;
  return {
    bulan: `${mInfo.label} 2027`,
    bulanIndex: mInfo.indexInYear,
  };
}

function detectMonthHeader2027(cells: string[]): { bulan: string; bulanIndex: number } | null {
  for (const cell of cells) {
    const upper = cell.trim().toUpperCase().replace(/\s+/g, ' ');
    if (!upper) continue;
    const match = upper.match(
      /^(JANUARI|JANUARY|JAN|FEBRUARI|FEBRUARY|FEB|MAC|MARCH|MAR|APRIL|APR|MEI|MAY|JUN|JUNE|JULAI|JULY|JUL|OGOS|AUGUST|AUG|OGO|SEPTEMBER|SEPT|SEP|OKTOBER|OCTOBER|OKT|OCT|NOVEMBER|NOV|DISEMBER|DECEMBER|DIS|DEC)(?:\s+(20\d{2}))?$/
    );
    if (match) {
      const mInfo = MONTH_NAME_MAP[match[1]];
      const year = match[2] ? Number(match[2]) : 2027;
      // Skip explicit 2028+ blocks; normalize 2027 workbook sheets (even if header cell has a 2026 copy-paste label) to 2027
      if (!mInfo || year > 2027) return null;
      return {
        bulan: `${mInfo.label} 2027`,
        bulanIndex: mInfo.indexInYear,
      };
    }
  }
  return null;
}

function parseRowsForMonth(
  rows: string[][],
  fixedMonth: { bulan: string; bulanIndex: number } | null,
  eventsByKey: Map<string, TakwimDayEvent>,
  monthsSet: Set<string>
): void {
  let currentMonth = fixedMonth;
  if (fixedMonth) {
    monthsSet.add(fixedMonth.bulan);
  }

  let colMap = {
    tarikh: 0,
    hari: 1,
    pentadbiran: 2,
    kurikulum: 3,
    hem: 4,
    kokurikulum: 5,
  };

  for (const rawRow of rows) {
    const cells = rawRow.map((c) => String(c ?? '').trim());
    if (cells.every((c) => !c)) continue;

    // 1. Month header detection (when parsing a single CSV file without tab names)
    if (!fixedMonth) {
      const monthFound = detectMonthHeader2027(cells);
      if (monthFound) {
        currentMonth = monthFound;
        monthsSet.add(monthFound.bulan);
        continue;
      }
      // If an explicit 2028 header appears in CSV, pause until another valid 2027 month appears
      if (cells.some((c) => /\b2028\b/.test(c))) {
        currentMonth = null;
        continue;
      }
    }

    // 2. Column header row ("T, H, PENGURUSAN PENTADBIRAN, KURIKULUM, HEM, KOKURIKULUM")
    const upperCells = cells.map((c) => c.toUpperCase());
    const hasTarikhHeader = upperCells.some((c) => c === 'T' || c === 'TARIKH');
    const hasPillarHeader = upperCells.some(
      (c) => c.includes('PENTADBIRAN') || c.includes('KURIKULUM') || c === 'HEM'
    );
    if (hasTarikhHeader && hasPillarHeader) {
      const tIdx = upperCells.findIndex((c) => c === 'T' || c === 'TARIKH');
      const hIdx = upperCells.findIndex((c) => c === 'H' || c === 'HARI');
      const pIdx = upperCells.findIndex((c) => c.includes('PENTADBIRAN'));
      const kIdx = upperCells.findIndex((c) => c === 'KURIKULUM' || c.includes('KURIKULUM'));
      const hemIdx = upperCells.findIndex(
        (c) => c === 'HEM' || c.includes('HAL EHWAL') || c.includes('HEM')
      );
      const kokuIdx = upperCells.findIndex((c) => c.includes('KOKURIKULUM') || c === 'KOKU');

      colMap = {
        tarikh: tIdx >= 0 ? tIdx : 0,
        hari: hIdx >= 0 ? hIdx : 1,
        pentadbiran: pIdx >= 0 ? pIdx : 2,
        // Some sheets (e.g., SEP) omit the KURIKULUM header text in column D while still storing Kurikulum rows there
        kurikulum: kIdx >= 0 ? kIdx : pIdx >= 0 ? pIdx + 1 : 3,
        hem: hemIdx >= 0 ? hemIdx : 4,
        kokurikulum: kokuIdx >= 0 ? kokuIdx : 5,
      };
      continue;
    }

    // 3. Parse day row
    if (!currentMonth) continue;
    const dayRaw = cells[colMap.tarikh] ?? '';
    if (!/^\d{1,2}$/.test(dayRaw)) continue;
    const tarikh = Number(dayRaw);
    if (tarikh < 1 || tarikh > 31) continue;

    const hari = cells[colMap.hari] || '-';
    const pentadbiran = cleanCellValue(rawRow[colMap.pentadbiran]);
    const kurikulum = cleanCellValue(rawRow[colMap.kurikulum]);
    const hem = cleanCellValue(rawRow[colMap.hem]);
    const kokurikulum = cleanCellValue(rawRow[colMap.kokurikulum]);

    if (!pentadbiran && !kurikulum && !hem && !kokurikulum) continue;

    const key = `${currentMonth.bulanIndex}-${tarikh}`;
    const existing = eventsByKey.get(key);
    if (existing) {
      eventsByKey.set(key, {
        ...existing,
        hari: existing.hari !== '-' ? existing.hari : hari,
        pentadbiran: mergeText(existing.pentadbiran, pentadbiran),
        kurikulum: mergeText(existing.kurikulum, kurikulum),
        hem: mergeText(existing.hem, hem),
        kokurikulum: mergeText(existing.kokurikulum, kokurikulum),
      });
    } else {
      eventsByKey.set(key, {
        bulan: currentMonth.bulan,
        bulanIndex: currentMonth.bulanIndex,
        tarikh,
        hari,
        pentadbiran,
        kurikulum,
        hem,
        kokurikulum,
      });
    }
  }
}

// ---------- Workbook (.xlsx) & CSV / TSV Parsers ----------

function parseDelimitedRows(rawText: string): string[][] {
  const cleaned = rawText.replace(/^\uFEFF/, '');
  const sampleLines = cleaned.split(/\r?\n/).slice(0, 10).join('\n');
  const tabCount = (sampleLines.match(/\t/g) || []).length;
  const commaCount = (sampleLines.match(/,/g) || []).length;
  const delimiter = tabCount > commaCount ? '\t' : ',';

  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < cleaned.length; i++) {
    const ch = cleaned[i];
    if (inQuotes) {
      if (ch === '"') {
        if (cleaned[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(field.trim());
      field = '';
    } else if (ch === '\r' || ch === '\n') {
      if (ch === '\r' && cleaned[i + 1] === '\n') i++;
      row.push(field.trim());
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field.trim());
    rows.push(row);
  }
  return rows;
}

export function parseTakwimWorkbook(buffer: ArrayBuffer): ParsedTakwimDocument {
  const wb = XLSX.read(buffer, { type: 'array' });
  const eventsByKey = new Map<string, TakwimDayEvent>();
  const monthsSet = new Set<string>();

  for (const sheetName of wb.SheetNames) {
    const sheetMonth = resolveSheetMonth2027(sheetName);
    // Skip non-2027 tabs like JAN 2028
    if (!sheetMonth && /\b2028\b/i.test(sheetName)) continue;

    const ws = wb.Sheets[sheetName];
    if (!ws) continue;
    const rows = XLSX.utils.sheet_to_json<string[]>(ws, {
      header: 1,
      raw: false,
      defval: '',
    });
    parseRowsForMonth(rows, sheetMonth, eventsByKey, monthsSet);
  }

  const events = Array.from(eventsByKey.values()).sort((a, b) =>
    a.bulanIndex !== b.bulanIndex ? a.bulanIndex - b.bulanIndex : a.tarikh - b.tarikh
  );

  const orderedMonths = TAKWIM_MONTHS.filter((m) => monthsSet.has(m));
  for (const m of monthsSet) {
    if (!orderedMonths.includes(m)) orderedMonths.push(m);
  }

  return {
    events,
    monthsPresent: orderedMonths,
    totalRows: events.length,
  };
}

export function parseTakwimCsvDocument(rawText: string): ParsedTakwimDocument {
  const rows = parseDelimitedRows(rawText);
  const eventsByKey = new Map<string, TakwimDayEvent>();
  const monthsSet = new Set<string>();

  parseRowsForMonth(rows, null, eventsByKey, monthsSet);

  const events = Array.from(eventsByKey.values()).sort((a, b) =>
    a.bulanIndex !== b.bulanIndex ? a.bulanIndex - b.bulanIndex : a.tarikh - b.tarikh
  );

  const orderedMonths = TAKWIM_MONTHS.filter((m) => monthsSet.has(m));
  for (const m of monthsSet) {
    if (!orderedMonths.includes(m)) orderedMonths.push(m);
  }

  return {
    events,
    monthsPresent: orderedMonths,
    totalRows: events.length,
  };
}

export function mergeParsedTakwimIntoBase(
  baseEvents: TakwimDayEvent[],
  parsed: ParsedTakwimDocument
): TakwimDayEvent[] {
  // When a full multi-month 2027 workbook is synced (>= 6 months), replace the entire 2027 schedule cleanly
  if (parsed.monthsPresent.length >= 6) {
    return parsed.events;
  }
  const replacedMonths = new Set(parsed.monthsPresent);
  const preserved = baseEvents.filter((ev) => !replacedMonths.has(ev.bulan));
  return [...preserved, ...parsed.events].sort((a, b) =>
    a.bulanIndex !== b.bulanIndex ? a.bulanIndex - b.bulanIndex : a.tarikh - b.tarikh
  );
}

// ---------- Synchronous Baseline Reset & Live Auto-Sync ----------

export function ensureTakwimBaselineSynced(): void {
  if (typeof window === 'undefined') return;
  try {
    const applied = localStorage.getItem(BASELINE_APPLIED_KEY);
    if (applied === TAKWIM_LINKED_BASELINE_HASH) return;

    for (const key of TAKWIM_MANAGED_SLICE_KEYS) {
      resetEditableSlice(key);
    }

    // Migrate old local CSV link config to the new 2027 Google Sheets workbook
    const existingCfg = loadTakwimSyncConfig();
    saveTakwimSyncConfig({
      ...DEFAULT_TAKWIM_SYNC_CONFIG,
      autoSyncEnabled: existingCfg.autoSyncEnabled,
      syncIntervalMinutes: existingCfg.syncIntervalMinutes,
    });

    const nowIso = new Date().toISOString();
    saveTakwimSyncState({
      status: 'synced',
      lastSyncedAt: nowIso,
      lastChangedAt: nowIso,
      contentHash: TAKWIM_LINKED_BASELINE_HASH,
      monthsSynced: [...TAKWIM_MONTHS],
      syncedEventsCount: TAKWIM_EVENTS.length,
      totalEventsCount: TAKWIM_EVENTS.length,
      errorMessage: null,
    });

    localStorage.setItem(BASELINE_APPLIED_KEY, TAKWIM_LINKED_BASELINE_HASH);
  } catch {
    // Ignore storage access restrictions
  }
}

let inFlightTakwimSync: Promise<{
  ok: boolean;
  changed: boolean;
  state: TakwimFileSyncState;
}> | null = null;

export async function syncTakwimFromLinkedFile(options?: {
  forceApply?: boolean;
  customUrl?: string;
}): Promise<{ ok: boolean; changed: boolean; state: TakwimFileSyncState }> {
  if (inFlightTakwimSync && !options?.forceApply) {
    return inFlightTakwimSync;
  }

  const run = async (): Promise<{ ok: boolean; changed: boolean; state: TakwimFileSyncState }> => {
    const cfg = loadTakwimSyncConfig();
    const prevState = loadTakwimSyncState();
    const targetUrl = options?.customUrl ?? cfg.sourceUrl;

    saveTakwimSyncState({
      ...prevState,
      status: 'syncing',
      errorMessage: null,
    });

    try {
      const cacheBust = targetUrl.includes('?') ? `&_t=${Date.now()}` : `?_t=${Date.now()}`;
      const res = await fetch(`${targetUrl}${cacheBust}`, {
        cache: 'no-store',
        headers: {
          Accept:
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, text/csv, text/plain, */*',
        },
      });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status} semasa membaca fail takwim.`);
      }

      const contentType = (res.headers.get('content-type') || '').toLowerCase();
      const isWorkbook =
        contentType.includes('spreadsheetml') ||
        contentType.includes('ms-excel') ||
        contentType.includes('octet-stream') ||
        /format=xlsx|\.xlsx(\?|$)|\.xls(\?|$)/i.test(targetUrl);

      const nowIso = new Date().toISOString();
      let contentHash = '';
      let parsed: ParsedTakwimDocument;

      if (isWorkbook) {
        const buffer = await res.arrayBuffer();
        if (buffer.byteLength < 100) {
          throw new Error('Fail Excel/Google Sheets takwim kosong atau tidak lengkap.');
        }
        // Check if Google returned an HTML login page instead of an XLSX zip (PK header)
        const headBytes = new Uint8Array(buffer.slice(0, 64));
        const headAscii = String.fromCharCode(...headBytes).toLowerCase();
        if (headAscii.includes('<!doctype') || headAscii.includes('<html')) {
          throw new Error(
            'Pautan memulangkan halaman HTML. Pastikan perkongsian Google Sheets ditetapkan kepada "Anyone with the link" (Viewer).'
          );
        }

        contentHash = hashArrayBuffer(buffer);
        const hasChanged = contentHash !== prevState.contentHash;
        if (!hasChanged && !options?.forceApply) {
          const unchangedState: TakwimFileSyncState = {
            ...prevState,
            status: 'synced',
            lastSyncedAt: nowIso,
            errorMessage: null,
          };
          saveTakwimSyncState(unchangedState);
          return { ok: true, changed: false, state: unchangedState };
        }

        parsed = parseTakwimWorkbook(buffer);
      } else {
        const rawText = await res.text();
        if (!rawText || rawText.trim().length < 20) {
          throw new Error('Kandungan fail takwim kosong atau tidak lengkap.');
        }

        if (/<!doctype html|<html[\s>]/i.test(rawText.slice(0, 400))) {
          throw new Error(
            'Pautan memulangkan halaman HTML. Untuk Google Sheets, pastikan akses ditetapkan kepada "Anyone with the link" (Viewer).'
          );
        }

        contentHash = hashTakwimContent(rawText);
        const hasChanged = contentHash !== prevState.contentHash;
        if (!hasChanged && !options?.forceApply) {
          const unchangedState: TakwimFileSyncState = {
            ...prevState,
            status: 'synced',
            lastSyncedAt: nowIso,
            errorMessage: null,
          };
          saveTakwimSyncState(unchangedState);
          return { ok: true, changed: false, state: unchangedState };
        }

        parsed = parseTakwimCsvDocument(rawText);
      }

      if (parsed.totalRows === 0) {
        throw new Error(
          'Tiada rekod takwim 2027 yang sah ditemui. Pastikan helaian mempunyai bulan 2027 dan lajur T, H, PENGURUSAN PENTADBIRAN, KURIKULUM, HEM, KOKURIKULUM.'
        );
      }

      const merged = mergeParsedTakwimIntoBase(TAKWIM_EVENTS, parsed);
      saveEditableSlice('takwim_events', merged, { skipHubPush: true });

      const nextState: TakwimFileSyncState = {
        status: 'synced',
        lastSyncedAt: nowIso,
        lastChangedAt: contentHash !== prevState.contentHash ? nowIso : prevState.lastChangedAt ?? nowIso,
        contentHash,
        monthsSynced: parsed.monthsPresent,
        syncedEventsCount: parsed.totalRows,
        totalEventsCount: merged.length,
        errorMessage: null,
      };
      saveTakwimSyncState(nextState);
      return { ok: true, changed: true, state: nextState };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal menyegerak fail takwim.';
      const errState: TakwimFileSyncState = {
        ...prevState,
        status: 'error',
        errorMessage: msg,
      };
      saveTakwimSyncState(errState);
      return { ok: false, changed: false, state: errState };
    } finally {
      inFlightTakwimSync = null;
    }
  };

  inFlightTakwimSync = run();
  return inFlightTakwimSync;
}

export async function importTakwimCsvFile(
  file: File
): Promise<{ ok: boolean; state: TakwimFileSyncState }> {
  const prevState = loadTakwimSyncState();
  try {
    const isExcel = /\.(xlsx|xls)$/i.test(file.name);
    let parsed: ParsedTakwimDocument;
    let contentHash = '';

    if (isExcel) {
      const buffer = await file.arrayBuffer();
      contentHash = hashArrayBuffer(buffer);
      parsed = parseTakwimWorkbook(buffer);
    } else {
      const rawText = await file.text();
      contentHash = hashTakwimContent(rawText);
      parsed = parseTakwimCsvDocument(rawText);
    }

    if (parsed.totalRows === 0) {
      const errState: TakwimFileSyncState = {
        ...prevState,
        status: 'error',
        errorMessage:
          'Fail yang dimuat naik tidak mengandungi baris takwim 2027 yang sah (lajur T, H, PENGURUSAN PENTADBIRAN, KURIKULUM, HEM, KOKURIKULUM).',
      };
      saveTakwimSyncState(errState);
      return { ok: false, state: errState };
    }

    const merged = mergeParsedTakwimIntoBase(TAKWIM_EVENTS, parsed);
    saveEditableSlice('takwim_events', merged, { skipHubPush: true });

    const nowIso = new Date().toISOString();
    const nextState: TakwimFileSyncState = {
      status: 'synced',
      lastSyncedAt: nowIso,
      lastChangedAt: nowIso,
      contentHash,
      monthsSynced: parsed.monthsPresent,
      syncedEventsCount: parsed.totalRows,
      totalEventsCount: merged.length,
      errorMessage: null,
    };
    saveTakwimSyncState(nextState);
    return { ok: true, state: nextState };
  } catch (err) {
    const errState: TakwimFileSyncState = {
      ...prevState,
      status: 'error',
      errorMessage: err instanceof Error ? err.message : 'Gagal memproses fail takwim.',
    };
    saveTakwimSyncState(errState);
    return { ok: false, state: errState };
  }
}

export function useTakwimFileSync(): {
  config: TakwimFileSyncConfig;
  state: TakwimFileSyncState;
} {
  const [config, setConfig] = useState<TakwimFileSyncConfig>(() => loadTakwimSyncConfig());
  const [state, setState] = useState<TakwimFileSyncState>(() => loadTakwimSyncState());

  useEffect(() => {
    const refresh = () => {
      setConfig(loadTakwimSyncConfig());
      setState(loadTakwimSyncState());
    };
    window.addEventListener(TAKWIM_SYNC_EVENT, refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener(TAKWIM_SYNC_EVENT, refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);

  return { config, state };
}
