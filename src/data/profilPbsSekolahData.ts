export interface PbdSubjectStat {
  subject: string;
  tp1Tp2Pct: number;
  tp3Tp6Pct: number;
  tdPct: number;
}

export interface UasaSubjectStat {
  subject: string;
  minCPct: number;
  tdPct: number;
}

export interface GradeCountItem {
  label: string;
  pct: number;
  count: number;
}

export interface HollandCodeItem {
  code: string;
  count: number;
}

export interface TraitScoreItem {
  trait: string;
  highPct: number;
}

export interface ProfilPbsSekolahData {
  schoolName: string;
  schoolCode: string;
  schoolType: string;
  level: string;
  location: string;
  ppd: string;
  state: string;
  status: string;
  generatedAt: string;
  sourceLabel: string;
  pbd: {
    totalRecords: number;
    tp1Tp2Pct: number;
    tp3Tp6Pct: number;
    tdPct: number;
    subjects: PbdSubjectStat[];
  };
  uasa: {
    totalRecords: number;
    overallMinCPct: number;
    grades: {
      A: number;
      B: number;
      C: number;
      D: number;
      E: number;
      F: number;
      TD: number;
    };
    subjects: UasaSubjectStat[];
  };
  pajsk: {
    year: string;
    totalStudents: number;
    grades: GradeCountItem[];
  };
  segak: {
    totalTested: number;
    fitOrAbovePct: number;
    levels: GradeCountItem[];
  };
  bmi: {
    totalRecords: number;
    normalPct: number;
    overweightObesePct: number;
    kurusPct: number;
    berlebihanPct: number;
    obesPct: number;
    age5to9Note: string;
    age10PlusNote: string;
  };
  psikometrik: {
    instrumentCount: number;
    cohortCount: number;
    totalAssessed: number;
    highestBandPct: number;
    t5DominantImk: string;
    t1: {
      students: number;
      hollandTop12: HollandCodeItem[];
    };
    t2: {
      students: number;
      itpHighPct: number;
      ketelusanPct: number;
      traits: TraitScoreItem[];
    };
    t3: {
      students: number;
      ikpHighPct: number;
      ikpConstructs: TraitScoreItem[];
      hollandTop12: HollandCodeItem[];
    };
    t4: {
      students: number;
      itpHighPct: number;
      ketelusanPct: number;
      traits: TraitScoreItem[];
    };
    t5: {
      students: number;
      hollandTop12: HollandCodeItem[];
    };
  };
}

export const PROFIL_PBS_PDF_PATH =
  '/assets/aistudio/Profil_Sekolah_-_SEKOLAH_MENENGAH_SAINS_MACHANG_d0e33ceb.pdf';

