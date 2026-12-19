export type PcgKumpulan =
  | 'TERAS'
  | 'WAJIB'
  | 'TAMBAHAN BAHASA ASING'
  | 'BAHASA ASING ELEKTIF'
  | 'ELEKTIF'
  | 'PCG BUKAN MATAPELAJARAN';

export interface PcgPooledMember {
  bil: number;
  nama: string;
  panitiaRef: string;
  ketua: string;
}

export interface PcgPanitiaRecord {
  id: string;
  /** Official Bil label from spreadsheet (e.g. '1', '2', '3', '4–6', '7'..'30') */
  bilLabel: string;
  /** Numeric sort index (1..30) */
  bilSort: number;
  kumpulan: PcgKumpulan;
  nama: string;
  /** Exact allocation received (RM) */
  terimaan: number;
  /** Exact expenditure paid (RM) */
  bayaran: number;
  /** Carry-forward balance where no new 2026 receipt was recorded (e.g. Bil. 23 & 27) */
  bakiBawaHadapan: number;
  catatan: string;
  /** Matched SMACH Panitia name for cross-navigation */
  panitiaRef: string;
  /** Matched Ketua Panitia / Penyelaras from SMACH Buku Pengurusan */
  ketuaPanitia: string;
  bidang: string;
  lastUpdated: string;
  /** Sub-items for Bil. 4–6 pooled allocation (Bahasa Melayu, Pendidikan Islam, Sejarah) */
  pooledMembers?: PcgPooledMember[];
}

export interface PcgNotice {
  id: string;
  tajuk: string;
  isi: string;
  kategori: 'Pemakluman' | 'Tindakan Segera' | 'Pekeliling & Tatacara' | 'Kemaskini';
  tarikh: string;
  penulis: string;
  keutamaan: 'tinggi' | 'biasa';
}

export interface PcgUpdateLog {
  id: string;
  recordId: string;
  bilLabel: string;
  namaAkaun: string;
  jenis: 'Perbelanjaan / LO' | 'Kemaskini Rekod' | 'Pelarasan Terimaan' | 'Import Laporan';
  amaunDelta: number;
  perihal: string;
  dikemaskiniOleh: string;
  tarikh: string;
}

export interface PcgReportMeta {
  tajukLaporan: string;
  tempohBerakhir: string;
  kumpulanWang: string;
  tarikhTutupLO: string;
  sumberUrl: string;
}

export const PCG_SOURCE_URL =
  'https://docs.google.com/spreadsheets/d/1wJZjO7F56LIWIp7UxanW8wywnT8Qt8T-/edit?usp=drivesdk&ouid=114881321623689865217&rtpof=true&sd=true';

export const DEFAULT_PCG_META: PcgReportMeta = {
  tajukLaporan: 'Laporan Peruntukan PCG Mata Pelajaran & Bukan Mata Pelajaran (Bil. 1–30)',
  tempohBerakhir: 'Berakhir Oktober 2026',
  kumpulanWang: 'Kumpulan Wang Kerajaan (KWK)',
  tarikhTutupLO: '15 November 2026 (Nota Minta & Pesanan Sekolah)',
  sumberUrl: PCG_SOURCE_URL,
};

export const PCG_KUMPULAN_ORDER: PcgKumpulan[] = [
  'TERAS',
  'WAJIB',
  'TAMBAHAN BAHASA ASING',
  'BAHASA ASING ELEKTIF',
  'ELEKTIF',
  'PCG BUKAN MATAPELAJARAN',
];

export const PCG_KUMPULAN_META: Record<
  PcgKumpulan,
  { shortLabel: string; bilRange: string; description: string }
