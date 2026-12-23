import { useEffect, useState } from 'react';
import * as XLSX from 'xlsx';
import { saveEditableSlice } from './editableDataStore';

export type StatusPengisian = 'Belum Mula' | 'Sedang Berjalan' | 'Selesai';

export interface PengisianDataTask {
  id: number;
  sistem: string;
  perkara: string;
  sasaran: string;
  tarikhMula: string; // YYYY-MM-DD (optional / empty if not set)
  tarikhAkhir: string; // YYYY-MM-DD
  status: StatusPengisian;
}

export const PENGISIAN_SLICE_KEY = 'pengisian_data_kpm_2027_gsheet_v1';

export const PENGISIAN_LINKED_SHEET_URL =
  'https://docs.google.com/spreadsheets/d/1TmETXu8ZGAGjJ8sMfV2B541KhG3i24rk/edit?usp=drivesdk&ouid=112451120018255144191&rtpof=true&sd=true';

export const PENGISIAN_LINKED_EXPORT_URL =
  'https://docs.google.com/spreadsheets/d/1TmETXu8ZGAGjJ8sMfV2B541KhG3i24rk/export?format=xlsx';

export const DEFAULT_SISTEM_LIST: string[] = [
  'SPPB (idMe)',
  'PPsi (MOEIS)',
  'PAJSK & SEGAK',
  'SK@S',
  'MOEIS & SSDM v2',
  'e-Operasi',
  'HRMIS 2.0',
  'e-Prestasi (PBPPP)',
  'SPLKPM',
  'SGMy (SGM 2.0)',
  'APDM & Kehadiran',
  'e-Pangkat & e-GTukar',
  'EMIS & Sistem Lain',
];

