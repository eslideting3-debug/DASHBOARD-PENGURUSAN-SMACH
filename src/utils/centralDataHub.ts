import * as XLSX from 'xlsx';
import { useEffect, useState } from 'react';
import { COMMITTEE_MANAGED_SLICE_KEYS } from './committeeFileSync';
import { STAFF_MANAGED_SLICE_KEYS } from './staffDirectorySync';
import { TAKWIM_MANAGED_SLICE_KEYS } from './takwimFileSync';
import { saveEditableSlice } from './editableDataStore';
import {
  EXAM_CATEGORIES,
  ExamAnalysisEntry,
  ExamCategory,
  isSafeHttpUrl,
  loadExamAnalysisEntries,
  saveExamAnalysisEntries,
} from './examFileStore';

export const DEFAULT_CENTRAL_HUB_URL =
  'https://script.google.com/a/macros/moe-dl.edu.my/s/AKfycbwA7fEPMDf26HtYPfTmNszcjHx9ElOLCM-kONpk8CdIq6TnmJWd2VRrny3WSdnBBAmQ/exec';

export const HUB_UPDATED_EVENT = 'smach-central-hub-updated';
export const EXAM_STORE_UPDATED_EVENT = 'smach-exam-store-updated';

const CONFIG_STORAGE_KEY = 'smach_hub_config_v1';
const SNAPSHOT_STORAGE_KEY = 'smach_hub_snapshot_v1';
const MAX_CELL_LENGTH = 1500;
const MAX_ROWS_PER_TABLE = 2500;
const FETCH_TIMEOUT_MS = 12000;

export type HubConnectionStatus =
  | 'idle'
  | 'syncing'
  | 'connected'
  | 'auth-required'
  | 'html-only'
  | 'error';

export interface CentralHubConfig {
  endpointUrl: string;
  autoSyncEnabled: boolean;
  syncIntervalMinutes: number; // 0 = manual only, 2, 5, 10
  pushEditsToHub: boolean;
}

export interface CentralHubTable {
  id: string;
  name: string;
  unit: string;
  columns: string[];
  rows: Record<string, string>[];
  updatedAt?: string;
}

export interface CentralHubSnapshot {
  status: HubConnectionStatus;
  statusMessage: string;
  lastSyncedAt: string | null;
  lastAttemptAt: string | null;
  sourceUrl: string;
  sourceMode: 'live-api' | 'imported-file' | 'none';
  tables: CentralHubTable[];
  totalRecords: number;
  contributors: string[];
  units: string[];
  hydratedSliceKeys: string[];
  syncedExamCount: number;
  lastPushAt?: string | null;
  lastPushMessage?: string;
}

const ALLOWED_HUB_HOSTS = new Set([
  'script.google.com',
  'script.googleusercontent.com',
  'docs.google.com',
]);

// Explicit allowlist of editable dashboard slices that may be safely hydrated from the Hub
const ALLOWED_SLICE_KEYS = new Set([
  'school_identity',
  'school_exco',
  'school_principal',
  'school_statistik_staf',
  'staff_guru',
  'staff_akp',
  'enrolmen_murid',
  'guru_kelas',
  'unit_kokurikulum',
  'kokurikulum_meetings',
  'committees_pentadbiran',
  'committees_kurikulum',
  'committees_hem',
  'committees_kokurikulum',
  'profesionalisme_guru',
  'takwim_events',
  'weekly_duty',
  'warden_groups',
  'warden_schedule',
  'sistem_rumah',
  'pcg_panitia',
  'emis_summary',
  'takwim_pengisian_sistem',
  'info_ticker',
]);

export const DEFAULT_HUB_CONFIG: CentralHubConfig = {
  endpointUrl: DEFAULT_CENTRAL_HUB_URL,
  autoSyncEnabled: true,
  syncIntervalMinutes: 5,
  pushEditsToHub: true,
};

export const EMPTY_HUB_SNAPSHOT: CentralHubSnapshot = {
  status: 'idle',
  statusMessage:
    'Pautan SMACH Central Data Hub telah ditetapkan sebagai pangkalan data utama. Menunggu penyegerakan automatik.',
  lastSyncedAt: null,
  lastAttemptAt: null,
  sourceUrl: DEFAULT_CENTRAL_HUB_URL,
  sourceMode: 'none',
  tables: [],
  totalRecords: 0,
  contributors: [],
  units: [],
  hydratedSliceKeys: [],
  syncedExamCount: 0,
  lastPushAt: null,
  lastPushMessage: '',
};

/**
 * Validates that a Central Data Hub URL strictly uses HTTPS and points only to
 * trusted Google Apps Script / Google Docs hosts (prevents SSRF / unsafe schemes).
 */