> = {
  TERAS: {
    shortLabel: 'Teras',
    bilRange: 'Bil. 1–6',
    description: 'Sains (40%), Matematik (30%), Bahasa Inggeris (30%) & Teras Lain MP (BM, PI, Sejarah)',
  },
  WAJIB: {
    shortLabel: 'Wajib',
    bilRange: 'Bil. 7–12',
    description: 'RBT, Pendidikan Muzik, PSV, Geografi, Pendidikan Jasmani & ASK',
  },
  'TAMBAHAN BAHASA ASING': {
    shortLabel: 'Tambahan & Bahasa Asing',
    bilRange: 'Bil. 13–18',
    description: 'Bahasa Cina, Korea, Arab, Perancis, Kegiatan PI/Moral & Kertas Ujian Dalaman',
  },
  'BAHASA ASING ELEKTIF': {
    shortLabel: 'Bahasa Asing Elektif',
    bilRange: 'Bil. 19–21',
    description: 'Elektif Bahasa Arab, Bahasa Cina & Bahasa Perancis',
  },
  ELEKTIF: {
    shortLabel: 'Elektif',
    bilRange: 'Bil. 22–27',
    description: 'Matematik Tambahan, Teknologi Kejuruteraan, Fizik, Biologi, Kimia & Prinsip Akaun',
  },
  'PCG BUKAN MATAPELAJARAN': {
    shortLabel: 'PCG Bukan MP',
    bilRange: 'Bil. 28–30',
    description: 'LPBT, Bimbingan & Kaunseling serta Pusat Sumber Sekolah (PSS)',
  },
};

/**
 * Exact verified dataset from Google Sheets "Laporan PCG" (SEKOLAH MENENGAH SAINS MACHANG)
 * Strictly Bil. 1 hingga 30 sahaja (Kumpulan Wang Kerajaan · Berakhir Oktober 2026).
 */