// Baseline 34 records extracted directly from the linked Google Sheet (1TmETXu8ZGAGjJ8sMfV2B541KhG3i24rk)
export const DEFAULT_PENGISIAN_TASKS_2027: PengisianDataTask[] = [
  // SPPB (idMe)
  {
    id: 101,
    sistem: 'SPPB (idMe)',
    perkara: 'Pendaftaran & Penetapan Kelas / Mata Pelajaran PBD',
    sasaran: 'SU Peperiksaan & Guru Kelas',
    tarikhMula: '2027-01-18',
    tarikhAkhir: '2027-02-15',
    status: 'Belum Mula',
  },
  {
    id: 102,
    sistem: 'SPPB (idMe)',
    perkara: 'Perekodan Tahap Penguasaan (TP) PBD Pertengahan Sesi',
    sasaran: 'Semua Guru Mata Pelajaran',
    tarikhMula: '2027-05-01',
    tarikhAkhir: '2027-05-20',
    status: 'Belum Mula',
  },
  {
    id: 103,
    sistem: 'SPPB (idMe)',
    perkara: 'Pengisian Markah Ujian Akhir Sesi Akademik (UASA)',
    sasaran: 'Guru Mata Pelajaran Terlibat',
    tarikhMula: '2027-10-25',
    tarikhAkhir: '2027-11-15',
    status: 'Belum Mula',
  },
  {
    id: 104,
    sistem: 'SPPB (idMe)',
    perkara: 'Perekodan Tahap Penguasaan (TP) PBD Akhir Sesi',
    sasaran: 'Semua Guru Mata Pelajaran',
    tarikhMula: '2027-11-01',
    tarikhAkhir: '2027-11-22',
    status: 'Belum Mula',
  },

  // PPsi (MOEIS)
  {
    id: 201,
    sistem: 'PPsi (MOEIS)',
    perkara: 'Pentadbiran & Perekodan Inventori Minat Kerjaya (IMK)',
    sasaran: 'Guru Bimbingan & Kaunseling (GBK)',
    tarikhMula: '2027-03-15',
    tarikhAkhir: '2027-04-30',
    status: 'Belum Mula',
  },
  {
    id: 202,
    sistem: 'PPsi (MOEIS)',
    perkara: 'Pentadbiran & Perekodan Inventori Kecerdasan Pelbagai (IKP)',
    sasaran: 'GBK (Tahun 6 / Tingkatan 3)',
    tarikhMula: '2027-07-01',
    tarikhAkhir: '2027-08-20',
    status: 'Belum Mula',
  },
  {
    id: 203,
    sistem: 'PPsi (MOEIS)',
    perkara: 'Pengesahan Pelaporan Pentaksiran Psikometrik (PPsi)',
    sasaran: 'GBK & Pentadbir',
    tarikhMula: '2027-10-15',
    tarikhAkhir: '2027-11-12',
    status: 'Belum Mula',
  },

  // PAJSK & SEGAK
  {
    id: 301,
    sistem: 'PAJSK & SEGAK',
    perkara: 'Ujian & Perekodan Skor SEGAK / BMI 5-9T Fasa 1',
    sasaran: 'Guru PJK',
    tarikhMula: '2027-03-01',
    tarikhAkhir: '2027-05-14',
    status: 'Belum Mula',
  },
  {
    id: 302,
    sistem: 'PAJSK & SEGAK',
    perkara: 'Ujian & Perekodan Skor SEGAK / BMI 5-9T Fasa 2',
    sasaran: 'Guru PJK',
    tarikhMula: '2027-08-01',
    tarikhAkhir: '2027-10-15',
    status: 'Belum Mula',
  },
  {
    id: 303,
    sistem: 'PAJSK & SEGAK',
    perkara: 'Perekodan Kehadiran & Jawatan Kokurikulum (PAJSK)',
    sasaran: 'Guru Penasihat Kelab/Sukan/Uniform',
    tarikhMula: '2027-09-15',
    tarikhAkhir: '2027-11-05',
    status: 'Belum Mula',
  },
  {
    id: 304,
    sistem: 'PAJSK & SEGAK',
    perkara: 'Pengisian Ekstra Kurikulum & Pengesahan Pelaporan PAJSK',
    sasaran: 'Guru Kelas & PK Kokurikulum',
    tarikhMula: '2027-10-15',
    tarikhAkhir: '2027-11-19',
    status: 'Belum Mula',
  },

  // SK@S
  {
    id: 401,
    sistem: 'SK@S',
    perkara: 'Penubuhan Jawatankuasa SK@S & Agihan PPS',
    sasaran: 'Pentadbir & JK SK@S',
    tarikhMula: '2027-01-15',
    tarikhAkhir: '2027-02-26',
    status: 'Belum Mula',
  },
  {
    id: 402,
    sistem: 'SK@S',
    perkara: 'Penilaian Kendiri Sekolah (PKS) Fasa 1 (Standard 1 - 4)',
    sasaran: 'Semua PPS & Guru',
    tarikhMula: '2027-03-15',
    tarikhAkhir: '2027-05-18',
    status: 'Belum Mula',
  },
  {
    id: 403,
    sistem: 'SK@S',
    perkara: 'Pencerapan PdPc Standard 4 (Penilaian Pertama & Kedua)',
    sasaran: 'Pentadbir & Ketua Panitia',
    tarikhMula: '2027-04-01',
    tarikhAkhir: '2027-09-30',
    status: 'Belum Mula',
  },
  {
    id: 404,
    sistem: 'SK@S',
    perkara: 'Semakan Akhir Evidens & Pengesahan Skor SK@S',
    sasaran: 'Pengetua / Guru Besar',
    tarikhMula: '2027-10-01',
    tarikhAkhir: '2027-11-15',
    status: 'Belum Mula',
  },

  // MOEIS & SSDM v2
  {
    id: 501,
    sistem: 'MOEIS & SSDM v2',
    perkara: 'Perekodan Amalan Baik & Sahsiah Murid (Semakan Pertengahan)',
    sasaran: 'Semua Guru',
    tarikhMula: '2027-01-04',
    tarikhAkhir: '2027-06-30',
    status: 'Belum Mula',
  },
  {
    id: 502,
    sistem: 'MOEIS & SSDM v2',
    perkara: 'Rumusan & Pengesahan Rekod Disiplin / Sahsiah Akhir Tahun',
    sasaran: 'Guru Disiplin & PK HEM',
    tarikhMula: '2027-11-01',
    tarikhAkhir: '2027-11-26',
    status: 'Belum Mula',
  },

  // e-Operasi
  {
    id: 601,
    sistem: 'e-Operasi',
    perkara: 'Semakan & Pengesahan Maklumat Peribadi / Opsyen Awal Tahun',
    sasaran: 'Semua Guru & AKP',
    tarikhMula: '2027-01-04',
    tarikhAkhir: '2027-01-31',
    status: 'Belum Mula',
  },
  {
    id: 602,
    sistem: 'e-Operasi',
    perkara: 'Pengemaskinian ABM Perjawatan & Enrolmen Murid',
    sasaran: 'PK Pentadbiran & Pembantu Tadbir',
    tarikhMula: '2027-02-15',
    tarikhAkhir: '2027-03-31',
    status: 'Belum Mula',
  },
  {
    id: 603,
    sistem: 'e-Operasi',
    perkara: 'Pengesahan Data Sebelum Permohonan e-GTukar',
    sasaran: 'Semua Guru & Pentadbir',
    tarikhMula: '2027-07-15',
    tarikhAkhir: '2027-08-31',
    status: 'Belum Mula',
  },

  // HRMIS 2.0
  {
    id: 701,
    sistem: 'HRMIS 2.0',
    perkara: 'Penetapan Sasaran Kerja Tahunan (SKT / MyPerformance)',
    sasaran: 'AKP & Pegawai Terlibat',
    tarikhMula: '2027-01-04',
    tarikhAkhir: '2027-02-28',
    status: 'Belum Mula',
  },
  {
    id: 702,
    sistem: 'HRMIS 2.0',
    perkara: 'Semakan & Pengemaskinian Pengisytiharan Harta (5 Tahun)',
    sasaran: 'Semua Guru & AKP',
    tarikhMula: '2027-01-15',
    tarikhAkhir: '2027-03-31',
    status: 'Belum Mula',
  },
  {
    id: 703,
    sistem: 'HRMIS 2.0',
    perkara: 'Penilaian Prestasi Tahunan (LNPT / MyPerformance) Akhir Tahun',
    sasaran: 'AKP & Pegawai Penilai',
    tarikhMula: '2027-11-01',
    tarikhAkhir: '2027-11-30',
    status: 'Belum Mula',
  },

  // e-Prestasi (PBPPP)
  {
    id: 801,
    sistem: 'e-Prestasi (PBPPP)',
    perkara: 'Pelantikan Jawatankuasa PBPPP & Agihan PP1 / PP2',
    sasaran: 'JK PBPPP Sekolah',
    tarikhMula: '2027-02-01',
    tarikhAkhir: '2027-03-15',
    status: 'Belum Mula',
  },
  {
    id: 802,
    sistem: 'e-Prestasi (PBPPP)',
    perkara: 'Penilaian Pertama & Penetapan Keberhasilan',
    sasaran: 'PYD, PP1 & PP2',
    tarikhMula: '2027-04-15',
    tarikhAkhir: '2027-06-30',
    status: 'Belum Mula',
  },
  {
    id: 803,
    sistem: 'e-Prestasi (PBPPP)',
    perkara: 'Semakan Keberhasilan & Penilaian Akhir Tahun PBPPP',
    sasaran: 'PYD, PP1 & PP2',
    tarikhMula: '2027-09-15',
    tarikhAkhir: '2027-11-30',
    status: 'Belum Mula',
  },

  // SPLKPM
  {
    id: 901,
    sistem: 'SPLKPM',
    perkara: 'Pencapaian Minimum 5 Hari / 42 Mata Kredit LDP (Semakan 1)',
    sasaran: 'Semua Guru & AKP',
    tarikhMula: '2027-01-04',
    tarikhAkhir: '2027-06-30',
    status: 'Belum Mula',
  },
  {
    id: 902,
    sistem: 'SPLKPM',
    perkara: 'Pengesahan Lengkap Mata Kredit LDP & PLC Akhir Tahun',
    sasaran: 'SU LDP & Semua Warga Sekolah',
    tarikhMula: '2027-09-01',
    tarikhAkhir: '2027-10-31',
    status: 'Belum Mula',
  },

  // SGMy (SGM 2.0)
  {
    id: 1001,
    sistem: 'SGMy (SGM 2.0)',
    perkara: 'Penilaian Kendiri Standard Guru Malaysia 2.0 (Fasa 1)',
    sasaran: 'Semua Guru',
    tarikhMula: '2027-03-01',
    tarikhAkhir: '2027-05-31',
    status: 'Belum Mula',
  },
  {
    id: 1002,
    sistem: 'SGMy (SGM 2.0)',
    perkara: 'Penilaian Kendiri & Pengesahan SGM 2.0 (Fasa 2)',
    sasaran: 'Semua Guru & Pentadbir',
    tarikhMula: '2027-08-15',
    tarikhAkhir: '2027-10-31',
    status: 'Belum Mula',
  },

  // APDM & Kehadiran
  {
    id: 1101,
    sistem: 'APDM & Kehadiran',
    perkara: 'Pengemaskinian Profil Murid & Kelayakan Bantuan (KWAPM/RMT)',
    sasaran: 'Guru Kelas & Penyelaras APDM',
    tarikhMula: '2027-01-04',
    tarikhAkhir: '2027-02-15',
    status: 'Belum Mula',
  },
  {
    id: 1102,
    sistem: 'APDM & Kehadiran',
    perkara: 'Pengesahan Kehadiran Murid & Penutupan Rekod Akhir Tahun',
    sasaran: 'Guru Kelas & PK HEM',
    tarikhMula: '2027-11-15',
    tarikhAkhir: '2027-12-03',
    status: 'Belum Mula',
  },

  // e-Pangkat & e-GTukar
  {
    id: 1201,
    sistem: 'e-Pangkat & e-GTukar',
    perkara: 'Semakan Pengesahan Urusan Pemangkuan / Kenaikan Pangkat Time-Based',
    sasaran: 'Pentadbir & Guru Layak',
    tarikhMula: '2027-02-01',
    tarikhAkhir: '2027-09-30',
    status: 'Belum Mula',
  },

  // EMIS & Sistem Lain
  {
    id: 1301,
    sistem: 'EMIS & Sistem Lain',
    perkara: 'Pengemaskinian Data Asas Sekolah, Fizikal, Bilik Khas & Peralatan',
    sasaran: 'Guru Data (GDM) & Pentadbir',
    tarikhMula: '2027-01-15',
    tarikhAkhir: '2027-04-30',
    status: 'Belum Mula',
  },
];