export function validateCentralHubUrl(raw: string): {
  valid: boolean;
  normalized: string;
  error?: string;
} {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { valid: false, normalized: '', error: 'Sila masukkan pautan URL SMACH Central Data Hub.' };
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') {
      return {
        valid: false,
        normalized: '',
        error: 'Pautan pangkalan data mesti menggunakan protokol selamat https:// sahaja.',
      };
    }
    const host = parsed.hostname.toLowerCase();
    if (!ALLOWED_HUB_HOSTS.has(host)) {
      return {
        valid: false,
        normalized: '',
        error:
          'Hanya pautan rasmi Google Apps Script (script.google.com) atau Google Sheets dibenarkan.',
      };
    }
    return { valid: true, normalized: parsed.toString() };
  } catch {
    return { valid: false, normalized: '', error: 'Format pautan URL tidak sah.' };
  }
}

/**
 * Converts a domain-scoped Apps Script URL (/a/macros/moe-dl.edu.my/s/ID/exec)
 * to the public endpoint (/macros/s/ID/exec) for CORS-safe fallback when deployed as "Anyone".
 */
export function derivePublicAppsScriptUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    const match = parsed.pathname.match(/^\/a\/macros\/[^/]+\/s\/([^/]+)\/exec\/?$/i);
    if (!match) return null;
    return `https://script.google.com/macros/s/${match[1]}/exec`;
  } catch {
    return null;
  }
}

export function loadCentralHubConfig(): CentralHubConfig {
  try {
    const raw = localStorage.getItem(CONFIG_STORAGE_KEY);
    if (!raw) return DEFAULT_HUB_CONFIG;
    const parsed = JSON.parse(raw) as Partial<CentralHubConfig>;
    const check = validateCentralHubUrl(parsed.endpointUrl || DEFAULT_CENTRAL_HUB_URL);
    return {
      endpointUrl: check.valid ? check.normalized : DEFAULT_CENTRAL_HUB_URL,
      autoSyncEnabled:
        typeof parsed.autoSyncEnabled === 'boolean'
          ? parsed.autoSyncEnabled
          : DEFAULT_HUB_CONFIG.autoSyncEnabled,
      syncIntervalMinutes:
        typeof parsed.syncIntervalMinutes === 'number' && parsed.syncIntervalMinutes >= 0
          ? parsed.syncIntervalMinutes
          : DEFAULT_HUB_CONFIG.syncIntervalMinutes,
      pushEditsToHub:
        typeof parsed.pushEditsToHub === 'boolean'
          ? parsed.pushEditsToHub
          : DEFAULT_HUB_CONFIG.pushEditsToHub,
    };
  } catch {
    return DEFAULT_HUB_CONFIG;
  }
}

export function saveCentralHubConfig(config: CentralHubConfig): void {
  try {
    localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(config));
  } catch {
    // Ignore storage quota errors
  }
  window.dispatchEvent(new CustomEvent(HUB_UPDATED_EVENT));
}

export function loadCentralHubSnapshot(): CentralHubSnapshot {
  try {
    const raw = localStorage.getItem(SNAPSHOT_STORAGE_KEY);
    if (!raw) return EMPTY_HUB_SNAPSHOT;
    const parsed = JSON.parse(raw) as Partial<CentralHubSnapshot>;
    return {
      ...EMPTY_HUB_SNAPSHOT,
      ...parsed,
      tables: Array.isArray(parsed.tables) ? parsed.tables : [],
      contributors: Array.isArray(parsed.contributors) ? parsed.contributors : [],
      units: Array.isArray(parsed.units) ? parsed.units : [],
      hydratedSliceKeys: Array.isArray(parsed.hydratedSliceKeys) ? parsed.hydratedSliceKeys : [],
    };
  } catch {
    return EMPTY_HUB_SNAPSHOT;
  }
}

function saveCentralHubSnapshot(snapshot: CentralHubSnapshot): void {
  try {
    localStorage.setItem(SNAPSHOT_STORAGE_KEY, JSON.stringify(snapshot));
  } catch {
    // If quota exceeded, keep metadata + trimmed rows so UI remains stable
    try {
      const trimmed: CentralHubSnapshot = {
        ...snapshot,
        tables: snapshot.tables.map((t) => ({ ...t, rows: t.rows.slice(0, 250) })),
      };
      localStorage.setItem(SNAPSHOT_STORAGE_KEY, JSON.stringify(trimmed));
    } catch {
      // Ignore storage restriction
    }
  }
  window.dispatchEvent(new CustomEvent(HUB_UPDATED_EVENT));
}

export function clearCentralHubSnapshot(): void {
  try {
    localStorage.removeItem(SNAPSHOT_STORAGE_KEY);
  } catch {
    // Ignore
  }
  window.dispatchEvent(new CustomEvent(HUB_UPDATED_EVENT));
}