export const DEFAULT_PCG_RECORDS: PcgPanitiaRecord[] = [
  // TERAS (Bil. 1–6)
  {
    id: 'pcg-01',
    bilLabel: '1',
    bilSort: 1,
    kumpulan: 'TERAS',
    nama: 'Sains (40%)',
    terimaan: 4013.3,
    bayaran: 2283.52,
    bakiBawaHadapan: 0,
    catatan: '',
    panitiaRef: 'Panitia Sains',
    ketuaPanitia: 'En. Mohd Zuki Mat Zin',
    bidang: 'Bidang Sains dan Matematik',
    lastUpdated: 'Oktober 2026',
  },
  {
    id: 'pcg-02',
    bilLabel: '2',
    bilSort: 2,
    kumpulan: 'TERAS',
    nama: 'Matematik (30%)',
    terimaan: 3009.95,
    bayaran: 2939.48,
    bakiBawaHadapan: 0,
    catatan: '',
    panitiaRef: 'Panitia Matematik',
    ketuaPanitia: 'Pn. Nor Sahaini Mustafa',
    bidang: 'Bidang Sains dan Matematik',
    lastUpdated: 'Oktober 2026',
  },
  {
    id: 'pcg-03',
    bilLabel: '3',
    bilSort: 3,
    kumpulan: 'TERAS',
    nama: 'Bahasa Inggeris (30%)',
    terimaan: 3009.95,
    bayaran: 2694.96,
    bakiBawaHadapan: 0,
    catatan: '',
    panitiaRef: 'Panitia Bahasa Inggeris',
    ketuaPanitia: 'En. Ahmad Safiri Ahmad',
    bidang: 'Bidang Bahasa',
    lastUpdated: 'Oktober 2026',
  },
  {
    id: 'pcg-04-06',
    bilLabel: '4–6',
    bilSort: 4,
    kumpulan: 'TERAS',
    nama: 'Teras / Lain Mata Pelajaran (BM, Pendidikan Islam & Sejarah)',
    terimaan: 6688.8,
    bayaran: 6688.8,
    bakiBawaHadapan: 0,
    catatan: 'Peruntukan gabungan Teras bagi Bil. 4 (Bahasa Melayu), Bil. 5 (Pendidikan Islam) & Bil. 6 (Sejarah) — selesai 100%.',
    panitiaRef: 'Panitia Bahasa Melayu',
    ketuaPanitia: 'En. Md. Radzi Abdullah',
    bidang: 'Bidang Bahasa & Kemanusiaan',
    lastUpdated: 'Oktober 2026',
    pooledMembers: [
      {
        bil: 4,
        nama: 'Bahasa Melayu',
        panitiaRef: 'Panitia Bahasa Melayu',
        ketua: 'En. Md. Radzi Abdullah',
      },
      {
        bil: 5,
        nama: 'Pendidikan Islam',
        panitiaRef: 'Panitia Pendidikan Islam',
        ketua: 'En. Asmawi Muhamad',
      },
      {
        bil: 6,
        nama: 'Sejarah',
        panitiaRef: 'Panitia Sejarah',
        ketua: 'Pn. Surina Saad',
      },
    ],
  },

  // WAJIB (Bil. 7–12)
  {
    id: 'pcg-07',
    bilLabel: '7',
    bilSort: 7,
    kumpulan: 'WAJIB',
    nama: 'RBT',
    terimaan: 2310.81,
    bayaran: 1765.21,
    bakiBawaHadapan: 0,
    catatan: '',
    panitiaRef: 'Panitia Reka Bentuk dan Teknologi',
    ketuaPanitia: 'Pn. Haslinda Hussin',
    bidang: 'Bidang Teknik dan Vokasional',
    lastUpdated: 'Oktober 2026',
  },
  {
    id: 'pcg-08',
    bilLabel: '8',
    bilSort: 8,
    kumpulan: 'WAJIB',
    nama: 'Pendidikan Muzik',
    terimaan: 3377.91,
    bayaran: 1360.0,
    bakiBawaHadapan: 0,
    catatan: '',
    panitiaRef: 'Panitia Pendidikan Muzik',
    ketuaPanitia: 'Pn. Wan Salawani Wan Sabri',
    bidang: 'Bidang Kemanusiaan',
    lastUpdated: 'Oktober 2026',
  },
  {
    id: 'pcg-09',
    bilLabel: '9',
    bilSort: 9,
    kumpulan: 'WAJIB',
    nama: 'Pendidikan Seni Visual',
    terimaan: 3377.91,
    bayaran: 560.0,
    bakiBawaHadapan: 0,
    catatan: '',
    panitiaRef: 'Panitia Pendidikan Seni',
    ketuaPanitia: 'Pn. Fauziah Abu Samah',
    bidang: 'Bidang Kemanusiaan',
    lastUpdated: 'Oktober 2026',
  },
  {
    id: 'pcg-10',
    bilLabel: '10',
    bilSort: 10,
    kumpulan: 'WAJIB',
    nama: 'Geografi',
    terimaan: 6108.49,
    bayaran: 520.0,
    bakiBawaHadapan: 0,
    catatan: '',
    panitiaRef: 'Panitia Geografi',
    ketuaPanitia: 'Pn. Nor Hidawani Mohd Noor',
    bidang: 'Bidang Kemanusiaan',
    lastUpdated: 'Oktober 2026',
  },
  {
    id: 'pcg-11',
    bilLabel: '11',
    bilSort: 11,
    kumpulan: 'WAJIB',
    nama: 'Pendidikan Jasmani',
    terimaan: 3867.29,
    bayaran: 2199.0,
    bakiBawaHadapan: 0,
    catatan: '',
    panitiaRef: 'Panitia Pendidikan Jasmani dan Kesihatan',
    ketuaPanitia: 'En. Nur Hidayat Shafia',
    bidang: 'Bidang Kemanusiaan',
    lastUpdated: 'Oktober 2026',
  },
  {
    id: 'pcg-12',
    bilLabel: '12',
    bilSort: 12,
    kumpulan: 'WAJIB',
    nama: 'ASK',
    terimaan: 1158.0,
    bayaran: 0,
    bakiBawaHadapan: 0,
    catatan: 'Belum ada perbelanjaan direkodkan setakat Oktober 2026.',
    panitiaRef: 'Panitia Asas Sains Komputer',
    ketuaPanitia: 'Tn. Hj. Azman Ishak',
    bidang: 'Bidang Teknik dan Vokasional',
    lastUpdated: 'Oktober 2026',
  },

  // TAMBAHAN BAHASA ASING (Bil. 13–18)
  {
    id: 'pcg-13',
    bilLabel: '13',
    bilSort: 13,
    kumpulan: 'TAMBAHAN BAHASA ASING',
    nama: 'Bahasa Cina',
    terimaan: 824.26,
    bayaran: 100.0,
    bakiBawaHadapan: 0,
    catatan: '',
    panitiaRef: 'Panitia Bahasa Antarabangsa',
    ketuaPanitia: 'En. Azizan Hussain',
    bidang: 'Bidang Bahasa',
    lastUpdated: 'Oktober 2026',
  },
  {
    id: 'pcg-14',
    bilLabel: '14',
    bilSort: 14,
    kumpulan: 'TAMBAHAN BAHASA ASING',
    nama: 'Bahasa Korea',
    terimaan: 198.37,
    bayaran: 30.0,
    bakiBawaHadapan: 0,
    catatan: '',
    panitiaRef: 'Panitia Bahasa Antarabangsa',
    ketuaPanitia: 'Cik Nurul Najwa Abdullah Sani',
    bidang: 'Bidang Bahasa',
    lastUpdated: 'Oktober 2026',
  },
  {
    id: 'pcg-15',
    bilLabel: '15',
    bilSort: 15,
    kumpulan: 'TAMBAHAN BAHASA ASING',
    nama: 'Bahasa Arab',
    terimaan: 1710.9,
    bayaran: 200.0,
    bakiBawaHadapan: 0,
    catatan: '',
    panitiaRef: 'Panitia Bahasa Antarabangsa',
    ketuaPanitia: 'En. Syamzulani Mat Jusoh',
    bidang: 'Bidang Bahasa',
    lastUpdated: 'Oktober 2026',
  },
  {
    id: 'pcg-16',
    bilLabel: '16',
    bilSort: 16,
    kumpulan: 'TAMBAHAN BAHASA ASING',
    nama: 'Bahasa Perancis',
    terimaan: 489.57,
    bayaran: 100.0,
    bakiBawaHadapan: 0,
    catatan: '',
    panitiaRef: 'Panitia Bahasa Antarabangsa',
    ketuaPanitia: 'Pn. Fauziah Abu Samah',
    bidang: 'Bidang Bahasa',
    lastUpdated: 'Oktober 2026',
  },
  {
    id: 'pcg-17',
    bilLabel: '17',
    bilSort: 17,
    kumpulan: 'TAMBAHAN BAHASA ASING',
    nama: 'Kegiatan Pendidikan Islam / Moral',
    terimaan: 6311.9,
    bayaran: 3596.0,
    bakiBawaHadapan: 0,
    catatan: '',
    panitiaRef: 'Panitia Pendidikan Islam',
    ketuaPanitia: 'En. Asmawi Muhamad',
    bidang: 'Bidang Kemanusiaan',
    lastUpdated: 'Oktober 2026',
  },
  {
    id: 'pcg-18',
    bilLabel: '18',
    bilSort: 18,
    kumpulan: 'TAMBAHAN BAHASA ASING',
    nama: 'Kertas Ujian Dalaman',
    terimaan: 5630.0,
    bayaran: 2376.16,
    bakiBawaHadapan: 0,
    catatan: 'Unit Pentaksiran & Peperiksaan Dalaman',
    panitiaRef: 'Fail Induk Jawatankuasa Pengurusan Panitia',
    ketuaPanitia: 'Cik Nurulhasanah Abdul Rahman',
    bidang: 'Pengurusan Kurikulum / Pentaksiran',
    lastUpdated: 'Oktober 2026',
  },

  // BAHASA ASING ELEKTIF (Bil. 19–21)
  {
    id: 'pcg-19',
    bilLabel: '19',
    bilSort: 19,
    kumpulan: 'BAHASA ASING ELEKTIF',
    nama: 'Bahasa Arab (Elektif)',
    terimaan: 911.4,
    bayaran: 200.0,
    bakiBawaHadapan: 0,
    catatan: '',
    panitiaRef: 'Panitia Bahasa Antarabangsa',
    ketuaPanitia: 'En. Syamzulani Mat Jusoh',
    bidang: 'Bidang Bahasa',
    lastUpdated: 'Oktober 2026',
  },
  {
    id: 'pcg-20',
    bilLabel: '20',
    bilSort: 20,
    kumpulan: 'BAHASA ASING ELEKTIF',
    nama: 'Bahasa Cina (Elektif)',
    terimaan: 568.8,
    bayaran: 50.0,
    bakiBawaHadapan: 0,
    catatan: '',
    panitiaRef: 'Panitia Bahasa Antarabangsa',
    ketuaPanitia: 'En. Azizan Hussain',
    bidang: 'Bidang Bahasa',
    lastUpdated: 'Oktober 2026',
  },
  {
    id: 'pcg-21',
    bilLabel: '21',
    bilSort: 21,
    kumpulan: 'BAHASA ASING ELEKTIF',
    nama: 'Bahasa Perancis (Elektif)',
    terimaan: 249.0,
    bayaran: 50.0,
    bakiBawaHadapan: 0,
    catatan: '',
    panitiaRef: 'Panitia Bahasa Antarabangsa',
    ketuaPanitia: 'Pn. Fauziah Abu Samah',
    bidang: 'Bidang Bahasa',
    lastUpdated: 'Oktober 2026',
  },

  // ELEKTIF (Bil. 22–27)
  {
    id: 'pcg-22',
    bilLabel: '22',
    bilSort: 22,
    kumpulan: 'ELEKTIF',
    nama: 'Matematik Tambahan',
    terimaan: 1386.0,
    bayaran: 1386.0,
    bakiBawaHadapan: 0,
    catatan: 'Peruntukan selesai dibelanjakan 100%.',
    panitiaRef: 'Panitia Matematik Tambahan',
    ketuaPanitia: 'En. Mohd Faisal Abdullah',
    bidang: 'Bidang Teknik dan Vokasional',
    lastUpdated: 'Oktober 2026',
  },
  {
    id: 'pcg-23',
    bilLabel: '23',
    bilSort: 23,
    kumpulan: 'ELEKTIF',
    nama: 'Teknologi Kejuruteraan',
    terimaan: 0,
    bayaran: 0,
    bakiBawaHadapan: 365.0,
    catatan: 'Baki bawa hadapan (tiada terimaan baharu 2026).',
    panitiaRef: 'Panitia Reka Bentuk dan Teknologi',
    ketuaPanitia: 'Pn. Alinawati Ismail',
    bidang: 'Bidang Teknik dan Vokasional',
    lastUpdated: 'Oktober 2026',
  },
  {
    id: 'pcg-24',
    bilLabel: '24',
    bilSort: 24,
    kumpulan: 'ELEKTIF',
    nama: 'Fizik',
    terimaan: 21916.31,
    bayaran: 8878.84,
    bakiBawaHadapan: 0,
    catatan: '',
    panitiaRef: 'Panitia Fizik',
    ketuaPanitia: 'Pn. Norazwar Zahari',
    bidang: 'Bidang Sains dan Matematik',
    lastUpdated: 'Oktober 2026',
  },
  {
    id: 'pcg-25',
    bilLabel: '25',
    bilSort: 25,
    kumpulan: 'ELEKTIF',
    nama: 'Biologi',
    terimaan: 24291.03,
    bayaran: 8041.4,
    bakiBawaHadapan: 0,
    catatan: '',
    panitiaRef: 'Panitia Biologi',
    ketuaPanitia: 'Pn. Wan Nasihah Wan Ahmad',
    bidang: 'Bidang Sains dan Matematik',
    lastUpdated: 'Oktober 2026',
  },
  {
    id: 'pcg-26',
    bilLabel: '26',
    bilSort: 26,
    kumpulan: 'ELEKTIF',
    nama: 'Kimia',
    terimaan: 23394.03,
    bayaran: 9059.32,
    bakiBawaHadapan: 0,
    catatan: '',
    panitiaRef: 'Panitia Kimia',
    ketuaPanitia: 'Pn. Ida Hayyu Mohd Zahidi',
    bidang: 'Bidang Sains dan Matematik',
    lastUpdated: 'Oktober 2026',
  },
  {
    id: 'pcg-27',
    bilLabel: '27',
    bilSort: 27,
    kumpulan: 'ELEKTIF',
    nama: 'Prinsip Akaun',
    terimaan: 0,
    bayaran: 0,
    bakiBawaHadapan: 43.43,
    catatan: 'Baki bawa hadapan (tiada terimaan baharu 2026).',
    panitiaRef: 'Panitia Matematik Tambahan',
    ketuaPanitia: 'Pn. Alinawati Ismail',
    bidang: 'Bidang Teknik dan Vokasional',
    lastUpdated: 'Oktober 2026',
  },

  // PCG BUKAN MATA PELAJARAN (Bil. 28–30)
  {
    id: 'pcg-28',
    bilLabel: '28',
    bilSort: 28,
    kumpulan: 'PCG BUKAN MATAPELAJARAN',
    nama: 'LPBT',
    terimaan: 35586.83,
    bayaran: 32385.39,
    bakiBawaHadapan: 0,
    catatan: 'Lanjutan Pelajaran & Bantuan Tambahan / Pengurusan Sekolah',
    panitiaRef: 'Fail Induk Jawatankuasa Pengurusan Panitia',
    ketuaPanitia: 'Guru Penolong Kanan Pentadbiran',
    bidang: 'PCG Bukan Mata Pelajaran',
    lastUpdated: 'Oktober 2026',
  },
  {
    id: 'pcg-29',
    bilLabel: '29',
    bilSort: 29,
    kumpulan: 'PCG BUKAN MATAPELAJARAN',
    nama: 'Bimbingan dan Kaunseling',
    terimaan: 3098.88,
    bayaran: 1752.0,
    bakiBawaHadapan: 0,
    catatan: 'Unit Bimbingan & Kaunseling (UBK)',
    panitiaRef: 'Fail Induk Jawatankuasa Pengurusan Panitia',
    ketuaPanitia: 'Pn. Siti Zaharah Senik',
    bidang: 'PCG Bukan Mata Pelajaran',
    lastUpdated: 'Oktober 2026',
  },
  {
    id: 'pcg-30',
    bilLabel: '30',
    bilSort: 30,
    kumpulan: 'PCG BUKAN MATAPELAJARAN',
    nama: 'Pusat Sumber Sekolah',
    terimaan: 18075.58,
    bayaran: 12910.5,
    bakiBawaHadapan: 0,
    catatan: 'Perpustakaan & Pusat Sumber Sekolah (PSS)',
    panitiaRef: 'Fail Induk Jawatankuasa Pengurusan Panitia',
    ketuaPanitia: 'Pn. Robiatul Adawiah Ripin',
    bidang: 'PCG Bukan Mata Pelajaran',
    lastUpdated: 'Oktober 2026',
  },
];

