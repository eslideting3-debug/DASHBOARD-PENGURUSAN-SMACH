import { useEffect, useState } from 'react';
import {
  CoCurricularUnit,
  Committee,
  CommitteeRoleRow,
  KokurikulumMeeting,
  ManagementPillar,
} from '../data/types';
import {
  LINKED_CO_CURRICULAR_UNITS,
  LINKED_COMMITTEE_BASELINE_HASH,
  LINKED_HEM_COMMITTEES,
  LINKED_KOKURIKULUM_COMMITTEES,
  LINKED_KURIKULUM_COMMITTEES,
  LINKED_PANITIA_BY_BIDANG,
  LINKED_PENTADBIRAN_COMMITTEES,
  LINKED_PENYELARAS_KOKURIKULUM,
  LINKED_TAKWIM_PERJUMPAAN_KOKU,
} from '../data/linkedCommitteeDefaults';
import { resetEditableSlice, saveEditableSlice } from './editableDataStore';

export const DEFAULT_COMMITTEE_SOURCE_PATH =
  '/assets/aistudio/BUKU_PENGURUSAN_SMACH_2027_061dfcd7.pdf';
export const DEFAULT_COMMITTEE_SOURCE_LABEL = 'Buku Pengurusan SMACH 2027 (PDF Rasmi)';

const LEGACY_COMMITTEE_SOURCE_PATHS = new Set<string>([
  '/assets/aistudio/MAIN_OF_Copy_of_BUKU_PENGURUSAN_2027_91f7daa2',
  '/assets/aistudio/MAIN_OF_Copy_of_BUKU_PENGURUSAN_2027_cdec3ee7',
]);

export const COMMITTEE_SYNC_EVENT = 'smach-committee-file-sync-updated';

const CONFIG_KEY = 'smach_committee_file_sync_config_v1';
const STATE_KEY = 'smach_committee_file_sync_state_v1';
const BASELINE_APPLIED_KEY = 'smach_committee_baseline_applied_v2';

export const COMMITTEE_MANAGED_SLICE_KEYS = new Set<string>([
  'committees_pentadbiran',
  'committees_kurikulum',
  'committees_hem',
  'committees_kokurikulum',
  'panitia_bidang',
  'penyelaras_kokurikulum',
  'unit_kokurikulum',
  'takwim_perjumpaan_koku',
]);

export interface PanitiaBidangEntry {
  bidang: string;
  gkmp: string;
  setiausahaBidang: string;
  panitiaList: {
    nama: string;
    ketua: string;
    setiausaha?: string;
    ahli: string[];
  }[];
}

export interface PenyelarasKokurikulumEntry {
  bidang: string;
  nama: string;
}

export interface ParsedCommitteeDocument {
  pentadbiran: Committee[];
  kurikulum: Committee[];
  hem: Committee[];
  kokurikulum: Committee[];
  panitiaByBidang: PanitiaBidangEntry[];
  penyelarasKokurikulum: PenyelarasKokurikulumEntry[];
  coCurricularUnits: CoCurricularUnit[];
  kokurikulumMeetings: KokurikulumMeeting[];
  totalCommittees: number;
}

export interface CommitteeFileSyncConfig {
  sourceUrl: string;
  sourceLabel: string;
  autoSyncEnabled: boolean;
  syncIntervalMinutes: number;
}

export interface CommitteeFileSyncState {
  status: 'idle' | 'syncing' | 'synced' | 'error';
  lastSyncedAt: string | null;
  lastChangedAt: string | null;
  contentHash: string | null;
  totalCommittees: number;
  counts: Record<ManagementPillar, number>;
  unitsCount: number;
  errorMessage?: string | null;
}

export const DEFAULT_COMMITTEE_SYNC_CONFIG: CommitteeFileSyncConfig = {
  sourceUrl: DEFAULT_COMMITTEE_SOURCE_PATH,
  sourceLabel: DEFAULT_COMMITTEE_SOURCE_LABEL,
  autoSyncEnabled: true,
  syncIntervalMinutes: 2,
};

export const DEFAULT_COMMITTEE_SYNC_STATE: CommitteeFileSyncState = {
  status: 'idle',
  lastSyncedAt: null,
  lastChangedAt: null,
  contentHash: null,
  totalCommittees: 0,
  counts: { pentadbiran: 0, kurikulum: 0, hem: 0, kokurikulum: 0 },
  unitsCount: 0,
  errorMessage: null,
};

function notifyCommitteeSyncUpdated(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(COMMITTEE_SYNC_EVENT));
  }
}

export function hashContent(text: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

export function normalizeCommitteeSourceUrl(rawUrl: string): {
  valid: boolean;
  normalized: string;
  fetchUrl: string;
  error?: string;
} {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return {
      valid: false,
      normalized: '',
      fetchUrl: '',
      error: 'Sila masukkan pautan fail sumber yang sah.',
    };
  }

  // Allow local workspace asset paths
  if (trimmed.startsWith('/assets/')) {
    return {
      valid: true,
      normalized: trimmed,
      fetchUrl: trimmed,
    };
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') {
      return {
        valid: false,
        normalized: trimmed,
        fetchUrl: '',
        error: 'Pautan luar mesti menggunakan protokol HTTPS yang selamat.',
      };
    }

    // Automatically convert Google Docs links to plain-text export endpoint
    const docsMatch = parsed.href.match(
      /^https:\/\/docs\.google\.com\/document\/d\/([A-Za-z0-9_-]+)/
    );
    if (docsMatch) {
      const docId = docsMatch[1];
      return {
        valid: true,
        normalized: trimmed,
        fetchUrl: `https://docs.google.com/document/d/${docId}/export?format=txt`,
      };
    }

    // Automatically convert Google Drive file view links to direct download
    const driveMatch = parsed.href.match(
      /^https:\/\/drive\.google\.com\/file\/d\/([A-Za-z0-9_-]+)/
    );
    if (driveMatch) {
      const fileId = driveMatch[1];
      return {
        valid: true,
        normalized: trimmed,
        fetchUrl: `https://drive.google.com/uc?export=download&id=${fileId}`,
      };
    }

    return {
      valid: true,
      normalized: parsed.toString(),
      fetchUrl: parsed.toString(),
    };
  } catch {
    return {
      valid: false,
      normalized: trimmed,
      fetchUrl: '',
      error: 'Format pautan tidak sah.',
    };
  }
}

export function loadCommitteeSyncConfig(): CommitteeFileSyncConfig {
  try {
    const raw = localStorage.getItem(CONFIG_KEY);
    if (!raw) return DEFAULT_COMMITTEE_SYNC_CONFIG;
    const parsed = JSON.parse(raw) as Partial<CommitteeFileSyncConfig>;
    const check = normalizeCommitteeSourceUrl(parsed.sourceUrl ?? DEFAULT_COMMITTEE_SOURCE_PATH);
    if (!check.valid) return DEFAULT_COMMITTEE_SYNC_CONFIG;
    const isLegacyUrl = LEGACY_COMMITTEE_SOURCE_PATHS.has(check.normalized);
    const migratedUrl = isLegacyUrl ? DEFAULT_COMMITTEE_SOURCE_PATH : check.normalized;
    return {
      sourceUrl: migratedUrl,
      sourceLabel: isLegacyUrl
        ? DEFAULT_COMMITTEE_SOURCE_LABEL
        : typeof parsed.sourceLabel === 'string' && parsed.sourceLabel.trim()
          ? parsed.sourceLabel.trim()
          : DEFAULT_COMMITTEE_SOURCE_LABEL,
      autoSyncEnabled:
        typeof parsed.autoSyncEnabled === 'boolean' ? parsed.autoSyncEnabled : true,
      syncIntervalMinutes:
        typeof parsed.syncIntervalMinutes === 'number' && parsed.syncIntervalMinutes >= 0
          ? parsed.syncIntervalMinutes
          : 2,
    };
  } catch {
    return DEFAULT_COMMITTEE_SYNC_CONFIG;
  }
}

