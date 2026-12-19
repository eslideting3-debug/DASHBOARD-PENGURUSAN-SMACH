export type PbsComponentType = 'SEGAK' | 'Psikometrik' | 'PBD / PBS';

export interface PbsFileEntry {
  id: string;
  component: PbsComponentType;
  title: string;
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

export const DEFAULT_MOEIS_APP_URL = 'https://idme.moe.gov.my';
export const DEFAULT_MOEIS_PORTAL_URL = 'https://moeis.moe.gov.my';
export const DEFAULT_MOEIS_PELAJAR_URL = 'https://moeispel.moe.gov.my';

const MOEIS_URL_CONFIG_KEY = 'smach_pbs_moeis_urls_v1';
const META_STORAGE_KEY = 'smach_pbs_pbd_files_v1';
const DB_NAME = 'smach_pbs_pbd_files_db';
const STORE_NAME = 'files';

export interface MoeisUrlConfig {
  segakUrl: string;
  psikometrikUrl: string;
  pbdUrl: string;
}

const DEFAULT_CONFIG: MoeisUrlConfig = {
  segakUrl: DEFAULT_MOEIS_APP_URL,
  psikometrikUrl: DEFAULT_MOEIS_APP_URL,
  pbdUrl: DEFAULT_MOEIS_APP_URL,
};

export function loadMoeisUrls(): MoeisUrlConfig {
  try {
    const raw = localStorage.getItem(MOEIS_URL_CONFIG_KEY);
    if (!raw) return DEFAULT_CONFIG;
    const parsed = JSON.parse(raw) as Partial<MoeisUrlConfig>;
    return {
      segakUrl: parsed.segakUrl?.trim() || DEFAULT_MOEIS_APP_URL,
      psikometrikUrl: parsed.psikometrikUrl?.trim() || DEFAULT_MOEIS_APP_URL,
      pbdUrl: parsed.pbdUrl?.trim() || DEFAULT_MOEIS_APP_URL,
    };
  } catch {
    return DEFAULT_CONFIG;
  }
}

export function saveMoeisUrls(config: MoeisUrlConfig): void {
  localStorage.setItem(MOEIS_URL_CONFIG_KEY, JSON.stringify(config));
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

export async function savePbsFileBlob(id: string, file: Blob): Promise<void> {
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

export async function getPbsFileBlob(id: string): Promise<Blob | null> {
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

export async function deletePbsFileBlob(id: string): Promise<void> {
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

export function loadPbsEntries(): PbsFileEntry[] {
  try {
    const raw = localStorage.getItem(META_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function savePbsEntries(entries: PbsFileEntry[]): void {
  localStorage.setItem(META_STORAGE_KEY, JSON.stringify(entries));
}