export const DEFAULT_PCG_NOTICES: PcgNotice[] = [
  {
    id: 'notice-pcg-1',
    tajuk: 'Pemakluman Kedudukan Peruntukan PCG KWK Berakhir Oktober 2026 (Bil. 1–30)',
    isi: 'Jumlah terimaan keseluruhan PCG (Bil. 1–30) ialah RM 181,565.27 dengan jumlah bayaran RM 102,126.58 (56.25%) dan baki semasa RM 79,847.12. Semua Ketua Panitia & GKMP dimohon menyemak kedudukan baki masing-masing dan merancang perbelanjaan berhemah.',
    kategori: 'Pemakluman',
    tarikh: 'Oktober 2026',
    penulis: 'Unit Kewangan & Pengurusan Kurikulum SMACH',
    keutamaan: 'tinggi',
  },
  {
    id: 'notice-pcg-2',
    tajuk: 'Tindakan Segera Panitia Berbaki Tinggi & Kadar Belanja Di Bawah 40%',
    isi: 'Perhatian khusus kepada Panitia Biologi (baki RM 16,249.63 · 33.10%), Kimia (RM 14,334.71 · 38.72%), Fizik (RM 13,037.47 · 40.51%), Geografi (RM 5,588.49 · 8.51%), PSV (RM 2,817.91 · 16.58%), ASK (RM 1,158.00 · 0%) serta Bahasa Asing Tambahan/Elektif. Sila kemukakan Nota Minta untuk keperluan bahan makmal, BBM dan program kecemerlangan.',
    kategori: 'Tindakan Segera',
    tarikh: 'Oktober 2026',
    penulis: 'GPK Pentadbiran & Semua GKMP',
    keutamaan: 'tinggi',
  },
  {
    id: 'notice-pcg-3',
    tajuk: 'Status Akaun Selesai / Optimum & Baki Bawa Hadapan',
    isi: 'Tahniah kepada kumpulan Teras Lain MP (BM, Pendidikan Islam & Sejarah — 100%), Matematik Tambahan (100%), Matematik (97.65%), LPBT (91.00%), Bahasa Inggeris (89.60%) dan RBT (76.38%). Akaun Teknologi Kejuruteraan (RM 365.00) dan Prinsip Akaun (RM 43.43) merupakan baki bawa hadapan tanpa terimaan baharu 2026.',
    kategori: 'Pekeliling & Tatacara',
    tarikh: 'Oktober 2026',
    penulis: 'Jawatankuasa Pengurusan Kewangan & Akaun (JPKA)',
    keutamaan: 'biasa',
  },
];

