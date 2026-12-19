export type PbsQualityComponent = 'PBD' | 'PPsi' | 'SEGAK' | 'PAJSK';
export type PbsRoleTier = 'SLT' | 'ML' | 'Pelaksana';
export type PbsQualityDomain =
  | 'peranan'
  | 'pengurusan'
  | 'pementoran'
  | 'pengesanan'
  | 'pemantauan'
  | 'penyelarasan';
export type PbsResponseType = 'scale' | 'boolean';

export interface PenjaminanMutuItem {
  id: string;
  code: string;
  text: string;
  responseType: PbsResponseType;
}

export interface PenjaminanMutuSection {
  part: 'B' | 'C';
  code: string;
  domain: PbsQualityDomain;
  title: string;
  items: PenjaminanMutuItem[];
}

export interface PenjaminanMutuInstrument {
  id: string;
  code: string;
  component: PbsQualityComponent;
  roleTier: PbsRoleTier;
  roleShort: string;
  roleLabel: string;
  title: string;
  fileName: string;
  driveFileId: string;
  driveViewUrl: string;
  driveDownloadUrl: string;
  sections: PenjaminanMutuSection[];
}

export const PENJAMINAN_MUTU_DRIVE_FOLDER_URL =
  'https://drive.google.com/drive/folders/1GKS7KrO5TJ1A8zxnuzQ78s1iRkHqYiiV';

export const PENJAMINAN_MUTU_DRIVE_AUDIT = {
  totalDriveFiles: 12,
  uniqueInstruments: 11,
  duplicateFileName: 'V3GMP_INSTRUMEN_PENJAMINAN_MUTU_SEGAK_DAN_BMI_5-9T (1).docx',
  duplicateOf: 'V3GMP_INSTRUMEN_PENJAMINAN_MUTU_SEGAK_DAN_BMI_5-9T.docx',
  versionLabel: 'Instrumen Penjaminan Mutu PBS KPM — Versi 3 (V3)',
};

export const PENJAMINAN_MUTU_SCALE_LEGEND: { value: number; label: string; short: string }[] = [
  { value: 1, label: 'Sangat Tidak Menguasai / Memahami', short: 'Sangat Lemah' },
  { value: 2, label: 'Tidak Menguasai / Memahami', short: 'Tidak Menguasai' },
  { value: 3, label: 'Kurang Menguasai / Memahami', short: 'Kurang Menguasai' },
  { value: 4, label: 'Menguasai / Memahami', short: 'Menguasai' },
  { value: 5, label: 'Sangat Menguasai / Memahami', short: 'Sangat Menguasai' },
];

export const PBS_DOMAIN_META: Record<
  PbsQualityDomain,
  { label: string; shortLabel: string; partLabel: string; color: string; bgClass: string }
> = {
  peranan: {
    label: 'Bahagian B · Peranan & Penguasaan',
    shortLabel: 'Peranan (Bhg B)',
    partLabel: 'Bahagian B',
    color: '#0F2547',
    bgClass: 'bg-[#0F2547]',
  },
  pengurusan: {
    label: 'Pengurusan & Pentadbiran',
    shortLabel: 'Pengurusan',
    partLabel: 'Bahagian C1',
    color: '#475569',
    bgClass: 'bg-slate-600',
  },
  pementoran: {
    label: 'Pementoran (4P)',
    shortLabel: 'Pementoran',
    partLabel: 'Bahagian C2',
    color: '#B45309',
    bgClass: 'bg-amber-600',
  },
  pengesanan: {
    label: 'Pengesanan (4P)',
    shortLabel: 'Pengesanan',
    partLabel: 'Bahagian C3',
    color: '#0369A1',
    bgClass: 'bg-sky-700',
  },
  pemantauan: {
    label: 'Pemantauan (4P)',
    shortLabel: 'Pemantauan',
    partLabel: 'Bahagian C4',
    color: '#0F766E',
    bgClass: 'bg-teal-700',
  },
  penyelarasan: {
    label: 'Penyelarasan (4P)',
    shortLabel: 'Penyelarasan',
    partLabel: 'Bahagian C5',
    color: '#6D28D9',
    bgClass: 'bg-violet-700',
  },
};

export const PBS_COMPONENT_META: Record<
  PbsQualityComponent,
  {
    code: PbsQualityComponent;
    name: string;
    fullName: string;
    accentHex: string;
    dotClass: string;
    coordinators: string[];
    scopeNote: string;
  }
> = {
  PBD: {
    code: 'PBD',
    name: 'PBD',
    fullName: 'Pentaksiran Bilik Darjah',
    accentHex: '#0F2547',
    dotClass: 'bg-[#0F2547]',
    coordinators: ['Pn. Nor Azean Aziz', 'Pn. Wan Nasihah Wan Ahmad'],
    scopeNote: '3 lapis lengkap: SLT (PGB/GPK), ML (GKMP/KP) & GMP',
  },
  PPsi: {
    code: 'PPsi',
    name: 'PPsi',
    fullName: 'Pentaksiran Psikometrik',
    accentHex: '#0F766E',
    dotClass: 'bg-teal-600',
    coordinators: [
      'Pn. Siti Zaharah Senik',
      'En. Mohd Nor Afizi Mohamad',
      'Pn. Elmerrillia Casuarina Mohd Subal',
    ],
    scopeNote: '3 lapis lengkap: PGB, GPK HEM & Guru Bimbingan Kaunseling (GBK)',
  },
  SEGAK: {
    code: 'SEGAK',
    name: 'SEGAK & BMI',
    fullName: 'SEGAK & BMI 5–9T',
    accentHex: '#B45309',
    dotClass: 'bg-amber-600',
    coordinators: ['En. Nur Hidayat Shafia', 'En. Saimizi Othman'],
    scopeNote: '3 lapis lengkap: SLT (PGB/GPKP), ML (GKMP/KP PJPK) & GMP PJPK',
  },
  PAJSK: {
    code: 'PAJSK',
    name: 'PAJSK',
    fullName: 'Pentaksiran Aktiviti Jasmani, Sukan & Kokurikulum',
    accentHex: '#6D28D9',
    dotClass: 'bg-violet-600',
    coordinators: ['Tn. Hj. Ahmad Shahru Mohd Nor', 'Pn. Ida Hayyu Mohd Zahidi'],
    scopeNote: '2 lapis rasmi KPM V3: SLT (PGB/GPK Kokurikulum) & Guru Kokurikulum',
  },
};