export const PENGISIAN_SYNC_EVENT = 'smach-pengisian-sistem-sync-updated';

const CONFIG_KEY = 'smach_pengisian_sync_config_v1';
const STATE_KEY = 'smach_pengisian_sync_state_v1';

export interface PengisianSyncConfig {
  sourceUrl: string;
  openUrl: string;
  autoSyncEnabled: boolean;
}

export interface PengisianSyncState {
  status: 'idle' | 'syncing' | 'synced' | 'error';
  lastSyncedAt: string | null;
  contentHash: string | null;
  sheetsSynced: number;
  tasksSynced: number;
  errorMessage: string | null;
}

export const DEFAULT_PENGISIAN_SYNC_CONFIG: PengisianSyncConfig = {
  sourceUrl: PENGISIAN_LINKED_EXPORT_URL,
  openUrl: PENGISIAN_LINKED_SHEET_URL,
  autoSyncEnabled: true,
};

export const DEFAULT_PENGISIAN_SYNC_STATE: PengisianSyncState = {
  status: 'idle',
  lastSyncedAt: null,
  contentHash: null,
  sheetsSynced: DEFAULT_SISTEM_LIST.length,
  tasksSynced: DEFAULT_PENGISIAN_TASKS_2027.length,
  errorMessage: null,
};

