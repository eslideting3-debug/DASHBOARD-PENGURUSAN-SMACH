export interface EmisPhysicalMetrics {
  kodSekolah: string;
  jenisSekolah: string;
  keluasanTanah: string;
  bilBlokBangunan: string;
  bilKuarters: string;
  statusCapaianInternet: string;
  statusBekalanAirElektrik: string;
  catatanFizikal: string;
  updatedAt?: string;
}

export interface EmisDocumentEntry {
  id: string;
  title: string;
  description: string;
  sourceType: 'asset' | 'file' | 'url';
  assetPath?: string;
  url?: string;
  fileName?: string;
  fileMime?: string;
  fileSize?: number;
  createdAt: string;
}

export const EMIS_VERIFICATION_RECORD = {
  disediakanOleh: 'Fadhilah binti Mohd Ariff',
  tarikhPenyediaan: '23/10/2026 07:37AM',
  disahkanOleh: 'Tn. Hj. Muhammad bin Daud',
  tarikhPengesahan: '25/10/2026 10:36AM',
  catatanPengesah:
    'Semua maklumat didapati benar dan perubahan akan dibuat dari masa ke semasa mengikut keperluan',
  lampiranImagePath:
    '/assets/aistudio/Lampiran_Pengesahan_Maklumat_Sekolah__7__3__6_2983c673.jpg',
};

export const DEFAULT_EMIS_METRICS: EmisPhysicalMetrics = {
  kodSekolah: '',
  jenisSekolah: 'Sekolah Berasrama Penuh (SBP)',
  keluasanTanah: '',
  bilBlokBangunan: '',
  bilKuarters: '',
  statusCapaianInternet: '',
  statusBekalanAirElektrik: '',
  catatanFizikal: '',
};

export const DEFAULT_EMIS_DOCUMENTS: EmisDocumentEntry[] = [
  {
    id: 'default-emis-pengesahan-page6',
    title: 'Lampiran Pengesahan Maklumat Sekolah (Halaman Pengesahan)',
    description:
      'Halaman pengesahan rasmi EMIS bertarikh 23/10/2026 (Penyediaan) dan 25/10/2026 (Pengesahan Pengetua).',
    sourceType: 'asset',
    assetPath: EMIS_VERIFICATION_RECORD.lampiranImagePath,
    fileName: 'Lampiran_Pengesahan_Maklumat_Sekolah_Pengesahan.jpg',
    fileMime: 'image/jpeg',
    createdAt: '2026-10-25T10:36:00.000Z',
  },
];

const METRICS_KEY = 'smach_emis_metrics_v1';
const DOCS_KEY = 'smach_emis_docs_v1';
const DISMISSED_KEY = 'smach_emis_docs_dismissed_v1';
const DB_NAME = 'smach_emis_files_db';
const STORE_NAME = 'files';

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

export async function saveEmisFileBlob(id: string, file: Blob): Promise<void> {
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

export async function getEmisFileBlob(id: string): Promise<Blob | null> {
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

export async function deleteEmisFileBlob(id: string): Promise<void> {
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

export function loadEmisMetrics(): EmisPhysicalMetrics {
  try {
    const raw = localStorage.getItem(METRICS_KEY);
    if (!raw) return DEFAULT_EMIS_METRICS;
    const parsed = JSON.parse(raw) as Partial<EmisPhysicalMetrics>;
    return { ...DEFAULT_EMIS_METRICS, ...parsed };
  } catch {
    return DEFAULT_EMIS_METRICS;
  }
}

export function saveEmisMetrics(metrics: EmisPhysicalMetrics): void {
  localStorage.setItem(METRICS_KEY, JSON.stringify(metrics));
}

function loadDismissedIds(): string[] {
  try {
    const raw = localStorage.getItem(DISMISSED_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function dismissDefaultEmisDoc(id: string): void {
  if (!DEFAULT_EMIS_DOCUMENTS.some((d) => d.id === id)) return;
  const existing = loadDismissedIds();
  if (!existing.includes(id)) {
    localStorage.setItem(DISMISSED_KEY, JSON.stringify([...existing, id]));
  }
}

export function loadEmisDocuments(): EmisDocumentEntry[] {
  let stored: EmisDocumentEntry[] = [];
  try {
    const raw = localStorage.getItem(DOCS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) stored = parsed;
    }
  } catch {
    stored = [];
  }

  const dismissed = new Set(loadDismissedIds());
  const existingIds = new Set(stored.map((item) => item.id));
  const missingDefaults = DEFAULT_EMIS_DOCUMENTS.filter(
    (def) => !existingIds.has(def.id) && !dismissed.has(def.id)
  );

  return [...stored, ...missingDefaults];
}

export function saveEmisDocuments(docs: EmisDocumentEntry[]): void {
  localStorage.setItem(DOCS_KEY, JSON.stringify(docs));
}
