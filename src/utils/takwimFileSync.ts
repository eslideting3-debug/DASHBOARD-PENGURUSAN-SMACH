import { useEffect, useState } from 'react';
import {
  TAKWIM_EVENTS,
  TAKWIM_LINKED_BASELINE_HASH,
  TAKWIM_LINKED_SOURCE_PATH,
  TAKWIM_MONTHS,
} from '../data/takwimData';
import { TakwimDayEvent } from '../data/types';
import { resetEditableSlice, saveEditableSlice } from './editableDataStore';

export const DEFAULT_TAKWIM_SOURCE_PATH = TAKWIM_LINKED_SOURCE_PATH;
export const DEFAULT_TAKWIM_SOURCE_LABEL = 'TAKWIM PERSEKOLAHAN 2027';

export const TAKWIM_SYNC_EVENT = 'smach-takwim-file-sync-updated';

const CONFIG_KEY = 'smach_takwim_file_sync_config_v1';
const STATE_KEY = 'smach_takwim_file_sync_state_v1';
const BASELINE_APPLIED_KEY = 'smach_takwim_baseline_applied_v1';

export const TAKWIM_MANAGED_SLICE_KEYS = new Set<string>(['takwim_events']);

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
  monthsSynced: ['Januari 2027'],
  syncedEventsCount: 11,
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

    // Auto-convert Google Sheets link to live CSV export URL
    const sheetMatch = parsed.pathname.match(/\/spreadsheets\/d\/([a-zA-Z0-9_-]+)/);
    if (parsed.hostname.includes('docs.google.com') && sheetMatch) {
      const sheetId = sheetMatch[1];
      if (!parsed.pathname.includes('/export') && !parsed.pathname.includes('/pub')) {
        const gidFromQuery = parsed.searchParams.get('gid');
        const gidFromHash = parsed.hash.match(/gid=(\d+)/)?.[1];
        const gid = gidFromQuery || gidFromHash;
        const gidParam = gid ? `&gid=${gid}` : '';
        return {
          valid: true,
          normalized: `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv${gidParam}`,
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
    const check = normalizeTakwimSourceUrl(parsed.sourceUrl ?? DEFAULT_TAKWIM_SOURCE_PATH);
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

// ---------- CSV / TSV Parser ----------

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

function parseDelimitedRows(rawText: string): string[][] {
  const cleaned = rawText.replace(/^\uFEFF/, '');
  // Auto-detect tab vs comma delimiter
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

function detectMonthHeader(cells: string[]): { bulan: string; bulanIndex: number } | null {
  for (const cell of cells) {
    const upper = cell.trim().toUpperCase().replace(/\s+/g, ' ');
    if (!upper) continue;
    const match = upper.match(
      /^(JANUARI|JANUARY|JAN|FEBRUARI|FEBRUARY|FEB|MAC|MARCH|MAR|APRIL|APR|MEI|MAY|JUN|JUNE|JULAI|JULY|JUL|OGOS|AUGUST|AUG|OGO|SEPTEMBER|SEPT|SEP|OKTOBER|OCTOBER|OKT|OCT|NOVEMBER|NOV|DISEMBER|DECEMBER|DIS|DEC)\s+(20\d{2})$/
    );
    if (match) {
      const mInfo = MONTH_NAME_MAP[match[1]];
      const year = Number(match[2]);
      if (mInfo && year >= 2026) {
        const bulan = `${mInfo.label} ${year}`;
        const existingIdx = TAKWIM_MONTHS.indexOf(bulan);
        const bulanIndex = existingIdx >= 0 ? existingIdx : (year - 2026) * 12 + mInfo.indexInYear;
        return { bulan, bulanIndex };
      }
    }
  }
  return null;
}

function cleanCellValue(val: string | undefined): string | undefined {
  if (!val) return undefined;
  const cleaned = val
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

export function parseTakwimCsvDocument(rawText: string): ParsedTakwimDocument {
  const rows = parseDelimitedRows(rawText);
  const eventsByKey = new Map<string, TakwimDayEvent>();
  const monthsSet = new Set<string>();

  let currentMonth: { bulan: string; bulanIndex: number } | null = null;
  let colMap = {
    tarikh: 0,
    hari: 1,
    pentadbiran: 2,
    kurikulum: 3,
    hem: 4,
    kokurikulum: 5,
  };

  for (const cells of rows) {
    if (cells.every((c) => !c)) continue;

    // 1. Check for month header row (e.g., ",JANUARI 2027,,,,")
    const monthFound = detectMonthHeader(cells);
    if (monthFound) {
      currentMonth = monthFound;
      monthsSet.add(monthFound.bulan);
      continue;
    }

    // 2. Check for column header row ("T,H,PENGURUSAN PENTADBIRAN,KURIKULUM,HEM,KOKURIKULUM")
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
        kurikulum: kIdx >= 0 ? kIdx : 3,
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

    const hari = (cells[colMap.hari] ?? '').trim() || '-';
    const pentadbiran = cleanCellValue(cells[colMap.pentadbiran]);
    const kurikulum = cleanCellValue(cells[colMap.kurikulum]);
    const hem = cleanCellValue(cells[colMap.hem]);
    const kokurikulum = cleanCellValue(cells[colMap.kokurikulum]);

    // Skip empty days with no events across any pillar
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

  const events = Array.from(eventsByKey.values()).sort((a, b) =>
    a.bulanIndex !== b.bulanIndex ? a.bulanIndex - b.bulanIndex : a.tarikh - b.tarikh
  );

  return {
    events,
    monthsPresent: Array.from(monthsSet),
    totalRows: events.length,
  };
}

export function mergeParsedTakwimIntoBase(
  baseEvents: TakwimDayEvent[],
  parsed: ParsedTakwimDocument
): TakwimDayEvent[] {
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

    const jan2027Events = TAKWIM_EVENTS.filter((e) => e.bulan === 'Januari 2027');
    const nowIso = new Date().toISOString();
    saveTakwimSyncState({
      status: 'synced',
      lastSyncedAt: nowIso,
      lastChangedAt: nowIso,
      contentHash: TAKWIM_LINKED_BASELINE_HASH,
      monthsSynced: ['Januari 2027'],
      syncedEventsCount: jan2027Events.length,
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
        headers: { Accept: 'text/csv, text/plain, */*' },
      });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status} semasa membaca fail takwim.`);
      }

      const rawText = await res.text();
      if (!rawText || rawText.trim().length < 20) {
        throw new Error('Kandungan fail takwim kosong atau tidak lengkap.');
      }

      if (/<!doctype html|<html[\s>]/i.test(rawText.slice(0, 400))) {
        throw new Error(
          'Pautan memulangkan halaman HTML. Untuk Google Sheets, pastikan akses ditetapkan kepada "Anyone with the link" (Viewer).'
        );
      }

      const contentHash = hashTakwimContent(rawText);
      const nowIso = new Date().toISOString();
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

      const parsed = parseTakwimCsvDocument(rawText);
      if (parsed.totalRows === 0) {
        throw new Error(
          'Tiada rekod takwim yang sah ditemui. Pastikan fail mempunyai nama bulan (cth: JANUARI 2027) dan lajur T, H, PENGURUSAN PENTADBIRAN, KURIKULUM, HEM, KOKURIKULUM.'
        );
      }

      const merged = mergeParsedTakwimIntoBase(TAKWIM_EVENTS, parsed);
      saveEditableSlice('takwim_events', merged, { skipHubPush: true });

      const nextState: TakwimFileSyncState = {
        status: 'synced',
        lastSyncedAt: nowIso,
        lastChangedAt: hasChanged ? nowIso : prevState.lastChangedAt ?? nowIso,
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
    const rawText = await file.text();
    const parsed = parseTakwimCsvDocument(rawText);
    if (parsed.totalRows === 0) {
      const errState: TakwimFileSyncState = {
        ...prevState,
        status: 'error',
        errorMessage:
          'Fail yang dimuat naik tidak mengandungi baris takwim yang sah (contoh format: JANUARI 2027 dengan lajur T, H, PENGURUSAN PENTADBIRAN, KURIKULUM, HEM, KOKURIKULUM).',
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
      contentHash: hashTakwimContent(rawText),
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
      errorMessage: err instanceof Error ? err.message : 'Gagal memproses fail CSV takwim.',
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