function notifyUpdated(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(PENGISIAN_SYNC_EVENT));
  }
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

export function normalizePengisianSheetUrl(rawUrl: string): {
  valid: boolean;
  exportUrl: string;
  openUrl: string;
  error?: string;
} {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { valid: false, exportUrl: '', openUrl: '', error: 'Sila masukkan pautan Google Sheet.' };
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return { valid: false, exportUrl: '', openUrl: '', error: 'Pautan mesti bermula dengan https://.' };
    }
    const sheetMatch = parsed.pathname.match(/\/spreadsheets\/d\/([a-zA-Z0-9_-]+)/);
    if (parsed.hostname.includes('docs.google.com') && sheetMatch) {
      const id = sheetMatch[1];
      return {
        valid: true,
        exportUrl: `https://docs.google.com/spreadsheets/d/${id}/export?format=xlsx`,
        openUrl: `https://docs.google.com/spreadsheets/d/${id}/edit?usp=sharing`,
      };
    }
    return { valid: true, exportUrl: parsed.toString(), openUrl: parsed.toString() };
  } catch {
    return { valid: false, exportUrl: '', openUrl: '', error: 'Format pautan tidak sah.' };
  }
}

export function loadPengisianSyncConfig(): PengisianSyncConfig {
  try {
    const raw = localStorage.getItem(CONFIG_KEY);
    if (!raw) return DEFAULT_PENGISIAN_SYNC_CONFIG;
    const parsed = JSON.parse(raw) as Partial<PengisianSyncConfig>;
    return {
      sourceUrl:
        typeof parsed.sourceUrl === 'string' && parsed.sourceUrl.trim()
          ? parsed.sourceUrl.trim()
          : DEFAULT_PENGISIAN_SYNC_CONFIG.sourceUrl,
      openUrl:
        typeof parsed.openUrl === 'string' && parsed.openUrl.trim()
          ? parsed.openUrl.trim()
          : DEFAULT_PENGISIAN_SYNC_CONFIG.openUrl,
      autoSyncEnabled:
        typeof parsed.autoSyncEnabled === 'boolean' ? parsed.autoSyncEnabled : true,
    };
  } catch {
    return DEFAULT_PENGISIAN_SYNC_CONFIG;
  }
}

