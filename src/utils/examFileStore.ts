import { DEFAULT_DRIVE_EXAM_ENTRIES } from '../data/bundledExamData';

export type ExamCategory =
  | 'SPM'
  | 'Percubaan SPM'
  | 'PASA (Tingkatan 4)'
  | 'PPT (Pentaksiran Pertengahan Tahun)'
  | 'UASA'
  | 'PDA (Penilaian Diagnostik Akademik)'
  | 'Ujian Diagnostik 1'
  | 'Pentaksiran Diagnostik'
  | 'Headcount & IDME'
  | 'Lain-lain';

export const EXAM_CATEGORIES: ExamCategory[] = [
  'SPM',
  'Percubaan SPM',
  'PASA (Tingkatan 4)',
  'PPT (Pentaksiran Pertengahan Tahun)',
  'UASA',
  'PDA (Penilaian Diagnostik Akademik)',
  'Ujian Diagnostik 1',
  'Pentaksiran Diagnostik',
  'Headcount & IDME',
  'Lain-lain',
];

export interface ExamAnalysisEntry {
  id: string;
  title: string;
  category: ExamCategory;
  tingkatan: string;
  tahun: string;
  linkType: 'url' | 'file';
  url?: string;
  fileName?: string;
  fileMime?: string;
  fileSize?: number;
  catatan?: string;
  createdAt: string;
}

const META_STORAGE_KEY = 'smach_analisis_peperiksaan_v1';
const DELETED_DEFAULTS_KEY = 'smach_analisis_deleted_defaults_v1';
const DB_NAME = 'smach_analisis_files_db';
const STORE_NAME = 'files';

function loadDeletedDefaultIds(): Set<string> {
  try {
    const raw = localStorage.getItem(DELETED_DEFAULTS_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? new Set(parsed.filter((x): x is string => typeof x === 'string'))
      : new Set();
  } catch {
    return new Set();
  }
}

export function markBundledExamDeleted(id: string): void {
  if (!id.startsWith('drive-exam-')) return;
  try {
    const deleted = loadDeletedDefaultIds();
    deleted.add(id);
    localStorage.setItem(DELETED_DEFAULTS_KEY, JSON.stringify(Array.from(deleted)));
  } catch {
    // Ignore storage quota errors
  }
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveExamFileBlob(id: string, file: Blob): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(file, id);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error);
    };
  });
}

export async function getExamFileBlob(id: string): Promise<Blob | null> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const req = tx.objectStore(STORE_NAME).get(id);
    req.onsuccess = () => {
      db.close();
      resolve((req.result as Blob | undefined) ?? null);
    };
    req.onerror = () => {
      db.close();
      reject(req.error);
    };
  });
}

export async function deleteExamFileBlob(id: string): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(id);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error);
    };
  });
}

function normalizeStoredCategory(item: ExamAnalysisEntry): ExamAnalysisEntry {
  const rawCat = item.category as string;
  if (rawCat === 'UASA (Tingkatan 1–3)') {
    return { ...item, category: 'UASA' };
  }
  if (rawCat === 'PPT (Peperiksaan Pertengahan Tahun)') {
    return { ...item, category: 'PPT (Pentaksiran Pertengahan Tahun)' };
  }
  return item;
}

export function loadExamAnalysisEntries(): ExamAnalysisEntry[] {
  const deletedDefaults = loadDeletedDefaultIds();
  let stored: ExamAnalysisEntry[] = [];
  try {
    const raw = localStorage.getItem(META_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        stored = parsed
          .filter(
            (item): item is ExamAnalysisEntry =>
              Boolean(item && typeof item === 'object' && typeof item.id === 'string')
          )
          .map(normalizeStoredCategory);
      }
    }
  } catch {
    stored = [];
  }

  const existingIds = new Set(stored.map((e) => e.id));
  const missingDefaults = DEFAULT_DRIVE_EXAM_ENTRIES.filter(
    (def) => !existingIds.has(def.id) && !deletedDefaults.has(def.id)
  );

  return [...stored, ...missingDefaults];
}

export function saveExamAnalysisEntries(entries: ExamAnalysisEntry[]): void {
  localStorage.setItem(META_STORAGE_KEY, JSON.stringify(entries));
}

export function isSafeHttpUrl(raw: string): boolean {
  try {
    const u = new URL(raw.trim());
    return u.protocol === 'https:' || u.protocol === 'http:';
  } catch {
    return false;
  }
}

export function formatFileSize(bytes?: number): string {
  if (!bytes || bytes <= 0) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
