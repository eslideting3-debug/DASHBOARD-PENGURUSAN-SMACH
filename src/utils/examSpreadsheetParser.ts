import * as XLSX from 'xlsx';
import {
  BUNDLED_EXAM_METAS,
  BUNDLED_KELAS,
  BUNDLED_RECORDS,
  BUNDLED_STUDENTS,
  BUNDLED_SUBJECTS,
} from '../data/bundledExamData';
import { ExamAnalysisEntry, getExamFileBlob } from './examFileStore';

export interface SubjectScore {
  subject: string;
  mark: number | null;
  grade: string;
  gradePoint: number | null;
  passed: boolean | null;
}

export interface StudentExamRecord {
  id: string;
  studentKey: string;
  nama: string;
  noKp?: string;
  kelas: string;
  tingkatan: number;
  tingkatanLabel: string;
  tahun: string;
  examName: string;
  examOrder: number;
  sourceEntryId: string;
  sourceTitle: string;
  sheetName: string;
  scores: SubjectScore[];
  purata: number | null;
  gps: number | null;
  bilA: number;
  bilLulus: number;
  bilAmbil: number;
  lulusSemua: boolean;
  kedudukan?: number;
}

export interface SubjectAggregateRow {
  id: string;
  sourceEntryId: string;
  sourceTitle: string;
  sheetName: string;
  tingkatan: number;
  tingkatanLabel: string;
  tahun: string;
  examName: string;
  examOrder: number;
  subject: string;
  bilCalon: number;
  gpmp: number | null;
  peratusLulus: number | null;
  purataMarkah: number | null;
  gradeCounts: Record<string, number>;
}

export interface LinkedSourceSyncStatus {
  entryId: string;
  title: string;
  linkType: 'url' | 'file';
  url?: string;
  fileName?: string;
  status: 'parsed' | 'empty' | 'unsupported' | 'cors-blocked' | 'error';
  message: string;
  studentRecordCount: number;
  summaryRowCount: number;
  sheetsParsed: string[];
}

export interface ParsedExamDataset {
  studentRecords: StudentExamRecord[];
  subjectSummaries: SubjectAggregateRow[];
  sources: LinkedSourceSyncStatus[];
  lastSyncedAt: string;
}

export const GRADE_ORDER = ['A+', 'A', 'A-', 'B+', 'B', 'C+', 'C', 'D', 'E', 'F', 'G', 'TH'] as const;

const GRADE_POINT_MAP: Record<string, number> = {
  'A+': 0,
  A: 1,
  'A-': 2,
  'B+': 3,
  B: 4,
  'C+': 5,
  C: 6,
  D: 7,
  E: 8,
  F: 9,
  G: 9,
};

const LOWER_SEC_GRADE_POINT_MAP: Record<string, number> = {
  A: 1,
  B: 2,
  C: 3,
  D: 4,
  E: 5,
  F: 6,
};

export const UPPER_SECONDARY_SUBJECTS = [
  'Bahasa Melayu',
  'Bahasa Inggeris',
  'Sejarah',
  'Pendidikan Islam',
  'Matematik',
  'Fizik',
  'Kimia',
  'Biologi',
  'Matematik Tambahan',
] as const;

const UPPER_SECONDARY_SUBJECT_SET = new Set<string>(UPPER_SECONDARY_SUBJECTS);

export function isAllowedSubjectForTingkatan(subject: string, tingkatan: number): boolean {
  if (tingkatan === 4 || tingkatan === 5) {
    return UPPER_SECONDARY_SUBJECT_SET.has(subject);
  }
  return true;
}

const SUBJECT_CANONICAL_MAP: Record<string, string> = {
  // 1. Bahasa Melayu
  BM: 'Bahasa Melayu',
  BMMA: 'Bahasa Melayu',
  BMMR: 'Bahasa Melayu',
  '1103': 'Bahasa Melayu',
  'B MELAYU': 'Bahasa Melayu',
  'BAHASA MELAYU': 'Bahasa Melayu',
  'B MALAYSIA': 'Bahasa Melayu',
  'BAHASA MALAYSIA': 'Bahasa Melayu',
  MALAY: 'Bahasa Melayu',

  // 2. Bahasa Inggeris
  BI: 'Bahasa Inggeris',
  BIMA: 'Bahasa Inggeris',
  BIMR: 'Bahasa Inggeris',
  '1119': 'Bahasa Inggeris',
  'B INGGERIS': 'Bahasa Inggeris',
  'BAHASA INGGERIS': 'Bahasa Inggeris',
  ENG: 'Bahasa Inggeris',
  ENGLISH: 'Bahasa Inggeris',
  'ENGLISH LANGUAGE': 'Bahasa Inggeris',

  // 3. Sejarah
  SE: 'Sejarah',
  SJ: 'Sejarah',
  SEJ: 'Sejarah',
  SEJMA: 'Sejarah',
  SEJMR: 'Sejarah',
  SJMA: 'Sejarah',
  SJMR: 'Sejarah',
  '1249': 'Sejarah',
  SEJARAH: 'Sejarah',
  HISTORY: 'Sejarah',

  // 4. Pendidikan Islam
  PI: 'Pendidikan Islam',
  PIMA: 'Pendidikan Islam',
  PIMR: 'Pendidikan Islam',
  PAI: 'Pendidikan Islam',
  PAIMA: 'Pendidikan Islam',
  PAIMR: 'Pendidikan Islam',
  '1223': 'Pendidikan Islam',
  'P ISLAM': 'Pendidikan Islam',
  'PEND ISLAM': 'Pendidikan Islam',
  'PENDIDIKAN ISLAM': 'Pendidikan Islam',
  'PEND AGAMA ISLAM': 'Pendidikan Islam',
  'PENDIDIKAN AGAMA ISLAM': 'Pendidikan Islam',
  'AGAMA ISLAM': 'Pendidikan Islam',

  // 5. Matematik
  MA: 'Matematik',
  M3: 'Matematik',
  M3MA: 'Matematik',
  M3MR: 'Matematik',
  MM: 'Matematik',
  MMMA: 'Matematik',
  MMMR: 'Matematik',
  MAT: 'Matematik',
  MATMA: 'Matematik',
  MATMR: 'Matematik',
  MATH: 'Matematik',
  MATHS: 'Matematik',
  '1449': 'Matematik',
  MATEMATIK: 'Matematik',
  'MAT MODEN': 'Matematik',
  'MATEMATIK MODEN': 'Matematik',
  'MOD MATH': 'Matematik',
  'MODERN MATH': 'Matematik',
  'MODERN MATHEMATICS': 'Matematik',
  MATHEMATICS: 'Matematik',

  // 6. Fizik
  FZ: 'Fizik',
  FIZ: 'Fizik',
  FIZMA: 'Fizik',
  '4531': 'Fizik',
  FIZIK: 'Fizik',
  PHY: 'Fizik',
  PHYS: 'Fizik',
  PHYSICS: 'Fizik',

  // 7. Kimia
  KM: 'Kimia',
  KIM: 'Kimia',
  KIMMA: 'Kimia',
  '4541': 'Kimia',
  KIMIA: 'Kimia',
  CHEM: 'Kimia',
  CHEMISTRY: 'Kimia',

  // 8. Biologi
  BL: 'Biologi',
  BG: 'Biologi',
  BIO: 'Biologi',
  BIOMA: 'Biologi',
  BIOL: 'Biologi',
  '4551': 'Biologi',
  BIOLOGI: 'Biologi',
  BIOLOGY: 'Biologi',

  // 9. Matematik Tambahan
  MT: 'Matematik Tambahan',
  MTMA: 'Matematik Tambahan',
  AM: 'Matematik Tambahan',
  AT: 'Matematik Tambahan',
  ADD: 'Matematik Tambahan',
  MTAMB: 'Matematik Tambahan',
  '3472': 'Matematik Tambahan',
  'M T': 'Matematik Tambahan',
  'MAT T': 'Matematik Tambahan',
  'M TAMB': 'Matematik Tambahan',
  'M TAMBAHAN': 'Matematik Tambahan',
  'MAT TAMB': 'Matematik Tambahan',
  'MAT TAMBAHAN': 'Matematik Tambahan',
  'MATEMATIK TAMB': 'Matematik Tambahan',
  'ADD MATH': 'Matematik Tambahan',
  'ADD MATHS': 'Matematik Tambahan',
  ADDMATH: 'Matematik Tambahan',
  ADDMATHS: 'Matematik Tambahan',
  'ADDITIONAL MATH': 'Matematik Tambahan',
  'ADDITIONAL MATHS': 'Matematik Tambahan',
  'ADDITIONAL MATHEMATICS': 'Matematik Tambahan',
  'MATEMATIK TAMBAHAN': 'Matematik Tambahan',

  // Menengah Rendah & Elektif Lain (digunakan untuk T1-T3, diabaikan untuk T4-T5)
  SN: 'Sains',
  SNS: 'Sains',
  SNMR: 'Sains',
  SNMA: 'Sains',
  SC: 'Sains',
  SCMR: 'Sains',
  SAINS: 'Sains',
  SCIENCE: 'Sains',
  PM: 'Pendidikan Moral',
  PMMR: 'Pendidikan Moral',
  PMMA: 'Pendidikan Moral',
  'PEND MORAL': 'Pendidikan Moral',
  'PENDIDIKAN MORAL': 'Pendidikan Moral',
  BA: 'Bahasa Arab',
  BAMR: 'Bahasa Arab',
  BAMA: 'Bahasa Arab',
  'B ARAB': 'Bahasa Arab',
  'BAHASA ARAB': 'Bahasa Arab',
  BC: 'Bahasa Cina',
  BCMR: 'Bahasa Cina',
  BCMA: 'Bahasa Cina',
  BJ: 'Bahasa Jepun',
  BJMR: 'Bahasa Jepun',
  BJMA: 'Bahasa Jepun',
  BK: 'Bahasa Korea',
  BKMR: 'Bahasa Korea',
  BKMA: 'Bahasa Korea',
  KOR: 'Bahasa Korea',
  BP: 'Bahasa Perancis',
  BPMR: 'Bahasa Perancis',
  BPMA: 'Bahasa Perancis',
  GE: 'Geografi',
  GEMR: 'Geografi',
  GEO: 'Geografi',
  GEOMR: 'Geografi',
  GEOGRAFI: 'Geografi',
  RBT: 'Reka Bentuk & Teknologi',
  RBTMR: 'Reka Bentuk & Teknologi',
  ASK: 'Asas Sains Komputer',
  ASKMR: 'Asas Sains Komputer',
  SK: 'Sains Komputer',
  SKMA: 'Sains Komputer',
  'SAINS KOMPUTER': 'Sains Komputer',
  PS: 'Pendidikan Seni Visual',
  PSMR: 'Pendidikan Seni Visual',
  PSV: 'Pendidikan Seni Visual',
  PSVMR: 'Pendidikan Seni Visual',
  MZ: 'Pendidikan Muzik',
  MZMR: 'Pendidikan Muzik',
  PJPK: 'PJPK',
  PJPKMR: 'PJPK',
  PJK: 'PJPK',
  PJKMR: 'PJPK',
  PA: 'Prinsip Perakaunan',
  PAMA: 'Prinsip Perakaunan',
  AKAUN: 'Prinsip Perakaunan',
  EKO: 'Ekonomi',
  PERN: 'Perniagaan',
  PQS: 'Pendidikan Al-Quran & Al-Sunnah',
  PSI: 'Pendidikan Syariah Islamiah',
};