export const PENJAMINAN_MUTU_INSTRUMENTS: PenjaminanMutuInstrument[] = [
  {
    "id": "v3-slt-pbd",
    "code": "V3-SLT-PBD",
    "component": "PBD",
    "roleTier": "SLT",
    "roleShort": "PGB / GPK",
    "roleLabel": "Pengetua / Guru Besar / Guru Penolong Kanan (SLT)",
    "title": "Instrumen Penjaminan Mutu PBD — PGB / GPK",
    "fileName": "V3SLT_INSTRUMEN_PENJAMINAN_MUTU_PBD.docx",
    "driveFileId": "195FCygG1ClY8ie5l-f5_pfkLaY1kS76_",
    "driveViewUrl": "https://drive.google.com/file/d/195FCygG1ClY8ie5l-f5_pfkLaY1kS76_/view?usp=sharing",
    "driveDownloadUrl": "https://drive.google.com/uc?export=download&id=195FCygG1ClY8ie5l-f5_pfkLaY1kS76_",
    "sections": [
      {
        "part": "B",
        "code": "1",
        "domain": "peranan",
        "title": "Peranan Pengetua/Guru Besar/Guru Penolong Kanan (PGB/GPK)",
        "items": [
          {
            "id": "v3-slt-pbd-b-1_1",
            "code": "1.1",
            "text": "Memahami kepentingan Pentaksiran Bilik Darjah (PBD).",
            "responseType": "scale"
          },
          {
            "id": "v3-slt-pbd-b-1_2",
            "code": "1.2",
            "text": "Menguasai konsep PBD merujuk kepada panduan pelaksanaan PBD yang sedang berkuatkuasa.",
            "responseType": "scale"
          },
          {
            "id": "v3-slt-pbd-b-1_3",
            "code": "1.3",
            "text": "Menguasai pelaksanaan PBD merujuk kepada kandungan kurikulum semasa.",
            "responseType": "scale"
          },
          {
            "id": "v3-slt-pbd-b-1_4",
            "code": "1.4",
            "text": "Menguasai kaedah pentaksiran merujuk kepada kandungan kurikulum semasa.",
            "responseType": "scale"
          },
          {
            "id": "v3-slt-pbd-b-1_5",
            "code": "1.5",
            "text": "Menguasai instrumen pentaksiran merujuk kepada kandungan kurikulum semasa.",
            "responseType": "scale"
          },
          {
            "id": "v3-slt-pbd-b-1_6",
            "code": "1.6",
            "text": "Memberi sokongan profesional berterusan kepada Guru Kanan Mata Pelajaran (GKMP)/Ketua Panitia (KP) dalam melaksanakan PBD.",
            "responseType": "boolean"
          },
          {
            "id": "v3-slt-pbd-b-1_7",
            "code": "1.7",
            "text": "Menerajui pelaksanaan PBD di peringkat sekolah",
            "responseType": "boolean"
          },
          {
            "id": "v3-slt-pbd-b-1_8",
            "code": "1.8",
            "text": "Melaksanakan penjaminan mutu PBD",
            "responseType": "boolean"
          },
          {
            "id": "v3-slt-pbd-b-1_9",
            "code": "1.9",
            "text": "Menyelesaikan isu pelaksanaan dan pengoperasian PBD",
            "responseType": "boolean"
          },
          {
            "id": "v3-slt-pbd-b-1_10",
            "code": "1.10",
            "text": "Mengukur keberkesanan tindak susul PBD",
            "responseType": "boolean"
          },
          {
            "id": "v3-slt-pbd-b-1_11",
            "code": "1.11",
            "text": "Menentusahkan laporan PBD yang disediakan untuk pihak berkepentingan.",
            "responseType": "boolean"
          },
          {
            "id": "v3-slt-pbd-b-1_12",
            "code": "1.12",
            "text": "Menerajui aktiviti pembangunan profesional berterusan dalam pelaksanaan PBD",
            "responseType": "boolean"
          },
          {
            "id": "v3-slt-pbd-b-1_13",
            "code": "1.13",
            "text": "Menentusahkan instrumen ujian akhir sesi akademik mengikut format dan Jadual Spesifikasi Ujian (JSU) yang ditetapkan. (bagi pentaksiran sumatif)",
            "responseType": "boolean"
          }
        ]
      },
      {
        "part": "C",
        "code": "1",
        "domain": "pengurusan",
        "title": "Pengurusan dan Pentadbiran",
        "items": [
          {
            "id": "v3-slt-pbd-c-1_1",
            "code": "1.1",
            "text": "Merujuk Panduan Pengurusan Pentaksiran Berasaskan Sekolah (PBS) yang sedang berkuat kuasa.",
            "responseType": "boolean"
          },
          {
            "id": "v3-slt-pbd-c-1_2",
            "code": "1.2",
            "text": "Merujuk Panduan Pelaksanaan Pentaksiran Bilik Darjah (PBD) yang sedang berkuat kuasa.",
            "responseType": "boolean"
          }
        ]
      },
      {
        "part": "C",
        "code": "2",
        "domain": "pementoran",
        "title": "Pementoran PGB/GPK melaksanakan aktiviti pementoran mengikut panduan pelaksanaan PBD:",
        "items": [
          {
            "id": "v3-slt-pbd-c-2_1",
            "code": "2.1",
            "text": "Merangka aktiviti pembangunan profesionalisme berterusan kepada guru bagi meningkatkan pengetahuan, kefahaman dan kemahiran dalam pelaksanaan PBD.",
            "responseType": "scale"
          },
          {
            "id": "v3-slt-pbd-c-2_2",
            "code": "2.2",
            "text": "Memberi bimbingan tentang pelaksanaan dan pengoperasian PBD kepada Guru Kanan Mata Pelajaran/Ketua Panitia (GKMP/KP) mengikut keperluan.",
            "responseType": "scale"
          }
        ]
      },
      {
        "part": "C",
        "code": "3",
        "domain": "pengesanan",
        "title": "Pengesanan PGB/GPK melaksanakan aktiviti pengesanan mengikut panduan pelaksanaan PBD:",
        "items": [
          {
            "id": "v3-slt-pbd-c-3_1",
            "code": "3.1",
            "text": "Menentusahkan sampel instrumen pentaksiran yang digunakan oleh guru untuk memastikan ia sesuai dan menepati kandungan kurikulum semasa.",
            "responseType": "scale"
          },
          {
            "id": "v3-slt-pbd-c-3_2",
            "code": "3.2",
            "text": "Menentusahkan sampel kaedah pentaksiran yang digunakan oleh guru untuk memastikan ia sesuai dan menepati kandungan kurikulum semasa.",
            "responseType": "scale"
          }
        ]
      },
      {
        "part": "C",
        "code": "4",
        "domain": "pemantauan",
        "title": "Pemantauan PGB/GPK melaksanakan aktiviti pemantauan mengikut panduan pelaksanaan PBD:",
        "items": [
          {
            "id": "v3-slt-pbd-c-4_1",
            "code": "4.1",
            "text": "Menentusahkan perekodan tahap penguasaan murid.",
            "responseType": "scale"
          },
          {
            "id": "v3-slt-pbd-c-4_2",
            "code": "4.2",
            "text": "Memantau pelaksanaan tindakan susulan bagi meningkatkan tahap penguasaan murid.",
            "responseType": "scale"
          },
          {
            "id": "v3-slt-pbd-c-4_3",
            "code": "4.3",
            "text": "Menentusahkan pelaporan tahap penguasaan murid sekurang-kurangnya dua kali setahun (pertengahan tahun dan akhir tahun) sebelum diserahkan kepada pihak berkepentingan.",
            "responseType": "boolean"
          }
        ]
      },
      {
        "part": "C",
        "code": "5",
        "domain": "penyelarasan",
        "title": "Penyelarasan PGB/GPK melaksanakan aktiviti penyelarasan mengikut panduan pelaksanaan PBD",
        "items": [
          {
            "id": "v3-slt-pbd-c-5_1",
            "code": "5.1",
            "text": "Menentusahkan tahap penguasaan murid yang telah diselaraskan merujuk kepada Standard Prestasi yang ditetapkan.",
            "responseType": "scale"
          },
          {
            "id": "v3-slt-pbd-c-5_2",
            "code": "5.2",
            "text": "Memberi sokongan profesional kepada GKMP/KP dalam menentukan tahap penguasaan secara adil mengikut keupayaan sebenar murid.",
            "responseType": "scale"
          }
        ]
      }
    ]
  },
  {
    "id": "v3-ml-pbd",
    "code": "V3-ML-PBD",
    "component": "PBD",
    "roleTier": "ML",
    "roleShort": "GKMP / KP",
    "roleLabel": "Guru Kanan Mata Pelajaran / Ketua Panitia (ML)",
    "title": "Instrumen Penjaminan Mutu PBD — GKMP / Ketua Panitia",
    "fileName": "V3ML_INSTRUMEN_PENJAMINAN_MUTU_PBD.docx",
    "driveFileId": "1V7U5AkF-EhBJdZdIaaGYVrPj09sjaxFV",
    "driveViewUrl": "https://drive.google.com/file/d/1V7U5AkF-EhBJdZdIaaGYVrPj09sjaxFV/view?usp=sharing",
    "driveDownloadUrl": "https://drive.google.com/uc?export=download&id=1V7U5AkF-EhBJdZdIaaGYVrPj09sjaxFV",
    "sections": [
      {
        "part": "B",
        "code": "1",
        "domain": "peranan",
        "title": "Peranan Guru Kanan Mata Pelajaran/Ketua Panitia (GKMP/KP)",
        "items": [
          {
            "id": "v3-ml-pbd-b-1_1",
            "code": "1.1",
            "text": "Memahami kepentingan Pentaksiran Bilik Darjah (PBD).",
            "responseType": "scale"
          },
          {
            "id": "v3-ml-pbd-b-1_2",
            "code": "1.2",
            "text": "Menguasai konsep PBD merujuk kepada panduan pelaksanaan PBD yang sedang berkuat kuasa.",
            "responseType": "scale"
          },
          {
            "id": "v3-ml-pbd-b-1_3",
            "code": "1.3",
            "text": "Menguasai pelaksanaan PBD merujuk kepada kandungan kurikulum semasa.",
            "responseType": "scale"
          },
          {
            "id": "v3-ml-pbd-b-1_4",
            "code": "1.4",
            "text": "Menguasai kaedah pentaksiran merujuk kepada kandungan kurikulum semasa.",
            "responseType": "scale"
          },
          {
            "id": "v3-ml-pbd-b-1_5",
            "code": "1.5",
            "text": "Menguasai instrumen pentaksiran merujuk kepada kandungan kurikulum semasa.",
            "responseType": "scale"
          },
          {
            "id": "v3-ml-pbd-b-1_6",
            "code": "1.6",
            "text": "Memberi sokongan profesional berterusan kepada guru dalam melaksanakan PBD.",
            "responseType": "boolean"
          },
          {
            "id": "v3-ml-pbd-b-1_7",
            "code": "1.7",
            "text": "Menyemak instrumen ujian akhir sesi akademik mengikut format dan Jadual Spesifikasi Ujian (JSU) yang ditetapkan (bagi pentaksiran sumatif).",
            "responseType": "boolean"
          }
        ]
      },
      {
        "part": "C",
        "code": "1",
        "domain": "pengurusan",
        "title": "Pengurusan dan Pentadbiran",
        "items": [
          {
            "id": "v3-ml-pbd-c-1_1",
            "code": "1.1",
            "text": "Merujuk Panduan Pengurusan Pentaksiran Berasaskan Sekolah (PBS) yang sedang berkuat kuasa.",
            "responseType": "boolean"
          },
          {
            "id": "v3-ml-pbd-c-1_2",
            "code": "1.2",
            "text": "Merujuk Panduan Pelaksanaan Pentaksiran Bilik Darjah (PBD) yang sedang berkuat kuasa.",
            "responseType": "boolean"
          }
        ]
      },
      {
        "part": "C",
        "code": "2",
        "domain": "pementoran",
        "title": "Pementoran GKMP/KP melaksanakan aktiviti pementoran mengikut panduan pelaksanaan PBD:",
        "items": [
          {
            "id": "v3-ml-pbd-c-2_1",
            "code": "2.1",
            "text": "Melaksanakan aktiviti pembangunan profesionalisme berterusan kepada guru bagi meningkatkan pengetahuan, kefahaman dan kemahiran dalam pelaksanaan PBD.",
            "responseType": "scale"
          },
          {
            "id": "v3-ml-pbd-c-2_2",
            "code": "2.2",
            "text": "Memberi bimbingan tentang pelaksanaan dan pengoperasian PBD kepada guru mengikut keperluan.",
            "responseType": "scale"
          }
        ]
      },
      {
        "part": "C",
        "code": "3",
        "domain": "pengesanan",
        "title": "Pengesanan GKMP/KP melaksanakan aktiviti pengesanan mengikut panduan pelaksanaan PBD:",
        "items": [
          {
            "id": "v3-ml-pbd-c-3_1",
            "code": "3.1",
            "text": "Menyemak sampel instrumen pentaksiran yang digunakan oleh guru untuk memastikan ia sesuai dan menepati kandungan kurikulum semasa.",
            "responseType": "scale"
          },
          {
            "id": "v3-ml-pbd-c-3_2",
            "code": "3.2",
            "text": "Menyemak sampel kaedah pentaksiran yang digunakan oleh guru untuk memastikan ia sesuai dan menepati kandungan kurikulum semasa.",
            "responseType": "scale"
          }
        ]
      },
      {
        "part": "C",
        "code": "4",
        "domain": "pemantauan",
        "title": "Pemantauan GKMP/KP melaksanakan aktiviti pemantauan mengikut panduan pelaksanaan PBD:",
        "items": [
          {
            "id": "v3-ml-pbd-c-4_1",
            "code": "4.1",
            "text": "Memantau perekodan tahap penguasaan murid.",
            "responseType": "scale"
          },
          {
            "id": "v3-ml-pbd-c-4_2",
            "code": "4.2",
            "text": "Memberi sokongan profesional dalam pelaksanaan tindakan susulan bagi meningkatkan tahap penguasaan murid.",
            "responseType": "scale"
          },
          {
            "id": "v3-ml-pbd-c-4_3",
            "code": "4.3",
            "text": "Mengesahkan pelaporan tahap penguasaan murid sekurang-kurangnya dua kali setahun (pertengahan tahun dan akhir tahun) sebelum diserahkan kepada pihak berkepentingan.",
            "responseType": "boolean"
          }
        ]
      },
      {
        "part": "C",
        "code": "5",
        "domain": "penyelarasan",
        "title": "Penyelarasan GKMP/KP melaksanakan aktiviti penyelarasan mengikut panduan pelaksanaan PBD:",
        "items": [
          {
            "id": "v3-ml-pbd-c-5_1",
            "code": "5.1",
            "text": "Melaksanakan sesi perbincangan bersama/dalam panitia bagi menyelaras tahap penguasaan murid merujuk kepada Standard Prestasi yang ditetapkan.",
            "responseType": "scale"
          },
          {
            "id": "v3-ml-pbd-c-5_2",
            "code": "5.2",
            "text": "Memberi sokongan profesional kepada guru dalam menentukan tahap penguasaan secara adil mengikut keupayaan sebenar murid.",
            "responseType": "scale"
          }
        ]
      }
    ]
  },
  {
    "id": "v3-gmp-pbd",
    "code": "V3-GMP-PBD",
    "component": "PBD",
    "roleTier": "Pelaksana",
    "roleShort": "GMP",
    "roleLabel": "Guru Mata Pelajaran (GMP)",
    "title": "Instrumen Penjaminan Mutu PBD — Guru Mata Pelajaran",
    "fileName": "V3GMP_INSTRUMEN_PENJAMINAN_MUTU_PBD.docx",
    "driveFileId": "1uQyvu0-mTOG744kj6_wBFlpoYcYbLs97",
    "driveViewUrl": "https://drive.google.com/file/d/1uQyvu0-mTOG744kj6_wBFlpoYcYbLs97/view?usp=sharing",
    "driveDownloadUrl": "https://drive.google.com/uc?export=download&id=1uQyvu0-mTOG744kj6_wBFlpoYcYbLs97",
    "sections": [
      {
        "part": "B",
        "code": "1",
        "domain": "peranan",
        "title": "Peranan Guru Mata Pelajaran (GMP)",
        "items": [
          {
            "id": "v3-gmp-pbd-b-1_1",
            "code": "1.1",
            "text": "Memahami kepentingan Pentaksiran Bilik Darjah (PBD).",
            "responseType": "scale"
          },
          {
            "id": "v3-gmp-pbd-b-1_2",
            "code": "1.2",
            "text": "Menguasai konsep PBD merujuk kepada panduan pelaksanaan PBD yang sedang berkuat kuasa.",
            "responseType": "scale"
          },
          {
            "id": "v3-gmp-pbd-b-1_3",
            "code": "1.3",
            "text": "Menguasai pelaksanaan PBD merujuk kepada kandungan kurikulum semasa.",
            "responseType": "scale"
          },
          {
            "id": "v3-gmp-pbd-b-1_4",
            "code": "1.4",
            "text": "Menguasai kaedah pentaksiran merujuk kepada kandungan kurikulum semasa.",
            "responseType": "scale"
          },
          {
            "id": "v3-gmp-pbd-b-1_5",
            "code": "1.5",
            "text": "Menguasai instrumen pentaksiran merujuk kepada kandungan kurikulum semasa.",
            "responseType": "scale"
          },
          {
            "id": "v3-gmp-pbd-b-1_6",
            "code": "1.6",
            "text": "Memaklumkan kepada murid tahap penguasaan yang diperoleh.",
            "responseType": "boolean"
          },
          {
            "id": "v3-gmp-pbd-b-1_7",
            "code": "1.7",
            "text": "Memberi peluang kepada murid untuk ditaksir semula.",
            "responseType": "boolean"
          },
          {
            "id": "v3-gmp-pbd-b-1_8",
            "code": "1.8",
            "text": "Membuat penilaian kendiri bagi menambah baik kualiti pengajaran dan pembelajaran (PdP).",
            "responseType": "boolean"
          },
          {
            "id": "v3-gmp-pbd-b-1_9",
            "code": "1.9",
            "text": "Merekod dan membuat catatan tahap penguasaan murid dari semasa ke semasa.",
            "responseType": "boolean"
          },
          {
            "id": "v3-gmp-pbd-b-1_10",
            "code": "1.10",
            "text": "Menyediakan pelaporan tahap penguasaan sekurang-kurangnya dua (2) kali setahun.",
            "responseType": "boolean"
          },
          {
            "id": "v3-gmp-pbd-b-1_11",
            "code": "1.11",
            "text": "Menyediakan instrumen ujian akhir sesi akademik mengikut format dan Jadual Spesifikasi Ujian (JSU) yang ditetapkan. (bagi pentaksiran sumatif)",
            "responseType": "boolean"
          }
        ]
      },
      {
        "part": "C",
        "code": "1",
        "domain": "pengurusan",
        "title": "Pengurusan dan Pentadbiran",
        "items": [
          {
            "id": "v3-gmp-pbd-c-1_1",
            "code": "1.1",
            "text": "Merujuk Panduan Pengurusan Pentaksiran Berasaskan Sekolah (PBS) yang sedang berkuat kuasa.",
            "responseType": "boolean"
          },
          {
            "id": "v3-gmp-pbd-c-1_2",
            "code": "1.2",
            "text": "Merujuk Panduan Pelaksanaan Pentaksiran Bilik Darjah (PBD) yang sedang berkuat kuasa.",
            "responseType": "boolean"
          }
        ]
      },
      {
        "part": "C",
        "code": "2",
        "domain": "pementoran",
        "title": "Pementoran GMP mengikuti aktiviti pementoran mengikut panduan pelaksanaan PBD:",
        "items": [
          {
            "id": "v3-gmp-pbd-c-2_1",
            "code": "2.1",
            "text": "Menerima latihan pembangunan profesionalisme berterusan bagi meningkatkan pengetahuan, kefahaman dan kemahiran dalam pelaksanaan PBD.",
            "responseType": "scale"
          },
          {
            "id": "v3-gmp-pbd-c-2_2",
            "code": "2.2",
            "text": "Menerima bimbingan tentang pelaksanaan dan pengoperasian PBD daripada Guru Kanan Mata Pelajaran/Ketua Panitia (GKMP/KP) mengikut keperluan.",
            "responseType": "scale"
          }
        ]
      },
      {
        "part": "C",
        "code": "3",
        "domain": "pengesanan",
        "title": "Pengesanan GMP melaksanakan aktiviti pengesanan mengikut panduan pelaksanaan PBD:",
        "items": [
          {
            "id": "v3-gmp-pbd-c-3_1",
            "code": "3.1",
            "text": "Menyediakan instrumen pentaksiran yang sesuai dan menepati kandungan kurikulum semasa.",
            "responseType": "scale"
          },
          {
            "id": "v3-gmp-pbd-c-3_2",
            "code": "3.2",
            "text": "Menggunakan instrumen pentaksiran yang sesuai dan menepati kandungan kurikulum semasa.",
            "responseType": "scale"
          },
          {
            "id": "v3-gmp-pbd-c-3_3",
            "code": "3.3",
            "text": "Memilih kaedah pentaksiran yang sesuai dan menepati kandungan kurikulum semasa.",
            "responseType": "scale"
          },
          {
            "id": "v3-gmp-pbd-c-3_4",
            "code": "3.4",
            "text": "Melaksanakan kaedah pentaksiran yang sesuai dan menepati kandungan kurikulum semasa.",
            "responseType": "scale"
          }
        ]
      },
      {
        "part": "C",
        "code": "4",
        "domain": "pemantauan",
        "title": "Pemantauan GMP melaksanakan aktiviti pemantauan mengikut panduan pelaksanaan PBD:",
        "items": [
          {
            "id": "v3-gmp-pbd-c-4_1",
            "code": "4.1",
            "text": "Melaksanakan perekodan tahap penguasaan murid.",
            "responseType": "scale"
          },
          {
            "id": "v3-gmp-pbd-c-4_2",
            "code": "4.2",
            "text": "Melaksanakan tindakan susulan bagi meningkatkan tahap penguasaan murid.",
            "responseType": "scale"
          },
          {
            "id": "v3-gmp-pbd-c-4_3",
            "code": "4.3",
            "text": "Menyerahkan pelaporan tahap penguasaan murid sekurang-kurangnya dua kali setahun (pertengahan tahun dan akhir tahun) kepada pihak berkepentingan.",
            "responseType": "boolean"
          }
        ]
      },
      {
        "part": "C",
        "code": "5",
        "domain": "penyelarasan",
        "title": "Penyelarasan GMP melaksanakan aktiviti penyelarasan mengikut panduan pelaksanaan PBD:",
        "items": [
          {
            "id": "v3-gmp-pbd-c-5_1",
            "code": "5.1",
            "text": "Melaksanakan perbincangan dalam panitia bagi menyelaras tahap penguasaan murid merujuk kepada Standard Prestasi yang ditetapkan.",
            "responseType": "scale"
          },
          {
            "id": "v3-gmp-pbd-c-5_2",
            "code": "5.2",
            "text": "Menentukan tahap penguasaan murid secara adil mengikut keupayaan sebenar murid merujuk kepada Standard Prestasi yang ditetapkan.",
            "responseType": "scale"
          }
        ]
      }
    ]
  },
  {
    "id": "v3-pgb-ppsi",
    "code": "V3-PGB-PPsi",
    "component": "PPsi",
    "roleTier": "SLT",
    "roleShort": "PGB",
    "roleLabel": "Pengetua / Guru Besar (PGB)",
    "title": "Instrumen Penjaminan Mutu PPsi — Pengetua / Guru Besar",
    "fileName": "V3PGB_INSTRUMEN_PENJAMINAN_MUTU_PPsi.docx",
    "driveFileId": "1_dTT33apaOE-goW-D1jg4j-5kpC6nwS0",
    "driveViewUrl": "https://drive.google.com/file/d/1_dTT33apaOE-goW-D1jg4j-5kpC6nwS0/view?usp=sharing",
    "driveDownloadUrl": "https://drive.google.com/uc?export=download&id=1_dTT33apaOE-goW-D1jg4j-5kpC6nwS0",
    "sections": [
      {
        "part": "B",
        "code": "1",
        "domain": "peranan",
        "title": "Peranan Pengetua/Guru Besar (PGB)",
        "items": [
          {
            "id": "v3-pgb-ppsi-b-1_1",
            "code": "1.1",
            "text": "Memahami kepentingan Pentaksiran Psikometrik (PPsi).",
            "responseType": "scale"
          },
          {
            "id": "v3-pgb-ppsi-b-1_2",
            "code": "1.2",
            "text": "Menguasai konsep PPsi merujuk kepada panduan pelaksanaan PPsi yang sedang berkuat kuasa.",
            "responseType": "scale"
          },
          {
            "id": "v3-pgb-ppsi-b-1_3",
            "code": "1.3",
            "text": "Menguasai pelaksanaan PPsi merujuk kepada panduan pelaksanaan PPsi yang sedang berkuat kuasa.",
            "responseType": "scale"
          },
          {
            "id": "v3-pgb-ppsi-b-1_4",
            "code": "1.4",
            "text": "Menguasai instrumen PPsi merujuk kepada manual pentadbiran instrumen semasa.",
            "responseType": "scale"
          },
          {
            "id": "v3-pgb-ppsi-b-1_5",
            "code": "1.5",
            "text": "Menerajui pelaksanaan PPsi di peringkat sekolah",
            "responseType": "boolean"
          },
          {
            "id": "v3-pgb-ppsi-b-1_6",
            "code": "1.6",
            "text": "Melaksanakan penjaminan mutu PPsi.",
            "responseType": "boolean"
          },
          {
            "id": "v3-pgb-ppsi-b-1_7",
            "code": "1.7",
            "text": "Menyelesaikan isu pelaksanaan dan pengoperasian PPsi.",
            "responseType": "boolean"
          },
          {
            "id": "v3-pgb-ppsi-b-1_8",
            "code": "1.8",
            "text": "Mengukur keberkesanan tindak susul PPsi.",
            "responseType": "boolean"
          },
          {
            "id": "v3-pgb-ppsi-b-1_9",
            "code": "1.9",
            "text": "Menentusahkan laporan PPsi yang disediakan untuk pihak berkepentingan.",
            "responseType": "boolean"
          },
          {
            "id": "v3-pgb-ppsi-b-1_10",
            "code": "1.10",
            "text": "Menerajui aktiviti pembangunan profesional berterusan dalam pelaksanaan PPsi.",
            "responseType": "boolean"
          }
        ]
      },
      {
        "part": "C",
        "code": "1",
        "domain": "pengurusan",
        "title": "Pengurusan dan Pentadbiran",
        "items": [
          {
            "id": "v3-pgb-ppsi-c-1_1",
            "code": "1.1",
            "text": "Merujuk Panduan Pengurusan Pentaksiran Berasaskan Sekolah (PBS) yang sedang berkuat kuasa.",
            "responseType": "boolean"
          },
          {
            "id": "v3-pgb-ppsi-c-1_2",
            "code": "1.2",
            "text": "Merujuk Panduan Pelaksanaan Pentaksiran Psikometrik (PPsi) yang sedang berkuat kuasa.",
            "responseType": "boolean"
          }
        ]
      },
      {
        "part": "C",
        "code": "2",
        "domain": "pementoran",
        "title": "Pementoran PGB melaksanakan aktiviti pementoran berdasarkan panduan pelaksanaan PPsi:",
        "items": [
          {
            "id": "v3-pgb-ppsi-c-2_1",
            "code": "2.1",
            "text": "Merangka aktiviti pembangunan profesionalisme berterusan kepada Guru Bimbingan dan Kaunseling/Guru Bimbingan Lantikan Dalaman (GBK/GBLD) bagi meningkatkan pengetahuan, kefahaman dan kemahiran dalam pelaksanaan PPsi.",
            "responseType": "scale"
          },
          {
            "id": "v3-pgb-ppsi-c-2_2",
            "code": "2.2",
            "text": "Memberi bimbingan tentang pelaksanaan dan pengoperasian PPsi kepada Guru Penolong Kanan Hal Ehwal Murid (GPK HEM) mengikut keperluan.",
            "responseType": "scale"
          }
        ]
      },
      {
        "part": "C",
        "code": "3",
        "domain": "pengesanan",
        "title": "Pengesanan PGB melaksanakan aktiviti pengesanan berdasarkan panduan pelaksanaan PPsi:",
        "items": [
          {
            "id": "v3-pgb-ppsi-c-3_1",
            "code": "3.1",
            "text": "Menentusahkan sampel instrumen pentaksiran yang digunakan oleh GBK/GBLD untuk memastikan ia adalah terkini dan sah daripada Lembaga Peperiksaan.",
            "responseType": "scale"
          },
          {
            "id": "v3-pgb-ppsi-c-3_2",
            "code": "3.2",
            "text": "Menentusahkan prosedur dipatuhi semasa pentaksiran dijalankan.",
            "responseType": "scale"
          }
        ]
      },
      {
        "part": "C",
        "code": "4",
        "domain": "pemantauan",
        "title": "Pemantauan PGB melaksanakan aktiviti pemantauan berdasarkan panduan pelaksanaan PPsi:",
        "items": [
          {
            "id": "v3-pgb-ppsi-c-4_1",
            "code": "4.1",
            "text": "Menentusahkan perekodan skor/keputusan PPsi murid ke dalam sistem.",
            "responseType": "boolean"
          },
          {
            "id": "v3-pgb-ppsi-c-4_2",
            "code": "4.2",
            "text": "Memantau pelaksanaan tindakan susulan berdasarkan profil skor murid.",
            "responseType": "scale"
          },
          {
            "id": "v3-pgb-ppsi-c-4_3",
            "code": "4.3",
            "text": "Menentusahkan pelaporan keputusan PPsi murid sekurang-kurangnya sekali setahun sebelum diserahkan kepada pihak berkepentingan.",
            "responseType": "boolean"
          }
        ]
      },
      {
        "part": "C",
        "code": "5",
        "domain": "penyelarasan",
        "title": "Penyelarasan PGB melaksanakan aktiviti penyelarasan berdasarkan panduan pelaksanaan PPsi:",
        "items": [
          {
            "id": "v3-pgb-ppsi-c-5_1",
            "code": "5.1",
            "text": "Menentusahkan skor murid yang telah diselaraskan merujuk kepada Manual Pentadbiran Instrumen yang ditetapkan.",
            "responseType": "scale"
          },
          {
            "id": "v3-pgb-ppsi-c-5_2",
            "code": "5.2",
            "text": "Memberi sokongan profesional dalam pelaksanaan tindakan susulan bagi membantu pembangunan potensi dan hala tuju murid.",
            "responseType": "scale"
          }
        ]
      }
    ]
  },
  {
    "id": "v3-gpkhem-ppsi",
    "code": "V3-GPKHEM-PPsi",
    "component": "PPsi",
    "roleTier": "ML",
    "roleShort": "GPK HEM",
    "roleLabel": "Guru Penolong Kanan Hal Ehwal Murid (GPK HEM)",
    "title": "Instrumen Penjaminan Mutu PPsi — GPK HEM",
    "fileName": "V3GPKHEM_INSTRUMEN_PENJAMINAN_MUTU_PPsi.docx",
    "driveFileId": "1tqYaUXg7c8vPm405VE6tKpiw6Nm_6LXN",
    "driveViewUrl": "https://drive.google.com/file/d/1tqYaUXg7c8vPm405VE6tKpiw6Nm_6LXN/view?usp=sharing",
    "driveDownloadUrl": "https://drive.google.com/uc?export=download&id=1tqYaUXg7c8vPm405VE6tKpiw6Nm_6LXN",
    "sections": [
      {
        "part": "B",
        "code": "1",
        "domain": "peranan",
        "title": "Peranan Guru Penolong Kanan Hal Ehwal Murid (GPK HEM)",
        "items": [
          {
            "id": "v3-gpkhem-ppsi-b-1_1",
            "code": "1.1",
            "text": "Memahami kepentingan Pentaksiran Psikometrik (PPsi).",
            "responseType": "scale"
          },
          {
            "id": "v3-gpkhem-ppsi-b-1_2",
            "code": "1.2",
            "text": "Menguasai konsep PPsi merujuk kepada panduan pelaksanaan PPsi yang sedang berkuat kuasa.",
            "responseType": "scale"
          },
          {
            "id": "v3-gpkhem-ppsi-b-1_3",
            "code": "1.3",
            "text": "Menguasai pelaksanaan PPsi merujuk kepada panduan pelaksanaan PPsi yang sedang berkuat kuasa.",
            "responseType": "scale"
          },
          {
            "id": "v3-gpkhem-ppsi-b-1_4",
            "code": "1.4",
            "text": "Menguasai instrumen PPsi merujuk kepada manual pentadbiran instrumen semasa.",
            "responseType": "scale"
          },
          {
            "id": "v3-gpkhem-ppsi-b-1_5",
            "code": "1.5",
            "text": "Memberi sokongan profesional berterusan kepada Guru Bimbingan dan Kaunseling/Guru Bimbingan Lantikan Dalaman (GBK/GBLD) dalam melaksanakan PPsi.",
            "responseType": "boolean"
          }
        ]
      },
      {
        "part": "C",
        "code": "1",
        "domain": "pengurusan",
        "title": "Pengurusan dan Pentadbiran",
        "items": [
          {
            "id": "v3-gpkhem-ppsi-c-1_1",
            "code": "1.1",
            "text": "Merujuk Panduan Pengurusan Pentaksiran Berasaskan Sekolah (PBS) yang sedang berkuat kuasa.",
            "responseType": "boolean"
          },
          {
            "id": "v3-gpkhem-ppsi-c-1_2",
            "code": "1.2",
            "text": "Merujuk Panduan Pelaksanaan Pentaksiran Psikometrik (PPsi) yang sedang berkuat kuasa.",
            "responseType": "boolean"
          }
        ]
      },
      {
        "part": "C",
        "code": "2",
        "domain": "pementoran",
        "title": "Pementoran GPK HEM melaksanakan aktiviti pementoran berdasarkan panduan pelaksanaan PPsi:",
        "items": [
          {
            "id": "v3-gpkhem-ppsi-c-2_1",
            "code": "2.1",
            "text": "Melaksanakan aktiviti pembangunan profesionalisme berterusan kepada GBK/GBLD bagi meningkatkan pengetahuan, kefahaman dan kemahiran dalam pelaksanaan PPsi.",
            "responseType": "scale"
          },
          {
            "id": "v3-gpkhem-ppsi-c-2_2",
            "code": "2.2",
            "text": "Memberi bimbingan tentang pelaksanaan dan pengoperasian PPsi kepada GBK/GBLD mengikut keperluan.",
            "responseType": "scale"
          }
        ]
      },
      {
        "part": "C",
        "code": "3",
        "domain": "pengesanan",
        "title": "Pengesanan GPK HEM melaksanakan aktiviti pengesanan berdasarkan panduan pelaksanaan PPsi:",
        "items": [
          {
            "id": "v3-gpkhem-ppsi-c-3_1",
            "code": "3.1",
            "text": "Menyemak sampel instrumen pentaksiran yang digunakan oleh GBK/GBLD untuk memastikan ia adalah terkini dan sah daripada Lembaga Peperiksaan.",
            "responseType": "scale"
          },
          {
            "id": "v3-gpkhem-ppsi-c-3_2",
            "code": "3.2",
            "text": "Menyemak prosedur dipatuhi semasa pentaksiran dijalankan.",
            "responseType": "scale"
          }
        ]
      },
      {
        "part": "C",
        "code": "4",
        "domain": "pemantauan",
        "title": "Pemantauan GPK HEM melaksanakan aktiviti pemantauan berdasarkan panduan pelaksanaan PPsi:",
        "items": [
          {
            "id": "v3-gpkhem-ppsi-c-4_1",
            "code": "4.1",
            "text": "Memantau perekodan skor/keputusan PPsi murid.",
            "responseType": "boolean"
          },
          {
            "id": "v3-gpkhem-ppsi-c-4_2",
            "code": "4.2",
            "text": "Memberi sokongan profesional dan khidmat nasihat dalam pelaksanaan tindakan susulan bagi membantu pembangunan potensi murid.",
            "responseType": "scale"
          },
          {
            "id": "v3-gpkhem-ppsi-c-4_3",
            "code": "4.3",
            "text": "Menyemak pelaporan keputusan PPsi murid sekurang-kurangnya sekali setahun sebelum diserahkan kepada pihak berkepentingan.",
            "responseType": "boolean"
          }
        ]
      },
      {
        "part": "C",
        "code": "5",
        "domain": "penyelarasan",
        "title": "Penyelarasan GPK HEM melaksanakan aktiviti penyelarasan berdasarkan panduan pelaksanaan PPsi:",
        "items": [
          {
            "id": "v3-gpkhem-ppsi-c-5_1",
            "code": "5.1",
            "text": "Melaksanakan sesi perbincangan bersama GBK/GBLD bagi menyelaras prosedur pentadbiran dan interpretasi profil murid merujuk kepada Panduan Pelaksanaan PPsi.",
            "responseType": "scale"
          },
          {
            "id": "v3-gpkhem-ppsi-c-5_2",
            "code": "5.2",
            "text": "Memberi sokongan profesional dalam pelaksanaan tindakan susulan bagi membantu pembangunan potensi dan hala tuju murid.",
            "responseType": "scale"
          }
        ]
      }
    ]
  },
  {
    "id": "v3-gbk-ppsi",
    "code": "V3-GBK-PPsi",
    "component": "PPsi",
    "roleTier": "Pelaksana",
    "roleShort": "GBK / GBLD",
    "roleLabel": "Guru Bimbingan dan Kaunseling (GBK / GBLD)",
    "title": "Instrumen Penjaminan Mutu PPsi — Guru Bimbingan & Kaunseling",
    "fileName": "V3GBK_INSTRUMEN_PENJAMINAN_MUTU_PPsi.docx",
    "driveFileId": "1yNyoiw_EKGa16h5xMQcDyLT6UB6CqKps",
    "driveViewUrl": "https://drive.google.com/file/d/1yNyoiw_EKGa16h5xMQcDyLT6UB6CqKps/view?usp=sharing",
    "driveDownloadUrl": "https://drive.google.com/uc?export=download&id=1yNyoiw_EKGa16h5xMQcDyLT6UB6CqKps",
    "sections": [
      {
        "part": "B",
        "code": "1",
        "domain": "peranan",
        "title": "Peranan Guru Bimbingan dan Kaunseling/Guru Bimbingan Lantikan Dalaman (GBK/GBLD)",
        "items": [
          {
            "id": "v3-gbk-ppsi-b-1_1",
            "code": "1.1",
            "text": "Memahami kepentingan Pentaksiran Psikometrik (PPsi).",
            "responseType": "scale"
          },
          {
            "id": "v3-gbk-ppsi-b-1_2",
            "code": "1.2",
            "text": "Menguasai konsep PPsi merujuk kepada panduan pelaksanaan PPsi yang sedang berkuat kuasa.",
            "responseType": "scale"
          },
          {
            "id": "v3-gbk-ppsi-b-1_3",
            "code": "1.3",
            "text": "Menguasai pelaksanaan PPsi merujuk kepada panduan pelaksanaan PPsi yang sedang berkuat kuasa.",
            "responseType": "scale"
          },
          {
            "id": "v3-gbk-ppsi-b-1_4",
            "code": "1.4",
            "text": "Menguasai instrumen PPsi merujuk kepada manual pentadbiran instrumen semasa.",
            "responseType": "scale"
          },
          {
            "id": "v3-gbk-ppsi-b-1_5",
            "code": "1.5",
            "text": "Melaksanakan PPsi seperti yang dirancang.",
            "responseType": "boolean"
          },
          {
            "id": "v3-gbk-ppsi-b-1_6",
            "code": "1.6",
            "text": "Menerangkan kepada murid/ibu bapa/penjaga berkaitan skor yang diperoleh.",
            "responseType": "boolean"
          },
          {
            "id": "v3-gbk-ppsi-b-1_7",
            "code": "1.7",
            "text": "Membuat penilaian kendiri bagi menambah baik kualiti pengurusan PPsi.",
            "responseType": "boolean"
          },
          {
            "id": "v3-gbk-ppsi-b-1_8",
            "code": "1.8",
            "text": "Menyediakan pelaporan skor murid kepada pihak berkepentingan.",
            "responseType": "boolean"
          }
        ]
      },
      {
        "part": "C",
        "code": "1",
        "domain": "pengurusan",
        "title": "Pengurusan dan Pentadbiran",
        "items": [
          {
            "id": "v3-gbk-ppsi-c-1_1",
            "code": "1.1",
            "text": "Merujuk Pengurusan Pentaksiran Berasaskan Sekolah (PBS) yang sedang berkuat kuasa.",
            "responseType": "boolean"
          },
          {
            "id": "v3-gbk-ppsi-c-1_2",
            "code": "1.2",
            "text": "Merujuk Panduan Pelaksanaan Pentaksiran Psikometrik (PPsi) yang sedang berkuat kuasa.",
            "responseType": "boolean"
          }
        ]
      },
      {
        "part": "C",
        "code": "2",
        "domain": "pementoran",
        "title": "Pementoran GBK/GBLD mengikuti aktiviti pementoran mengikut panduan pelaksanaan PPsi:",
        "items": [
          {
            "id": "v3-gbk-ppsi-c-2_1",
            "code": "2.1",
            "text": "Menerima latihan pembangunan profesionalisme berterusan bagi meningkatkan pengetahuan, kefahaman dan kemahiran dalam pelaksanaan PPsi.",
            "responseType": "scale"
          },
          {
            "id": "v3-gbk-ppsi-c-2_2",
            "code": "2.2",
            "text": "Menerima bimbingan tentang pelaksanaan dan pengurusan PPsi daripada Guru Penolong Kanan Hal Ehwal Murid (GPK HEM) mengikut keperluan.",
            "responseType": "scale"
          }
        ]
      },
      {
        "part": "C",
        "code": "3",
        "domain": "pengesanan",
        "title": "Pengesanan GBK/GBLD melaksanakan aktiviti pengesanan mengikut panduan pelaksanaan PPsi:",
        "items": [
          {
            "id": "v3-gbk-ppsi-c-3_1",
            "code": "3.1",
            "text": "Menggunakan instrumen pentaksiran yang terkini daripada Lembaga Peperiksaan.",
            "responseType": "scale"
          },
          {
            "id": "v3-gbk-ppsi-c-3_2",
            "code": "3.2",
            "text": "Mematuhi prosedur yang ditetapkan semasa pentaksiran dijalankan.",
            "responseType": "scale"
          }
        ]
      },
      {
        "part": "C",
        "code": "4",
        "domain": "pemantauan",
        "title": "Pemantauan GBK/GBLD melaksanakan aktiviti pemantauan mengikut panduan pelaksanaan PPsi:",
        "items": [
          {
            "id": "v3-gbk-ppsi-c-4_1",
            "code": "4.1",
            "text": "Melaksanakan perokodan skor PPSi murid.",
            "responseType": "scale"
          },
          {
            "id": "v3-gbk-ppsi-c-4_2",
            "code": "4.2",
            "text": "Melaksanakan tindakan susulan berdasarkan profil skor murid.",
            "responseType": "scale"
          },
          {
            "id": "v3-gbk-ppsi-c-4_3",
            "code": "4.3",
            "text": "Menyerahkan pelaporan keputusan PPsi sekurang-kurangnya sekali setahun kepada pihak berkepentingan.",
            "responseType": "boolean"
          }
        ]
      },
      {
        "part": "C",
        "code": "5",
        "domain": "penyelarasan",
        "title": "Penyelarasan GBK/GBLD melaksanakan aktiviti penyelarasan mengikut panduan pelaksanaan PPsi:",
        "items": [
          {
            "id": "v3-gbk-ppsi-c-5_1",
            "code": "5.1",
            "text": "Melaksanakan perbincangan bersama GPK HEM bagi menyelaras prosedur pentadbiran dan interpretasi profil murid merujuk kepada Panduan Pelaksanaan PPsi.",
            "responseType": "scale"
          }
        ]
      }
    ]
  },
  {
    "id": "v3-slt-segak",
    "code": "V3-SLT-SEGAK",
    "component": "SEGAK",
    "roleTier": "SLT",
    "roleShort": "PGB / GPKP",
    "roleLabel": "Pengetua / Guru Besar / GPK Pentadbiran (SLT)",
    "title": "Instrumen Penjaminan Mutu SEGAK & BMI 5-9T — PGB / GPK Pentadbiran",
    "fileName": "V3SLT_INSTRUMEN_PENJAMINAN_MUTU_SEGAK_DAN_BMI_5-9T.docx",
    "driveFileId": "1nzfP2WxNbgOOPd06o2VD-xxMsOOdMvBy",
    "driveViewUrl": "https://drive.google.com/file/d/1nzfP2WxNbgOOPd06o2VD-xxMsOOdMvBy/view?usp=sharing",
    "driveDownloadUrl": "https://drive.google.com/uc?export=download&id=1nzfP2WxNbgOOPd06o2VD-xxMsOOdMvBy",
    "sections": [
      {
        "part": "B",
        "code": "1",
        "domain": "peranan",
        "title": "Peranan Pengetua/Guru Besar/Guru Penolong Kanan Pentadbiran (PGB/GPK Pentadbiran)",
        "items": [
          {
            "id": "v3-slt-segak-b-1_1",
            "code": "1.1",
            "text": "Menguasai matlamat dan objektif SEGAK dan BMI 5-9T.",
            "responseType": "boolean"
          },
          {
            "id": "v3-slt-segak-b-1_2",
            "code": "1.2",
            "text": "Memahami pelaksanaan Ujian SEGAK dan BMI 5-9T.",
            "responseType": "boolean"
          },
          {
            "id": "v3-slt-segak-b-1_3",
            "code": "1.3",
            "text": "Mengeluarkan arahan/peringatan pada peringkat sekolah bagi pelaksanaan ujian SEGAK dan BMI 5-9T.",
            "responseType": "boolean"
          },
          {
            "id": "v3-slt-segak-b-1_4",
            "code": "1.4",
            "text": "Memastikan surat kebenaran murid melakukan ujian SEGAK dan BMI 5-9T dikeluarkan kepada ibu/bapa/penjaga.",
            "responseType": "boolean"
          },
          {
            "id": "v3-slt-segak-b-1_5",
            "code": "1.5",
            "text": "Memastikan Ketua Panitia PJPK/ Penyelaras SEGAK dan BMI 5-9T melatih dan membimbing guru sebagai penguji ujian SEGAK dan BMI 5-9T.",
            "responseType": "boolean"
          },
          {
            "id": "v3-slt-segak-b-1_6",
            "code": "1.6",
            "text": "Memastikan peralatan ujian SEGAK dan BMI 5-9T adalah mengikut spesifikasi, selamat dan mencukupi dengan bilangan murid.",
            "responseType": "boolean"
          },
          {
            "id": "v3-slt-segak-b-1_7",
            "code": "1.7",
            "text": "Memastikan ujian SEGAK dan BMI 5-9T dilaksanakan mengikut prosedur yang betul seperti dalam Buku Panduan SEGAK (2016) BPK dan Buku Panduan BMI 5-9T (2021) KPM.",
            "responseType": "boolean"
          },
          {
            "id": "v3-slt-segak-b-1_8",
            "code": "1.8",
            "text": "Memastikan GKMP/KP PJPK/ Penyelaras SEGAK dan BMI 5-9T melaksanakan penjaminan mutu pelaksanaan ujian SEGAK dan BMI 5-9T.",
            "responseType": "boolean"
          },
          {
            "id": "v3-slt-segak-b-1_9",
            "code": "1.9",
            "text": "Menyemak dan mengesahkan keputusan ujian SEGAK dan BMI 5-9T.",
            "responseType": "boolean"
          },
          {
            "id": "v3-slt-segak-b-1_10",
            "code": "1.10",
            "text": "Mengurus tindakan susulan berdasarkan dapatan analisis keputusan Ujian SEGAK dan BMI 5-9T bagi tujuan intervensi kepada murid.",
            "responseType": "boolean"
          },
          {
            "id": "v3-slt-segak-b-1_11",
            "code": "1.11",
            "text": "Mengambil tindakan susulan bagi tujuan penambahbaikan pelaksanaan SEGAK dan BMI 5-9T.",
            "responseType": "boolean"
          }
        ]
      },
      {
        "part": "C",
        "code": "1",
        "domain": "pengurusan",
        "title": "Pengurusan dan Pentadbiran",
        "items": [
          {
            "id": "v3-slt-segak-c-1_1",
            "code": "1.1",
            "text": "Merujuk Panduan Pengurusan Pentaksiran Berasaskan Sekolah (PBS) yang berkuat kuasa.",
            "responseType": "boolean"
          },
          {
            "id": "v3-slt-segak-c-1_2",
            "code": "1.2",
            "text": "Merujuk Buku Panduan Standard Kecergasan Fizikal Kebangsaan untuk Murid Sekolah Malaysia (SEGAK), (2016) BPK dan/atau Buku Panduan Standard Pengukuran Indeks Jisim Badan (Body Mass Index) untuk Murid Sekolah Malaysia Berumur Lima hingga Sembilan Tahun (BMI 5-9T) (2021) KPM.",
            "responseType": "boolean"
          },
          {
            "id": "v3-slt-segak-c-1_3",
            "code": "1.3",
            "text": "Memastikan penjaminan mutu pelaksanaan SEGAK dan BMI 5-9T dijadikan sebagai agenda tetap dalam mesyuarat jawatankuasa PBS sekolah.",
            "responseType": "boolean"
          },
          {
            "id": "v3-slt-segak-c-1_4",
            "code": "1.4",
            "text": "Memastikan penjaminan mutu pelaksanaan SEGAK dan BMI 5-9T dilaksanakan di sekolah.",
            "responseType": "boolean"
          }
        ]
      },
      {
        "part": "C",
        "code": "2",
        "domain": "pementoran",
        "title": "Pementoran PGB/GPK Pentadbiran melaksanakan aktiviti pementoran berdasarkan panduan pelaksanaan SEGAK dan BMI 5-9T.",
        "items": [
          {
            "id": "v3-slt-segak-c-2_1",
            "code": "2.1",
            "text": "Membimbing GPK/GKMP/KP PJPK bagi meningkatkan kefahaman dan mutu pelaksanaan SEGAK dan BMI 5-9T dari semasa ke semasa.",
            "responseType": "scale"
          },
          {
            "id": "v3-slt-segak-c-2_2",
            "code": "2.2",
            "text": "Mengadakan pembangunan profesionalisme berterusan (kursus, PLC, mentor-menti dan sebagainya) bagi meningkatkan kefahaman dan kemahiran guru dalam pelaksanaan SEGAK dan BMI 5-9T.",
            "responseType": "scale"
          }
        ]
      },
      {
        "part": "C",
        "code": "3",
        "domain": "pengesanan",
        "title": "Pengesanan PGB/GPK melaksanakan aktiviti pengesanan berdasarkan panduan pelaksanaan SEGAK dan BMI 5-9T.",
        "items": [
          {
            "id": "v3-slt-segak-c-3_1",
            "code": "3.1",
            "text": "Memastikan prosedur ujian SEGAK dan/atau BMI 5-9T yang dilaksanakan oleh guru menepati prosedur ujian yang ditetapkan.",
            "responseType": "boolean"
          },
          {
            "id": "v3-slt-segak-c-3_2",
            "code": "3.2",
            "text": "Memastikan peralatan ujian yang digunakan oleh guru bersesuaian dan menepati Buku Panduan SEGAK (2016), BPK dan/atau Buku Panduan BMI 5-9T (2021), KPM.",
            "responseType": "boolean"
          },
          {
            "id": "v3-slt-segak-c-3_3",
            "code": "3.3",
            "text": "Memastikan kebolehtadbiran dan kesesuaian pengelolaan ujian SEGAK dan/atau BMI 5-9T dengan bilangan murid, tempat dan peralatan.",
            "responseType": "boolean"
          }
        ]
      },
      {
        "part": "C",
        "code": "4",
        "domain": "pemantauan",
        "title": "Pemantauan PGB/GPK Pentadbiran melaksanakan aktiviti pemantauan berdasarkan panduan pelaksanaan SEGAK dan BMI 5-9T.",
        "items": [
          {
            "id": "v3-slt-segak-c-4_1",
            "code": "4.1",
            "text": "Memastikan pengurusan dan pelaksanaan ujian SEGAK dan/atau BMI 5-9T mengikut garis panduan semasa yang disediakan.",
            "responseType": "boolean"
          },
          {
            "id": "v3-slt-segak-c-4_2",
            "code": "4.2",
            "text": "Memastikan pelaksanaan ujian SEGAK dan/atau BMI 5-9T mematuhi tempoh masa yang ditetapkan oleh KPM.",
            "responseType": "boolean"
          },
          {
            "id": "v3-slt-segak-c-4_3",
            "code": "4.3",
            "text": "Memastikan perekodan keputusan ujian menggunakan Borang SEGAK Sekolah Rendah (BSSR)/ Borang SEGAK Sekolah Menengah (BSSM)/ Borang BMI 5-9T.",
            "responseType": "boolean"
          },
          {
            "id": "v3-slt-segak-c-4_4",
            "code": "4.4",
            "text": "Memastikan perekodan keputusan ujian dilaksanakan secara dalam talian dengan mematuhi tempoh masa yang ditetapkan oleh KPM.",
            "responseType": "boolean"
          },
          {
            "id": "v3-slt-segak-c-4_5",
            "code": "4.5",
            "text": "Memastikan keputusan Ujian SEGAK dan/atau BMI 5-9T murid dianalisis bagi tujuan tindakan susulan dan pelaporan.",
            "responseType": "boolean"
          },
          {
            "id": "v3-slt-segak-c-4_6",
            "code": "4.6",
            "text": "Memastikan pelaporan keputusan ujian SEGAK dan/atau BMI 5-9T murid diberi dua (2) kali setahun kepada pihak yang berkepentingan seperti murid dan ibu bapa/penjaga.",
            "responseType": "boolean"
          }
        ]
      },
      {
        "part": "C",
        "code": "5",
        "domain": "penyelarasan",
        "title": "Penyelarasan PGB/GPK Pentadbiran melaksanakan aktiviti penyelarasan berdasarkan panduan pelaksanaan SEGAK dan BMI 5-9T.",
        "items": [
          {
            "id": "v3-slt-segak-c-5_1",
            "code": "5.1",
            "text": "Memastikan guru mempunyai pengetahuan dan pemahaman yang jelas dalam pelaksanaan ujian kecergasan dan BMI murid berpandukan prosedur yang ditetapkan dalam Buku Panduan SEGAK dan Buku Panduan BMI 5-9T.",
            "responseType": "scale"
          },
          {
            "id": "v3-slt-segak-c-5_2",
            "code": "5.2",
            "text": "Memastikan guru mengetahui dan memahami penentuan skor ujian SEGAK dan BMI 5-9T murid dengan merujuk kepada prosedur ujian yang ditetapkan dalam Buku Panduan SEGAK dan Buku Panduan BMI 5-9T.",
            "responseType": "scale"
          },
          {
            "id": "v3-slt-segak-c-5_3",
            "code": "5.3",
            "text": "Memastikan guru mempunyai pengetahuan dan pemahaman yang jelas dalam menentukan status BMI dan status kecergasan fizikal berdasarkan norma setiap ujian yang ditetapkan dalam Buku Panduan SEGAK dan Buku Panduan BMI 5-9T.",
            "responseType": "scale"
          }
        ]
      }
    ]
  },
  {
    "id": "v3-ml-segak",
    "code": "V3-ML-SEGAK",
    "component": "SEGAK",
    "roleTier": "ML",
    "roleShort": "GKMP / KP PJPK",
    "roleLabel": "GKMP / Ketua Panitia PJPK (ML)",
    "title": "Instrumen Penjaminan Mutu SEGAK & BMI 5-9T — GKMP / KP PJPK",
    "fileName": "V3ML_INSTRUMEN_PENJAMINAN_MUTU_SEGAK_DAN_BMI_5-9T.docx",
    "driveFileId": "1LFGLeBqaJ6gLJWIxnzeKaqtBctPcGbzQ",
    "driveViewUrl": "https://drive.google.com/file/d/1LFGLeBqaJ6gLJWIxnzeKaqtBctPcGbzQ/view?usp=sharing",
    "driveDownloadUrl": "https://drive.google.com/uc?export=download&id=1LFGLeBqaJ6gLJWIxnzeKaqtBctPcGbzQ",
    "sections": [
      {
        "part": "B",
        "code": "1",
        "domain": "peranan",
        "title": "Peranan Guru Kanan Mata Pelajaran (GKMP)/Ketua Panitia Pendidikan Jasmani dan Pendidikan Kesihatan (KP PJPK)",
        "items": [
          {
            "id": "v3-ml-segak-b-1_1",
            "code": "1.1",
            "text": "Menguasai matlamat dan objektif SEGAK dan/atau BMI 5-9T.",
            "responseType": "boolean"
          },
          {
            "id": "v3-ml-segak-b-1_2",
            "code": "1.2",
            "text": "Memahami pelaksanaan Ujian SEGAK dan/atau BMI 5-9T.",
            "responseType": "boolean"
          },
          {
            "id": "v3-ml-segak-b-1_3",
            "code": "1.3",
            "text": "Mengadakan mesyuarat penyelarasan penjaminan mutu SEGAK dan BMI 5-9T.",
            "responseType": "boolean"
          },
          {
            "id": "v3-ml-segak-b-1_4",
            "code": "1.4",
            "text": "Mengeluarkan arahan/peringatan pada peringkat sekolah bagi pelaksanaan ujian SEGAK dan/atau BMI 5-9T.",
            "responseType": "boolean"
          },
          {
            "id": "v3-ml-segak-b-1_5",
            "code": "1.5",
            "text": "Menyediakan surat kebenaran murid melakukan ujian SEGAK dan/atau BMI 5-9T kepada ibu/bapa/penjaga.",
            "responseType": "boolean"
          },
          {
            "id": "v3-ml-segak-b-1_6",
            "code": "1.6",
            "text": "Memastikan guru PJPK/ penguji SEGAK/ guru prasekolah dilatih sebagai penguji ujian SEGAK dan/atau BMI 5-9T.",
            "responseType": "boolean"
          },
          {
            "id": "v3-ml-segak-b-1_7",
            "code": "1.7",
            "text": "Memastikan peralatan ujian SEGAK dan/atau BMI 5-9T adalah mengikut spesifikasi, selamat dan mencukupi dengan bilangan murid.",
            "responseType": "boolean"
          },
          {
            "id": "v3-ml-segak-b-1_8",
            "code": "1.8",
            "text": "Memastikan ujian SEGAK dan/atau BMI 5-9T dilaksanakan mengikut prosedur yang betul seperti dalam Buku Panduan SEGAK (2016) BPK dan Buku Panduan BMI 5-9T (2021) KPM.",
            "responseType": "boolean"
          },
          {
            "id": "v3-ml-segak-b-1_9",
            "code": "1.9",
            "text": "Memastikan penjaminan mutu pelaksanaan ujian SEGAK dan BMI 5-9T dilaksanakan.",
            "responseType": "boolean"
          },
          {
            "id": "v3-ml-segak-b-1_10",
            "code": "1.10",
            "text": "Menyemak keputusan ujian SEGAK dan/atau BMI 5-9T murid mengikut kelas sebelum disahkan oleh Pengetua/Guru Besar/ GPK Pentadbiran.",
            "responseType": "boolean"
          },
          {
            "id": "v3-ml-segak-b-1_11",
            "code": "1.11",
            "text": "Mengambil tindakan susulan berdasarkan dapatan analisis keputusan bagi tujuan intervensi kepada murid.",
            "responseType": "boolean"
          },
          {
            "id": "v3-ml-segak-b-1_12",
            "code": "1.12",
            "text": "Menyelesaikan isu yang dihadapi dalam pelaksanaan SEGAK dan/atau BMI 5-9T.",
            "responseType": "boolean"
          },
          {
            "id": "v3-ml-segak-b-1_13",
            "code": "1.13",
            "text": "Mengambil tindakan susulan bagi tujuan penambahbaikan pelaksanaan SEGAK dan BMI 5-9T.",
            "responseType": "boolean"
          }
        ]
      },
      {
        "part": "C",
        "code": "1",
        "domain": "pengurusan",
        "title": "Pengurusan dan Pentadbiran",
        "items": [
          {
            "id": "v3-ml-segak-c-1_1",
            "code": "1.1",
            "text": "Merujuk Panduan Pengurusan Pentaksiran Berasaskan Sekolah (PBS) yang sedang berkuat kuasa.",
            "responseType": "boolean"
          },
          {
            "id": "v3-ml-segak-c-1_2",
            "code": "1.2",
            "text": "Merujuk Buku Panduan Standard Kecergasan Fizikal Kebangsaan untuk Murid Sekolah Malaysia (SEGAK) (2016) BPK dan/atau Buku Panduan Standard Pengukuran Indeks Jisim Badan (Body Mass Index) untuk Murid Sekolah Malaysia Berumur Lima hingga Sembilan Tahun (BMI 5-9T) (2021) KPM.",
            "responseType": "boolean"
          }
        ]
      },
      {
        "part": "C",
        "code": "2",
        "domain": "pementoran",
        "title": "Pementoran GKMP/KP PJPK melaksanakan aktiviti pementoran berdasarkan panduan pelaksanaan SEGAK dan BMI 5-9T.",
        "items": [
          {
            "id": "v3-ml-segak-c-2_1",
            "code": "2.1",
            "text": "Membimbing dan membantu guru meningkatkan kefahaman dan mutu pelaksanaan SEGAK dan BMI 5-9T dari semasa ke semasa.",
            "responseType": "scale"
          },
          {
            "id": "v3-ml-segak-c-2_2",
            "code": "2.2",
            "text": "Mengadakan program Pembangunan Profesionalisme Berterusan (contoh: Latihan/kursus, Professional Learning Community (PLC), mentor menti) bagi meningkatkan kefahaman dan kemahiran dalam melaksanakan SEGAK dan BMI 5-9T.",
            "responseType": "scale"
          },
          {
            "id": "v3-ml-segak-c-2_3",
            "code": "2.3",
            "text": "Menyediakan laporan pembangunan profesionalisme berterusan secara sistematik.",
            "responseType": "scale"
          }
        ]
      },
      {
        "part": "C",
        "code": "3",
        "domain": "pengesanan",
        "title": "Pengesanan GKMP/KP PJPK melaksanakan aktiviti pengesanan berdasarkan panduan pelaksanaan SEGAK dan BMI 5-9T.",
        "items": [
          {
            "id": "v3-ml-segak-c-3_1",
            "code": "3.1",
            "text": "Mengesan pelaksanaan ujian SEGAK dan/atau BMI 5-9T oleh guru mengikut prosedur ujian yang ditetapkan.",
            "responseType": "boolean"
          },
          {
            "id": "v3-ml-segak-c-3_2",
            "code": "3.2",
            "text": "Mengesan penggunaan peralatan ujian oleh guru bersesuaian dan menepati spesifikasi seperti yang terdapat dalam Buku Panduan SEGAK (2016), BPK dan/atau Buku Panduan BMI 5-9T (2021), KPM.",
            "responseType": "boolean"
          },
          {
            "id": "v3-ml-segak-c-3_3",
            "code": "3.3",
            "text": "Mengesan kebolehtadbiran dan kesesuaian pengelolaan ujian SEGAK dan/atau BMI 5-9T dengan bilangan murid, tempat dan peralatan.",
            "responseType": "boolean"
          }
        ]
      },
      {
        "part": "C",
        "code": "4",
        "domain": "pemantauan",
        "title": "Pemantauan GKMP/KP PJPK melaksanakan aktiviti pemantauan berdasarkan panduan pelaksanaan SEGAK dan BMI 5-9T.",
        "items": [
          {
            "id": "v3-ml-segak-c-4_1",
            "code": "4.1",
            "text": "Melaksanakan ujian SEGAK dan/atau BMI 5-9T mengikut garis panduan semasa yang disediakan.",
            "responseType": "boolean"
          },
          {
            "id": "v3-ml-segak-c-4_2",
            "code": "4.2",
            "text": "Melaksanakan ujian SEGAK dan/atau BMI 5-9T peringkat sekolah mematuhi tempoh masa yang ditetapkan menerusi surat pemakluman KPM.",
            "responseType": "boolean"
          },
          {
            "id": "v3-ml-segak-c-4_3",
            "code": "4.3",
            "text": "Merekod keputusan ujian murid menggunakan Borang SEGAK Sekolah Rendah (BSSR)/ Borang SEGAK Sekolah Menengah (BSSM)/Borang BMI 5-9T.",
            "responseType": "boolean"
          },
          {
            "id": "v3-ml-segak-c-4_4",
            "code": "4.4",
            "text": "Merekod keputusan ujian SEGAK dan/atau BMI 5-9T murid secara dalam talian mengikut tempoh masa yang ditetapkan oleh KPM.",
            "responseType": "boolean"
          },
          {
            "id": "v3-ml-segak-c-4_5",
            "code": "4.5",
            "text": "Menganalisis status kecergasan dan BMI murid bagi tujuan tindakan susulan dan pelaporan.",
            "responseType": "boolean"
          },
          {
            "id": "v3-ml-segak-c-4_6",
            "code": "4.6",
            "text": "Melaporkan keputusan murid sekurang-kurangnya dua (2) kali setahun kepada pihak yang berkepentingan seperti murid, ibu bapa/penjaga dan pengetua/guru besar.",
            "responseType": "boolean"
          }
        ]
      },
      {
        "part": "C",
        "code": "5",
        "domain": "penyelarasan",
        "title": "Penyelarasan GKMP/KP PJPK melaksanakan aktiviti penyelarasan berdasarkan panduan pelaksanaan SEGAK dan BMI 5-9T.",
        "items": [
          {
            "id": "v3-ml-segak-c-5_1",
            "code": "5.1",
            "text": "Menyelaras kefahaman, pengetahuan dan kemahiran guru bagi menguji kecergasan murid dengan merujuk prosedur ujian yang ditetapkan dalam Buku Panduan SEGAK dan/atau Buku Panduan BMI 5-9T.",
            "responseType": "scale"
          },
          {
            "id": "v3-ml-segak-c-5_2",
            "code": "5.2",
            "text": "Menyelaraskan kefahaman, pengetahuan dan kemahiran guru dalam menentukan skor dalam ujian SEGAK dan BMI 5-9T dengan merujuk prosedur ujian yang ditetapkan dalam Buku Panduan SEGAK dan Buku Panduan BMI 5-9T.",
            "responseType": "scale"
          },
          {
            "id": "v3-ml-segak-c-5_3",
            "code": "5.3",
            "text": "Menyelaraskan kefahaman dan pengetahuan guru menentukan status BMI serta status kecergasan fizikal berdasarkan norma setiap ujian yang ditetapkan dalam Buku Panduan SEGAK dan Buku Panduan BMI 5-9T.",
            "responseType": "scale"
          }
        ]
      }
    ]
  },
  {
    "id": "v3-gmp-segak",
    "code": "V3-GMP-SEGAK",
    "component": "SEGAK",
    "roleTier": "Pelaksana",
    "roleShort": "GMP PJPK",
    "roleLabel": "Guru Mata Pelajaran PJPK / Prasekolah / PPKI",
    "title": "Instrumen Penjaminan Mutu SEGAK & BMI 5-9T — GMP PJPK",
    "fileName": "V3GMP_INSTRUMEN_PENJAMINAN_MUTU_SEGAK_DAN_BMI_5-9T.docx",
    "driveFileId": "15ny8295nQqVJLgdVd6a3-dDBp35zyodl",
    "driveViewUrl": "https://drive.google.com/file/d/15ny8295nQqVJLgdVd6a3-dDBp35zyodl/view?usp=sharing",
    "driveDownloadUrl": "https://drive.google.com/uc?export=download&id=15ny8295nQqVJLgdVd6a3-dDBp35zyodl",
    "sections": [
      {
        "part": "B",
        "code": "1",
        "domain": "peranan",
        "title": "Peranan Guru Mata Pelajaran Pendidikan Jasmani dan Pendidikan Kesihatan (GMP PJPK)/Guru Prasekolah/ Guru Program Pendidikan Khas Integrasi (Guru PPKI)",
        "items": [
          {
            "id": "v3-gmp-segak-b-1_1",
            "code": "1.1",
            "text": "Menguasai matlamat dan objektif SEGAK dan/atau BMI 5-9T.",
            "responseType": "boolean"
          },
          {
            "id": "v3-gmp-segak-b-1_2",
            "code": "1.2",
            "text": "Memahami pelaksanaan Ujian SEGAK dan/atau BMI 5-9T.",
            "responseType": "boolean"
          },
          {
            "id": "v3-gmp-segak-b-1_3",
            "code": "1.3",
            "text": "Mendapatkan kebenaran murid melakukan ujian SEGAK dan/atau BMI 5-9T daripada ibu bapa/penjaga.",
            "responseType": "boolean"
          },
          {
            "id": "v3-gmp-segak-b-1_4",
            "code": "1.4",
            "text": "Menguasai prosedur ujian SEGAK dan/atau BMI 5-9T sebagai penguji yang telah dilatih.",
            "responseType": "boolean"
          },
          {
            "id": "v3-gmp-segak-b-1_5",
            "code": "1.5",
            "text": "Memastikan peralatan ujian SEGAK dan/atau BMI 5-9T adalah mengikut spesifikasi, selamat dan mencukupi dengan bilangan murid.",
            "responseType": "boolean"
          },
          {
            "id": "v3-gmp-segak-b-1_6",
            "code": "1.6",
            "text": "Memastikan ujian SEGAK dan/atau BMI 5-9T dilaksanakan mengikut prosedur yang betul seperti dalam Buku Panduan SEGAK (2016) BPK dan Buku Panduan BMI 5-9T (2021) KPM.",
            "responseType": "boolean"
          },
          {
            "id": "v3-gmp-segak-b-1_7",
            "code": "1.7",
            "text": "Merekod keputusan ujian SEGAK dua kali setahun.",
            "responseType": "boolean"
          },
          {
            "id": "v3-gmp-segak-b-1_8",
            "code": "1.8",
            "text": "Melaporkan keputusan ujian SEGAK kepada sekurang-kurangnya dua kali setahun kepada murid dan ibu/bapa/penjaga.",
            "responseType": "boolean"
          },
          {
            "id": "v3-gmp-segak-b-1_9",
            "code": "1.9",
            "text": "Menyemak keputusan ujian SEGAK dan/atau BMI 5-9T murid mengikut kelas sebelum disahkan oleh Pengetua/Guru Besar/ GPK Pentadbiran.",
            "responseType": "boolean"
          },
          {
            "id": "v3-gmp-segak-b-1_10",
            "code": "1.10",
            "text": "Menganalisis keputusan ujian SEGAK dan/atau BMI 5-9T.",
            "responseType": "boolean"
          },
          {
            "id": "v3-gmp-segak-b-1_11",
            "code": "1.11",
            "text": "Mengambil tindakan susulan berdasarkan dapatan analisis keputusan bagi tujuan intervensi kepada murid.",
            "responseType": "boolean"
          },
          {
            "id": "v3-gmp-segak-b-1_12",
            "code": "1.12",
            "text": "Memaklumkan isu yang dihadapi dalam pelaksanaan SEGAK dan/atau BMI 5-9T.",
            "responseType": "boolean"
          },
          {
            "id": "v3-gmp-segak-b-1_13",
            "code": "1.13",
            "text": "Mengambil tindakan susulan bagi tujuan penambahbaikan pelaksanaan SEGAK dan BMI 5-9T.",
            "responseType": "boolean"
          }
        ]
      },
      {
        "part": "C",
        "code": "1",
        "domain": "pengurusan",
        "title": "Pengurusan dan Pentadbiran",
        "items": [
          {
            "id": "v3-gmp-segak-c-1_1",
            "code": "1.1",
            "text": "Merujuk Panduan Pengurusan Pentaksiran Berasaskan Sekolah (PBS) yang sedang berkuat kuasa.",
            "responseType": "boolean"
          },
          {
            "id": "v3-gmp-segak-c-1_2",
            "code": "1.2",
            "text": "Merujuk Buku Panduan Standard Kecergasan Fizikal Kebangsaan untuk Murid Sekolah Malaysia (SEGAK) (2016) BPK dan/atau Buku Panduan Standard Pengukuran Indeks Jisim Badan (Body Mass Index) untuk Murid Sekolah Malaysia Berumur Lima hingga Sembilan Tahun (BMI 5-9T). (2021) KPM.",
            "responseType": "boolean"
          }
        ]
      },
      {
        "part": "C",
        "code": "2",
        "domain": "pementoran",
        "title": "Pementoran GMP PJPK/Guru Prasekolah/Guru PPKI mengikuti aktiviti pementoran berdasarkan panduan pelaksanaan SEGAK dan BMI 5-9T.",
        "items": [
          {
            "id": "v3-gmp-segak-c-2_1",
            "code": "2.1",
            "text": "Menerima bimbingan daripada Guru Kanan Mata Pelajaran (GKMP)/Ketua Panitia (KP) PJPK bagi meningkatkan kefahaman, kemahiran dan kualiti pelaksanaan SEGAK dan BMI 5-9T dari semasa ke semasa.",
            "responseType": "scale"
          },
          {
            "id": "v3-gmp-segak-c-2_2",
            "code": "2.2",
            "text": "Menyertai aktiviti program Pembangunan Profesionalisme Berterusan (contoh: Latihan/ kursus, Professional Learning Community (PLC), mentor-menti dan lain-lain) bagi meningkatkan kemahiran dalam melaksanakan SEGAK dan BMI 5-9T.",
            "responseType": "scale"
          }
        ]
      },
      {
        "part": "C",
        "code": "3",
        "domain": "pengesanan",
        "title": "Pengesanan GMP PJPK/Guru Prasekolah/Guru PPKI melaksanakan aktiviti pengesanan berdasarkan panduan pelaksanaan SEGAK dan BMI 5-9T.",
        "items": [
          {
            "id": "v3-gmp-segak-c-3_1",
            "code": "3.1",
            "text": "Melaksanakan ujian berdasarkan prosedur ujian SEGAK dan/atau BMI 5-9T yang telah ditetapkan.",
            "responseType": "scale"
          },
          {
            "id": "v3-gmp-segak-c-3_2",
            "code": "3.2",
            "text": "Menggunakan peralatan ujian yang bersesuaian dan menepati spesifikasi yang terdapat dalam Buku Panduan SEGAK (2016), BPK dan/atau Buku Panduan BMI 5-9T (2021), KPM.",
            "responseType": "scale"
          },
          {
            "id": "v3-gmp-segak-c-3_3",
            "code": "3.3",
            "text": "Mentadbir dan mengelolakan ujian SEGAK dan/atau BMI 5-9T dengan kesesuaian bilangan murid, tempat dan peralatan.",
            "responseType": "scale"
          }
        ]
      },
      {
        "part": "C",
        "code": "4",
        "domain": "pemantauan",
        "title": "Pemantauan GMP PJPK/Guru Prasekolah/Guru PPKI melaksanakan aktiviti pemantauan berdasarkan panduan pelaksanaan SEGAK dan BMI 5-9T.",
        "items": [
          {
            "id": "v3-gmp-segak-c-4_1",
            "code": "4.1",
            "text": "Melaksanakan ujian SEGAK dan/atau BMI 5-9T secara sistematik mengikut panduan ujian dalam Buku Panduan SEGAK (2016), BPK dan/atau Buku Panduan BMI 5-9T (2021), KPM.",
            "responseType": "boolean"
          },
          {
            "id": "v3-gmp-segak-c-4_2",
            "code": "4.2",
            "text": "Melaksanakan ujian SEGAK dan/atau BMI 5-9T dengan mematuhi tempoh masa yang ditetapkan menerusi surat pemakluman KPM.",
            "responseType": "boolean"
          },
          {
            "id": "v3-gmp-segak-c-4_3",
            "code": "4.3",
            "text": "Merekod keputusan ujian dalam Borang SEGAK Sekolah Rendah (BSSR)/ Borang SEGAK Sekolah Menengah (BSSM)/ Borang BMI 5-9T.",
            "responseType": "boolean"
          },
          {
            "id": "v3-gmp-segak-c-4_4",
            "code": "4.4",
            "text": "Merekod keputusan ujian secara dalam talian mengikut tempoh masa yang ditetapkan menerusi surat pemakluman KPM.",
            "responseType": "boolean"
          },
          {
            "id": "v3-gmp-segak-c-4_5",
            "code": "4.5",
            "text": "Menganalisis status kecergasan dan BMI murid untuk tindakan susulan dan pelaporan.",
            "responseType": "boolean"
          },
          {
            "id": "v3-gmp-segak-c-4_6",
            "code": "4.6",
            "text": "Melapor keputusan ujian SEGAK dan/atau BMI 5-9T sekurang-kurangnya dua (2) kali setahun kepada pihak yang berkepentingan seperti murid, ibu bapa/penjaga dan Pengetua/ Guru Besar.",
            "responseType": "boolean"
          }
        ]
      },
      {
        "part": "C",
        "code": "5",
        "domain": "penyelarasan",
        "title": "Penyelarasan GMP PJPK/Guru Prasekolah/Guru PPKI melaksanakan penyelarasan berdasarkan panduan pelaksanaan SEGAK dan BMI 5-9T.",
        "items": [
          {
            "id": "v3-gmp-segak-c-5_1",
            "code": "5.1",
            "text": "Mengadakan perbincangan untuk melaksanakan ujian kecergasan murid dengan merujuk kepada prosedur ujian yang ditetapkan dalam Buku Panduan SEGAK dan/atau Buku Panduan BMI 5-9T.",
            "responseType": "scale"
          },
          {
            "id": "v3-gmp-segak-c-5_2",
            "code": "5.2",
            "text": "Mengadakan perbincangan untuk meningkatkan kefahaman dan pengetahuan bagi menentukan skor ujian SEGAK dan BMI 5-9T dengan merujuk prosedur ujian yang ditetapkan dalam Buku Panduan SEGAK dan/atau Buku Panduan BMI 5-9T.",
            "responseType": "scale"
          },
          {
            "id": "v3-gmp-segak-c-5_3",
            "code": "5.3",
            "text": "Mengadakan perbincangan untuk meningkatkan kefahaman dan pengetahuan bagi menentukan status BMI dan status kecergasan fizikal berdasarkan norma setiap ujian yang ditetapkan dalam Buku Panduan SEGAK dan/atau Buku Panduan BMI 5-9T.",
            "responseType": "scale"
          }
        ]
      }
    ]
  },
  {
    "id": "v3-slt-pajsk",
    "code": "V3-SLT-PAJSK",
    "component": "PAJSK",
    "roleTier": "SLT",
    "roleShort": "PGB / GPK Koko",
    "roleLabel": "Pengetua / Guru Besar / GPK Kokurikulum (SLT)",
    "title": "Instrumen Penjaminan Mutu PAJSK — PGB / GPK Kokurikulum",
    "fileName": "V3SLT_INSTRUMEN_PENJAMINAN_MUTU_PAJSK.docx",
    "driveFileId": "1ry-2No5K0CCXgC08u2hGM3FLzpektH4k",
    "driveViewUrl": "https://drive.google.com/file/d/1ry-2No5K0CCXgC08u2hGM3FLzpektH4k/view?usp=sharing",
    "driveDownloadUrl": "https://drive.google.com/uc?export=download&id=1ry-2No5K0CCXgC08u2hGM3FLzpektH4k",
    "sections": [
      {
        "part": "B",
        "code": "1",
        "domain": "peranan",
        "title": "Peranan Pengetua/Guru Besar/Guru Penolong Kanan Kokurikulum (PGB/PK Kokurikulum)",
        "items": [
          {
            "id": "v3-slt-pajsk-b-1_1",
            "code": "1.1",
            "text": "Memahami kepentingan Pentaksiran Aktiviti Jasmani, Sukan dan Kokurikulum (PAJSK).",
            "responseType": "scale"
          },
          {
            "id": "v3-slt-pajsk-b-1_2",
            "code": "1.2",
            "text": "Menguasai konsep dan pelaksanaan PAJSK dengan merujuk kepada garis panduan PAJSK yang sedang berkuat kuasa.",
            "responseType": "scale"
          },
          {
            "id": "v3-slt-pajsk-b-1_3",
            "code": "1.3",
            "text": "Menguasai kaedah pentaksiran merujuk kepada kandungan garis panduan PAJSK yang sedang berkuat kuasa.",
            "responseType": "scale"
          },
          {
            "id": "v3-slt-pajsk-b-1_4",
            "code": "1.4",
            "text": "Menerajui pelaksanaan PAJSK di peringkat sekolah",
            "responseType": "boolean"
          },
          {
            "id": "v3-slt-pajsk-b-1_5",
            "code": "1.5",
            "text": "Melaksanakan penjaminan mutu PAJSK",
            "responseType": "boolean"
          },
          {
            "id": "v3-slt-pajsk-b-1_6",
            "code": "1.6",
            "text": "Menyelesaikan isu pelaksanaan dan pengoperasian PAJSK",
            "responseType": "boolean"
          },
          {
            "id": "v3-slt-pajsk-b-1_7",
            "code": "1.7",
            "text": "Mengukur keberkesanan tindak susul PAJSK",
            "responseType": "boolean"
          },
          {
            "id": "v3-slt-pajsk-b-1_8",
            "code": "1.8",
            "text": "Menyemak dan menentusahkan skor PAJSK murid sebelum dimuktamadkan.",
            "responseType": "boolean"
          }
        ]
      },
      {
        "part": "C",
        "code": "1",
        "domain": "pengurusan",
        "title": "Pengurusan dan Pentadbiran",
        "items": [
          {
            "id": "v3-slt-pajsk-c-1_1",
            "code": "1.1",
            "text": "Merujuk Panduan Pengurusan Pentaksiran Berasaskan Sekolah (PBS) yang berkuat kuasa.",
            "responseType": "boolean"
          },
          {
            "id": "v3-slt-pajsk-c-1_2",
            "code": "1.2",
            "text": "Merujuk Garis Panduan Pentaksiran Aktiviti Jasmani, Sukan dan Kokurikulum (PAJSK) yang berkuat kuasa.",
            "responseType": "boolean"
          }
        ]
      },
      {
        "part": "C",
        "code": "2",
        "domain": "pementoran",
        "title": "Pementoran PGB/GPK Kokurikulum melaksanakan aktiviti pementoran berdasarkan garis panduan PAJSK.",
        "items": [
          {
            "id": "v3-slt-pajsk-c-2_1",
            "code": "2.1",
            "text": "Merancang dan melaksanakan program pembangunan profesional berterusan untuk guru kokurikulum bagi memperkukuh pelaksanaan PAJSK.",
            "responseType": "scale"
          },
          {
            "id": "v3-slt-pajsk-c-2_2",
            "code": "2.2",
            "text": "Memberi sokongan profesional kepada Middle Leaders (ML) dalam aspek pelaksanaan dan pengoperasian PAJSK.",
            "responseType": "scale"
          }
        ]
      },
      {
        "part": "C",
        "code": "3",
        "domain": "pengesanan",
        "title": "Pengesanan PGB/GPK Kokurikulum melaksanakan pengesanan berdasarkan garis panduan PAJSK.",
        "items": [
          {
            "id": "v3-slt-pajsk-c-3_1",
            "code": "3.1",
            "text": "Menentusahkan sampel kaedah pentaksiran PAJSK yang digunakan oleh guru bagi memastikan pelaksanaannya sejajar dengan garis panduan dan standard PAJSK.",
            "responseType": "scale"
          },
          {
            "id": "v3-slt-pajsk-c-3_2",
            "code": "3.2",
            "text": "Menentusahkan sampel instrumen pentaksiran PAJSK yang digunakan oleh guru bagi memastikan kesesuaian, kesahan dan kebolehpercayaan skor yang dihasilkan.",
            "responseType": "scale"
          },
          {
            "id": "v3-slt-pajsk-c-3_3",
            "code": "3.3",
            "text": "Menentusahkan skor PAJSK murid dibuat berdasarkan pelibatan, penyertaan dan prestasi yang diiktiraf.",
            "responseType": "scale"
          }
        ]
      },
      {
        "part": "C",
        "code": "4",
        "domain": "pemantauan",
        "title": "Pemantauan PGB/GPK Kokurikulum melaksanakan pemantauan berdasarkan garis panduan PAJSK.",
        "items": [
          {
            "id": "v3-slt-pajsk-c-4_1",
            "code": "4.1",
            "text": "Memantau pelaksanaan perjumpaan mingguan kokurikulum mengikut takwim tahunan unit yang telah ditetapkan.",
            "responseType": "scale"
          },
          {
            "id": "v3-slt-pajsk-c-4_2",
            "code": "4.2",
            "text": "Memantau ketepatan dan keselarasan skor PAJSK yang direkodkan oleh guru kokurikulum dan guru kelas.",
            "responseType": "scale"
          },
          {
            "id": "v3-slt-pajsk-c-4_3",
            "code": "4.3",
            "text": "Memantau pelaksanaan proses verifikasi skor PAJSK antara guru, murid dan ibu bapa/penjaga.",
            "responseType": "boolean"
          },
          {
            "id": "v3-slt-pajsk-c-4_4",
            "code": "4.4",
            "text": "Menentusahkan laporan PAJSK murid sebelum dipaparkan atau dikongsi kepada pihak berkepentingan.",
            "responseType": "boolean"
          }
        ]
      },
      {
        "part": "C",
        "code": "5",
        "domain": "penyelarasan",
        "title": "Penyelarasan PGB/GPK Kokurikulum melaksanakan aktiviti penyelarasan berdasarkan garis panduan PAJSK.",
        "items": [
          {
            "id": "v3-slt-pajsk-c-5_1",
            "code": "5.1",
            "text": "Menyelaras pelaksanaan PAJSK bagi komponen kelab dan persatuan, sukan dan permainan serta pasukan badan beruniform berdasarkan standard dan garis panduan yang ditetapkan.",
            "responseType": "boolean"
          }
        ]
      }
    ]
  },
  {
    "id": "v3-gkoko-pajsk",
    "code": "V3-GKOKO-PAJSK",
    "component": "PAJSK",
    "roleTier": "Pelaksana",
    "roleShort": "Guru Kokurikulum",
    "roleLabel": "Guru Penasihat / Guru Kokurikulum",
    "title": "Instrumen Penjaminan Mutu PAJSK — Guru Kokurikulum",
    "fileName": "V3GURU_KOKURIKULUM_INSTRUMEN_PENJAMINAN_MUTU_PAJSK.docx",
    "driveFileId": "1D3-mnuDDidhQgji4mCnBcyNWw60UFGJN",
    "driveViewUrl": "https://drive.google.com/file/d/1D3-mnuDDidhQgji4mCnBcyNWw60UFGJN/view?usp=sharing",
    "driveDownloadUrl": "https://drive.google.com/uc?export=download&id=1D3-mnuDDidhQgji4mCnBcyNWw60UFGJN",
    "sections": [
      {
        "part": "B",
        "code": "1",
        "domain": "peranan",
        "title": "Peranan Guru Kokurikulum",
        "items": [
          {
            "id": "v3-gkoko-pajsk-b-1_1",
            "code": "1.1",
            "text": "Memahami kepentingan Pentaksiran Aktiviti Jasmani, Sukan dan Kokurikulum (PAJSK).",
            "responseType": "scale"
          },
          {
            "id": "v3-gkoko-pajsk-b-1_2",
            "code": "1.2",
            "text": "Menguasai konsep PAJSK merujuk kepada garis panduan PAJSK yang sedang berkuat kuasa.",
            "responseType": "scale"
          },
          {
            "id": "v3-gkoko-pajsk-b-1_3",
            "code": "1.3",
            "text": "Menguasai kaedah pentaksiran merujuk kepada garis panduan PAJSK.",
            "responseType": "scale"
          },
          {
            "id": "v3-gkoko-pajsk-b-1_4",
            "code": "1.4",
            "text": "Merancang aktiviti kokurikulum berdasarkan silibus dan takwim yang ditetapkan.",
            "responseType": "boolean"
          },
          {
            "id": "v3-gkoko-pajsk-b-1_5",
            "code": "1.5",
            "text": "Melaksanakan aktiviti secara sistematik bagi memastikan semua murid diberi peluang pelibatan.",
            "responseType": "boolean"
          },
          {
            "id": "v3-gkoko-pajsk-b-1_6",
            "code": "1.6",
            "text": "Menyediakan evidens pentaksiran (rekod, borang, sijil, laporan aktiviti) bagi menyokong skor yang diberikan.",
            "responseType": "boolean"
          },
          {
            "id": "v3-gkoko-pajsk-b-1_7",
            "code": "1.7",
            "text": "Merekod skor PAJSK murid berdasarkan tahap pelibatan, penyertaan dan prestasi sebenar.",
            "responseType": "boolean"
          }
        ]
      },
      {
        "part": "C",
        "code": "1",
        "domain": "pengurusan",
        "title": "Pengurusan dan Pentadbiran",
        "items": [
          {
            "id": "v3-gkoko-pajsk-c-1_1",
            "code": "1.1",
            "text": "Merujuk Panduan Pengurusan Pentaksiran Berasaskan Sekolah (PBS) yang sedang berkuat kuasa.",
            "responseType": "boolean"
          },
          {
            "id": "v3-gkoko-pajsk-c-1_2",
            "code": "1.2",
            "text": "Merujuk Garis Panduan Pentaksiran Aktiviti Jasmani, Sukan dan Kokurikulum (PAJSK) yang sedang berkuat kuasa.",
            "responseType": "boolean"
          }
        ]
      },
      {
        "part": "C",
        "code": "2",
        "domain": "pementoran",
        "title": "Pementoran Guru Kokurikulum mengikuti aktiviti pementoran berdasarkan garis panduan PAJSK.",
        "items": [
          {
            "id": "v3-gkoko-pajsk-c-2_1",
            "code": "2.1",
            "text": "Menerima bimbingan daripada Penolong Kanan Kokurikulum (Penyelaras PAJSK) bagi meningkatkan pengetahuan dan kefahaman pelaksanaan PAJSK mengikut keperluan.",
            "responseType": "scale"
          },
          {
            "id": "v3-gkoko-pajsk-c-2_2",
            "code": "2.2",
            "text": "Menerima bimbingan berfokus bagi memastikan pelaksanaan PAJSK mematuhi garis panduan yang ditetapkan.",
            "responseType": "scale"
          }
        ]
      },
      {
        "part": "C",
        "code": "3",
        "domain": "pengesanan",
        "title": "Pengesanan Guru Kokurikulum melaksanakan aktiviti pengesanan mengikut garis panduan pelaksanaan PAJSK:",
        "items": [
          {
            "id": "v3-gkoko-pajsk-c-3_1",
            "code": "3.1",
            "text": "Menentukan skor murid berdasarkan kehadiran, penyertaan dan prestasi melalui rekod dan dokumen sokongan.",
            "responseType": "scale"
          },
          {
            "id": "v3-gkoko-pajsk-c-3_2",
            "code": "3.2",
            "text": "Menyemak ketidakselarasan atau ralat dalam pengisian skor PAJSK.",
            "responseType": "scale"
          }
        ]
      },
      {
        "part": "C",
        "code": "4",
        "domain": "pemantauan",
        "title": "Pemantauan Guru Kokurikulum melaksanakan aktiviti pemantauan mengikut garis panduan pelaksanaan PAJSK:",
        "items": [
          {
            "id": "v3-gkoko-pajsk-c-4_1",
            "code": "4.1",
            "text": "Melaksanakan perjumpaan mingguan kokurikulum mengikut takwim tahunan unit yang telah ditetapkan.",
            "responseType": "boolean"
          },
          {
            "id": "v3-gkoko-pajsk-c-4_2",
            "code": "4.2",
            "text": "Melaksanakan perekodan PAJSK mengikut garis masa yang ditetapkan oleh KPM.",
            "responseType": "boolean"
          },
          {
            "id": "v3-gkoko-pajsk-c-4_3",
            "code": "4.3",
            "text": "Menyerahkan pelaporan PAJSK murid kepada pihak berkepentingan.",
            "responseType": "boolean"
          }
        ]
      },
      {
        "part": "C",
        "code": "5",
        "domain": "penyelarasan",
        "title": "Penyelarasan Guru Kokurikulum melaksanakan aktiviti penyelarasan mengikut garis panduan pelaksanaan PAJSK:",
        "items": [
          {
            "id": "v3-gkoko-pajsk-c-5_1",
            "code": "5.1",
            "text": "Menyelaraskan pelaksanaan PAJSK antara komponen kelab dan persatuan, sukan dan permainan serta pasukan badan beruniform berdasarkan kurikulum kokurikulum dan garis panduan yang sedang berkuat kuasa.",
            "responseType": "scale"
          }
        ]
      }
    ]
  }
];