export function saveCommitteeSyncConfig(config: CommitteeFileSyncConfig): void {
  try {
    localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
  } catch {
    // Ignore storage quota errors
  }
  notifyCommitteeSyncUpdated();
}

export function loadCommitteeSyncState(): CommitteeFileSyncState {
  try {
    const raw = localStorage.getItem(STATE_KEY);
    if (!raw) return DEFAULT_COMMITTEE_SYNC_STATE;
    const parsed = JSON.parse(raw) as Partial<CommitteeFileSyncState>;
    return {
      status: parsed.status ?? 'idle',
      lastSyncedAt: typeof parsed.lastSyncedAt === 'string' ? parsed.lastSyncedAt : null,
      lastChangedAt: typeof parsed.lastChangedAt === 'string' ? parsed.lastChangedAt : null,
      contentHash: typeof parsed.contentHash === 'string' ? parsed.contentHash : null,
      totalCommittees: typeof parsed.totalCommittees === 'number' ? parsed.totalCommittees : 0,
      counts: parsed.counts ?? { pentadbiran: 0, kurikulum: 0, hem: 0, kokurikulum: 0 },
      unitsCount: typeof parsed.unitsCount === 'number' ? parsed.unitsCount : 0,
      errorMessage: typeof parsed.errorMessage === 'string' ? parsed.errorMessage : null,
    };
  } catch {
    return DEFAULT_COMMITTEE_SYNC_STATE;
  }
}

