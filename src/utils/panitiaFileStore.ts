export type PanitiaDocType =
  | 'Fail Induk & Pengurusan'
  | 'Minit Mesyuarat Panitia'
  | 'Sukatan / DSKP / RPT'
  | 'Bank Soalan & Skema'
  | 'Analisis Peperiksaan & Headcount'
  | 'Perancangan Strategik & Program'
  | 'Pencerapan & Semakan Buku'
  | 'Lain-lain';

export const PANITIA_DOC_TYPES: PanitiaDocType[] = [
  'Fail Induk & Pengurusan',
  'Minit Mesyuarat Panitia',
  'Sukatan / DSKP / RPT',
  'Bank Soalan & Skema',
  'Analisis Peperiksaan & Headcount',
  'Perancangan Strategik & Program',
  'Pencerapan & Semakan Buku',
  'Lain-lain',
];

export interface PanitiaFileEntry {
  id: string;
  title: string;
  bidang: string;
  panitia: string;
  docType: PanitiaDocType;
  tahun: string;
  linkType: 'url' | 'file';
  url?: string;
  fileName?: string;
  fileMime?: string;
  fileSize?: number;
  catatan?: string;
  createdAt: string;
}

const META_STORAGE_KEY = 'smach_fail_panitia_v1';
const DISMISSED_DEFAULTS_KEY = 'smach_fail_panitia_dismissed_v1';
const DB_NAME = 'smach_panitia_files_db';
const STORE_NAME = 'files';

export const DEFAULT_PANITIA_FILE_ENTRIES: PanitiaFileEntry[] = [
  {
    id: 'default-panitia-bahasa-inggeris-drive',
    title: 'Folder Rasmi Fail Panitia Bahasa Inggeris (Google Drive)',
    bidang: 'Bidang Bahasa',
    panitia: 'Panitia Bahasa Inggeris',
    docType: 'Fail Induk & Pengurusan',
    tahun: '2026',
    linkType: 'url',
    url: 'https://drive.google.com/drive/folders/1IFmYjrkEsfhOpROR87jQu1pGW16qQLRw',
    catatan: 'Pautan rasmi Google Drive bagi pengurusan dan dokumen Panitia Bahasa Inggeris.',
    createdAt: '2026-01-01T00:00:00.000Z',
  },
];

function loadDismissedDefaultIds(): string[] {
  try {
    const raw = localStorage.getItem(DISMISSED_DEFAULTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function dismissDefaultPanitiaEntry(id: string): void {
  if (!DEFAULT_PANITIA_FILE_ENTRIES.some((d) => d.id === id)) return;
  const existing = loadDismissedDefaultIds();
  if (!existing.includes(id)) {
    localStorage.setItem(DISMISSED_DEFAULTS_KEY, JSON.stringify([...existing, id]));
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

export async function savePanitiaFileBlob(id: string, file: Blob): Promise<void> {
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

export async function getPanitiaFileBlob(id: string): Promise<Blob | null> {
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

export async function deletePanitiaFileBlob(id: string): Promise<void> {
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

export function loadPanitiaFileEntries(): PanitiaFileEntry[] {
  let stored: PanitiaFileEntry[] = [];
  try {
    const raw = localStorage.getItem(META_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) stored = parsed;
    }
  } catch {
    stored = [];
  }

  const dismissed = new Set(loadDismissedDefaultIds());
  const existingIds = new Set(stored.map((item) => item.id));
  const missingDefaults = DEFAULT_PANITIA_FILE_ENTRIES.filter(
    (def) => !existingIds.has(def.id) && !dismissed.has(def.id)
  );

  return [...stored, ...missingDefaults];
}

export function savePanitiaFileEntries(entries: PanitiaFileEntry[]): void {
  localStorage.setItem(META_STORAGE_KEY, JSON.stringify(entries));
}