export const DEFAULT_PROFIL_PBS_SEKOLAH: ProfilPbsSekolahData = {
  schoolName: 'SEKOLAH MENENGAH SAINS MACHANG',
  schoolCode: 'DEA2191',
  schoolType: 'SBP',
  level: 'Menengah',
  location: 'Bandar',
  ppd: 'PPD MACHANG',
  state: 'KELANTAN',
  status: 'Beroperasi',
  generatedAt: '02 Dis 2026, 15:25',
  sourceLabel: 'Sistem Analisis Pentaksiran Berasaskan Sekolah (PBS)',
  pbd: {
    totalRecords: 5724,
    tp1Tp2Pct: 0.02,
    tp3Tp6Pct: 99.98,
    tdPct: 0.0,
    subjects: [
      { subject: 'Bahasa Melayu', tp1Tp2Pct: 0.0, tp3Tp6Pct: 100.0, tdPct: 0.0 },
      { subject: 'Bahasa Inggeris', tp1Tp2Pct: 0.0, tp3Tp6Pct: 100.0, tdPct: 0.0 },
      { subject: 'Matematik', tp1Tp2Pct: 0.0, tp3Tp6Pct: 100.0, tdPct: 0.0 },
      { subject: 'Sejarah', tp1Tp2Pct: 0.0, tp3Tp6Pct: 100.0, tdPct: 0.0 },
    ],
  },
  uasa: {
    totalRecords: 3478,
    overallMinCPct: 87.96,
    grades: {
      A: 32.0,
      B: 41.69,
      C: 18.09,
      D: 5.29,
      E: 2.65,
      F: 0.29,
      TD: 0.0,
    },
    subjects: [
      { subject: 'Bahasa Melayu', minCPct: 99.69, tdPct: 0.0 },
      { subject: 'Bahasa Inggeris', minCPct: 97.85, tdPct: 0.0 },
      { subject: 'Matematik', minCPct: 56.75, tdPct: 0.0 },
      { subject: 'Sejarah', minCPct: 97.55, tdPct: 0.0 },
    ],
  },
  pajsk: {
    year: '2025',
    totalStudents: 547,
    grades: [
      { label: 'Gred A', pct: 74.22, count: 406 },
      { label: 'Gred B', pct: 25.78, count: 141 },
      { label: 'Gred C', pct: 0.0, count: 0 },
      { label: 'Gred D', pct: 0.0, count: 0 },
      { label: 'Gred E', pct: 0.0, count: 0 },
      { label: 'Tiada Gred', pct: 0.0, count: 0 },
    ],
  },
  segak: {
    totalTested: 546,
    fitOrAbovePct: 93.96,
    levels: [
      { label: 'Sangat Tinggi', pct: 8.61, count: 47 },
      { label: 'Tinggi', pct: 56.59, count: 309 },
      { label: 'Cergas', pct: 28.75, count: 157 },
      { label: 'Kurang Cergas', pct: 5.68, count: 31 },
      { label: 'Tidak Cergas', pct: 0.37, count: 2 },
    ],
  },
  bmi: {
    totalRecords: 546,
    normalPct: 73.26,
    overweightObesePct: 24.0,
    kurusPct: 2.75,
    berlebihanPct: 15.38,
    obesPct: 8.61,
    age5to9Note: 'Tiada rekod (Prasekolah – Tahun 3)',
    age10PlusNote: '73.26% normal · 546 rekod (10 tahun ke atas)',
  },
  psikometrik: {
    instrumentCount: 3,
    cohortCount: 5,
    totalAssessed: 546,
    highestBandPct: 73.61,
    t5DominantImk: 'Investigatif',
    t1: {
      students: 108,
      hollandTop12: [
        { code: 'ISK', count: 14 },
        { code: 'SIK', count: 13 },
        { code: 'KSI', count: 12 },
        { code: 'SKI', count: 9 },
        { code: 'IKS', count: 7 },
        { code: 'KIS', count: 5 },
        { code: 'KSR', count: 3 },
        { code: 'SAK', count: 3 },
        { code: 'SIE', count: 3 },
        { code: 'SKR', count: 3 },
        { code: 'ASI', count: 2 },
        { code: 'IKR', count: 2 },
      ],
    },
    t2: {
      students: 104,
      itpHighPct: 63.39,
      ketelusanPct: 89.42,
      traits: [
        { trait: 'Analitikal', highPct: 87.5 },
        { trait: 'Autonomi', highPct: 85.58 },
        { trait: 'Menolong', highPct: 85.58 },
        { trait: 'Pencapaian', highPct: 84.62 },
        { trait: 'Kepelbagaian', highPct: 69.23 },
        { trait: 'Struktur', highPct: 68.27 },
        { trait: 'Ekstrovet', highPct: 59.62 },
        { trait: 'Intelektual', highPct: 58.65 },
        { trait: 'Resilien', highPct: 57.69 },
        { trait: 'Kreatif', highPct: 55.77 },
        { trait: 'Kepimpinan', highPct: 52.88 },
        { trait: 'Wawasan', highPct: 50.96 },
        { trait: 'Kritik Diri', highPct: 44.23 },
        { trait: 'Agresif', highPct: 26.92 },
      ],
    },
    t3: {
      students: 115,
      ikpHighPct: 71.48,
      ikpConstructs: [
        { trait: 'Intrapersonal', highPct: 92.17 },
        { trait: 'Eksistensial', highPct: 91.3 },
        { trait: 'Interpersonal', highPct: 91.3 },
        { trait: 'Logik Matematik', highPct: 83.48 },
        { trait: 'Verbal Linguistik BI', highPct: 75.65 },
        { trait: 'Visual Ruang', highPct: 69.57 },
        { trait: 'Kinestatik', highPct: 66.09 },
        { trait: 'Naturalis', highPct: 63.48 },
        { trait: 'Verbal Linguistik BM', highPct: 60.0 },
        { trait: 'Muzik', highPct: 21.74 },
      ],
      hollandTop12: [
        { code: 'RIK', count: 8 },
        { code: 'ASE', count: 5 },
        { code: 'RSI', count: 5 },
        { code: 'SAE', count: 5 },
        { code: 'IRA', count: 4 },
        { code: 'IRS', count: 4 },
        { code: 'RIA', count: 4 },
        { code: 'RIE', count: 4 },
        { code: 'KER', count: 3 },
        { code: 'RIS', count: 3 },
        { code: 'RKE', count: 3 },
        { code: 'SAI', count: 3 },
      ],
    },
    t4: {
      students: 114,
      itpHighPct: 77.57,
      ketelusanPct: 96.49,
      traits: [
        { trait: 'Intelektual', highPct: 96.49 },
        { trait: 'Analitikal', highPct: 92.98 },
        { trait: 'Menolong', highPct: 92.98 },
        { trait: 'Pencapaian', highPct: 92.98 },
        { trait: 'Resilien', highPct: 85.96 },
        { trait: 'Wawasan', highPct: 85.09 },
        { trait: 'Struktur', highPct: 84.21 },
        { trait: 'Kepelbagaian', highPct: 83.33 },
        { trait: 'Autonomi', highPct: 75.44 },
        { trait: 'Kepimpinan', highPct: 75.44 },
        { trait: 'Kreatif', highPct: 69.3 },
        { trait: 'Ekstrovet', highPct: 67.54 },
        { trait: 'Agresif', highPct: 42.98 },
        { trait: 'Kritik Diri', highPct: 41.23 },
      ],
    },
    t5: {
      students: 105,
      hollandTop12: [
        { code: 'RIS', count: 8 },
        { code: 'RIE', count: 7 },
        { code: 'ISR', count: 6 },
        { code: 'IKS', count: 5 },
        { code: 'IKR', count: 4 },
        { code: 'IRS', count: 4 },
        { code: 'KER', count: 4 },
        { code: 'RIK', count: 4 },
        { code: 'SIK', count: 4 },
        { code: 'SKI', count: 4 },
        { code: 'EKS', count: 3 },
        { code: 'IES', count: 3 },
      ],
    },
  },
};