export const DEFAULT_PCG_UPDATE_LOGS: PcgUpdateLog[] = [
  {
    id: 'log-init-oct-2026',
    recordId: 'all',
    bilLabel: '1–30',
    namaAkaun: 'Semua Akaun PCG KWK (Bil. 1–30)',
    jenis: 'Import Laporan',
    amaunDelta: 102126.58,
    perihal: 'Data rasmi diselaraskan daripada Laporan Peruntukan PCG Berakhir Oktober Tahun 2026 (Google Sheets).',
    dikemaskiniOleh: 'Sistem Pengurusan Kurikulum',
    tarikh: 'Oktober 2026',
  },
];

export type PcgStatusKey = 'optimum' | 'aktif' | 'rendah' | 'bawa-hadapan';

export interface ComputedPcgRecord extends PcgPanitiaRecord {
  danaTersedia: number;
  baki: number;
  peratusBelanja: number;
  status: PcgStatusKey;
  statusLabel: string;
}

export function roundMoney(val: number): number {
  return Math.round((val + Number.EPSILON) * 100) / 100;
}

export function computePcgRecord(rec: PcgPanitiaRecord): ComputedPcgRecord {
  const terimaan = roundMoney(Math.max(0, Number(rec.terimaan) || 0));
  const bayaran = roundMoney(Math.max(0, Number(rec.bayaran) || 0));
  const bakiBawaHadapan = roundMoney(Math.max(0, Number(rec.bakiBawaHadapan) || 0));
  const danaTersedia = roundMoney(terimaan + bakiBawaHadapan);
  const baki = roundMoney(danaTersedia - bayaran);
  const peratusBelanja =
    terimaan > 0
      ? roundMoney((bayaran / terimaan) * 100)
      : danaTersedia > 0
      ? roundMoney((bayaran / danaTersedia) * 100)
      : 0;

  let status: PcgStatusKey = 'rendah';
  let statusLabel = 'Perlu Tindakan';

  if (terimaan === 0 && bakiBawaHadapan > 0 && bayaran === 0) {
    status = 'bawa-hadapan';
    statusLabel = 'Baki Bawa Hadapan';
  } else if (peratusBelanja >= 75) {
    status = 'optimum';
    statusLabel = peratusBelanja >= 99.9 ? 'Selesai (100%)' : 'Optimum';
  } else if (peratusBelanja >= 40) {
    status = 'aktif';
    statusLabel = 'Aktif / Sederhana';
  } else {
    status = 'rendah';
    statusLabel = bayaran === 0 ? 'Belum Belanja (0%)' : 'Belanja Rendah';
  }

  return {
    ...rec,
    terimaan,
    bayaran,
    bakiBawaHadapan,
    danaTersedia,
    baki,
    peratusBelanja,
    status,
    statusLabel,
  };
}