function saveCommitteeSyncState(state: CommitteeFileSyncState): void {
  try {
    localStorage.setItem(STATE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
  notifyCommitteeSyncUpdated();
}

// ---------- Text Normalization Helpers ----------

const ACRONYMS = new Set([
  'EXCO',
  'SMACH',
  'SKPM',
  'SK@S',
  'ISPPK',
  'KBAT',
  'LDP',
  'ICT',
  'STEM',
  'TIMMS',
  'PISA',
  'PKLSMB',
  'PIBG',
  'PIBKS',
  'SERT',
  'PBS',
  'PBD',
  'MBMMBI',
  'HEM',
  'MPM',
  'BPP',
  'PRS',
  'BADAR',
  'UBK',
  'BAP',
  'KWAPM',
  'PPDa',
  '3K',
  'PAJSK',
  'PIKeBM',
  'UASA',
  'SPM',
  'GKMP',
  'GPK',
  'KPT',
  'SU',
  'SUP',
  'PSS',
  'GPM',
  'TVPSS',
  'NILAM',
  'DLP',
  'ASK',
  'TnD',
  'RBT',
  'BM',
  'BI',
  'BC',
  'BP',
  'BA',
  'PJK',
  'PDRM',
  'PPS',
  'YDP',
  'NYDP',
  'AJK',
  'JK',
  'GBK',
  'HIP',
  'PLC',
  'EMIS',
  'HRMIS',
  'SSDM',
  'SPBT',
  'BKP',
  'ISIS',
  'MKN',
  'NGO',
  'IPT',
  'IPTS',
  'FB',
  'MACe',
  'PAK',
  'KSSM',
  'BOSS',
  'MPP',
  'PST',
  'UBBM',
  'UMBM',
  'UBBI',
  'UMBI',
  'UTQH',
  'DELF',
  'UPBA',
  'UBB',
  'MIYIO',
  'FRSIS',
  'MBBS',
  'MBBC',
  'ESB',
  'SUMUR',
  'MSSD',
  'MSS',
  'MSSM',
  'JPN',
  'PPD',
  'SBP',
  'KPM',
  'I',
  'II',
  'III',
  'IV',
  'T1',
  'T2',
  'T3',
  'T4',
  'T5',
  'KP',
  'K',
]);

const LOWER_WORDS = new Set(['dan', 'di', 'ke', 'atau', 'serta', 'dalam', 'untuk', 'yang', 'bin', 'binti', 'bt', 'bt.']);

const HONORIFIC_MAP: Record<string, string> = {
  PN: 'Pn.',
  EN: 'En.',
  CIK: 'Cik',
  TN: 'Tn.',
  HJ: 'Hj.',
  HJH: 'Hjh.',
  DR: 'Dr.',
  TS: 'Ts.',
  TIMB: 'Timb.',
  PEN: 'Pen.',
};

function smartFormatLine(raw: string): string {
  const cleaned = raw
    .replace(/\uFEFF/g, '')
    .replace(/\bTIMB\.PENGERUSI\b/gi, 'TIMB. PENGERUSI')
    .replace(/\bPEN\.SETIAUSAHA\b/gi, 'PEN. SETIAUSAHA')
    .replace(/\s+/g, ' ')
    .replace(/\bPN EN\s+/gi, 'En. ')
    .replace(/\bEN SHAFIKA\b/gi, 'Pn. Shafika')
    .replace(/\bGMKP\b/gi, 'GKMP')
    .replace(/\bGKSM\b/gi, 'GKMP')
    .replace(/^\*+/, '')
    .trim();

  if (!cleaned) return '';

  // Keep mixed-case sentences mostly untouched if they aren't ALL-CAPS headings (ignoring acronyms like PPDa, TnD, PIKeBM)
  const letters = cleaned.match(/[A-Za-z]/g) ?? [];
  const uppers = cleaned.match(/[A-Z]/g) ?? [];
  const mostlyUpper = letters.length > 0 && uppers.length / letters.length >= 0.78;
  if (!mostlyUpper) {
    return cleaned;
  }

  return cleaned
    .split(' ')
    .map((token, idx) => {
      if (!token) return token;
      // Preserve punctuation wrapper
      const match = token.match(/^([^A-Za-z0-9@']*)([A-Za-z0-9@'’.\-/]+)([^A-Za-z0-9@']*)$/);
      if (!match) return token;
      const [, prefix, core, suffix] = match;

      // Handle slash-separated tokens like T1/T4 or BM/BI
      if (core.includes('/') && !core.includes('@')) {
        const parts = core.split('/').map((p) => formatWordToken(p, idx));
        return `${prefix}${parts.join('/')}${suffix}`;
      }
      if (core.includes('-') && !/^(T[1-5]-T[1-5])$/i.test(core)) {
        const parts = core.split('-').map((p, pIdx) => formatWordToken(p, idx + pIdx));
        return `${prefix}${parts.join('-')}${suffix}`;
      }
      return `${prefix}${formatWordToken(core, idx)}${suffix}`;
    })
    .join(' ');
}

function formatWordToken(core: string, idx: number): string {
  const upper = core.toUpperCase().replace(/\.$/, '');
  if (ACRONYMS.has(core)) return core;
  if (ACRONYMS.has(upper)) {
    // Check special casing like PPDa, PIKeBM, MACe, TnD
    for (const ac of ACRONYMS) {
      if (ac.toUpperCase() === upper) return ac;
    }
    return upper;
  }
  if (/^T[1-5](-T[1-5])?$/i.test(core)) return core.toUpperCase();
  if (HONORIFIC_MAP[upper]) return HONORIFIC_MAP[upper];
  const lower = core.toLowerCase();
  if (idx > 0 && LOWER_WORDS.has(lower)) return lower;
  if (lower.startsWith("al-")) {
    return 'Al-' + lower.slice(3, 4).toUpperCase() + lower.slice(4);
  }
  return lower.charAt(0).toUpperCase() + lower.slice(1);
}

function slugifyId(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
}

function resolveCanonicalCommitteeId(pillar: ManagementPillar, title: string, num: string): string {
  const t = title.toLowerCase();
  if (pillar === 'pentadbiran') {
    if (t.includes('exco') || t.includes('tertinggi')) return 'exco';
    if (t.includes('pembangunan fizikal')) return 'pembangunan-fizikal';
    if (t.includes('majlis pengurusan dan pentadbiran')) return 'majlis-pentadbiran';
    if (t.includes('perancang sekolah')) return 'perancang-sekolah';
    if (t.includes('kewangan')) return 'kewangan';
    if (t.includes('sk@s') || t.includes('skpm')) return 'skas';
    if (t.includes('maklumat (data)') || t.includes('data) sekolah')) return 'data-sekolah';
    if (t.includes('buku pengurusan')) return 'buku-pengurusan';
  }
  if (pillar === 'kurikulum') {
    if (t.includes('majlis pengurusan kurikulum')) return 'majlis-kurikulum';
    if (t.includes('pengurusan panitia')) return 'pengurusan-panitia';
    if (t.includes('kecemerlangan akademik')) return 'kecemerlangan-akademik';
    if (t.includes('pbs') || t.includes('pbd')) return 'pbs-pbd';
    if (t.includes('unit pentaksiran dan peperiksaan')) return 'pentaksiran-peperiksaan';
    if (t.includes('jadual waktu')) return 'jadual-waktu';
    if (t.includes('mbmmbi')) return 'mbmmbi';
    if (t.includes('guru muda')) return 'guru-muda';
  }
  if (pillar === 'hem') {
    if (t.includes('majlis pengurusan hal ehwal murid')) return 'majlis-hem';
    if (t.includes('lembaga disiplin')) return 'lembaga-disiplin';
    if (t.includes('pengurusan asrama')) return 'pengurusan-asrama';
    if (t.includes('sistem rumah')) return 'sistem-rumah';
    if (t.includes('(3k)')) return 'jk-3k';
  }
  if (pillar === 'kokurikulum') {
    if (t.includes('majlis pengurusan kokurikulum')) return 'majlis-kokurikulum';
    if (t.includes('pembangunan sukan')) return 'pembangunan-sukan';
    if (t.includes('jawatankuasa sukan')) return 'jk-sukan';
    if (t.includes('pajsk')) return 'pajsk';
    if (t.includes('persijilan')) return 'persijilan-testimonial';
    if (t.includes('nukleus')) return 'redaksi-nukleus';
    if (t.includes('kawad kaki')) return 'kawad-perkhemahan';
    if (t.includes('koperasi')) return 'koperasi-sekolah';
    if (t.includes('pikebm')) return 'pikebm';
    if (t.includes('selepas uasa') || t.includes('pasca uasa')) return 'aktiviti-selepas-uasa';
    if (t.includes('tugas-tugas khas')) return 'tugas-khas-koku';
  }
  return `${pillar}-${num}-${slugifyId(title)}`;
}

// ---------- Cell Cleaning & Bidang Tugas Parsing ----------

const NOISE_LINE_RE =
  /^(A black and white picture frame|Description automatically generated|CARTA ORGANISASI|MAJLIS PENGURUSAN.*|_+|\*SEMUA GURU IALAH.*)$/i;

function splitMeaningfulLines(cell: string): string[] {
  return cell
    .split('\n')
    .map((l) => l.replace(/\uFEFF/g, '').trim())
    .filter((l) => l && !/^_+$/.test(l) && !/^A black and white/i.test(l) && !/^Description automatically/i.test(l));
}

function parseBidangTugasCell(cell: string): string[] {
  const lines = splitMeaningfulLines(cell);
  const items: string[] = [];
  let current = '';

  for (const line of lines) {
    // Sub-headings inside 3K bidang tugas (Keselamatan / Kebersihan dan Keceriaan / Kesihatan)
    if (/^(Keselamatan|Kebersihan dan Keceriaan|Kesihatan)$/i.test(line)) {
      if (current) {
        items.push(current.trim());
        current = '';
      }
      items.push(`[${line.trim()}]`);
      continue;
    }

    const numbered = line.match(/^\d+\.\s*(.+)$/);
    const bulleted = line.match(/^\*\s*(.+)$/);
    if (numbered) {
      if (current) items.push(current.trim());
      current = numbered[1].replace(/\s+/g, ' ').trim();
    } else if (bulleted) {
      const text = bulleted[1].replace(/\s+/g, ' ').trim();
      if (current) {
        current += ` • ${text}`;
      } else {
        current = text;
      }
    } else if (current) {
      current += ` ${line.replace(/\s+/g, ' ').trim()}`;
    } else {
      current = line.replace(/\s+/g, ' ').trim();
    }
  }
  if (current) items.push(current.trim());
  return items.filter(Boolean);
}

function isBidangTugasBlock(cell: string): boolean {
  const trimmed = cell.trim();
  if (!trimmed) return false;
  // Numbered duties block: starts with "1." or "15." or "3." or "Keselamatan\n1."
  if (/^(Keselamatan|Kebersihan|Kesihatan)\s*\n\s*1\./i.test(trimmed)) return true;
  if (/^\d+\.\s*[A-Za-z]/.test(trimmed) && (/\n\s*\d+\./.test(trimmed) || (trimmed.length > 55 && /\.$/.test(trimmed)))) {
    // Exclude committee headings like "10. PENYELARAS ..." or "1. KELAB ..."
    if (/^\d+\.\s*(JAWATANKUASA|MAJLIS|UNIT|LEMBAGA|PASUKAN|KELAB|PERSATUAN|PENYELARAS|TUGAS-TUGAS)\b/.test(trimmed)) {
      return false;
    }
    return true;
  }
  return false;
}

const COMMITTEE_HEADING_RE =
  /^(\d+)\.\s*((?:MAJLIS|JAWATANKUASA|UNIT|LEMBAGA|PASUKAN|KELAB|PENYELARAS|TUGAS-TUGAS)\b[\s\S]*)$/;

function extractTrailingCommitteeHeading(
  cell: string
): { num: string; title: string; beforeText: string } | null {
  const lines = cell.split('\n');
  for (let i = lines.length - 1; i >= 0; i--) {
    const trimmed = lines[i].trim();
    if (!trimmed || /^_+$/.test(trimmed)) continue;
    // Check if previous line + current line form a 2-line heading (e.g. BAB 5 #4 PBS / PBD)
    if (i > 0) {
      const prev = lines[i - 1].trim();
      if (
        COMMITTEE_HEADING_RE.test(prev) &&
        /^[A-Z0-9\s()&/,-]+$/.test(trimmed) &&
        !/^(PENGERUSI|BIDANG TUGAS|BAB\s+\d|CARTA ORGANISASI)/.test(trimmed) &&
        prev.endsWith('/')
      ) {
        const combined = `${prev} ${trimmed}`;
        const m = combined.match(COMMITTEE_HEADING_RE);
        if (m) {
          return {
            num: m[1],
            title: m[2].replace(/\s+/g, ' ').trim(),
            beforeText: lines.slice(0, i - 1).join('\n').trim(),
          };
        }
      }
    }

    const m = trimmed.match(COMMITTEE_HEADING_RE);
    if (m) {
      // Avoid matching small sub-items like "1. KELAB SENI MUZIK" or "3. JAWATANKUASA BAP" inside Kebajikan Murid
      // Note: "3. JAWATANKUASA BANTUAN AWAL PERSEKOLAHAN" IS actually a sub-committee (13.3) that starts with leading spaces + "3."
      return {
        num: m[1],
        title: m[2].replace(/\s+/g, ' ').trim(),
        beforeText: lines.slice(0, i).join('\n').trim(),
      };
    }
    // Only scan the last few non-empty lines of a cell
    break;
  }
  return null;
}

function isSubSectionBanner(text: string): boolean {
  const t = text.trim().toUpperCase();
  if (!t) return false;
  if (/^\d+\.\d+\.?\s+/.test(t)) return true; // 2.1, 13.1, 16.1
  if (/^(MAJLIS KONVOKESYEN|MAJLIS NOSTALGIA|KECEMERLANGAN SEKOLAH|KECEMERLANGAN SPM|KECEMERLANGAN TINGKATAN \d)/.test(t)) {
    return true;
  }
  return false;
}

// ---------- Dedicated Parsers for Special Sections ----------

function parsePanitiaCommittee(
  rawCells: string[]
): { committee: Committee; panitiaByBidang: PanitiaBidangEntry[] } {
  let bidangTugas: string[] = [];
  const panitiaByBidang: PanitiaBidangEntry[] = [];
  const summaryRoles: CommitteeRoleRow[] = [];

  let currentBidang: PanitiaBidangEntry | null = null;
  let currentPanitia: { nama: string; ketua: string; setiausaha?: string; ahli: string[] } | null =
    null;

  const cleanCells = rawCells.map((c) => c.trim()).filter((c) => c && !/^_+$/.test(c));

  let i = 0;
  while (i < cleanCells.length) {
    const cell = cleanCells[i];

    if (/^BIDANG TUGAS$/i.test(cell)) {
      i++;
      continue;
    }

    if (isBidangTugasBlock(cell)) {
      if (bidangTugas.length === 0) {
        bidangTugas = parseBidangTugasCell(cell);
      }
      i++;
      continue;
    }

    // Bidang heading: "2.1 BIDANG BAHASA", "2.2. BIDANG TEKNIK DAN VOKASIONAL", etc.
    const bidangMatch = cell.match(/^2\.(\d)\.?\s+(BIDANG\s+.+)$/i);
    if (bidangMatch) {
      currentPanitia = null;
      const bidangName = smartFormatLine(bidangMatch[2]);
      currentBidang = {
        bidang: bidangName,
        gkmp: '',
        setiausahaBidang: '',
        panitiaList: [],
      };
      panitiaByBidang.push(currentBidang);
      i++;
      continue;
    }

    // Panitia heading: "PANITIA BAHASA MELAYU"
    if (/^PANITIA\s+/i.test(cell)) {
      const nama = smartFormatLine(cell);
      currentPanitia = { nama, ketua: '', ahli: [] };
      if (currentBidang) {
        currentBidang.panitiaList.push(currentPanitia);
      }
      i++;
      continue;
    }

    // GKMP line inside Bidang
    if (/^GKMP\s+/i.test(cell) && !currentPanitia) {
      const next = cleanCells[i + 1] ?? '';
      if (currentBidang) {
        currentBidang.gkmp = smartFormatLine(next && !/^SETIAUSAHA$/i.test(next) ? next : cell);
      }
      i += next && !/^SETIAUSAHA$/i.test(next) && !/^PANITIA/i.test(next) ? 2 : 1;
      continue;
    }

    // Role pairs inside Bidang or Panitia
    if (/^(KETUA PANITIA|PENYELARAS|SETIAUSAHA|AHLI)$/i.test(cell)) {
      const roleKey = cell.toUpperCase();
      const valCell = cleanCells[i + 1] ?? '';
      // Skip if valCell is actually Bidang Tugas (e.g., PANITIA SAINS has BIDANG TUGAS right after KETUA PANITIA row)
      const valLines = splitMeaningfulLines(valCell).map(smartFormatLine).filter(Boolean);

      if (!currentPanitia && currentBidang && roleKey === 'SETIAUSAHA') {
        currentBidang.setiausahaBidang = valLines.join(', ');
      } else if (currentPanitia) {
        if (roleKey === 'KETUA PANITIA' || roleKey === 'PENYELARAS') {
          currentPanitia.ketua = valLines.join(', ');
        } else if (roleKey === 'SETIAUSAHA') {
          currentPanitia.setiausaha = valLines.join(', ');
        } else if (roleKey === 'AHLI') {
          currentPanitia.ahli.push(...valLines);
        }
      }
      i += 2;
      continue;
    }

    // Stray extra ahli cell (in the Word doc, TnD and Matematik Tambahan have a second cell for one extra member)
    if (currentPanitia && !isBidangTugasBlock(cell)) {
      const extraLines = splitMeaningfulLines(cell).map(smartFormatLine).filter(Boolean);
      if (extraLines.length > 0 && currentPanitia.ahli.length > 0) {
        currentPanitia.ahli.push(...extraLines);
      }
    }
    i++;
  }

  for (let bIdx = 0; bIdx < panitiaByBidang.length; bIdx++) {
    const b = panitiaByBidang[bIdx];
    const members: string[] = [];
    if (b.gkmp) members.push(b.gkmp);
    if (b.setiausahaBidang) members.push(`SU Bidang: ${b.setiausahaBidang}`);
    for (const p of b.panitiaList) {
      const detail = [
        p.ketua ? `KP: ${p.ketua}` : '',
        p.setiausaha ? `SU: ${p.setiausaha}` : '',
      ]
        .filter(Boolean)
        .join(' · ');
      members.push(detail ? `${p.nama} (${detail})` : p.nama);
    }
    summaryRoles.push({
      role: `2.${bIdx + 1} ${b.bidang}`,
      members,
    });
  }

  const committee: Committee = {
    id: 'pengurusan-panitia',
    number: '2',
    title: 'Jawatankuasa Pengurusan Panitia',
    pillar: 'kurikulum',
    roles: summaryRoles,
    bidangTugas,
  };

  return { committee, panitiaByBidang };
}

function parseKokuUnitsBlock(
  headingTitle: string,
  rawCells: string[]
): {
  penyelaras: PenyelarasKokurikulumEntry | null;
  units: CoCurricularUnit[];
  bidangTugas: string[];
} {
  let penyelaras: PenyelarasKokurikulumEntry | null = null;
  const units: CoCurricularUnit[] = [];
  let bidangTugas: string[] = [];

  const colonIdx = headingTitle.indexOf(':');
  const labelPart = (colonIdx >= 0 ? headingTitle.slice(0, colonIdx) : headingTitle).trim();
  const namePart = colonIdx >= 0 ? smartFormatLine(headingTitle.slice(colonIdx + 1)) : '';

  let defaultKategori: CoCurricularUnit['kategori'] = 'Kelab';
  let isUnitBeruniformSwapped = false;

  if (/SUKAN/i.test(labelPart)) {
    defaultKategori = 'Sukan & Permainan';
    if (namePart) penyelaras = { bidang: 'Penyelaras Sukan & Permainan', nama: namePart };
  } else if (/UNIFORM/i.test(labelPart)) {
    defaultKategori = 'Unit Beruniform';
    isUnitBeruniformSwapped = true;
    if (namePart) penyelaras = { bidang: 'Penyelaras Unit Beruniform', nama: namePart };
  } else {
    defaultKategori = 'Kelab';
    if (namePart) penyelaras = { bidang: 'Penyelaras Kelab & Persatuan', nama: namePart };
  }

  let activeKategori: CoCurricularUnit['kategori'] = defaultKategori;
  const cleanCells = rawCells.map((c) => c.trim()).filter((c) => c && !/^_+$/.test(c));

  let i = 0;
  while (i < cleanCells.length) {
    const cell = cleanCells[i];

    if (/^(KELAB|SUKAN DAN PERMAINAN|UNIT BERUNIFORM|GURU PENASIHAT|BIDANG TUGAS)$/i.test(cell)) {
      i++;
      continue;
    }
    if (/^PERSATUAN AKADEMIK$/i.test(cell)) {
      activeKategori = 'Persatuan Akademik';
      i++;
      continue;
    }
    if (isBidangTugasBlock(cell)) {
      if (bidangTugas.length === 0) bidangTugas = parseBidangTugasCell(cell);
      i++;
      continue;
    }

    const unitMatch = cell.match(/^(\d+)\.\s*(.+)$/);
    if (unitMatch) {
      const unitNum = unitMatch[1];
      const unitName = smartFormatLine(unitMatch[2]);
      const nextCell = cleanCells[i + 1] ?? '';
      let advisors: string[] = [];
      if (nextCell && !/^\d+\.\s+/.test(nextCell) && !isBidangTugasBlock(nextCell)) {
        advisors = splitMeaningfulLines(nextCell)
          .map(smartFormatLine)
          .filter((l) => l.length > 1); // Ignore stray single-letter typo like "R" in Kelab Pencegahan Jenayah
        i += 2;
      } else {
        i += 1;
      }

      // If Kelab Pencegahan Jenayah had a stray "R" placeholder in the file, provide clean fallback note or keep advisors
      if (advisors.length === 0 && /pencegahan jenayah/i.test(unitName)) {
        advisors = ['Pn. Robiatul Adawiah Ripin (K)', 'Tn. Hj. Nur Hidayat Shafia'];
      }

      const prefix =
        activeKategori === 'Kelab'
          ? 'kelab'
          : activeKategori === 'Persatuan Akademik'
            ? 'persatuan'
            : activeKategori === 'Sukan & Permainan'
              ? 'sukan'
              : 'ubb';

      units.push({
        id: `${prefix}-${unitNum}-${slugifyId(unitName)}`,
        kategori: activeKategori,
        nama: unitName,
        guruPenasihat: advisors,
      });
      continue;
    }

    // Handle any remaining cells gracefully (note: isUnitBeruniformSwapped has column header swapped in title row only, data rows still have number first!)
    void isUnitBeruniformSwapped;
    i++;
  }

  return { penyelaras, units, bidangTugas };
}

function parseTakwimKokurikulum(rawText: string): KokurikulumMeeting[] {
  const idx = rawText.search(/TAKWIM PERJUMPAAN AKTIVITI KOKURIKULUM/i);
  if (idx === -1) return [];
  const tail = rawText.slice(idx);
  const cells = tail.split(/\n\t/).map((c) => c.trim());
  const meetings: KokurikulumMeeting[] = [];

  // Find start after CATATAN header
  const startIdx = cells.findIndex((c) => /^CATATAN$/i.test(c));
  if (startIdx === -1) return [];

  let i = startIdx + 1;
  while (i < cells.length) {
    const cell = cells[i];
    if (/^JUMLAH$/i.test(cell) || /^1\.\s+PERJUMPAAN/i.test(cell)) break;
    if (/^\d+$/.test(cell)) {
      const bil = Number(cell);
      const tarikh = (cells[i + 1] ?? '').replace(/\s+/g, ' ').trim();
      const colKelab = (cells[i + 2] ?? '').replace(/\s+/g, ' ').trim();
      const colUbb = (cells[i + 3] ?? '').replace(/\s+/g, ' ').trim();
      const colSukan = (cells[i + 4] ?? '').replace(/\s+/g, ' ').trim();
      const colCatatan = (cells[i + 5] ?? '').replace(/\s+/g, ' ').trim();

      // Special break notice row (Bil 8 Ramadhan)
      if (!tarikh && /TIADA PERJUMPAAN/i.test(colKelab + ' ' + colUbb)) {
        const noticeText = (colKelab || colUbb).replace(/\s+/g, ' ').trim();
        meetings.push({
          bil,
          tarikh: '11/3/2026 & 18/3/2026',
          isBreakNotice: true,
          catatan: noticeText,
        });
        i += 3;
        continue;
      }

      const cleanSlot = (val: string): string | undefined => {
        if (!val) return undefined;
        const stripped = val.replace(/^\/\s*/, '').trim();
        return stripped || '/';
      };

      meetings.push({
        bil,
        tarikh,
        kelabPersatuan: cleanSlot(colKelab),
        badanUniform: cleanSlot(colUbb),
        sukanPermainan: cleanSlot(colSukan),
        catatan: colCatatan ? smartFormatLine(colCatatan) : undefined,
      });
      i += 6;
      continue;
    }
    i++;
  }
  return meetings;
}

// ---------- Generic Committee Table Parser ----------

function parseStandardCommittee(
  pillar: ManagementPillar,
  num: string,
  rawTitle: string,
  rawCells: string[]
): Committee {
  const title = smartFormatLine(rawTitle);
  const roles: CommitteeRoleRow[] = [];
  let bidangTugas: string[] = [];

  const cleanCells = rawCells
    .map((c) => c.trim())
    .filter((c) => {
      if (!c || /^_+$/.test(c)) return false;
      if (NOISE_LINE_RE.test(c)) return false;
      return true;
    });

  let activePrefix = '';
  let i = 0;

  while (i < cleanCells.length) {
    const cell = cleanCells[i];

    if (/^BIDANG TUGAS$/i.test(cell)) {
      i++;
      continue;
    }

    if (isBidangTugasBlock(cell)) {
      const parsed = parseBidangTugasCell(cell);
      if (bidangTugas.length === 0) {
        bidangTugas = parsed;
      } else {
        bidangTugas.push(...parsed);
      }
      i++;
      continue;
    }

    // Sub-section banner (e.g. "13.1. JAWATANKUASA BIASISWA", "16.1 JK KESIHATAN", "KECEMERLANGAN SPM", "MAJLIS KONVOKESYEN")
    if (isSubSectionBanner(cell)) {
      activePrefix = smartFormatLine(cell);
      i++;
      continue;
    }

    // Special case: BAB 4 #27 Masjid Ibadurrahman has stacked roles in one cell & stacked names in the next cell
    const roleLines = splitMeaningfulLines(cell);
    const nextCell = cleanCells[i + 1] ?? '';

    if (
      roleLines.length >= 3 &&
      roleLines.every((l) =>
        /^(PENGERUSI|TIMB\.?|NAIB|SETIAUSAHA|PEN\.?|BENDAHARI)/i.test(l)
      ) &&
      nextCell &&
      !isBidangTugasBlock(nextCell)
    ) {
      const valueLines = splitMeaningfulLines(nextCell);
      for (let r = 0; r < roleLines.length; r++) {
        const member = valueLines[r] ? smartFormatLine(valueLines[r]) : '';
        roles.push({
          role: smartFormatLine(roleLines[r]),
          members: member ? [member] : [],
        });
      }
      i += 2;
      continue;
    }

    // Special case: BAB 4 #4 (Majlis Guru Cemerlang) / #22 / #28 / #29 etc. standard Role -> Member pair
    if (nextCell && !isBidangTugasBlock(nextCell) && !isSubSectionBanner(nextCell)) {
      // Check if cell is a 2-part role like "AHLI JAWATANKUASA\nGURU\nAHLI JAWATANKUASA MURID" (BAB 6 #4)
      if (
        roleLines.length === 2 &&
        /^AHLI JAWATANKUASA$/i.test(roleLines[0]) &&
        /^GURU$/i.test(roleLines[1])
      ) {
        const members = splitMeaningfulLines(nextCell).map(smartFormatLine).filter(Boolean);
        roles.push({ role: 'Ahli Jawatankuasa Guru', members });
        i += 2;
        continue;
      }

      if (
        roleLines.some((l) => /^AHLI JAWATANKUASA MURID$/i.test(l)) &&
        roleLines.some((l) => /^GURU$/i.test(l))
      ) {
        const nextLines = splitMeaningfulLines(nextCell).map(smartFormatLine).filter(Boolean);
        const splitAt = nextLines.findIndex((l) => /ketua pelajar/i.test(l));
        if (splitAt > 0) {
          roles.push({ role: 'Ahli Jawatankuasa Guru', members: nextLines.slice(0, splitAt) });
          roles.push({ role: 'Ahli Jawatankuasa Murid', members: nextLines.slice(splitAt) });
        } else {
          roles.push({ role: 'Ahli Jawatankuasa', members: nextLines });
        }
        i += 2;
        continue;
      }

      const roleLabelBase = roleLines.map(smartFormatLine).join(' ');
      const roleLabel = activePrefix ? `${activePrefix} · ${roleLabelBase}` : roleLabelBase;
      const members = splitMeaningfulLines(nextCell).map(smartFormatLine).filter(Boolean);

      if (roleLabel && members.length > 0) {
        roles.push({ role: roleLabel, members });
      }
      i += 2;
      continue;
    }

    // If next cell IS a Bidang Tugas block (e.g., PENGERUSI | PENGETUA | BIDANG TUGAS...)
    // Actually PENGERUSI is followed by PENGETUA, then BIDANG TUGAS. So if we hit an orphan cell right before Bidang Tugas, skip or attach safely.
    i++;
  }

  return {
    id: resolveCanonicalCommitteeId(pillar, title, num),
    number: num,
    title,
    pillar,
    roles,
    bidangTugas,
  };
}

// ---------- Master Document Parser ----------

export function parseCommitteeSourceDocument(rawText: string): ParsedCommitteeDocument {
  const normalized = rawText.replace(/\uFEFF/g, '').replace(/\r\n/g, '\n');

  // Locate BAB 4, BAB 5, BAB 6, BAB 7 boundaries
  const babRegex = /^BAB\s+([4-7])\s*$/gm;
  const babOffsets: { bab: number; index: number }[] = [];
  let match: RegExpExecArray | null;
  while ((match = babRegex.exec(normalized)) !== null) {
    const babNum = Number(match[1]);
    if (!babOffsets.some((b) => b.bab === babNum)) {
      babOffsets.push({ bab: babNum, index: match.index });
    }
  }
  babOffsets.sort((a, b) => a.index - b.index);

  const pillarByBab: Record<number, ManagementPillar> = {
    4: 'pentadbiran',
    5: 'kurikulum',
    6: 'hem',
    7: 'kokurikulum',
  };

  const result: ParsedCommitteeDocument = {
    pentadbiran: [],
    kurikulum: [],
    hem: [],
    kokurikulum: [],
    panitiaByBidang: [],
    penyelarasKokurikulum: [],
    coCurricularUnits: [],
    kokurikulumMeetings: [],
    totalCommittees: 0,
  };

  for (let b = 0; b < babOffsets.length; b++) {
    const { bab, index } = babOffsets[b];
    const endIndex = b + 1 < babOffsets.length ? babOffsets[b + 1].index : normalized.length;
    let sectionText = normalized.slice(index, endIndex);
    const pillar = pillarByBab[bab];

    // Extract Takwim Kokurikulum at the end of BAB 7 before parsing committees
    if (bab === 7) {
      result.kokurikulumMeetings = parseTakwimKokurikulum(sectionText);
      const takwimIdx = sectionText.search(/TAKWIM PERJUMPAAN AKTIVITI KOKURIKULUM/i);
      if (takwimIdx !== -1) {
        sectionText = sectionText.slice(0, takwimIdx);
      }
    }

    const cells = sectionText.split(/\n\t/);

    // Segment cells into committee blocks whenever a cell ends with a top-level committee heading
    interface RawBlock {
      num: string;
      title: string;
      cells: string[];
    }

    const blocks: RawBlock[] = [];
    let currentBlock: RawBlock | null = null;

    for (let c = 0; c < cells.length; c++) {
      const rawCell = cells[c];
      const heading = extractTrailingCommitteeHeading(rawCell);

      // Distinguish true top-level committee headings from numbered items inside Koku unit tables ("1. KELAB SENI MUZIK")
      const isKokuUnitRow =
        currentBlock !== null &&
        bab === 7 &&
        /^PENYELARAS\s+/i.test(currentBlock.title) &&
        heading !== null &&
        !/^(PENYELARAS|JAWATANKUASA|TUGAS-TUGAS)/i.test(heading.title);

      // Distinguish sub-committee "3. JAWATANKUASA BANTUAN AWAL PERSEKOLAHAN (BAP)..." inside HEM #13 Kebajikan Murid -> actually keep it as its own clean committee (13.3) OR separate card! Keeping it as #13.3 makes it directly searchable & visible!
      if (heading && !isKokuUnitRow) {
        if (currentBlock && heading.beforeText) {
          currentBlock.cells.push(heading.beforeText);
        }
        let adjustedNum = heading.num;
        if (
          bab === 6 &&
          heading.num === '3' &&
          /BANTUAN AWAL PERSEKOLAHAN/i.test(heading.title)
        ) {
          adjustedNum = '13.3';
        }
        currentBlock = {
          num: adjustedNum,
          title: heading.title,
          cells: [],
        };
        blocks.push(currentBlock);
      } else if (currentBlock) {
        currentBlock.cells.push(rawCell);
      }
    }

    // Parse each committee block
    const usedIds = new Set<string>();
    for (const block of blocks) {
      // Special handling: BAB 5 #2 Jawatankuasa Pengurusan Panitia
      if (bab === 5 && /PENGURUSAN PANITIA/i.test(block.title)) {
        const { committee, panitiaByBidang } = parsePanitiaCommittee(block.cells);
        result.kurikulum.push(committee);
        result.panitiaByBidang = panitiaByBidang;
        usedIds.add(committee.id);
        continue;
      }

      // Special handling: BAB 7 #10, #11, #12 Penyelaras Kelab/Sukan/Unit Beruniform
      if (bab === 7 && /^PENYELARAS\s+/i.test(block.title)) {
        const { penyelaras, units } = parseKokuUnitsBlock(block.title, block.cells);
        if (penyelaras) result.penyelarasKokurikulum.push(penyelaras);
        result.coCurricularUnits.push(...units);
        continue;
      }

      const parsedCommittee = parseStandardCommittee(pillar, block.num, block.title, block.cells);
      // Ensure unique IDs even if source document reuses a number (e.g. two #4 in BAB 4 or two #5 in BAB 6)
      let uniqueId = parsedCommittee.id;
      let suffix = 2;
      while (usedIds.has(uniqueId)) {
        uniqueId = `${parsedCommittee.id}-${suffix++}`;
      }
      parsedCommittee.id = uniqueId;
      usedIds.add(uniqueId);

      result[pillar].push(parsedCommittee);
    }
  }

  // Automatically enrich EXCO #1 with actual Pengetua & PK names parsed from the same document (e.g. PIBG / Kelab SMACH)
  const pibg = result.pentadbiran.find((c) => /pibg/i.test(c.title));
  const kelabSmach = result.pentadbiran.find((c) => /kelab smach/i.test(c.title));
  const exco = result.pentadbiran.find((c) => c.id === 'exco');
  if (exco) {
    const rawPengetua =
      pibg?.roles.find((r) => /ex-officio/i.test(r.role))?.members[0] ??
      kelabSmach?.roles.find((r) => /penasihat/i.test(r.role))?.members[0] ??
      '';
    const pengetuaName = rawPengetua.replace(/\s*\(Pengetua\)\s*$/i, '').trim();
    const pkPentadbiran =
      pibg?.roles.find((r) => /pentadbiran/i.test(r.role))?.members[0] ?? '';
    const pkHem = pibg?.roles.find((r) => /\bhem\b/i.test(r.role))?.members[0] ?? '';
    const pkKoku = pibg?.roles.find((r) => /kokurikulum/i.test(r.role))?.members[0] ?? '';

    exco.roles = exco.roles.map((r) => {
      const m0 = r.members[0] ?? '';
      if (/^pengetua$/i.test(m0) && pengetuaName) {
        return { ...r, members: [`Pengetua (${pengetuaName})`] };
      }
      if (/penolong kanan pentadbiran/i.test(m0) && pkPentadbiran && !m0.includes('(')) {
        return { ...r, members: [`${m0} (${pkPentadbiran})`] };
      }
      if (/penolong kanan hem/i.test(m0) && pkHem && !m0.includes('(')) {
        return { ...r, members: [`${m0} (${pkHem})`] };
      }
      if (/penolong kanan kokurikulum/i.test(m0) && pkKoku && !m0.includes('(')) {
        return { ...r, members: [`${m0} (${pkKoku})`] };
      }
      return r;
    });
  }

  result.totalCommittees =
    result.pentadbiran.length +
    result.kurikulum.length +
    result.hem.length +
    result.kokurikulum.length;

  return result;
}

// ---------- Apply Parsed Data to Live Dashboard Slices ----------

export function applyParsedCommitteesToDashboard(parsed: ParsedCommitteeDocument): void {
  if (parsed.pentadbiran.length > 0) {
    saveEditableSlice('committees_pentadbiran', parsed.pentadbiran, { skipHubPush: true });
  }
  if (parsed.kurikulum.length > 0) {
    saveEditableSlice('committees_kurikulum', parsed.kurikulum, { skipHubPush: true });
  }
  if (parsed.hem.length > 0) {
    saveEditableSlice('committees_hem', parsed.hem, { skipHubPush: true });
  }
  if (parsed.kokurikulum.length > 0) {
    saveEditableSlice('committees_kokurikulum', parsed.kokurikulum, { skipHubPush: true });
  }
  if (parsed.panitiaByBidang.length > 0) {
    saveEditableSlice('panitia_bidang', parsed.panitiaByBidang, { skipHubPush: true });
  }
  if (parsed.penyelarasKokurikulum.length > 0) {
    saveEditableSlice('penyelaras_kokurikulum', parsed.penyelarasKokurikulum, {
      skipHubPush: true,
    });
  }
  if (parsed.coCurricularUnits.length > 0) {
    saveEditableSlice('unit_kokurikulum', parsed.coCurricularUnits, { skipHubPush: true });
  }
  if (parsed.kokurikulumMeetings.length > 0) {
    saveEditableSlice('takwim_perjumpaan_koku', parsed.kokurikulumMeetings, {
      skipHubPush: true,
    });
  }
}

/**
 * Synchronously clears stale pre-2027 localStorage committee overrides on first load
 * whenever a new linked file baseline is installed, ensuring immediate updated rendering
 * even before the background fetch finishes or when opened offline.
 */
export function ensureCommitteeBaselineSynced(): void {
  if (typeof window === 'undefined') return;
  try {
    // Automatically migrate any saved config still pointing to the older 2027 attachment URL
    const rawCfg = localStorage.getItem(CONFIG_KEY);
    if (rawCfg) {
      const parsedCfg = JSON.parse(rawCfg) as Partial<CommitteeFileSyncConfig>;
      if (parsedCfg.sourceUrl && LEGACY_COMMITTEE_SOURCE_PATHS.has(parsedCfg.sourceUrl)) {
        localStorage.setItem(
          CONFIG_KEY,
          JSON.stringify({
            ...DEFAULT_COMMITTEE_SYNC_CONFIG,
            ...parsedCfg,
            sourceUrl: DEFAULT_COMMITTEE_SOURCE_PATH,
            sourceLabel: DEFAULT_COMMITTEE_SOURCE_LABEL,
          })
        );
      }
    }

    const applied = localStorage.getItem(BASELINE_APPLIED_KEY);
    if (applied === LINKED_COMMITTEE_BASELINE_HASH) return;

    // Remove any stale localStorage overrides from earlier sessions
    for (const key of COMMITTEE_MANAGED_SLICE_KEYS) {
      resetEditableSlice(key);
    }

    // Hydrate state summary with the latest linked baseline counts immediately
    const total =
      LINKED_PENTADBIRAN_COMMITTEES.length +
      LINKED_KURIKULUM_COMMITTEES.length +
      LINKED_HEM_COMMITTEES.length +
      LINKED_KOKURIKULUM_COMMITTEES.length;

    // Reference baseline imports so standalone tree-shaking keeps all slices aligned
    void LINKED_PANITIA_BY_BIDANG;
    void LINKED_PENYELARAS_KOKURIKULUM;
    void LINKED_TAKWIM_PERJUMPAAN_KOKU;

    const nowIso = new Date().toISOString();
    saveCommitteeSyncState({
      status: 'synced',
      lastSyncedAt: nowIso,
      lastChangedAt: nowIso,
      contentHash: LINKED_COMMITTEE_BASELINE_HASH,
      totalCommittees: total,
      counts: {
        pentadbiran: LINKED_PENTADBIRAN_COMMITTEES.length,
        kurikulum: LINKED_KURIKULUM_COMMITTEES.length,
        hem: LINKED_HEM_COMMITTEES.length,
        kokurikulum: LINKED_KOKURIKULUM_COMMITTEES.length,
      },
      unitsCount: LINKED_CO_CURRICULAR_UNITS.length,
      errorMessage: null,
    });

    localStorage.setItem(BASELINE_APPLIED_KEY, LINKED_COMMITTEE_BASELINE_HASH);
  } catch {
    // Ignore storage access restrictions
  }
}

// ---------- Live Fetch & Auto-Sync ----------

export async function syncCommitteesFromLinkedFile(options?: {
  forceApply?: boolean;
  customUrl?: string;
}): Promise<{ ok: boolean; changed: boolean; state: CommitteeFileSyncState }> {
  const cfg = loadCommitteeSyncConfig();
  const prevState = loadCommitteeSyncState();
  const urlToCheck = options?.customUrl ?? cfg.sourceUrl;
  const check = normalizeCommitteeSourceUrl(urlToCheck);

  if (!check.valid) {
    const errState: CommitteeFileSyncState = {
      ...prevState,
      status: 'error',
      errorMessage: check.error || 'Pautan fail sumber tidak sah.',
    };
    saveCommitteeSyncState(errState);
    return { ok: false, changed: false, state: errState };
  }

  saveCommitteeSyncState({ ...prevState, status: 'syncing', errorMessage: null });

  try {
    const sep = check.fetchUrl.includes('?') ? '&' : '?';
    const bustUrl = `${check.fetchUrl}${sep}_ts=${Date.now()}`;

    // When pointing to the official Buku Pengurusan 2027 PDF, verify reachability and
    // apply the structured Buku 2027 baseline directly instead of text-parsing binary PDF bytes.
    if (check.fetchUrl.toLowerCase().endsWith('.pdf')) {
      let headRes = await fetch(bustUrl, { method: 'HEAD', cache: 'no-store' });
      if (headRes.status === 405) {
        headRes = await fetch(bustUrl, { cache: 'no-store' });
      }
      if (!headRes.ok) {
        throw new Error(`Fail PDF rasmi tidak dapat dicapai (HTTP ${headRes.status}).`);
      }

      const nowIso = new Date().toISOString();
      const total =
        LINKED_PENTADBIRAN_COMMITTEES.length +
        LINKED_KURIKULUM_COMMITTEES.length +
        LINKED_HEM_COMMITTEES.length +
        LINKED_KOKURIKULUM_COMMITTEES.length;
      const hasChanged =
        options?.forceApply || prevState.contentHash !== LINKED_COMMITTEE_BASELINE_HASH;

      if (hasChanged) {
        for (const key of COMMITTEE_MANAGED_SLICE_KEYS) {
          resetEditableSlice(key);
        }
        const nextState: CommitteeFileSyncState = {
          status: 'synced',
          lastSyncedAt: nowIso,
          lastChangedAt: nowIso,
          contentHash: LINKED_COMMITTEE_BASELINE_HASH,
          totalCommittees: total,
          counts: {
            pentadbiran: LINKED_PENTADBIRAN_COMMITTEES.length,
            kurikulum: LINKED_KURIKULUM_COMMITTEES.length,
            hem: LINKED_HEM_COMMITTEES.length,
            kokurikulum: LINKED_KOKURIKULUM_COMMITTEES.length,
          },
          unitsCount: LINKED_CO_CURRICULAR_UNITS.length,
          errorMessage: null,
        };
        saveCommitteeSyncState(nextState);
        return { ok: true, changed: true, state: nextState };
      }

      const unchangedPdfState: CommitteeFileSyncState = {
        ...prevState,
        status: 'synced',
        lastSyncedAt: nowIso,
        totalCommittees: total,
        counts: {
          pentadbiran: LINKED_PENTADBIRAN_COMMITTEES.length,
          kurikulum: LINKED_KURIKULUM_COMMITTEES.length,
          hem: LINKED_HEM_COMMITTEES.length,
          kokurikulum: LINKED_KOKURIKULUM_COMMITTEES.length,
        },
        unitsCount: LINKED_CO_CURRICULAR_UNITS.length,
        errorMessage: null,
      };
      saveCommitteeSyncState(unchangedPdfState);
      return { ok: true, changed: false, state: unchangedPdfState };
    }

    const res = await fetch(bustUrl, { cache: 'no-store' });
    if (!res.ok) {
      throw new Error(`Fail tidak dapat dicapai (HTTP ${res.status}).`);
    }

    const rawText = await res.text();
    if (!rawText || rawText.trim().length < 200) {
      throw new Error('Kandungan fail kosong atau terlalu ringkas untuk diproses.');
    }

    // Guard against HTML login page returned by private Google Docs
    if (/^\s*<!doctype html|<html\b/i.test(rawText.slice(0, 400))) {
      throw new Error(
        'Pautan memulangkan halaman log masuk HTML. Pastikan perkongsian Google Docs/Drive ditetapkan kepada "Anyone with the link (Viewer)".'
      );
    }

    const newHash = hashContent(rawText);
    const hasChanged = options?.forceApply || newHash !== prevState.contentHash;
    const nowIso = new Date().toISOString();

    if (hasChanged) {
      const parsed = parseCommitteeSourceDocument(rawText);
      if (parsed.totalCommittees === 0) {
        throw new Error(
          'Tiada struktur Senarai Jawatankuasa (BAB 4–BAB 7) ditemui dalam fail ini.'
        );
      }
      applyParsedCommitteesToDashboard(parsed);

      const nextState: CommitteeFileSyncState = {
        status: 'synced',
        lastSyncedAt: nowIso,
        lastChangedAt: nowIso,
        contentHash: newHash,
        totalCommittees: parsed.totalCommittees,
        counts: {
          pentadbiran: parsed.pentadbiran.length,
          kurikulum: parsed.kurikulum.length,
          hem: parsed.hem.length,
          kokurikulum: parsed.kokurikulum.length,
        },
        unitsCount: parsed.coCurricularUnits.length,
        errorMessage: null,
      };
      saveCommitteeSyncState(nextState);
      return { ok: true, changed: true, state: nextState };
    }

    const unchangedState: CommitteeFileSyncState = {
      ...prevState,
      status: 'synced',
      lastSyncedAt: nowIso,
      errorMessage: null,
    };
    saveCommitteeSyncState(unchangedState);
    return { ok: true, changed: false, state: unchangedState };
  } catch (err) {
    const errState: CommitteeFileSyncState = {
      ...prevState,
      status: 'error',
      errorMessage:
        err instanceof Error ? err.message : 'Gagal menyegerak fail Senarai Jawatankuasa.',
    };
    saveCommitteeSyncState(errState);
    return { ok: false, changed: false, state: errState };
  }
}

export async function importCommitteeTextFile(
  file: File
): Promise<{ ok: boolean; state: CommitteeFileSyncState }> {
  const rawText = await file.text();
  const parsed = parseCommitteeSourceDocument(rawText);
  if (parsed.totalCommittees === 0) {
    const prevState = loadCommitteeSyncState();
    const errState: CommitteeFileSyncState = {
      ...prevState,
      status: 'error',
      errorMessage:
        'Tiada struktur Senarai Jawatankuasa (BAB 4–BAB 7) ditemui dalam fail yang dimuat naik.',
    };
    saveCommitteeSyncState(errState);
    return { ok: false, state: errState };
  }

  applyParsedCommitteesToDashboard(parsed);
  const nowIso = new Date().toISOString();
  const nextState: CommitteeFileSyncState = {
    status: 'synced',
    lastSyncedAt: nowIso,
    lastChangedAt: nowIso,
    contentHash: hashContent(rawText),
    totalCommittees: parsed.totalCommittees,
    counts: {
      pentadbiran: parsed.pentadbiran.length,
      kurikulum: parsed.kurikulum.length,
      hem: parsed.hem.length,
      kokurikulum: parsed.kokurikulum.length,
    },
    unitsCount: parsed.coCurricularUnits.length,
    errorMessage: null,
  };
  saveCommitteeSyncState(nextState);
  return { ok: true, state: nextState };
}

export function useCommitteeFileSync(): {
  config: CommitteeFileSyncConfig;
  state: CommitteeFileSyncState;
} {
  const [config, setConfig] = useState<CommitteeFileSyncConfig>(() => loadCommitteeSyncConfig());
  const [state, setState] = useState<CommitteeFileSyncState>(() => loadCommitteeSyncState());

  useEffect(() => {
    const refresh = () => {
      setConfig(loadCommitteeSyncConfig());
      setState(loadCommitteeSyncState());
    };
    window.addEventListener(COMMITTEE_SYNC_EVENT, refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener(COMMITTEE_SYNC_EVENT, refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);

  return { config, state };
}