const NON_SUBJECT_HEADER_PATTERNS = [
  /^[a-z]$/i, // Tiada mata pelajaran 1 huruf (cth: lajur kiraan gred A, B, C, D, E, F, G, M, L, P)
  /^(a\+|a-|a|b\+|b-|b|c\+|c-|c|d\+|d-|d|e|f|g|th|td)$/i,
  /^tp\s*[1-6]$/i,
  /^(bil\.?|jum\.?|jumlah|total)\s*(a\+|a-|a|b\+|b|c\+|c|d|e|f|g|th|td|tp\s*[1-6])$/i,
  /^(gred|grade)\s*(a\+|a-|a|b\+|b|c\+|c|d|e|f|g|th)$/i,
  /^bil\.?$/i,
  /^no\.?(\s*(kp|ic|mykad|pengenalan|daftar|matrik|giliran|siri|id))?$/i,
  /^(angka\s*giliran|no\.?\s*giliran|ag)$/i,
  /^nama/i,
  /^student/i,
  /^pelajar/i,
  /^murid/i,
  /^calon/i,
  /^(no\.?\s*)?(kad\s*pengenalan|kp|ic|mykad|pengenalan|id(\s*murid)?)$/i,
  /^kelas$/i,
  /^class$/i,
  /^ting(katan)?$/i,
  /^form$/i,
  /^jantina$/i,
  /^l\/p$/i,
  /^sex$/i,
  /^kaum$/i,
  /^bangsa$/i,
  /^agama$/i,
  /^warganegara$/i,
  /^rumah(\s*sukan)?$/i,
  /^asrama$/i,
  /^(aliran|pakej|dlp)$/i,
  /^tahun$/i,
  /^year$/i,
  /^(nama\s*)?(peperiksaan|ujian|exam|sesi|penggal)$/i,
  /^(jumlah|jum\.?|total)(\s*(markah|skor|mp|mata\s*pelajaran|subjek|ambil|hadir|lulus|gagal|gred|a|b|c|d|e|f|g|th))?$/i,
  /^(bilangan|pecahan|taburan|rumusan|analisis)\b.*$/i,
  /^bil\.?\s*(mp|mata\s*pelajaran|subjek|ambil|daftar|hadir|lulus|gagal|gred|cemerlang|kepujian|th|tidak\s*hadir|keseluruhan).*$/i,
  /^(purata|peratus|%|avg|average|mean|min)(\s*(markah|lulus|gagal|skor|keseluruhan|a))?$/i,
  /^%\s*(lulus|gagal|hadir|a|cemerlang|markah)?$/i,
  /^(gps|gpmp|gpk|gpi|gp|ngp|pngk|pngt|pnge|cgpa|gred\s*purata|nilai\s*gred).*$/i,
  /^(kedudukan|kdk|kdt|rank|ranking|ked\.?)(\s*(kelas|tingkatan|ting\.?|dalam\s*kelas|dalam\s*tingkatan))?$/i,
  /^(keputusan|status|pencapaian|kelulusan|catatan|ulasan|remark|layak\s*sijil|lms).*$/i,
  /^(gred\s*keseluruhan|pbd|tp|tahap\s*penguasaan).*$/i,
];