export function formatRm(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  const formatted = Math.abs(safe).toLocaleString('ms-MY', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return safe < 0 ? `-RM ${formatted}` : `RM ${formatted}`;
}

export function buildPcgCsv(records: ComputedPcgRecord[], meta: PcgReportMeta): string {
  const escape = (s: string | number) => `"${String(s).replace(/"/g, '""')}"`;
  const lines: string[] = [
    [escape('SEKOLAH MENENGAH SAINS MACHANG')].join(','),
    [escape(`${meta.tajukLaporan} (${meta.tempohBerakhir})`)].join(','),
    [escape(meta.kumpulanWang)].join(','),
    '',
    [
      'Bil',
      'Kumpulan PCG',
      'PCG Mata Pelajaran / Akaun',
      'Terimaan (RM)',
      'Baki Bawa Hadapan (RM)',
      'Bayaran (RM)',
      '% Belanja',
      'Baki Semasa (RM)',
      'Status',
      'Ketua Panitia / Penyelaras',
      'Catatan',
    ]
      .map(escape)
      .join(','),
  ];

  for (const r of records) {
    lines.push(
      [
        r.bilLabel,
        r.kumpulan,
        r.nama,
        r.terimaan.toFixed(2),
        r.bakiBawaHadapan.toFixed(2),
        r.bayaran.toFixed(2),
        r.peratusBelanja.toFixed(2),
        r.baki.toFixed(2),
        r.statusLabel,
        r.ketuaPanitia,
        r.catatan,
      ]
        .map(escape)
        .join(',')
    );
  }

  const totalTerimaan = roundMoney(records.reduce((s, r) => s + r.terimaan, 0));
  const totalBawa = roundMoney(records.reduce((s, r) => s + r.bakiBawaHadapan, 0));
  const totalBayaran = roundMoney(records.reduce((s, r) => s + r.bayaran, 0));
  const totalBaki = roundMoney(records.reduce((s, r) => s + r.baki, 0));
  const overallPct = totalTerimaan > 0 ? roundMoney((totalBayaran / totalTerimaan) * 100) : 0;

  lines.push(
    [
      'JUMLAH',
      'Bil. 1–30',
      'Jumlah Keseluruhan PCG KWK',
      totalTerimaan.toFixed(2),
      totalBawa.toFixed(2),
      totalBayaran.toFixed(2),
      overallPct.toFixed(2),
      totalBaki.toFixed(2),
      '',
      '',
      '',
    ]
      .map(escape)
      .join(',')
  );

  return lines.join('\n');
}