function sanitizeCellValue(val: unknown): string {
  if (val === null || val === undefined) return '';
  if (typeof val === 'string') return val.trim().slice(0, MAX_CELL_LENGTH);
  if (typeof val === 'number' || typeof val === 'boolean') return String(val);
  if (Array.isArray(val)) return val.map(sanitizeCellValue).filter(Boolean).join(', ').slice(0, MAX_CELL_LENGTH);
  try {
    return JSON.stringify(val).slice(0, MAX_CELL_LENGTH);
  } catch {
    return '';
  }
}

function inferUnitFromName(tableName: string): string {
  const lower = tableName.toLowerCase();
  if (/kurikulum|panitia|peperiksaan|pbs|pbd|jadual|akademik|exam|pcg|spm|uasa/.test(lower)) {
    return 'Kurikulum';
  }
  if (/hem|murid|enrolmen|warden|asrama|disiplin|sahsiah|rumah|kebajikan|kaunseling/.test(lower)) {
    return 'Hal Ehwal Murid';
  }
  if (/koku|kokurikulum|sukan|kelab|persatuan|uniform|pajsk|perjumpaan/.test(lower)) {
    return 'Kokurikulum';
  }
  if (/pentadbiran|staf|guru|akp|emis|kewangan|takwim|exco|tugas|aset|fizikal/.test(lower)) {
    return 'Pentadbiran';
  }
  return 'Umum / Rentas Unit';
}

function normalizeRowsArray(rawRows: unknown[]): { columns: string[]; rows: Record<string, string>[] } {
  if (!Array.isArray(rawRows) || rawRows.length === 0) {
    return { columns: [], rows: [] };
  }

  // Case A: Google Sheets 2D matrix [[header1, header2...], [val1, val2...]]
  if (Array.isArray(rawRows[0])) {
    const matrix = rawRows as unknown[][];
    const headerRow = matrix[0].map((cell, idx) => sanitizeCellValue(cell) || `Lajur_${idx + 1}`);
    const rows: Record<string, string>[] = [];
    for (let r = 1; r < Math.min(matrix.length, MAX_ROWS_PER_TABLE + 1); r += 1) {
      const line = matrix[r];
      if (!Array.isArray(line)) continue;
      const obj: Record<string, string> = {};
      let hasAny = false;
      headerRow.forEach((col, cIdx) => {
        const cleaned = sanitizeCellValue(line[cIdx]);
        if (cleaned) hasAny = true;
        obj[col] = cleaned;
      });
      if (hasAny) rows.push(obj);
    }
    return { columns: headerRow, rows };
  }

  // Case B: Array of plain objects
  const columnSet = new Set<string>();
  const rows: Record<string, string>[] = [];
  for (let i = 0; i < Math.min(rawRows.length, MAX_ROWS_PER_TABLE); i += 1) {
    const item = rawRows[i];
    if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
    const record: Record<string, string> = {};
    let hasAny = false;
    for (const [k, v] of Object.entries(item as Record<string, unknown>)) {
      const key = k.trim();
      if (!key) continue;
      columnSet.add(key);
      const cleaned = sanitizeCellValue(v);
      if (cleaned) hasAny = true;
      record[key] = cleaned;
    }
    if (hasAny) rows.push(record);
  }
  return { columns: Array.from(columnSet), rows };
}

function extractContributorsAndUnits(tables: CentralHubTable[]): {
  contributors: string[];
  units: string[];
} {
  const contributorSet = new Set<string>();
  const unitSet = new Set<string>();

  for (const table of tables) {
    if (table.unit) unitSet.add(table.unit);
    const contributorCol = table.columns.find((c) =>
      /pegawai|penyumbang|guru|staf|oleh|author|submitted|nama_pegawai|penyelaras|pihak|pic|updated_by|user|email/i.test(
        c
      )
    );
    const unitCol = table.columns.find((c) =>
      /^(unit|bahagian|bidang|komponen|jabatan|panitia|kategori|sektor)$/i.test(c.trim())
    );
    for (const row of table.rows) {
      if (contributorCol && row[contributorCol]) {
        const val = row[contributorCol].trim();
        if (val && val.length <= 80) contributorSet.add(val);
      }
      if (unitCol && row[unitCol]) {
        const val = row[unitCol].trim();
        if (val && val.length <= 60) unitSet.add(val);
      }
    }
  }

  return {
    contributors: Array.from(contributorSet).slice(0, 120),
    units: Array.from(unitSet),
  };
}

