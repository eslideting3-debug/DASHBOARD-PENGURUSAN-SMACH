export type JadualCategory =
  | 'Jadual Waktu Induk'
  | 'Jadual Waktu Kelas'
  | 'Jadual Waktu Guru'
  | 'Jadual Bilik Khas'
  | 'Jadual Guru Ganti'
  | 'Lain-lain';

export const JADUAL_CATEGORIES: JadualCategory[] = [
  'Jadual Waktu Induk',
  'Jadual Waktu Kelas',
  'Jadual Waktu Guru',
  'Jadual Bilik Khas',
  'Jadual Guru Ganti',
  'Lain-lain',
];

export interface JadualFileEntry {
  id: string;
  title: string;
  category: JadualCategory;
  tahun: string;
  linkType: 'url' | 'file';
  url?: string;
  fileName?: string;
  fileMime?: string;
  fileSize?: number;
  catatan?: string;
  createdAt: string;
}

export const DEFAULT_WINJAWS_URL = 'https://www.winjaws.com';

const WINJAWS_CONFIG_KEY = 'smach_winjaws5_url_v1';
const META_STORAGE_KEY = 'smach_jadual_waktu_files_v1';
const DB_NAME = 'smach_jadual_waktu_files_db';
const STORE_NAME = 'files';

export function loadWinjawsUrl(): string {
  try {
    const saved = localStorage.getItem(WINJAWS_CONFIG_KEY);
    return saved && saved.trim() ? saved.trim() : DEFAULT_WINJAWS_URL;
  } catch {
    return DEFAULT_WINJAWS_URL;
  }
}

export function saveWinjawsUrl(url: string): void {
  localStorage.setItem(WINJAWS_CONFIG_KEY, url.trim() || DEFAULT_WINJAWS_URL);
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

export async function saveJadualFileBlob(id: string, file: Blob): Promise<void> {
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

export async function getJadualFileBlob(id: string): Promise<Blob | null> {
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

export async function deleteJadualFileBlob(id: string): Promise<void> {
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

export function loadJadualEntries(): JadualFileEntry[] {
  try {
    const raw = localStorage.getItem(META_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveJadualEntries(entries: JadualFileEntry[]): void {
  localStorage.setItem(META_STORAGE_KEY, JSON.stringify(entries));
}