export function savePengisianSyncConfig(config: PengisianSyncConfig): void {
  try {
    localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
  } catch {
    // ignore storage errors
  }
  notifyUpdated();
}

export function loadPengisianSyncState(): PengisianSyncState {
  try {
    const raw = localStorage.getItem(STATE_KEY);
    if (!raw) return DEFAULT_PENGISIAN_SYNC_STATE;
    const parsed = JSON.parse(raw) as Partial<PengisianSyncState>;
    return {
      status: parsed.status ?? 'idle',
      lastSyncedAt: typeof parsed.lastSyncedAt === 'string' ? parsed.lastSyncedAt : null,
      contentHash: typeof parsed.contentHash === 'string' ? parsed.contentHash : null,
      sheetsSynced:
        typeof parsed.sheetsSynced === 'number' ? parsed.sheetsSynced : DEFAULT_SISTEM_LIST.length,
      tasksSynced:
        typeof parsed.tasksSynced === 'number'
          ? parsed.tasksSynced
          : DEFAULT_PENGISIAN_TASKS_2027.length,
      errorMessage: typeof parsed.errorMessage === 'string' ? parsed.errorMessage : null,
    };
  } catch {
    return DEFAULT_PENGISIAN_SYNC_STATE;
  }
}

function savePengisianSyncState(state: PengisianSyncState): void {
  try {
    localStorage.setItem(STATE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
  notifyUpdated();
}

function normalizeDateCell(raw: unknown): string {
  if (raw === undefined || raw === null) return '';
  if (typeof raw === 'number' && Number.isFinite(raw) && raw > 25000 && raw < 80000) {
    // Excel serial date
    const epoch = Date.UTC(1899, 11, 30);
    const dt = new Date(epoch + Math.round(raw) * 86400000);
    const y = dt.getUTCFullYear();
    const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
    const d = String(dt.getUTCDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
  const str = String(raw).trim();
  if (!str) return '';

  // YYYY-MM-DD
  const isoMatch = str.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/);
  if (isoMatch) {
    return `${isoMatch[1]}-${isoMatch[2].padStart(2, '0')}-${isoMatch[3].padStart(2, '0')}`;
  }

  // DD/MM/YYYY or DD-MM-YYYY
  const dmyMatch = str.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{2,4})$/);
  if (dmyMatch) {
    const day = Number(dmyMatch[1]);
    const mon = Number(dmyMatch[2]);
    let yr = Number(dmyMatch[3]);
    if (yr < 100) yr += 2000;
    // Handle MM/DD/YYYY fallback only if second token > 12
    if (mon > 12 && day <= 12) {
      return `${yr}-${String(day).padStart(2, '0')}-${String(mon).padStart(2, '0')}`;
    }
    return `${yr}-${String(mon).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  }

  return '';
}

function normalizeStatusCell(raw: unknown): StatusPengisian {
  const s = String(raw ?? '')
    .trim()
    .toLowerCase();
  if (s.includes('selesai') || s.includes('lengkap') || s === 'done') return 'Selesai';
  if (s.includes('berjalan') || s.includes('proses') || s.includes('aktif')) {
    return 'Sedang Berjalan';
  }
  return 'Belum Mula';
}

export function parsePengisianWorkbook(buffer: ArrayBuffer): {
  tasks: PengisianDataTask[];
  sheetCount: number;
} {
  const wb = XLSX.read(buffer, { type: 'array' });
  const tasks: PengisianDataTask[] = [];
  let sheetCount = 0;
  let runningId = 1;

  // Prefer reading individual system tabs (skip DASHBOARD_UTAMA summary sheet when individual tabs exist)
  const individualSheets = wb.SheetNames.filter(
    (name) => !/^(dashboard_utama|ringkasan|summary)$/i.test(name.trim())
  );
  const targetSheets = individualSheets.length > 0 ? individualSheets : wb.SheetNames;

  for (const sheetName of targetSheets) {
    const ws = wb.Sheets[sheetName];
    if (!ws) continue;

    const rows = XLSX.utils.sheet_to_json<unknown[]>(ws, {
      header: 1,
      raw: false,
      defval: '',
    });

    let headerRowIdx = -1;
    let colSistem = -1;
    let colPerkara = 0;
    let colSasaran = 1;
    let colMula = 2;
    let colAkhir = 3;
    let colStatus = 4;

    for (let i = 0; i < Math.min(rows.length, 15); i++) {
      const cells = (rows[i] || []).map((c) => String(c ?? '').trim().toLowerCase());
      const pIdx = cells.findIndex((c) => c.includes('perkara') || c.includes('fasa') || c.includes('tugasan'));
      const aIdx = cells.findIndex((c) => c.includes('akhir') || c.includes('tamat') || c.includes('due'));
      if (pIdx >= 0 && aIdx >= 0) {
        headerRowIdx = i;
        colPerkara = pIdx;
        colAkhir = aIdx;
        colSistem = cells.findIndex((c) => c.includes('sistem'));
        const sIdx = cells.findIndex((c) => c.includes('sasaran') || c.includes('tindakan'));
        const mIdx = cells.findIndex((c) => c.includes('mula'));
        const stIdx = cells.findIndex((c) => c.includes('status'));
        colSasaran = sIdx >= 0 ? sIdx : pIdx + 1;
        colMula = mIdx >= 0 ? mIdx : -1;
        colStatus = stIdx >= 0 ? stIdx : aIdx + 1;
        break;
      }
    }

    if (headerRowIdx < 0) continue;

    let sheetHadRow = false;
    for (let r = headerRowIdx + 1; r < rows.length; r++) {
      const row = rows[r] || [];
      const perkara = String(row[colPerkara] ?? '').trim();
      if (!perkara) continue;

      const tarikhAkhir = normalizeDateCell(row[colAkhir]);
      const tarikhMula = colMula >= 0 ? normalizeDateCell(row[colMula]) : '';
      if (!tarikhAkhir && !tarikhMula) continue;

      const sistemCell = colSistem >= 0 ? String(row[colSistem] ?? '').trim() : '';
      const sistem = sistemCell || sheetName.trim();
      const sasaran = String(row[colSasaran] ?? '').trim() || 'Semua Guru';
      const status = normalizeStatusCell(row[colStatus]);

      tasks.push({
        id: runningId++,
        sistem,
        perkara,
        sasaran,
        tarikhMula,
        tarikhAkhir: tarikhAkhir || tarikhMula,
        status,
      });
      sheetHadRow = true;
    }

    if (sheetHadRow) {
      sheetCount += 1;
    }
  }

  return { tasks, sheetCount };
}

let inFlightSync: Promise<{
  ok: boolean;
  changed: boolean;
  state: PengisianSyncState;
}> | null = null;

export async function syncPengisianFromGoogleSheet(options?: {
  forceApply?: boolean;
  customExportUrl?: string;
}): Promise<{ ok: boolean; changed: boolean; state: PengisianSyncState }> {
  if (inFlightSync && !options?.forceApply) {
    return inFlightSync;
  }

  const run = async () => {
    const cfg = loadPengisianSyncConfig();
    const prevState = loadPengisianSyncState();
    const targetUrl = options?.customExportUrl ?? cfg.sourceUrl;

    savePengisianSyncState({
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
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/json, */*',
        },
      });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status} semasa membaca Google Sheet.`);
      }

      const contentType = (res.headers.get('content-type') || '').toLowerCase();
      const nowIso = new Date().toISOString();

      if (contentType.includes('application/json')) {
        const json = await res.json();
        const rows = Array.isArray(json) ? json : Array.isArray(json?.data) ? json.data : [];
        const tasks: PengisianDataTask[] = rows
          .filter((r: Record<string, unknown>) => r && r.perkara)
          .map((r: Record<string, unknown>, idx: number) => ({
            id: Number(r.id) || idx + 1,
            sistem: String(r.sistem || 'EMIS & Sistem Lain'),
            perkara: String(r.perkara),
            sasaran: String(r.sasaran || 'Semua Guru'),
            tarikhMula: normalizeDateCell(r.tarikhMula),
            tarikhAkhir: normalizeDateCell(r.tarikhAkhir),
            status: normalizeStatusCell(r.status),
          }))
          .filter((t: PengisianDataTask) => Boolean(t.tarikhAkhir));

        if (tasks.length === 0) {
          throw new Error('Tiada rekod sah ditemui dalam respons JSON.');
        }

        saveEditableSlice(PENGISIAN_SLICE_KEY, tasks, { skipHubPush: true });
        const uniqueSheets = new Set(tasks.map((t) => t.sistem)).size;
        const nextState: PengisianSyncState = {
          status: 'synced',
          lastSyncedAt: nowIso,
          contentHash: `json-${tasks.length}-${Date.now()}`,
          sheetsSynced: uniqueSheets,
          tasksSynced: tasks.length,
          errorMessage: null,
        };
        savePengisianSyncState(nextState);
        return { ok: true, changed: true, state: nextState };
      }

      const buffer = await res.arrayBuffer();
      if (buffer.byteLength < 100) {
        throw new Error('Fail Google Sheet kosong atau tidak lengkap.');
      }

      const headBytes = new Uint8Array(buffer.slice(0, 64));
      const headAscii = String.fromCharCode(...headBytes).toLowerCase();
      if (headAscii.includes('<!doctype') || headAscii.includes('<html')) {
        throw new Error(
          'Pautan memulangkan halaman HTML. Pastikan perkongsian Google Sheet ditetapkan kepada "Anyone with the link" (Viewer).'
        );
      }

      const contentHash = hashArrayBuffer(buffer);
      if (contentHash === prevState.contentHash && !options?.forceApply) {
        const unchanged: PengisianSyncState = {
          ...prevState,
          status: 'synced',
          lastSyncedAt: nowIso,
          errorMessage: null,
        };
        savePengisianSyncState(unchanged);
        return { ok: true, changed: false, state: unchanged };
      }

      const parsed = parsePengisianWorkbook(buffer);
      if (parsed.tasks.length === 0) {
        throw new Error(
          'Tiada rekod tugasan ditemui. Pastikan helaian mempunyai lajur Perkara / Fasa dan Tarikh Akhir.'
        );
      }

      saveEditableSlice(PENGISIAN_SLICE_KEY, parsed.tasks, { skipHubPush: true });
      const nextState: PengisianSyncState = {
        status: 'synced',
        lastSyncedAt: nowIso,
        contentHash,
        sheetsSynced: parsed.sheetCount,
        tasksSynced: parsed.tasks.length,
        errorMessage: null,
      };
      savePengisianSyncState(nextState);
      return { ok: true, changed: true, state: nextState };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal menyegerak Google Sheet.';
      const errState: PengisianSyncState = {
        ...prevState,
        status: 'error',
        errorMessage: msg,
      };
      savePengisianSyncState(errState);
      return { ok: false, changed: false, state: errState };
    } finally {
      inFlightSync = null;
    }
  };

  inFlightSync = run();
  return inFlightSync;
}

export function usePengisianSync(): {
  config: PengisianSyncConfig;
  state: PengisianSyncState;
} {
  const [config, setConfig] = useState<PengisianSyncConfig>(() => loadPengisianSyncConfig());
  const [state, setState] = useState<PengisianSyncState>(() => loadPengisianSyncState());

  useEffect(() => {
    const refresh = () => {
      setConfig(loadPengisianSyncConfig());
      setState(loadPengisianSyncState());
    };
    window.addEventListener(PENGISIAN_SYNC_EVENT, refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener(PENGISIAN_SYNC_EVENT, refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);

  return { config, state };
}