function hydrateSlicesFromPayload(slicesObj: Record<string, unknown>): string[] {
  const hydrated: string[] = [];
  for (const [key, value] of Object.entries(slicesObj)) {
    if (!ALLOWED_SLICE_KEYS.has(key)) continue;
    // Linked Committee, Takwim & Canva 2027 Staff Directory sources are authoritative for their respective slices
    if (
      COMMITTEE_MANAGED_SLICE_KEYS.has(key) ||
      TAKWIM_MANAGED_SLICE_KEYS.has(key) ||
      STAFF_MANAGED_SLICE_KEYS.has(key)
    ) {
      continue;
    }
    if (value === null || value === undefined) continue;
    saveEditableSlice(key, value, { skipHubPush: true });
    hydrated.push(key);
  }
  return hydrated;
}

function hydrateExamEntriesFromPayload(rawEntries: unknown): number {
  if (!Array.isArray(rawEntries) || rawEntries.length === 0) return 0;
  const existing = loadExamAnalysisEntries();
  const byId = new Map(existing.map((e) => [e.id, e]));
  let addedOrUpdated = 0;

  for (const raw of rawEntries) {
    if (!raw || typeof raw !== 'object') continue;
    const obj = raw as Record<string, unknown>;
    const title = sanitizeCellValue(obj.title);
    const id = sanitizeCellValue(obj.id) || `hub-exam-${Date.now()}-${addedOrUpdated}`;
    if (!title) continue;

    const rawCategory = sanitizeCellValue(obj.category || obj.examType);
    const category: ExamCategory = EXAM_CATEGORIES.includes(rawCategory as ExamCategory)
      ? (rawCategory as ExamCategory)
      : 'Lain-lain';

    const rawUrl = sanitizeCellValue(obj.url);
    const safeUrl = rawUrl && isSafeHttpUrl(rawUrl) ? rawUrl : undefined;

    const nextEntry: ExamAnalysisEntry = {
      id,
      title,
      category,
      tingkatan: sanitizeCellValue(obj.tingkatan) || 'Semua Tingkatan',
      tahun: sanitizeCellValue(obj.tahun || obj.year) || '2027',
      linkType: obj.linkType === 'file' ? 'file' : 'url',
      url: safeUrl,
      fileName: sanitizeCellValue(obj.fileName) || undefined,
      catatan:
        sanitizeCellValue(obj.catatan || obj.notes) ||
        'Disegerak daripada SMACH Central Data Hub',
      createdAt: sanitizeCellValue(obj.createdAt || obj.updatedAt) || new Date().toISOString(),
    };
    byId.set(id, nextEntry);
    addedOrUpdated += 1;
  }

  if (addedOrUpdated > 0) {
    saveExamAnalysisEntries(Array.from(byId.values()));
    window.dispatchEvent(new CustomEvent(EXAM_STORE_UPDATED_EVENT));
  }
  return addedOrUpdated;
}