export function normalizeText(raw: unknown): string {
  return String(raw ?? '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function normalizeStudentNameKey(name: string): string {
  return name
    .toUpperCase()
    .replace(/['’`]/g, '')
    .replace(/[^A-Z0-9\s]/g, ' ')
    .replace(
      /\b(BIN|BINTI|B|BT|A\/L|A\/P|MOHD|MOHAMAD|MOHAMMAD|MUHAMAD|MUHAMMAD|MUHD|MD)\b/g,
      (m) => {
        if (m === 'B' || m === 'BIN') return 'BIN';
        if (m === 'BT' || m === 'BINTI') return 'BINTI';
        if (m.startsWith('M')) return 'MUHAMMAD';
        return m;
      }
    )
    .replace(/\s+/g, ' ')
    .trim();
}

export function normalizeIc(raw: unknown): string | undefined {
  let digits = String(raw ?? '').replace(/\D/g, '');
  if (digits.length === 11) digits = `0${digits}`;
  if (digits.length >= 6 && digits.length <= 14) return digits;
  return undefined;
}

export function buildStudentKey(nama: string, noKp?: string): string {
  if (noKp && noKp.length >= 6) return `kp:${noKp}`;
  return `nm:${normalizeStudentNameKey(nama)}`;
}

function matchSubjectToken(rawSegment: string): string | null {
  const cleaned = rawSegment
    .replace(/\(.*?\)|\[.*?\]/g, ' ')
    .replace(/[-_.,:]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return null;

  const upper = cleaned.toUpperCase();
  if (SUBJECT_CANONICAL_MAP[upper]) return SUBJECT_CANONICAL_MAP[upper];

  // Check embedded 4-digit SPM subject codes (e.g. "1103 BM", "4531 FIZIK", "3472")
  const spmCodeMatch = /\b(1103|1119|1223|1249|1449|3472|4531|4541|4551)\b/.exec(upper);
  if (spmCodeMatch?.[1] && SUBJECT_CANONICAL_MAP[spmCodeMatch[1]]) {
    return SUBJECT_CANONICAL_MAP[spmCodeMatch[1]];
  }

  // Strip common qualifiers: DLP, NON DLP, MARKAH, SKOR, M, %, SPM, T4, T5, K1, K2
  const stripped = upper
    .replace(/^(MARKAH|MRKH|MKH|SKOR|SCORE|M)\s+/, '')
    .replace(
      /\s+(DLP|NON\s*DLP|DWIBAHASA|BILINGUAL|SPM|MARKAH|MRKH|MKH|SKOR|SCORE|NILAI|M|%|K1|K2|T[1-5])$/g,
      ''
    )
    .replace(
      /\s+(DLP|NON\s*DLP|DWIBAHASA|BILINGUAL|SPM|MARKAH|MRKH|MKH|SKOR|SCORE|NILAI|M|%|K1|K2|T[1-5])$/g,
      ''
    )
    .trim();

  if (SUBJECT_CANONICAL_MAP[stripped]) return SUBJECT_CANONICAL_MAP[stripped];

  const compact = stripped.replace(/\s+/g, '');
  if (SUBJECT_CANONICAL_MAP[compact]) return SUBJECT_CANONICAL_MAP[compact];

  // Handle SAPS Menengah Atas (MA) / Menengah Rendah (MR) suffixes such as BMMA, BIMA, SEJMA, PIMA, M3MA, GEOMR
  if (compact.length >= 4 && /(MA|MR)$/.test(compact)) {
    const baseCode = compact.slice(0, -2);
    if (SUBJECT_CANONICAL_MAP[baseCode]) return SUBJECT_CANONICAL_MAP[baseCode];
  }

  // Keyword pattern fallbacks (Matematik Tambahan checked BEFORE Matematik)
  if (
    /\b(MATEMATIK\s*TAMB(?:AHAN)?|MAT\.?\s*TAMB(?:AHAN)?|M\.?\s*TAMB(?:AHAN)?|ADD\.?\s*MATHS?|ADDMATHS?|ADDITIONAL\s*MATH(?:EMATICS|S)?)\b/.test(
      stripped
    )
  ) {
    return 'Matematik Tambahan';
  }
  if (/\b(BAHASA\s*MELAYU|BAHASA\s*MALAYSIA|B\s*MELAYU)\b/.test(stripped)) {
    return 'Bahasa Melayu';
  }
  if (/\b(BAHASA\s*INGGERIS|B\s*INGGERIS|ENGLISH)\b/.test(stripped)) {
    return 'Bahasa Inggeris';
  }
  if (/\b(PENDIDIKAN\s*(AGAMA\s*)?ISLAM|PEND\s*(AGAMA\s*)?ISLAM|P\s*ISLAM|AGAMA\s*ISLAM)\b/.test(stripped)) {
    return 'Pendidikan Islam';
  }
  if (/\bSEJARAH\b/.test(stripped)) {
    return 'Sejarah';
  }
  if (/\b(MATEMATIK|MATHEMATIC|MATHS?|MOD\s*MATH)\b/.test(stripped)) {
    return 'Matematik';
  }
  if (/\b(FIZIK|PHYSIC)\b/.test(stripped)) {
    return 'Fizik';
  }
  if (/\b(KIMIA|CHEM)\b/.test(stripped)) {
    return 'Kimia';
  }
  if (/\b(BIOLOGI|BIOLOGY)\b/.test(stripped)) {
    return 'Biologi';
  }

  return null;
}

export function canonicalSubjectName(header: string): string {
  // Check whole header first
  const direct = matchSubjectToken(header);
  if (direct) return direct;

  // Handle bilingual or slash-separated headers like "FIZIK / PHYSICS" or "4531/FIZIK" or "M/T"
  if (header.includes('/')) {
    const slashCompact = header.replace(/[/.\s]+/g, '').toUpperCase();
    if (SUBJECT_CANONICAL_MAP[slashCompact]) return SUBJECT_CANONICAL_MAP[slashCompact];
    for (const part of header.split('/')) {
      const matched = matchSubjectToken(part);
      if (matched) return matched;
    }
  }

  return header
    .replace(/\(.*?\)|\[.*?\]/g, '')
    .replace(/[-_]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function parseTingkatanNumber(text: string): number {
  const s = text.toUpperCase();
  const explicit = /(?:TINGKATAN|TING\.?|FORM|T)\s*([1-5])\b/.exec(s);
  if (explicit) return Number(explicit[1]);
  // SMACH class naming: 1AB, 2AR, 3AK, 4AF, 5AB, 5AK, 5AR, 5AF, etc.
  const classCode = /\b([1-5])\s*(?:AB|AK|AR|AF|AM|IBNU|AL|CEMERLANG|GEMILANG|TERBILANG|[A-Z]{2,3})\b/.exec(
    s
  );
  if (classCode) return Number(classCode[1]);
  const bare = /^\s*([1-5])\s*$/.exec(s);
  if (bare) return Number(bare[1]);
  return 0;
}

export function parseYearFromText(text: string, fallback: string = '2026'): string {
  const m = /\b(202[0-9])\b/.exec(text);
  return m ? m[1] : fallback;
}

export function computeExamOrder(tahun: string, tingkatan: number, examName: string): number {
  const y = Number(tahun) || 2026;
  const e = examName.toUpperCase();
  let stage = 50;
  if (/TOV|AWAL/.test(e)) stage = 10;
  else if (/\bPDA\b|PENILAIAN\s*DI?AGNOSTIK\s*AKADEMIK/.test(e)) stage = 12;
  else if (/UJIAN\s*DI?AGNOSTIK\s*1|\bUD\s*1\b/.test(e)) stage = 15;
  else if (/DI?AGNOSTIK/.test(e)) stage = 16;
  else if (/UJIAN\s*1|AR\s*1|UP\s*1|PENGGAL\s*1|BULANAN\s*1|MAC|APR/.test(e)) stage = 20;
  else if (/PPT|PERTENGAHAN|AR\s*2|MID|MEI|JUN|JUL/.test(e)) stage = 40;
  else if (/UJIAN\s*2|AR\s*3|UP\s*2|OGOS|SEPT/.test(e)) stage = 60;
  else if (/PERCUBAAN|TRIAL|PRA[\s-]*SPM|OKT/.test(e)) stage = 75;
  else if (/PAT|UASA|PASA|AKHIR|NOV|DIS/.test(e)) stage = 85;
  else if (/\bSPM\b/.test(e)) stage = 95;
  return y * 1000 + tingkatan * 100 + stage;
}

/**
 * Chronological comparator for an individual student's records from Tingkatan 1
 * up to their current Tingkatan (Tingkatan Semasa), then by year and exam stage.
 */
export function compareStudentExamRecordsChrono(
  a: StudentExamRecord,
  b: StudentExamRecord
): number {
  const ta = a.tingkatan > 0 ? a.tingkatan : 99;
  const tb = b.tingkatan > 0 ? b.tingkatan : 99;
  if (ta !== tb) return ta - tb;
  const ya = Number(a.tahun) || 0;
  const yb = Number(b.tahun) || 0;
  if (ya !== yb) return ya - yb;
  return (a.examOrder % 100) - (b.examOrder % 100);
}

export function markToGrade(
  mark: number,
  tingkatan: number
): { grade: string; gradePoint: number; passed: boolean } {
  if (tingkatan >= 1 && tingkatan <= 3) {
    if (mark >= 85) return { grade: 'A', gradePoint: 1, passed: true };
    if (mark >= 70) return { grade: 'B', gradePoint: 2, passed: true };
    if (mark >= 60) return { grade: 'C', gradePoint: 3, passed: true };
    if (mark >= 50) return { grade: 'D', gradePoint: 4, passed: true };
    if (mark >= 40) return { grade: 'E', gradePoint: 5, passed: true };
    return { grade: 'F', gradePoint: 6, passed: false };
  }
  if (mark >= 90) return { grade: 'A+', gradePoint: 0, passed: true };
  if (mark >= 80) return { grade: 'A', gradePoint: 1, passed: true };
  if (mark >= 70) return { grade: 'A-', gradePoint: 2, passed: true };
  if (mark >= 65) return { grade: 'B+', gradePoint: 3, passed: true };
  if (mark >= 60) return { grade: 'B', gradePoint: 4, passed: true };
  if (mark >= 55) return { grade: 'C+', gradePoint: 5, passed: true };
  if (mark >= 50) return { grade: 'C', gradePoint: 6, passed: true };
  if (mark >= 45) return { grade: 'D', gradePoint: 7, passed: true };
  if (mark >= 40) return { grade: 'E', gradePoint: 8, passed: true };
  return { grade: 'G', gradePoint: 9, passed: false };
}

export function parseGradeString(
  raw: string,
  tingkatan: number
): { grade: string; gradePoint: number | null; passed: boolean | null } | null {
  const s = raw.trim().toUpperCase();
  if (!s) return null;
  if (s === 'TH' || s === 'T' || s === 'ABS' || s === 'TIDAK HADIR') {
    return { grade: 'TH', gradePoint: null, passed: false };
  }
  if (/^(A\+|A-|A|B\+|B|C\+|C|D|E|F|G)$/.test(s)) {
    const useLower = tingkatan >= 1 && tingkatan <= 3 && !s.includes('+') && !s.includes('-') && s !== 'G';
    const gp = useLower ? LOWER_SEC_GRADE_POINT_MAP[s] ?? GRADE_POINT_MAP[s] : GRADE_POINT_MAP[s];
    const passed = s !== 'G' && s !== 'F';
    return { grade: s, gradePoint: gp ?? null, passed };
  }
  return null;
}

function parseScoreCell(
  markCell: unknown,
  gradeCell: unknown,
  tingkatan: number
): Omit<SubjectScore, 'subject'> | null {
  const rawMark = normalizeText(markCell);
  const rawGrade = normalizeText(gradeCell);
  if (!rawMark && !rawGrade) return null;

  // Handle combined format like "84 (A)" or "84 A" or "84/A"
  let markVal: number | null = null;
  let explicitGrade = rawGrade;

  if (rawMark) {
    const upper = rawMark.toUpperCase();
    if (upper === 'TH' || upper === 'TIDAK HADIR') {
      return { mark: null, grade: 'TH', gradePoint: null, passed: false };
    }
    const combo = /^(\d{1,3}(?:\.\d+)?)\s*[\s(/|-]+\s*(A\+|A-|A|B\+|B|C\+|C|D|E|F|G|TH)\)?$/i.exec(
      rawMark
    );
    if (combo) {
      const n = Number(combo[1]);
      if (!Number.isNaN(n) && n >= 0 && n <= 100) markVal = n;
      if (!explicitGrade) explicitGrade = combo[2].toUpperCase();
    } else if (/^\d{1,3}(?:\.\d+)?%?$/.test(rawMark)) {
      const n = Number(rawMark.replace('%', ''));
      if (!Number.isNaN(n) && n >= 0 && n <= 100) markVal = n;
    } else {
      const onlyGrade = parseGradeString(rawMark, tingkatan);
      if (onlyGrade) {
        return {
          mark: null,
          grade: onlyGrade.grade,
          gradePoint: onlyGrade.gradePoint,
          passed: onlyGrade.passed,
        };
      }
    }
  }

  if (explicitGrade) {
    const parsedG = parseGradeString(explicitGrade, tingkatan);
    if (parsedG) {
      return {
        mark: markVal,
        grade: parsedG.grade,
        gradePoint: parsedG.gradePoint,
        passed: parsedG.passed,
      };
    }
  }

  if (markVal !== null) {
    const derived = markToGrade(markVal, tingkatan);
    return {
      mark: markVal,
      grade: derived.grade,
      gradePoint: derived.gradePoint,
      passed: derived.passed,
    };
  }

  return null;
}

function isNonSubjectHeader(h: string): boolean {
  const clean = h.trim();
  if (!clean) return true;
  if (/^(gred|grade|g)$/i.test(clean)) return true;
  return NON_SUBJECT_HEADER_PATTERNS.some((re) => re.test(clean));
}

function isKnownSubjectHeader(h: string): boolean {
  if (matchSubjectToken(h)) return true;
  if (h.includes('/')) {
    const slashCompact = h.replace(/[/.\s]+/g, '').toUpperCase();
    if (SUBJECT_CANONICAL_MAP[slashCompact]) return true;
    for (const part of h.split('/')) {
      if (matchSubjectToken(part)) return true;
    }
  }
  return false;
}

function detectExamNameFromContext(
  sheetName: string,
  topText: string,
  entry: ExamAnalysisEntry
): string {
  const combined = `${sheetName} ${topText} ${entry.title} ${entry.category}`;
  if (/PERCUBAAN\s*SPM|TRIAL\s*SPM/i.test(combined)) return 'Percubaan SPM';
  if (/PERTENGAHAN\s*TAHUN|\bPPT\b/i.test(combined)) return 'PPT (Pentaksiran Pertengahan Tahun)';
  if (/\bUASA\b/i.test(combined)) return 'UASA';
  if (/\bPASA\b/i.test(combined)) return 'PASA';
  if (/AKHIR\s*TAHUN|\bPAT\b/i.test(combined)) return 'Peperiksaan Akhir Tahun (PAT)';
  if (/\bPDA\b|PENILAIAN\s*DI?AGNOSTIK\s*AKADEMIK/i.test(combined))
    return 'PDA (Penilaian Diagnostik Akademik)';
  if (/UJIAN\s*DI?AGNOSTIK\s*1|\bUD\s*1\b/i.test(combined)) return 'Ujian Diagnostik 1';
  if (/UJIAN\s*(?:BULANAN\s*)?1|\bUP\s*1\b|\bAR\s*1\b/i.test(combined)) return 'Ujian 1';
  if (/UJIAN\s*(?:BULANAN\s*)?2|\bUP\s*2\b|\bAR\s*2\b/i.test(combined)) return 'Ujian 2';
  if (/\bAR\s*3\b/i.test(combined)) return 'AR 3';
  if (/\bTOV\b/i.test(combined)) return 'TOV';
  if (/DI?AGNOSTIK/i.test(combined)) return 'Pentaksiran Diagnostik';
  if (/\bSPM\b/i.test(combined)) return 'SPM';
  if (sheetName && !/^sheet\s*\d+$/i.test(sheetName)) return sheetName;
  return entry.category !== 'Lain-lain' ? entry.category : entry.title;
}

function finalizeStudentRecord(
  base: Omit<
    StudentExamRecord,
    'purata' | 'gps' | 'bilA' | 'bilLulus' | 'bilAmbil' | 'lulusSemua'
  >
): StudentExamRecord {
  const marks: number[] = [];
  const gpsList: number[] = [];
  let bilA = 0;
  let bilLulus = 0;
  let bilAmbil = 0;

  for (const s of base.scores) {
    if (s.grade === 'TH') continue;
    bilAmbil += 1;
    if (s.mark !== null) marks.push(s.mark);
    if (s.gradePoint !== null) gpsList.push(s.gradePoint);
    if (s.grade === 'A+' || s.grade === 'A' || s.grade === 'A-') bilA += 1;
    if (s.passed) bilLulus += 1;
  }

  const purata =
    marks.length > 0
      ? Number((marks.reduce((acc, v) => acc + v, 0) / marks.length).toFixed(1))
      : null;
  const gps =
    gpsList.length > 0
      ? Number((gpsList.reduce((acc, v) => acc + v, 0) / gpsList.length).toFixed(2))
      : null;

  return {
    ...base,
    purata,
    gps,
    bilA,
    bilLulus,
    bilAmbil,
    lulusSemua: bilAmbil > 0 && bilLulus === bilAmbil,
  };
}

function parseWorksheetMatrix(
  rows: unknown[][],
  sheetName: string,
  entry: ExamAnalysisEntry
): { students: StudentExamRecord[]; summaries: SubjectAggregateRow[] } {
  if (!rows || rows.length < 2) return { students: [], summaries: [] };

  const scanLimit = Math.min(rows.length, 22);
  let headerIdx = -1;
  let mode: 'wide-student' | 'long-student' | 'subject-summary' | null = null;

  for (let r = 0; r < scanLimit; r += 1) {
    const cells = (rows[r] || []).map((c) => normalizeText(c));
    const nonEmpty = cells.filter(Boolean);
    if (nonEmpty.length < 2) continue;

    const hasNameCol = cells.some((c) =>
      /^(nama(\s+(murid|pelajar|calon|penuh))?|student(\s+name)?|murid|pelajar)$/i.test(c)
    );
    const hasSubjectCol = cells.some((c) => /^(mata\s*pelajaran|subjek|subject|mp)$/i.test(c));
    const hasMarkOrGradeCol = cells.some((c) =>
      /^(markah|skor|score|gred|grade|gpmp|%\s*lulus|peratus\s*lulus|bil\.?\s*calon)$/i.test(c)
    );

    if (hasNameCol && hasSubjectCol) {
      headerIdx = r;
      mode = 'long-student';
      break;
    }
    if (hasNameCol) {
      headerIdx = r;
      mode = 'wide-student';
      break;
    }
    if (hasSubjectCol && hasMarkOrGradeCol) {
      headerIdx = r;
      mode = 'subject-summary';
      break;
    }
  }

  if (headerIdx === -1 || !mode) return { students: [], summaries: [] };

  const topText = rows
    .slice(0, headerIdx)
    .flat()
    .map((c) => normalizeText(c))
    .filter(Boolean)
    .join(' ');

  const defaultExam = detectExamNameFromContext(sheetName, topText, entry);
  const inferredFromExam =
    entry.category === 'SPM' ||
    entry.category === 'Percubaan SPM' ||
    /\bSPM\b/i.test(defaultExam)
      ? 5
      : entry.category === 'PASA (Tingkatan 4)' || /\bPASA\b/i.test(defaultExam)
      ? 4
      : 0;

  const defaultTingkatan =
    parseTingkatanNumber(sheetName) ||
    parseTingkatanNumber(topText) ||
    parseTingkatanNumber(entry.tingkatan) ||
    parseTingkatanNumber(entry.title) ||
    inferredFromExam;
  const defaultTahun = parseYearFromText(`${sheetName} ${topText} ${entry.title}`, entry.tahun || '2026');

  const rawHeaders = (rows[headerIdx] || []).map((c) => normalizeText(c));
  const prevRow = headerIdx > 0 ? (rows[headerIdx - 1] || []).map((c) => normalizeText(c)) : [];
  const nextRow = (rows[headerIdx + 1] || []).map((c) => normalizeText(c));

  const SUB_HEADER_TOKEN_RE = /^(m|mk|mkh|mrkh|mark|markah|skor|score|%|m%|g|gr|grd|gred|grade|gp|bil)$/i;
  const GRADE_SUB_HEADER_RE = /^(g|gr|grd|gred|grade)$/i;
  const MARK_SUB_HEADER_RE = /^(m|mk|mkh|mrkh|mark|markah|skor|score|%|m%)$/i;

  const rawHasSubTokens = rawHeaders.filter((c) => SUB_HEADER_TOKEN_RE.test(c)).length >= 2;
  const prevHasSubjects =
    headerIdx > 0 && prevRow.filter((c) => c && isKnownSubjectHeader(c)).length >= 2;
  const nextRowLooksLikeSubHeader =
    !rawHasSubTokens && nextRow.filter((c) => SUB_HEADER_TOKEN_RE.test(c)).length >= 2;

  const dataStartRow = nextRowLooksLikeSubHeader ? headerIdx + 2 : headerIdx + 1;

  // Build effective headers by carrying forward merged parent headers (either row above OR row below)
  const headers: string[] = [];
  if (rawHasSubTokens && prevHasSubjects) {
    let lastParent = '';
    const maxCols = Math.max(prevRow.length, rawHeaders.length);
    for (let c = 0; c < maxCols; c += 1) {
      const topH = prevRow[c] || '';
      const subH = rawHeaders[c] || '';
      if (topH) lastParent = topH;
      if (subH && GRADE_SUB_HEADER_RE.test(subH) && lastParent) {
        headers.push(`${lastParent}__GRED`);
      } else if (subH && MARK_SUB_HEADER_RE.test(subH) && lastParent) {
        headers.push(lastParent);
      } else if (subH && /^gp$/i.test(subH) && lastParent) {
        headers.push(`${lastParent}__GP`);
      } else {
        headers.push(subH || topH);
      }
    }
  } else {
    let lastParent = '';
    const maxCols = Math.max(rawHeaders.length, nextRowLooksLikeSubHeader ? nextRow.length : 0);
    for (let c = 0; c < maxCols; c += 1) {
      const topH = rawHeaders[c] || '';
      const subH = nextRowLooksLikeSubHeader ? nextRow[c] || '' : '';
      if (topH) lastParent = topH;
      if (nextRowLooksLikeSubHeader && subH) {
        if (GRADE_SUB_HEADER_RE.test(subH) && lastParent) {
          headers.push(`${lastParent}__GRED`);
        } else if (MARK_SUB_HEADER_RE.test(subH) && lastParent) {
          headers.push(lastParent);
        } else if (/^gp$/i.test(subH) && lastParent) {
          headers.push(`${lastParent}__GP`);
        } else {
          headers.push(topH || subH);
        }
      } else {
        headers.push(topH);
      }
    }
  }

  const findCol = (re: RegExp) => headers.findIndex((h) => re.test(h));

  // MODE A: Wide Student Marksheet
  if (mode === 'wide-student') {
    const nameCol = findCol(
      /^(nama(\s+(murid|pelajar|calon|penuh))?|student(\s+name)?|murid|pelajar)$/i
    );
    const kpCol = findCol(/^(no\.?\s*)?(kad\s*pengenalan|kp|ic|mykad|pengenalan|id(\s*murid)?)$/i);
    const kelasCol = findCol(/^(kelas|class)$/i);
    const tingCol = findCol(/^(ting(katan)?|form)$/i);
    const examCol = findCol(/^(nama\s*)?(peperiksaan|ujian|exam)$/i);
    const yearCol = findCol(/^(tahun|year)$/i);

    // Identify subject columns + paired grade columns
    const subjectCols: { subject: string; markCol: number; gradeCol: number }[] = [];
    for (let c = 0; c < headers.length; c += 1) {
      if ([nameCol, kpCol, kelasCol, tingCol, examCol, yearCol].includes(c)) continue;
      const h = headers[c];
      if (!h || h.endsWith('__GRED') || h.endsWith('__GP')) continue;
      if (isNonSubjectHeader(h)) continue;
      if (/\b(gred|grade|grd)\b$/i.test(h) && !isKnownSubjectHeader(h)) continue;

      // Verify this column actually looks like a subject (known name OR numeric/grade data anywhere in sheet)
      let hasScoreData = isKnownSubjectHeader(h);
      if (!hasScoreData) {
        let validSamples = 0;
        const maxScanRows = Math.min(rows.length, dataStartRow + 500);
        for (let r = dataStartRow; r < maxScanRows; r += 1) {
          const val = normalizeText((rows[r] || [])[c]);
          if (!val) continue;
          if (/^\d{1,3}(?:\.\d+)?%?$/.test(val) || /^(A\+|A-|A|B\+|B|C\+|C|D|E|F|G|TH)$/i.test(val)) {
            validSamples += 1;
            break;
          }
        }
        hasScoreData = validSamples >= 1;
      }
      if (!hasScoreData) continue;

      // Check if next column is a grade companion column
      let gradeCol = -1;
      const nextH = headers[c + 1] || '';
      if (
        nextH === `${h}__GRED` ||
        /^(g|gr|grd|gred|grade)$/i.test(nextH) ||
        nextH.toUpperCase() === `${h.toUpperCase()} G` ||
        nextH.toUpperCase() === `${h.toUpperCase()} GRED` ||
        nextH.toUpperCase() === `GRED ${h.toUpperCase()}` ||
        nextH.toUpperCase() === `G_${h.toUpperCase()}`
      ) {
        gradeCol = c + 1;
      }

      subjectCols.push({
        subject: canonicalSubjectName(h),
        markCol: c,
        gradeCol,
      });
    }

    if (subjectCols.length === 0) return { students: [], summaries: [] };

    const records: StudentExamRecord[] = [];
    for (let r = dataStartRow; r < rows.length; r += 1) {
      const row = rows[r] || [];
      const nama = normalizeText(row[nameCol]);
      if (!nama || nama.length < 2) continue;
      if (/^(jumlah|purata|min|gpmp|gps|peratus|bil\.?\s*calon|analisis)/i.test(nama)) continue;

      const noKp = kpCol !== -1 ? normalizeIc(row[kpCol]) : undefined;
      const kelasRaw = kelasCol !== -1 ? normalizeText(row[kelasCol]) : '';
      const tingRaw = tingCol !== -1 ? normalizeText(row[tingCol]) : '';
      const tingkatan =
        parseTingkatanNumber(tingRaw) ||
        parseTingkatanNumber(kelasRaw) ||
        defaultTingkatan;
      const tingkatanLabel = tingkatan > 0 ? `Tingkatan ${tingkatan}` : 'Umum';
      const examName = (examCol !== -1 ? normalizeText(row[examCol]) : '') || defaultExam;
      const tahun = (yearCol !== -1 ? parseYearFromText(normalizeText(row[yearCol]), defaultTahun) : defaultTahun);

      // Deduplicate by canonical subject (handles sheets with separate DLP & non-DLP columns for the same subject)
      const scoreBySubject = new Map<string, SubjectScore>();
      for (const sc of subjectCols) {
        if (!isAllowedSubjectForTingkatan(sc.subject, tingkatan)) continue;
        const parsed = parseScoreCell(
          row[sc.markCol],
          sc.gradeCol !== -1 ? row[sc.gradeCol] : '',
          tingkatan
        );
        if (parsed) {
          const prev = scoreBySubject.get(sc.subject);
          if (!prev || (prev.mark === null && parsed.mark !== null)) {
            scoreBySubject.set(sc.subject, { subject: sc.subject, ...parsed });
          }
        }
      }
      const scores = Array.from(scoreBySubject.values());
      if (scores.length === 0) continue;

      records.push(
        finalizeStudentRecord({
          id: `${entry.id}-${sheetName}-${r}`,
          studentKey: buildStudentKey(nama, noKp),
          nama,
          noKp,
          kelas: kelasRaw || tingkatanLabel,
          tingkatan,
          tingkatanLabel,
          tahun,
          examName,
          examOrder: computeExamOrder(tahun, tingkatan, examName),
          sourceEntryId: entry.id,
          sourceTitle: entry.title,
          sheetName,
          scores,
        })
      );
    }

    // Assign ranking within same tingkatan + exam
    const groups = new Map<string, StudentExamRecord[]>();
    for (const rec of records) {
      const gKey = `${rec.tahun}|${rec.tingkatan}|${rec.examName}`;
      const list = groups.get(gKey) ?? [];
      list.push(rec);
      groups.set(gKey, list);
    }
    for (const list of groups.values()) {
      const sorted = [...list].sort((a, b) => {
        const ga = a.gps ?? 99;
        const gb = b.gps ?? 99;
        if (ga !== gb) return ga - gb;
        return (b.purata ?? -1) - (a.purata ?? -1);
      });
      sorted.forEach((rec, i) => {
        rec.kedudukan = i + 1;
      });
    }

    return { students: records, summaries: [] };
  }

  // MODE B: Long Format (1 row per student-subject)
  if (mode === 'long-student') {
    const nameCol = findCol(
      /^(nama(\s+(murid|pelajar|calon|penuh))?|student(\s+name)?|murid|pelajar)$/i
    );
    const kpCol = findCol(/^(no\.?\s*)?(kad\s*pengenalan|kp|ic|mykad|pengenalan|id(\s*murid)?)$/i);
    const kelasCol = findCol(/^(kelas|class)$/i);
    const tingCol = findCol(/^(ting(katan)?|form)$/i);
    const examCol = findCol(/^(nama\s*)?(peperiksaan|ujian|exam)$/i);
    const yearCol = findCol(/^(tahun|year)$/i);
    const subjCol = findCol(/^(mata\s*pelajaran|subjek|subject|mp)$/i);
    const markCol = findCol(/^(markah|skor|score|peratus)$/i);
    const gradeCol = findCol(/^(gred|grade)$/i);

    const grouped = new Map<
      string,
      Omit<StudentExamRecord, 'purata' | 'gps' | 'bilA' | 'bilLulus' | 'bilAmbil' | 'lulusSemua'>
    >();

    for (let r = dataStartRow; r < rows.length; r += 1) {
      const row = rows[r] || [];
      const nama = normalizeText(row[nameCol]);
      const subjRaw = subjCol !== -1 ? normalizeText(row[subjCol]) : '';
      if (!nama || !subjRaw) continue;

      const noKp = kpCol !== -1 ? normalizeIc(row[kpCol]) : undefined;
      const kelasRaw = kelasCol !== -1 ? normalizeText(row[kelasCol]) : '';
      const tingRaw = tingCol !== -1 ? normalizeText(row[tingCol]) : '';
      const tingkatan =
        parseTingkatanNumber(tingRaw) || parseTingkatanNumber(kelasRaw) || defaultTingkatan;
      const tingkatanLabel = tingkatan > 0 ? `Tingkatan ${tingkatan}` : 'Umum';
      const examName = (examCol !== -1 ? normalizeText(row[examCol]) : '') || defaultExam;
      const tahun =
        yearCol !== -1 ? parseYearFromText(normalizeText(row[yearCol]), defaultTahun) : defaultTahun;

      const canonicalSubj = canonicalSubjectName(subjRaw);
      if (isNonSubjectHeader(subjRaw) || isNonSubjectHeader(canonicalSubj)) continue;
      if (!isAllowedSubjectForTingkatan(canonicalSubj, tingkatan)) continue;

      const parsed = parseScoreCell(
        markCol !== -1 ? row[markCol] : '',
        gradeCol !== -1 ? row[gradeCol] : '',
        tingkatan
      );
      if (!parsed) continue;

      const sKey = buildStudentKey(nama, noKp);
      const recKey = `${sKey}|${tahun}|${tingkatan}|${examName}`;
      let rec = grouped.get(recKey);
      if (!rec) {
        rec = {
          id: `${entry.id}-${sheetName}-${grouped.size}`,
          studentKey: sKey,
          nama,
          noKp,
          kelas: kelasRaw || tingkatanLabel,
          tingkatan,
          tingkatanLabel,
          tahun,
          examName,
          examOrder: computeExamOrder(tahun, tingkatan, examName),
          sourceEntryId: entry.id,
          sourceTitle: entry.title,
          sheetName,
          scores: [],
        };
        grouped.set(recKey, rec);
      }
      rec.scores.push({ subject: canonicalSubj, ...parsed });
    }

    const students = Array.from(grouped.values())
      .filter((r) => r.scores.length > 0)
      .map(finalizeStudentRecord);
    return { students, summaries: [] };
  }

  // MODE C: Subject Aggregate Summary Sheet
  const subjCol = findCol(/^(mata\s*pelajaran|subjek|subject|mp)$/i);
  const calonCol = findCol(/^(bil\.?\s*(calon|ambil|murid)|calon|ambil|hadir)$/i);
  const gpmpCol = findCol(/^(gpmp|gps|gp)$/i);
  const lulusPctCol = findCol(/^(%\s*lulus|peratus\s*lulus|lulus\s*%)$/i);
  const purataCol = findCol(/^(purata|min|mean|skor\s*purata)$/i);

  const gradeCols: { grade: string; col: number }[] = [];
  headers.forEach((h, idx) => {
    const up = h.toUpperCase();
    if (/^(A\+|A-|A|B\+|B|C\+|C|D|E|F|G|TH)$/.test(up)) {
      gradeCols.push({ grade: up, col: idx });
    }
  });

  const summaries: SubjectAggregateRow[] = [];
  for (let r = dataStartRow; r < rows.length; r += 1) {
    const row = rows[r] || [];
    const subjRaw = normalizeText(row[subjCol]);
    if (!subjRaw || /^(jumlah|keseluruhan|purata|gps)$/i.test(subjRaw)) continue;

    const gradeCounts: Record<string, number> = {};
    let totalFromGrades = 0;
    for (const gc of gradeCols) {
      const n = Number(String(row[gc.col] ?? '').replace(/[^\d.]/g, ''));
      if (!Number.isNaN(n) && n > 0) {
        gradeCounts[gc.grade] = Math.round(n);
        totalFromGrades += Math.round(n);
      }
    }

    const bilCalonRaw = calonCol !== -1 ? Number(String(row[calonCol] ?? '').replace(/[^\d.]/g, '')) : 0;
    const bilCalon = bilCalonRaw > 0 ? Math.round(bilCalonRaw) : totalFromGrades;
    const gpmpRaw = gpmpCol !== -1 ? Number(String(row[gpmpCol] ?? '').replace(/[^\d.]/g, '')) : NaN;
    const lulusRaw =
      lulusPctCol !== -1 ? Number(String(row[lulusPctCol] ?? '').replace(/[^\d.]/g, '')) : NaN;
    const purataRaw =
      purataCol !== -1 ? Number(String(row[purataCol] ?? '').replace(/[^\d.]/g, '')) : NaN;

    if (bilCalon === 0 && Number.isNaN(gpmpRaw) && Number.isNaN(lulusRaw)) continue;

    const tingkatan = defaultTingkatan;
    const canonicalSubj = canonicalSubjectName(subjRaw);
    if (isNonSubjectHeader(subjRaw) || isNonSubjectHeader(canonicalSubj)) continue;
    if (!isAllowedSubjectForTingkatan(canonicalSubj, tingkatan)) continue;
    const tingkatanLabel = tingkatan > 0 ? `Tingkatan ${tingkatan}` : 'Umum';
    summaries.push({
      id: `${entry.id}-${sheetName}-sum-${r}`,
      sourceEntryId: entry.id,
      sourceTitle: entry.title,
      sheetName,
      tingkatan,
      tingkatanLabel,
      tahun: defaultTahun,
      examName: defaultExam,
      examOrder: computeExamOrder(defaultTahun, tingkatan, defaultExam),
      subject: canonicalSubj,
      bilCalon,
      gpmp: !Number.isNaN(gpmpRaw) && gpmpRaw <= 9 ? Number(gpmpRaw.toFixed(2)) : null,
      peratusLulus: !Number.isNaN(lulusRaw) && lulusRaw <= 100 ? Number(lulusRaw.toFixed(1)) : null,
      purataMarkah: !Number.isNaN(purataRaw) && purataRaw <= 100 ? Number(purataRaw.toFixed(1)) : null,
      gradeCounts,
    });
  }

  return { students: [], summaries };
}

function parseWorkbook(
  workbook: XLSX.WorkBook,
  entry: ExamAnalysisEntry
): { students: StudentExamRecord[]; summaries: SubjectAggregateRow[]; sheetsParsed: string[] } {
  const allStudents: StudentExamRecord[] = [];
  const allSummaries: SubjectAggregateRow[] = [];
  const sheetsParsed: string[] = [];

  for (const sheetName of workbook.SheetNames) {
    const ws = workbook.Sheets[sheetName];
    if (!ws) continue;
    const rows = XLSX.utils.sheet_to_json<unknown[]>(ws, { header: 1, raw: true, defval: '' });
    const { students, summaries } = parseWorksheetMatrix(rows, sheetName, entry);
    if (students.length > 0 || summaries.length > 0) {
      sheetsParsed.push(sheetName);
      allStudents.push(...students);
      allSummaries.push(...summaries);
    }
  }

  return { students: allStudents, summaries: allSummaries, sheetsParsed };
}

function extractGoogleSheetCsvUrl(rawUrl: string): string | null {
  try {
    const u = new URL(rawUrl.trim());
    if (u.hostname.includes('docs.google.com') && u.pathname.includes('/spreadsheets/d/')) {
      const m = /\/spreadsheets\/d\/([a-zA-Z0-9_-]+)/.exec(u.pathname);
      if (m?.[1]) {
        const gidMatch = /gid=(\d+)/.exec(`${u.search}${u.hash}`);
        const gidParam = gidMatch?.[1] ? `&gid=${gidMatch[1]}` : '';
        return `https://docs.google.com/spreadsheets/d/${m[1]}/gviz/tq?tqx=out:csv${gidParam}`;
      }
    }
    if (/\.csv(\?|$)/i.test(u.pathname) || u.searchParams.get('output') === 'csv') {
      return rawUrl.trim();
    }
    return null;
  } catch {
    return null;
  }
}

const BUNDLED_EXAM_INDEX_BY_ID = new Map<string, number>(
  BUNDLED_EXAM_METAS.map((m, idx) => [m.entryId, idx])
);

const BUNDLED_RECORDS_BY_EXAM_IDX = (() => {
  const grouped = new Map<number, (typeof BUNDLED_RECORDS)[number][]>();
  for (const row of BUNDLED_RECORDS) {
    const idx = row[0];
    const list = grouped.get(idx) ?? [];
    list.push(row);
    grouped.set(idx, list);
  }
  return grouped;
})();

function hydrateBundledExamEntry(entry: ExamAnalysisEntry): StudentExamRecord[] | null {
  const examIdx = BUNDLED_EXAM_INDEX_BY_ID.get(entry.id);
  if (examIdx === undefined) return null;
  const meta = BUNDLED_EXAM_METAS[examIdx];
  const rows = BUNDLED_RECORDS_BY_EXAM_IDX.get(examIdx) ?? [];

  const tingkatan = parseTingkatanNumber(entry.tingkatan) || meta.tingkatan;
  const tingkatanLabel = tingkatan > 0 ? `Tingkatan ${tingkatan}` : meta.tingkatanLabel;
  const tahun = entry.tahun || meta.tahun;
  const examName =
    entry.category !== meta.category && entry.category !== 'Lain-lain'
      ? entry.category
      : meta.examName;
  const examOrder = computeExamOrder(tahun, tingkatan, examName);

  const hydrated: StudentExamRecord[] = [];
  for (let i = 0; i < rows.length; i += 1) {
    const [, studentIdx, kelasIdx, kedudukan, encodedScores] = rows[i];
    const studentTuple = BUNDLED_STUDENTS[studentIdx];
    if (!studentTuple) continue;
    const [icRaw, nama] = studentTuple;
    const noKp = icRaw ? normalizeIc(icRaw) : undefined;
    const kelas = BUNDLED_KELAS[kelasIdx] || tingkatanLabel;

    const scores: SubjectScore[] = [];
    if (encodedScores) {
      const parts = encodedScores.split(',');
      for (const part of parts) {
        const [sIdxStr, markStr, gradeStr] = part.split(':');
        const subject = BUNDLED_SUBJECTS[Number(sIdxStr)];
        if (!subject || !isAllowedSubjectForTingkatan(subject, tingkatan)) continue;
        const markVal = markStr !== '' && markStr !== undefined ? Number(markStr) : null;
        if (gradeStr) {
          const parsedG = parseGradeString(gradeStr, tingkatan);
          if (parsedG) {
            scores.push({
              subject,
              mark: markVal !== null && !Number.isNaN(markVal) ? markVal : null,
              grade: parsedG.grade,
              gradePoint: parsedG.gradePoint,
              passed: parsedG.passed,
            });
            continue;
          }
        }
        if (markVal !== null && !Number.isNaN(markVal)) {
          const derived = markToGrade(markVal, tingkatan);
          scores.push({
            subject,
            mark: markVal,
            grade: derived.grade,
            gradePoint: derived.gradePoint,
            passed: derived.passed,
          });
        }
      }
    }

    if (scores.length === 0) continue;

    hydrated.push(
      finalizeStudentRecord({
        id: `${entry.id}-${i}`,
        studentKey: buildStudentKey(nama, noKp),
        nama,
        noKp,
        kelas,
        tingkatan,
        tingkatanLabel,
        tahun,
        examName,
        examOrder,
        sourceEntryId: entry.id,
        sourceTitle: entry.title,
        sheetName: meta.fileName,
        scores,
        kedudukan: kedudukan > 0 ? kedudukan : undefined,
      })
    );
  }

  return hydrated;
}

export async function parseLinkedExamEntries(
  entries: ExamAnalysisEntry[]
): Promise<ParsedExamDataset> {
  const studentRecords: StudentExamRecord[] = [];
  const subjectSummaries: SubjectAggregateRow[] = [];
  const sources: LinkedSourceSyncStatus[] = [];

  for (const entry of entries) {
    // Fast offline hydration for preloaded official Google Drive exam datasets
    const bundledRecords = hydrateBundledExamEntry(entry);
    if (bundledRecords !== null) {
      studentRecords.push(...bundledRecords);
      sources.push({
        entryId: entry.id,
        title: entry.title,
        linkType: entry.linkType,
        url: entry.url,
        fileName: entry.fileName,
        status: bundledRecords.length > 0 ? 'parsed' : 'empty',
        message: `Fail rasmi Google Drive disegerak · ${bundledRecords.length} rekod murid`,
        studentRecordCount: bundledRecords.length,
        summaryRowCount: 0,
        sheetsParsed: [entry.fileName || entry.title],
      });
      continue;
    }

    if (entry.linkType === 'file') {
      const ext = (entry.fileName ?? '').split('.').pop()?.toLowerCase() ?? '';
      if (!['xlsx', 'xls', 'csv', 'tsv', 'ods'].includes(ext)) {
        sources.push({
          entryId: entry.id,
          title: entry.title,
          linkType: 'file',
          fileName: entry.fileName,
          status: 'unsupported',
          message: `Format .${ext || 'fail'} bukan jadual markah Excel/CSV. Muat naik versi .xlsx atau .csv untuk analisis infografik.`,
          studentRecordCount: 0,
          summaryRowCount: 0,
          sheetsParsed: [],
        });
        continue;
      }

      try {
        const blob = await getExamFileBlob(entry.id);
        if (!blob) {
          sources.push({
            entryId: entry.id,
            title: entry.title,
            linkType: 'file',
            fileName: entry.fileName,
            status: 'error',
            message: 'Fail tidak ditemui dalam storan pelayar. Sila muat naik semula.',
            studentRecordCount: 0,
            summaryRowCount: 0,
            sheetsParsed: [],
          });
          continue;
        }
        const buf = await blob.arrayBuffer();
        const wb = XLSX.read(buf, { type: 'array' });
        const parsed = parseWorkbook(wb, entry);
        studentRecords.push(...parsed.students);
        subjectSummaries.push(...parsed.summaries);

        sources.push({
          entryId: entry.id,
          title: entry.title,
          linkType: 'file',
          fileName: entry.fileName,
          status: parsed.students.length > 0 || parsed.summaries.length > 0 ? 'parsed' : 'empty',
          message:
            parsed.students.length > 0
              ? `${parsed.students.length} rekod murid dianalisis (${parsed.sheetsParsed.length} helaian)`
              : parsed.summaries.length > 0
              ? `${parsed.summaries.length} baris rumusan subjek dianalisis`
              : 'Tiada lajur nama murid atau markah subjek dikesan dalam fail ini.',
          studentRecordCount: parsed.students.length,
          summaryRowCount: parsed.summaries.length,
          sheetsParsed: parsed.sheetsParsed,
        });
      } catch {
        sources.push({
          entryId: entry.id,
          title: entry.title,
          linkType: 'file',
          fileName: entry.fileName,
          status: 'error',
          message: 'Gagal membaca struktur fail Excel/CSV ini.',
          studentRecordCount: 0,
          summaryRowCount: 0,
          sheetsParsed: [],
        });
      }
    } else if (entry.linkType === 'url' && entry.url) {
      const csvUrl = extractGoogleSheetCsvUrl(entry.url);
      if (!csvUrl) {
        sources.push({
          entryId: entry.id,
          title: entry.title,
          linkType: 'url',
          url: entry.url,
          status: 'unsupported',
          message:
            'Pautan folder/dokumen luar tidak boleh dibaca secara automatik. Muat turun fail markah (.xlsx/.csv) dan muat naik untuk infografik.',
          studentRecordCount: 0,
          summaryRowCount: 0,
          sheetsParsed: [],
        });
        continue;
      }

      try {
        const res = await fetch(csvUrl, { mode: 'cors' });
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        const text = await res.text();
        if (text.trim().startsWith('<!DOCTYPE') || text.trim().startsWith('<html')) {
          throw new Error('Private sheet');
        }
        const wb = XLSX.read(text, { type: 'string' });
        const parsed = parseWorkbook(wb, entry);
        studentRecords.push(...parsed.students);
        subjectSummaries.push(...parsed.summaries);

        sources.push({
          entryId: entry.id,
          title: entry.title,
          linkType: 'url',
          url: entry.url,
          status: parsed.students.length > 0 || parsed.summaries.length > 0 ? 'parsed' : 'empty',
          message:
            parsed.students.length > 0
              ? `Google Sheets disegerak · ${parsed.students.length} rekod murid`
              : parsed.summaries.length > 0
              ? `Google Sheets disegerak · ${parsed.summaries.length} rumusan subjek`
              : 'Google Sheets dibuka tetapi tiada jadual markah murid ditemui.',
          studentRecordCount: parsed.students.length,
          summaryRowCount: parsed.summaries.length,
          sheetsParsed: parsed.sheetsParsed,
        });
      } catch {
        sources.push({
          entryId: entry.id,
          title: entry.title,
          linkType: 'url',
          url: entry.url,
          status: 'cors-blocked',
          message:
            'Google Sheets memerlukan akses awam ("Anyone with the link: Viewer") atau muat turun sebagai .xlsx dan muat naik terus di sini.',
          studentRecordCount: 0,
          summaryRowCount: 0,
          sheetsParsed: [],
        });
      }
    }
  }

  return {
    studentRecords,
    subjectSummaries,
    sources,
    lastSyncedAt: new Date().toISOString(),
  };
}

export function downloadExamTemplateXlsx(): void {
  const wb = XLSX.utils.book_new();

  const headersT1 = [
    'BIL',
    'NO KP',
    'NAMA MURID',
    'KELAS',
    'TINGKATAN',
    'PEPERIKSAAN',
    'TAHUN',
    'BM',
    'BI',
    'SEJ',
    'MAT',
    'SN',
    'PI',
    'GEO',
    'RBT',
    'ASK',
  ];
  const sheetT1 = XLSX.utils.aoa_to_sheet([
    ['TEMPLAT ANALISIS MARKAH MENENGAH RENDAH (TINGKATAN 1–3) — SM SAINS MACHANG'],
    ['Arahan: Tampal senarai murid & markah dari SAPS / IDME (0–100). Tambah helaian lain bagi setiap ujian/tingkatan.'],
    [],
    headersT1,
  ]);
  XLSX.utils.book_append_sheet(wb, sheetT1, 'T1 UASA 2026');

  const headersT5 = [
    'BIL',
    'NO KP',
    'NAMA MURID',
    'KELAS',
    'TINGKATAN',
    'PEPERIKSAAN',
    'TAHUN',
    'BM',
    'BI',
    'SEJ',
    'PI',
    'MAT',
    'FIZ',
    'KIM',
    'BIO',
    'MAT TAMB',
  ];
  const sheetT5 = XLSX.utils.aoa_to_sheet([
    ['TEMPLAT ANALISIS MARKAH TINGKATAN 4 & 5 (9 MATA PELAJARAN SAHAJA) — SM SAINS MACHANG'],
    ['Arahan: Analisis Tingkatan 4 & 5 hanya mengambil kira 9 subjek (BM, BI, Sejarah, Pendidikan Islam, Matematik, Fizik, Kimia, Biologi, Matematik Tambahan). Mata pelajaran lain diabaikan secara automatik.'],
    [],
    headersT5,
  ]);
  XLSX.utils.book_append_sheet(wb, sheetT5, 'T5 Percubaan SPM 2026');

  XLSX.writeFile(wb, 'Templat_Analisis_Peperiksaan_SMACH_2026.xlsx');
}

export function exportStudentReportCsv(
  nama: string,
  noKp: string | undefined,
  records: StudentExamRecord[]
): void {
  const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const sorted = [...records].sort(compareStudentExamRecordsChrono);
  const allSubjects = Array.from(
    new Set(sorted.flatMap((r) => r.scores.map((s) => s.subject)))
  );

  const lines: string[] = [
    [esc('REKOD PRESTASI INDIVIDU MURID — SEKOLAH MENENGAH SAINS MACHANG')].join(','),
    [esc('Nama Murid'), esc(nama), esc('No. KP'), esc(noKp ?? '-')].join(','),
    '',
    [
      'Mata Pelajaran',
      ...sorted.map((r) => `${r.tingkatanLabel} · ${r.examName} (${r.tahun})`),
    ]
      .map(esc)
      .join(','),
  ];

  for (const subj of allSubjects) {
    const row = [
      subj,
      ...sorted.map((r) => {
        const s = r.scores.find((sc) => sc.subject === subj);
        if (!s) return '-';
        return s.mark !== null ? `${s.mark} (${s.grade})` : s.grade;
      }),
    ];
    lines.push(row.map(esc).join(','));
  }

  lines.push(
    ['PURATA (%)', ...sorted.map((r) => (r.purata !== null ? `${r.purata}%` : '-'))]
      .map(esc)
      .join(',')
  );
  lines.push(
    ['GPS INDIVIDU', ...sorted.map((r) => (r.gps !== null ? r.gps.toFixed(2) : '-'))]
      .map(esc)
      .join(',')
  );

  const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Prestasi_Murid_${nama.replace(/[^a-zA-Z0-9]+/g, '_')}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 3000);
}