export function normalizeAndApplyHubPayload(
  payload: unknown,
  sourceUrl: string,
  sourceMode: 'live-api' | 'imported-file'
): CentralHubSnapshot {
  const nowIso = new Date().toISOString();
  const tables: CentralHubTable[] = [];
  let hydratedSliceKeys: string[] = [];
  let syncedExamCount = 0;

  const pushTable = (name: string, rawData: unknown[], updatedAt?: string) => {
    const normalized = normalizeRowsArray(rawData);
    if (normalized.rows.length === 0 && normalized.columns.length === 0) return;
    tables.push({
      id: `tbl-${tables.length + 1}-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
      name,
      unit: inferUnitFromName(name),
      columns: normalized.columns,
      rows: normalized.rows,
      updatedAt,
    });
  };

  if (Array.isArray(payload)) {
    pushTable('Rekod Utama Data Hub', payload, nowIso);
  } else if (payload && typeof payload === 'object') {
    const obj = payload as Record<string, unknown>;

    // 1. Hydrate structured dashboard slices if present
    if (obj.slices && typeof obj.slices === 'object' && !Array.isArray(obj.slices)) {
      hydratedSliceKeys = hydrateSlicesFromPayload(obj.slices as Record<string, unknown>);
    }

    // 2. Hydrate linked exam files if present
    if (Array.isArray(obj.examEntries)) {
      syncedExamCount = hydrateExamEntriesFromPayload(obj.examEntries);
    }

    // 3. Extract structured multi-sheet / multi-table payloads
    const multiContainer = (obj.sheets || obj.tables || obj.datasets) as unknown;
    if (Array.isArray(multiContainer)) {
      for (const item of multiContainer) {
        if (!item || typeof item !== 'object') continue;
        const tObj = item as Record<string, unknown>;
        const tName = sanitizeCellValue(tObj.name || tObj.title || tObj.sheet) || `Helaian ${tables.length + 1}`;
        const tRows = Array.isArray(tObj.rows)
          ? tObj.rows
          : Array.isArray(tObj.data)
            ? tObj.data
            : Array.isArray(tObj.values)
              ? tObj.values
              : [];
        pushTable(tName, tRows, sanitizeCellValue(tObj.updatedAt) || nowIso);
      }
    } else if (multiContainer && typeof multiContainer === 'object') {
      for (const [sheetName, sheetData] of Object.entries(multiContainer as Record<string, unknown>)) {
        if (Array.isArray(sheetData)) {
          pushTable(sheetName, sheetData, nowIso);
        } else if (
          sheetData &&
          typeof sheetData === 'object' &&
          Array.isArray((sheetData as Record<string, unknown>).rows)
        ) {
          pushTable(sheetName, (sheetData as Record<string, unknown>).rows as unknown[], nowIso);
        }
      }
    }

    // 4. Direct array keys (records / data / rows / values / items / entries)
    for (const directKey of ['records', 'data', 'rows', 'values', 'items', 'entries', 'result']) {
      const val = obj[directKey];
      if (Array.isArray(val) && val.length > 0 && tables.length === 0) {
        pushTable('Rekod SMACH Central Data Hub', val, nowIso);
      } else if (val && typeof val === 'object' && !Array.isArray(val) && tables.length === 0) {
        for (const [subKey, subVal] of Object.entries(val as Record<string, unknown>)) {
          if (Array.isArray(subVal)) {
            pushTable(subKey, subVal, nowIso);
          }
        }
      }
    }

    // 5. Fallback: any top-level keys whose values are arrays of objects / 2D arrays
    if (tables.length === 0) {
      for (const [k, v] of Object.entries(obj)) {
        if (k === 'slices' || k === 'examEntries') continue;
        if (Array.isArray(v) && v.length > 0) {
          pushTable(k, v, nowIso);
        }
      }
    }

    // 6. Single-record JSON object fallback
    if (tables.length === 0 && hydratedSliceKeys.length === 0 && Object.keys(obj).length > 0) {
      pushTable('Ringkasan Data Hub', [obj], nowIso);
    }
  }

  const totalRecords = tables.reduce((sum, t) => sum + t.rows.length, 0);
  const { contributors, units } = extractContributorsAndUnits(tables);

  const snapshot: CentralHubSnapshot = {
    status: 'connected',
    statusMessage:
      sourceMode === 'live-api'
        ? `Berjaya disegerak secara langsung daripada SMACH Central Data Hub (${totalRecords} rekod, ${tables.length} helaian).`
        : `Data berjaya diimport daripada eksport SMACH Central Data Hub (${totalRecords} rekod, ${tables.length} helaian).`,
    lastSyncedAt: nowIso,
    lastAttemptAt: nowIso,
    sourceUrl,
    sourceMode,
    tables,
    totalRecords,
    contributors,
    units,
    hydratedSliceKeys,
    syncedExamCount,
    lastPushAt: loadCentralHubSnapshot().lastPushAt ?? null,
    lastPushMessage: loadCentralHubSnapshot().lastPushMessage ?? '',
  };

  saveCentralHubSnapshot(snapshot);
  return snapshot;
}

async function fetchWithTimeout(url: string, init?: RequestInit): Promise<Response> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    return await fetch(url, {
      ...init,
      redirect: 'follow',
      signal: controller.signal,
    });
  } finally {
    window.clearTimeout(timer);
  }
}

function buildCandidateGetUrls(baseUrl: string): string[] {
  const candidates: string[] = [];
  const appendJsonQuery = (u: string) => {
    try {
      const parsed = new URL(u);
      if (!parsed.searchParams.has('format')) parsed.searchParams.set('format', 'json');
      if (!parsed.searchParams.has('action')) parsed.searchParams.set('action', 'getAll');
      return parsed.toString();
    } catch {
      return u;
    }
  };

  const publicUrl = derivePublicAppsScriptUrl(baseUrl);
  // Try public /macros/s/.../exec first with ?format=json&action=getAll (best CORS compatibility when deployed as Anyone)
  if (publicUrl) {
    candidates.push(appendJsonQuery(publicUrl));
    candidates.push(publicUrl);
  }
  candidates.push(appendJsonQuery(baseUrl));
  candidates.push(baseUrl);

  return Array.from(new Set(candidates));
}

function looksLikeGoogleLoginHtml(text: string, responseUrl: string): boolean {
  const lowUrl = responseUrl.toLowerCase();
  if (
    lowUrl.includes('accounts.google.com') ||
    lowUrl.includes('servicelogin') ||
    lowUrl.includes('accountchooser')
  ) {
    return true;
  }
  const sample = text.slice(0, 2500).toLowerCase();
  return (
    sample.includes('accounts.google.com') ||
    sample.includes('servicelogin') ||
    sample.includes('moe-dl.edu.my') && sample.includes('sign in')
  );
}

let inFlightSync: Promise<CentralHubSnapshot> | null = null;

/**
 * Fetches latest live data from SMACH Central Data Hub and updates local cache + dashboard slices.
 */
export async function syncFromCentralDataHub(options?: {
  customUrl?: string;
}): Promise<CentralHubSnapshot> {
  if (inFlightSync) return inFlightSync;

  const runner = async (): Promise<CentralHubSnapshot> => {
    const config = loadCentralHubConfig();
    const targetRaw = options?.customUrl ?? config.endpointUrl;
    const validation = validateCentralHubUrl(targetRaw);
    const prev = loadCentralHubSnapshot();
    const attemptIso = new Date().toISOString();

    if (!validation.valid) {
      const failed: CentralHubSnapshot = {
        ...prev,
        status: 'error',
        statusMessage: validation.error || 'Pautan URL SMACH Central Data Hub tidak sah.',
        lastAttemptAt: attemptIso,
      };
      saveCentralHubSnapshot(failed);
      return failed;
    }

    saveCentralHubSnapshot({
      ...prev,
      status: 'syncing',
      statusMessage: 'Menghubungi SMACH Central Data Hub...',
      lastAttemptAt: attemptIso,
      sourceUrl: validation.normalized,
    });

    const candidates = buildCandidateGetUrls(validation.normalized);
    let sawAuthGate = false;
    let sawHtmlAppOnly = false;
    let lastErrorText = '';

    for (const candidateUrl of candidates) {
      try {
        const response = await fetchWithTimeout(candidateUrl, {
          method: 'GET',
          headers: { Accept: 'application/json, text/plain, */*' },
        });

        const text = await response.text();
        const trimmed = text.trim();

        if (looksLikeGoogleLoginHtml(trimmed, response.url || '')) {
          sawAuthGate = true;
          continue;
        }

        if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
          try {
            const parsed = JSON.parse(trimmed) as unknown;
            return normalizeAndApplyHubPayload(parsed, validation.normalized, 'live-api');
          } catch {
            lastErrorText = 'Respon JSON daripada Data Hub tidak lengkap.';
          }
        } else if (trimmed.toLowerCase().includes('<html') || trimmed.toLowerCase().includes('<!doctype')) {
          sawHtmlAppOnly = true;
        } else if (trimmed.includes(',') && trimmed.includes('\n')) {
          // CSV response support
          const wb = XLSX.read(trimmed, { type: 'string' });
          const sheetMap: Record<string, unknown[]> = {};
          wb.SheetNames.forEach((sName) => {
            sheetMap[sName] = XLSX.utils.sheet_to_json(wb.Sheets[sName], { defval: '' });
          });
          return normalizeAndApplyHubPayload({ sheets: sheetMap }, validation.normalized, 'live-api');
        }
      } catch (err) {
        // Cross-origin fetch redirect to accounts.google.com throws TypeError('Failed to fetch') in browsers
        const isMoeScript = validation.normalized.includes('moe-dl.edu.my');
        if (err instanceof Error && err.name === 'AbortError') {
          lastErrorText = 'Sambungan ke SMACH Central Data Hub melebihi had masa (12 saat).';
        } else if (isMoeScript) {
          sawAuthGate = true;
        } else {
          lastErrorText = 'Tidak dapat mencapai pelayan SMACH Central Data Hub. Semak capaian internet atau tetapan akses Apps Script.';
        }
      }
    }

    let nextStatus: HubConnectionStatus = 'error';
    let nextMessage =
      lastErrorText ||
      'Gagal menyegerak secara automatik daripada SMACH Central Data Hub.';

    if (sawAuthGate) {
      nextStatus = 'auth-required';
      nextMessage =
        'SMACH Central Data Hub kini memerlukan log masuk domain DELIMa (moe-dl.edu.my). Untuk penyegerakan automatik terus ke dashboard tanpa sekatan log masuk, tetapkan "Who has access: Anyone" pada Apps Script Web App dan aktifkan output JSON (?format=json).';
    } else if (sawHtmlAppOnly) {
      nextStatus = 'html-only';
      nextMessage =
        'Pautan SMACH Central Data Hub berjaya dicapai tetapi memulangkan paparan HTML sahaja (belum memulangkan JSON API). Tampal fungsi doGet(e) JSON pada Apps Script anda untuk penyegerakan automatik.';
    }

    const updated: CentralHubSnapshot = {
      ...prev,
      status: nextStatus,
      statusMessage: nextMessage,
      lastAttemptAt: attemptIso,
      sourceUrl: validation.normalized,
    };
    saveCentralHubSnapshot(updated);
    return updated;
  };

  inFlightSync = runner().finally(() => {
    inFlightSync = null;
  });
  return inFlightSync;
}

/**
 * Imports a JSON, CSV, or Excel (.xlsx/.xls) export file downloaded from SMACH Central Data Hub.
 */
export async function importCentralHubFile(file: File): Promise<CentralHubSnapshot> {
  const lower = file.name.toLowerCase();
  const config = loadCentralHubConfig();

  if (lower.endsWith('.json')) {
    const text = await file.text();
    const parsed = JSON.parse(text) as unknown;
    return normalizeAndApplyHubPayload(parsed, config.endpointUrl, 'imported-file');
  }

  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: 'array' });
  const sheets: Record<string, unknown[]> = {};
  for (const name of workbook.SheetNames) {
    const rows = XLSX.utils.sheet_to_json(workbook.Sheets[name], { defval: '' });
    if (rows.length > 0) {
      sheets[name] = rows;
    }
  }
  return normalizeAndApplyHubPayload({ sheets }, config.endpointUrl, 'imported-file');
}

/**
 * Pushes an updated dashboard slice to SMACH Central Data Hub via CORS-safe text/plain POST.
 */
export async function pushSliceToCentralHub(sliceKey: string, data: unknown): Promise<boolean> {
  const config = loadCentralHubConfig();
  if (!config.pushEditsToHub) return false;
  if (!ALLOWED_SLICE_KEYS.has(sliceKey)) return false;

  const validation = validateCentralHubUrl(config.endpointUrl);
  if (!validation.valid) return false;

  const targetUrl = derivePublicAppsScriptUrl(validation.normalized) ?? validation.normalized;
  try {
    const res = await fetchWithTimeout(targetUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        action: 'upsertSlice',
        key: sliceKey,
        data,
        updatedAt: new Date().toISOString(),
        source: 'SMACH_DASHBOARD_2027',
      }),
    });

    if (res.ok) {
      const snap = loadCentralHubSnapshot();
      saveCentralHubSnapshot({
        ...snap,
        lastPushAt: new Date().toISOString(),
        lastPushMessage: `Perubahan "${sliceKey}" dihantar ke SMACH Central Data Hub.`,
      });
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

/**
 * Appends a new multi-party record directly to SMACH Central Data Hub and updates local view immediately.
 */
export async function submitRecordToCentralHub(
  tableName: string,
  record: Record<string, string>
): Promise<{ syncedRemote: boolean; message: string }> {
  const config = loadCentralHubConfig();
  const validation = validateCentralHubUrl(config.endpointUrl);

  const sanitizedRecord: Record<string, string> = {};
  for (const [k, v] of Object.entries(record)) {
    const cleanKey = k.trim();
    if (!cleanKey) continue;
    sanitizedRecord[cleanKey] = sanitizeCellValue(v);
  }
  if (!sanitizedRecord.Tarikh) {
    sanitizedRecord.Tarikh = new Date().toISOString().slice(0, 10);
  }

  let syncedRemote = false;
  if (validation.valid) {
    const targetUrl = derivePublicAppsScriptUrl(validation.normalized) ?? validation.normalized;
    try {
      const res = await fetchWithTimeout(targetUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          action: 'appendRecord',
          sheet: tableName,
          record: sanitizedRecord,
          submittedAt: new Date().toISOString(),
        }),
      });
      if (res.ok) {
        const bodyText = await res.text();
        if (!looksLikeGoogleLoginHtml(bodyText, res.url || '')) {
          syncedRemote = true;
        }
      }
    } catch {
      syncedRemote = false;
    }
  }

  // Reflect immediately in local snapshot so user sees the submitted record right away
  const snap = loadCentralHubSnapshot();
  const tables = [...snap.tables];
  const existingIdx = tables.findIndex(
    (t) => t.name.toLowerCase() === tableName.trim().toLowerCase()
  );

  if (existingIdx >= 0) {
    const target = tables[existingIdx];
    const nextCols = Array.from(new Set([...target.columns, ...Object.keys(sanitizedRecord)]));
    tables[existingIdx] = {
      ...target,
      columns: nextCols,
      rows: [sanitizedRecord, ...target.rows],
      updatedAt: new Date().toISOString(),
    };
  } else {
    tables.unshift({
      id: `tbl-local-${Date.now()}`,
      name: tableName.trim() || 'Rekod Baharu',
      unit: inferUnitFromName(tableName),
      columns: Object.keys(sanitizedRecord),
      rows: [sanitizedRecord],
      updatedAt: new Date().toISOString(),
    });
  }

  const totalRecords = tables.reduce((s, t) => s + t.rows.length, 0);
  const { contributors, units } = extractContributorsAndUnits(tables);
  saveCentralHubSnapshot({
    ...snap,
    tables,
    totalRecords,
    contributors,
    units,
    lastPushAt: new Date().toISOString(),
    lastPushMessage: syncedRemote
      ? `Rekod baharu berjaya disimpan terus ke SMACH Central Data Hub (${tableName}).`
      : `Rekod disimpan dalam cache dashboard. Aktifkan akses "Anyone" pada Apps Script untuk simpanan awan automatik.`,
  });

  return {
    syncedRemote,
    message: syncedRemote
      ? 'Rekod berjaya dihantar dan disimpan dalam SMACH Central Data Hub.'
      : 'Rekod disimpan secara tempatan. Untuk penghantaran terus ke awan, pastikan Apps Script Web App ditetapkan kepada akses "Anyone".',
  };
}

/**
 * React hook for live reactive access to Central Data Hub config & synced snapshot.
 */
export function useCentralDataHub(): {
  config: CentralHubConfig;
  snapshot: CentralHubSnapshot;
} {
  const [config, setConfig] = useState<CentralHubConfig>(() => loadCentralHubConfig());
  const [snapshot, setSnapshot] = useState<CentralHubSnapshot>(() => loadCentralHubSnapshot());

  useEffect(() => {
    const onUpdated = () => {
      setConfig(loadCentralHubConfig());
      setSnapshot(loadCentralHubSnapshot());
    };
    window.addEventListener(HUB_UPDATED_EVENT, onUpdated);
    window.addEventListener('storage', onUpdated);
    return () => {
      window.removeEventListener(HUB_UPDATED_EVENT, onUpdated);
      window.removeEventListener('storage', onUpdated);
    };
  }, []);

  return { config, snapshot };
}

export const RECOMMENDED_APPS_SCRIPT_BRIDGE = `// Tambah kod ini dalam projek Apps Script SMACH CENTRAL DATA HUB anda
// Kemudian: Deploy -> Manage deployments -> Edit -> Who has access: Anyone

function doGet(e) {
  var format = (e && e.parameter && e.parameter.format) || '';
  if (format === 'json' || (e && e.parameter && e.parameter.action === 'getAll')) {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheets = {};
    var slices = {};

    ss.getSheets().forEach(function(sheet) {
      var name = sheet.getName();
      var values = sheet.getDataRange().getDisplayValues();
      if (values.length < 2) return;

      if (name === '_DASHBOARD_SLICES') {
        for (var r = 1; r < values.length; r++) {
          var k = values[r][0];
          var rawJson = values[r][1];
          if (k && rawJson) {
            try { slices[k] = JSON.parse(rawJson); } catch (err) {}
          }
        }
        return;
      }

      var headers = values[0];
      var rows = [];
      for (var i = 1; i < values.length; i++) {
        var obj = {};
        var hasData = false;
        for (var c = 0; c < headers.length; c++) {
          var key = String(headers[c] || ('Lajur_' + (c + 1))).trim();
          var val = values[i][c];
          if (val !== '') hasData = true;
          obj[key] = val;
        }
        if (hasData) rows.push(obj);
      }
      sheets[name] = rows;
    });

    return ContentService
      .createTextOutput(JSON.stringify({
        ok: true,
        updatedAt: new Date().toISOString(),
        sheets: sheets,
        slices: slices
      }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  // Kekalkan paparan portal HTML asal apabila dibuka terus di pelayar
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('SMACH CENTRAL DATA HUB');
}

function doPost(e) {
  try {
    var body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    var ss = SpreadsheetApp.getActiveSpreadsheet();

    if (body.action === 'upsertSlice' && body.key) {
      var sliceSheet = ss.getSheetByName('_DASHBOARD_SLICES') || ss.insertSheet('_DASHBOARD_SLICES');
      if (sliceSheet.getLastRow() === 0) {
        sliceSheet.appendRow(['slice_key', 'payload_json', 'updated_at']);
      }
      var data = sliceSheet.getDataRange().getValues();
      var foundRow = -1;
      for (var i = 1; i < data.length; i++) {
        if (data[i][0] === body.key) { foundRow = i + 1; break; }
      }
      var serialized = JSON.stringify(body.data);
      if (foundRow > 0) {
        sliceSheet.getRange(foundRow, 2, 1, 2).setValues([[serialized, new Date().toISOString()]]);
      } else {
        sliceSheet.appendRow([body.key, serialized, new Date().toISOString()]);
      }
      return ContentService.createTextOutput(JSON.stringify({ ok: true }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    if (body.action === 'appendRecord' && body.sheet && body.record) {
      var sheet = ss.getSheetByName(body.sheet) || ss.insertSheet(body.sheet);
      var keys = Object.keys(body.record);
      if (sheet.getLastRow() === 0) {
        sheet.appendRow(keys);
      }
      var headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
      var rowValues = headers.map(function(h) { return body.record[h] || ''; });
      sheet.appendRow(rowValues);
      return ContentService.createTextOutput(JSON.stringify({ ok: true }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    return ContentService.createTextOutput(JSON.stringify({ ok: false, error: 'Tindakan tidak dikenali' }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}`;
