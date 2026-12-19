export type PengisianCompletionStatus = 'belum-mula' | 'sedang-diisi' | 'selesai';
export type SistemDomainGroup = 'murid-kualiti' | 'sistem-guru';

export interface TakwimSistemEntry {
  id: string;
  sistemId: string;
  kumpulan: string;
  standard: string;
  sesi: string;
  tahun: string;
  /** Official date string in DD/MM/YYYY format */
  tarikhMula: string;
  /** Official date string in DD/MM/YYYY format */
  tarikhTamat: string;
  /** Optional display override when official schedule shows month range (e.g. 'Jan 2026') */
  tarikhMulaLabel?: string;
  tarikhTamatLabel?: string;
  penyelaras?: string;
  catatan?: string;
  statusPengisian: PengisianCompletionStatus;
}

export interface SistemTindakanNote {
  tajuk: string;
  huraian: string;
}

export interface SistemPengisianConfig {
  id: string;
  kod: string;
  nama: string;
  kategori: string;
  domain: SistemDomainGroup;
  kekerapan?: string;
  tempohUmum?: string;
  perkaraUtama?: string;
  penerangan: string;
  portalUrl?: string;
  penyelarasUtama?: string;
  tindakanPenting?: SistemTindakanNote[];
  lampiranImej?: string;
  lampiranTajuk?: string;
}

export interface RoleChecklistItem {
  id: string;
  peranan: string;
  tugasan: string;
  tarikhAkhir: string;
  sistemIds: string[];
  disemak: boolean;
}

export interface SistemGuruSummaryRow {
  sistemId: string;
  sistem: string;
  kekerapan: string;
  tempohUmum: string;
  perkaraUtama: string;
}

export const SKAS_ATTACHMENT_PATH = '/assets/aistudio/IMG-20261203-WA0010_fe63e8ee.jpg';

export const RINGKASAN_SISTEM_GURU: SistemGuruSummaryRow[] = [
  {
    sistemId: 'e-operasi',
    sistem: 'e-Operasi',
    kekerapan: '4 Fasa (Verifikasi PPD/JPN) & 2 Kali Setahun (Pengesahan Guru)',
    tempohUmum: 'Fasa 1: Jan – Feb · Fasa 2: April · Fasa 3: Julai · Fasa 4: Oktober',
    perkaraUtama: 'Maklumat peribadi, opsyen mata pelajaran, kelas, enrolmen, dan perakuan data.',
  },
  {
    sistemId: 'hrmis',
    sistem: 'HRMIS 2.0',
    kekerapan: 'Sepanjang Tahun & Hujung Tahun',
    tempohUmum: 'Profil & Perisytiharan Harta: Sepanjang tahun / setiap 5 tahun · Penjanaan Cuti: Nov – Dis',
    perkaraUtama: 'Rekod peribadi, keluarga, kelayakan akademik, perisytiharan harta, dan permohonan cuti.',
  },
  {
    sistemId: 'eprestasi',
    sistem: 'e-Prestasi (PBPPP)',
    kekerapan: '3 Fasa Utama Setahun',
    tempohUmum: 'Penetapan & Semakan: Mac – Apr · Penilaian Pertama: Apr – Jun · Penilaian Akhir: Sept – Dis',
    perkaraUtama: 'Borang keberhasilan, penetapan Pegawai Penilai (PP), dan skor penilaian prestasi.',
  },
  {
    sistemId: 'splkpm',
    sistem: 'SPLKPM',
    kekerapan: 'Sepanjang Tahun & Tutup Akaun Hujung Tahun',
    tempohUmum: 'Januari – November (Semakan akhir biasanya sebelum Disember)',
    perkaraUtama: 'Rekod kehadiran kursus, bengkel, LDP (minimum 5 hari / 42 mata kredit), dan pembacaan buku.',
  },
  {
    sistemId: 'sgmy',
    sistem: 'SGMy (SGM 2.0)',
    kekerapan: 'Sepanjang Tahun (Profil) & Tahunan (SSKD / KPP)',
    tempohUmum: 'Naik Taraf: Mac 2026 · SSKD: Jan – 30 Okt 2026 (Pemantauan: 10 Ogos – 11 Sept) · KPP: Mulai Ogos 2026',
    perkaraUtama: 'Pendaftaran kali pertama SGMy 2026, profil & sijil kepakaran, instrumen SSKD (SGM 2.0), dan pelaporan KPP.',
  },
  {
    sistemId: 'sppb-akademik',
    sistem: 'MOEIS / IDME',
    kekerapan: 'Mengikut Takwim Pentaksiran & Sesi Akademik',
    tempohUmum: 'Awal Tahun: Jan – Feb · Pertengahan & Akhir Sesi: Jul & Nov',
    perkaraUtama: 'Pengurusan murid, kehadiran, dan pengisian markah pentaksiran (PBD, UASA, PAJSK).',
  },
];

export const DEFAULT_SISTEM_LIST: SistemPengisianConfig[] = [
  // Kumpulan A: Sistem Pentaksiran Murid, Kehadiran & Kualiti Sekolah
  {
    id: 'sppb-akademik',
    kod: 'SPPB (idMe)',
    nama: 'Kurikulum & Pentaksiran Akademik — SPPB',
    kategori: '1. Kurikulum & Pentaksiran Akademik',
    domain: 'murid-kualiti',
    kekerapan: 'Mengikut Takwim Pentaksiran & Sesi Akademik',
    tempohUmum: 'Awal Tahun: Jan – Feb · Pertengahan: Jun – Ogos · Akhir: Okt – Nov',
    perkaraUtama: 'PBD berterusan (T1–T5), UASA (T1–T3) dan PASA/PAT (T4–T5).',
    penerangan:
      'Pengurusan pentaksiran melibatkan PBD berterusan untuk semua tingkatan, UASA bagi Menengah Rendah (Tingkatan 1–3), serta PASA/PAT bagi Menengah Atas (Tingkatan 4–5).',
    portalUrl: 'https://idme.moe.gov.my',
    penyelarasUtama: 'SU PBD, SU Peperiksaan & Guru Mata Pelajaran',
  },
  {
    id: 'ppsi-moeis',
    kod: 'PPsi (MOEIS)',
    nama: 'Pentaksiran Psikometrik (PPsi) — Modul SPPB',
    kategori: '2. Pentaksiran Psikometrik (PPsi)',
    domain: 'murid-kualiti',
    kekerapan: 'Mengikut Fasa Tingkatan 1–5',
    tempohUmum: 'April – September 2026',
    perkaraUtama: 'IMK (T1, T3, T5), ITP (T2, T4) & IKP (T3).',
    penerangan:
      'Ditadbir oleh Guru Bimbingan dan Kaunseling (GBK) mengikut kalendar khusus KPM bagi mengenal pasti minat, personaliti, dan kecenderungan kerjaya murid.',
    portalUrl: 'https://idme.moe.gov.my',
    penyelarasUtama: 'Guru Bimbingan & Kaunseling (GBK)',
  },
  {
    id: 'pajsk-segak',
    kod: 'PAJSK & SEGAK',
    nama: 'Kokurikulum, Sukan & Kecergasan (PAJSK & SEGAK)',
    kategori: '3. Kokurikulum, Sukan & Kecergasan',
    domain: 'murid-kualiti',
    kekerapan: '2 Penggal (SEGAK) & Sepanjang Tahun (PAJSK)',
    tempohUmum: 'Januari – Disember 2026 (Rayuan 1–13 Dis)',
    perkaraUtama: 'Skor SEGAK Penggal 1 & 2 serta aktiviti PAJSK (10% merit).',
    penerangan:
      'Pentaksiran kokurikulum dan kecergasan fizikal yang menyumbang 10% markah merit kemasukan ke institusi pengajian tinggi dan sekolah khusus.',
    portalUrl: 'https://idme.moe.gov.my',
    penyelarasUtama: 'GPK Kokurikulum, Guru Penasihat & Guru PJPK',
  },
  {
    id: 'skas',
    kod: 'SK@S',
    nama: 'SKPM Kualiti@Sekolah (SK@S)',
    kategori: '4. Pengurusan Sekolah (Kualiti)',
    domain: 'murid-kualiti',
    kekerapan: 'Penilaian Kendiri & Pencerapan Standard 4',
    tempohUmum: '13 September – 25 Disember 2026',
    perkaraUtama: 'Kekuatan Kami, Pengurusan Kami (Std 1–4) & Pencapaian Kami (Std 5).',
    penerangan:
      'Takwim rasmi pengisian penilaian kendiri dan pencerapan Standard Kualiti Pendidikan Malaysia (SKPM Kualiti@Sekolah) Tahun 2026 melalui Portal MOEIS KPM.',
    portalUrl: 'https://idme.moe.gov.my',
    penyelarasUtama: 'Jawatankuasa SKPM Kualiti@Sekolah (SK@S)',
    lampiranImej: SKAS_ATTACHMENT_PATH,
    lampiranTajuk: 'Lampiran Rasmi Takwim Pengisian SKPM Kualiti@Sekolah 2026',
  },
  {
    id: 'hem-operasi',
    kod: 'MOEIS / SSDM v2',
    nama: 'Kehadiran Murid (MOEIS/APDM) & Sahsiah (SSDM v2)',
    kategori: '4. Pengurusan Sekolah, Sahsiah & Kehadiran',
    domain: 'murid-kualiti',
    kekerapan: 'Harian & Berterusan Sepanjang Tahun',
    tempohUmum: '11/12 Januari – 3/4 Disember 2026',
    perkaraUtama: 'Kehadiran harian murid (MOEIS/APDM) & amalan baik/salah laku (SSDM v2).',
    penerangan:
      'Sistem operasi harian kehadiran murid (MOEIS / APDM) dan perekodan amalan baik serta kes salah laku murid (SSDM v2) sepanjang tahun persekolahan.',
    portalUrl: 'https://idme.moe.gov.my',
    penyelarasUtama: 'GPK HEM, Guru Kelas, Semua Guru & Guru Disiplin',
  },

  // Kumpulan B: Sistem Pengemaskinian Guru
  {
    id: 'e-operasi',
    kod: 'e-Operasi',
    nama: 'Modul Pengurusan Guru (e-Operasi)',
    kategori: 'Sistem Guru · 1. Modul Pengurusan Guru',
    domain: 'sistem-guru',
    kekerapan: '4 Fasa (Verifikasi PPD/JPN) & 2 Kali Setahun (Pengesahan Guru)',
    tempohUmum: 'Fasa 1: Jan–Feb · Fasa 2: Apr · Fasa 3: Jul · Fasa 4: Okt',
    perkaraUtama: 'Maklumat peribadi, opsyen mata pelajaran, kelas, enrolmen, dan perakuan data.',
    penerangan:
      'Pengesahan maklumat oleh guru wajib sekurang-kurangnya 2 kali setahun (Jan–Feb & Julai) dan kemaskini opsyen/subjek oleh pentadbir selaras 4 fasa verifikasi PPD/JPN.',
    portalUrl: 'https://eoperasi.moe.gov.my',
    penyelarasUtama: 'GPK Pentadbiran, Pembantu Tadbir & Semua Guru',
  },
  {
    id: 'hrmis',
    kod: 'HRMIS 2.0',
    nama: 'Sistem Maklumat Pengurusan Sumber Manusia (HRMIS 2.0)',
    kategori: 'Sistem Guru · 2. Pengurusan Sumber Manusia',
    domain: 'sistem-guru',
    kekerapan: 'Sepanjang Tahun & Hujung Tahun',
    tempohUmum: 'Profil & Harta: Sepanjang tahun / setiap 5 tahun · Penjanaan Cuti: Nov – Dis',
    perkaraUtama: 'Rekod peribadi, keluarga, kelayakan akademik, perisytiharan harta, dan permohonan cuti.',
    penerangan:
      'Kemaskini profil peribadi & akademik secara berterusan oleh pemilik kompetensi, perisytiharan harta setiap 5 tahun/aset baharu, serta penjanaan kelayakan cuti (CRK) Nov–Dis.',
    portalUrl: 'https://hrmis2.eghrmis.gov.my',
    penyelarasUtama: 'Pentadbir HRMIS Sekolah & Semua Guru (Pemilik Kompetensi)',
  },
  {
    id: 'eprestasi',
    kod: 'e-Prestasi (PBPPP)',
    nama: 'Sistem Penilaian Prestasi (e-Prestasi / PBPPP)',
    kategori: 'Sistem Guru · 3. Penilaian Prestasi',
    domain: 'sistem-guru',
    kekerapan: '3 Fasa Utama Setahun',
    tempohUmum: 'Penetapan & Semakan: Mac – Apr · Penilaian 1: Apr – Jun · Penilaian Akhir: Sept – Dis',
    perkaraUtama: 'Borang keberhasilan, penetapan Pegawai Penilai (PP), dan skor penilaian prestasi.',
    penerangan:
      'Semakan penyelarasan maklumat PYD dengan e-Operasi (Mac–Apr), Penilaian Pertama (Apr–Jun), serta semakan semula keberhasilan dan Penilaian Akhir (Sept–awal Dis).',
    portalUrl: 'https://eprestasi.moe.gov.my',
    penyelarasUtama: 'JK PBPPP, Pegawai Penilai (PP1/PP2) & PYD',
  },
  {
    id: 'splkpm',
    kod: 'SPLKPM',
    nama: 'Sistem Pengurusan Latihan KPM (SPLKPM)',
    kategori: 'Sistem Guru · 4. Pengurusan Latihan KPM',
    domain: 'sistem-guru',
    kekerapan: 'Sepanjang Tahun & Tutup Akaun Hujung Tahun',
    tempohUmum: 'Januari – November (Semakan akhir sebelum Disember)',
    perkaraUtama: 'Rekod kehadiran kursus, bengkel, LDP (min 5 hari / 42 mata kredit) & pembacaan buku.',
    penerangan:
      'Perekodan berkala sesi Ladap, PLC, bengkel, dan ulasan buku setiap bulan bagi mencapai KPI minimum 5 hari / 42 mata kredit sebelum tarikh tutup hujung Oktober/November.',
    portalUrl: 'https://splkpm.moe.gov.my',
    penyelarasUtama: 'Setiausaha LDP / SPLKPM & Semua Guru',
  },
  {
    id: 'sgmy',
    kod: 'SGMy (SGM 2.0)',
    nama: 'Sistem Guru Malaysia (SGMy 2026 / SGM 2.0)',
    kategori: 'Sistem Guru · 5. Standard Guru Malaysia',
    domain: 'sistem-guru',
    kekerapan: 'Sepanjang Tahun (Profil) & Tahunan (SSKD / Pelaporan KPP)',
    tempohUmum: 'Naik Taraf: Mac 2026 · SSKD: Jan – 30 Okt 2026 · Pemantauan: 10 Ogos – 11 Sept · KPP: Mulai Ogos 2026',
    perkaraUtama: 'Profil & sijil kepakaran, instrumen SSKD (SGM 2.0), pendaftaran kali pertama & pelaporan KPP.',
    penerangan:
      'Pengemaskinian maklumat profil dalam Sistem Guru Malaysia (SGMy) boleh dilakukan pada bila-bila masa secara berterusan, manakala pengisian instrumen Senarai Semak Kompetensi Diri (SSKD) SGM 2.0 bagi tahun 2026 ditetapkan dari Januari hingga 30 Oktober 2026.',
    portalUrl: 'https://sgmy.moe.gov.my',
    penyelarasUtama: 'Semua Guru, Penyelaras SGM/KPP & Pentadbir Sekolah',
    tindakanPenting: [
      {
        tajuk: 'Pendaftaran Kali Pertama',
        huraian:
          'Klik menu Daftar Pengguna di halaman utama SGMy 2026 dan masukkan nombor kad pengenalan tanpa tanda sengkang (-) untuk mengaktifkan akaun baharu (kata laluan berasingan daripada SPLKPM).',
      },
      {
        tajuk: 'Semakan Arahan Dalaman',
        huraian:
          'Tarikh tutup pemantauan boleh berbeza mengikut ketetapan JPN, PPD, atau pihak pentadbir sekolah. Pastikan anda merujuk surat siaran dalaman terkini di sekolah.',
      },
    ],
  },
];

export const DEFAULT_TAKWIM_SISTEM_ENTRIES: TakwimSistemEntry[] = [
  // 1. Kurikulum & Pentaksiran Akademik — Sistem SPPB (idMe)
  {
    id: 'sppb-01',
    sistemId: 'sppb-akademik',
    kumpulan: 'Semua Tingkatan',
    standard: 'Penetapan Kelas & Subjek',
    sesi: 'Awal Tahun',
    tahun: '2026',
    tarikhMula: '01/01/2026',
    tarikhTamat: '28/02/2026',
    tarikhMulaLabel: 'Jan 2026',
    tarikhTamatLabel: 'Feb 2026',
    penyelaras: 'SU PBD / Guru Kelas',
    catatan: 'Penetapan kelas, murid & mata pelajaran dalam SPPB (idMe)',
    statusPengisian: 'selesai',
  },
  {
    id: 'sppb-02',
    sistemId: 'sppb-akademik',
    kumpulan: 'Tingkatan 1 – 5',
    standard: 'PBD Pertengahan Tahun',
    sesi: 'Pertengahan Tahun',
    tahun: '2026',
    tarikhMula: '29/06/2026',
    tarikhTamat: '30/07/2026',
    penyelaras: 'Guru Mata Pelajaran',
    catatan: 'Pengisian Tahap Penguasaan (TP) PBD Pertengahan Tahun',
    statusPengisian: 'selesai',
  },
  {
    id: 'sppb-03',
    sistemId: 'sppb-akademik',
    kumpulan: 'Tingkatan 1 – 5',
    standard: 'Pengesahan PBD Pertengahan',
    sesi: 'Pengesahan',
    tahun: '2026',
    tarikhMula: '01/08/2026',
    tarikhTamat: '01/08/2026',
    penyelaras: 'Penyelaras / Pengetua',
    catatan: 'Pengesahan rasmi pelaporan PBD Pertengahan Tahun',
    statusPengisian: 'selesai',
  },
  {
    id: 'sppb-04',
    sistemId: 'sppb-akademik',
    kumpulan: 'Tingkatan 1 – 3',
    standard: 'Pelaksanaan UASA',
    sesi: 'Menengah Rendah',
    tahun: '2026',
    tarikhMula: '12/10/2026',
    tarikhTamat: '06/11/2026',
    penyelaras: 'Guru Mata Pelajaran',
    catatan: 'Ujian Akhir Sesi Akademik (UASA) bagi Tingkatan 1–3',
    statusPengisian: 'selesai',
  },
  {
    id: 'sppb-05',
    sistemId: 'sppb-akademik',
    kumpulan: 'Tingkatan 1 – 5',
    standard: 'Perekodan PBD Akhir & UASA / PASA',
    sesi: 'Akhir Sesi Akademik',
    tahun: '2026',
    tarikhMula: '12/10/2026',
    tarikhTamat: '28/11/2026',
    penyelaras: 'Guru Mata Pelajaran',
    catatan: 'Dilanjutkan daripada 20/21 Nov 2026 · PBD Akhir, UASA (T1–T3) & PASA/PAT (T4–T5)',
    statusPengisian: 'sedang-diisi',
  },

  // 2. Pentaksiran Psikometrik (PPsi) — Modul SPPB (MOEIS)
  {
    id: 'ppsi-01',
    sistemId: 'ppsi-moeis',
    kumpulan: 'Tingkatan 1',
    standard: 'Inventori Minat Kerjaya (IMK)',
    sesi: 'Pelaksanaan & Perekodan',
    tahun: '2026',
    tarikhMula: '06/04/2026',
    tarikhTamat: '22/05/2026',
    penyelaras: 'Guru Bimbingan & Kaunseling (GBK)',
    catatan: 'Kalendar khusus KPM · Modul SPPB (MOEIS)',
    statusPengisian: 'selesai',
  },
  {
    id: 'ppsi-02',
    sistemId: 'ppsi-moeis',
    kumpulan: 'Tingkatan 5',
    standard: 'Inventori Minat Kerjaya (IMK)',
    sesi: 'Pelaksanaan & Perekodan',
    tahun: '2026',
    tarikhMula: '13/04/2026',
    tarikhTamat: '12/06/2026',
    penyelaras: 'Guru Bimbingan & Kaunseling (GBK)',
    catatan: 'Kalendar khusus KPM · Modul SPPB (MOEIS)',
    statusPengisian: 'selesai',
  },
  {
    id: 'ppsi-03',
    sistemId: 'ppsi-moeis',
    kumpulan: 'Tingkatan 2',
    standard: 'Inventori Tret Personaliti (ITP)',
    sesi: 'Pelaksanaan & Perekodan',
    tahun: '2026',
    tarikhMula: '05/05/2026',
    tarikhTamat: '19/06/2026',
    penyelaras: 'Guru Bimbingan & Kaunseling (GBK)',
    catatan: 'Kalendar khusus KPM · Modul SPPB (MOEIS)',
    statusPengisian: 'selesai',
  },
  {
    id: 'ppsi-04',
    sistemId: 'ppsi-moeis',
    kumpulan: 'Tingkatan 4',
    standard: 'Inventori Tret Personaliti (ITP)',
    sesi: 'Pelaksanaan & Perekodan',
    tahun: '2026',
    tarikhMula: '11/05/2026',
    tarikhTamat: '03/07/2026',
    penyelaras: 'Guru Bimbingan & Kaunseling (GBK)',
    catatan: 'Kalendar khusus KPM · Modul SPPB (MOEIS)',
    statusPengisian: 'selesai',
  },
  {
    id: 'ppsi-05',
    sistemId: 'ppsi-moeis',
    kumpulan: 'Tingkatan 3',
    standard: 'IMK & Inventori Kecerdasan Pelbagai (IKP)',
    sesi: 'Pelaksanaan & Perekodan',
    tahun: '2026',
    tarikhMula: '03/08/2026',
    tarikhTamat: '18/09/2026',
    penyelaras: 'Guru Bimbingan & Kaunseling (GBK)',
    catatan: 'Kalendar khusus KPM · Modul SPPB (MOEIS)',
    statusPengisian: 'selesai',
  },

  // 3. Kokurikulum, Sukan & Kecergasan (PAJSK & SEGAK)
  {
    id: 'segak-01',
    sistemId: 'pajsk-segak',
    kumpulan: 'SEGAK Penggal 1 (T1 – T5)',
    standard: 'Ujian Fizikal SEGAK Penggal 1',
    sesi: 'Ujian Fizikal',
    tahun: '2026',
    tarikhMula: '06/04/2026',
    tarikhTamat: '22/05/2026',
    penyelaras: 'Guru PJPK',
    catatan: 'Pengisian skor dalam SPPB dibuka sehingga 30 Jun 2026',
    statusPengisian: 'selesai',
  },
  {
    id: 'segak-02',
    sistemId: 'pajsk-segak',
    kumpulan: 'SEGAK Penggal 1 (T1 – T5)',
    standard: 'Pengisian Skor SEGAK Penggal 1 (SPPB)',
    sesi: 'Perekodan Skor SPPB',
    tahun: '2026',
    tarikhMula: '06/04/2026',
    tarikhTamat: '30/06/2026',
    penyelaras: 'Guru PJPK',
    catatan: 'Tarikh akhir pengisian skor SEGAK Penggal 1 dalam SPPB',
    statusPengisian: 'selesai',
  },
  {
    id: 'segak-03',
    sistemId: 'pajsk-segak',
    kumpulan: 'SEGAK Penggal 2 (T1 – T5)',
    standard: 'Ujian Fizikal SEGAK Penggal 2',
    sesi: 'Ujian Fizikal',
    tahun: '2026',
    tarikhMula: '07/09/2026',
    tarikhTamat: '30/10/2026',
    penyelaras: 'Guru PJPK',
    catatan: 'Pengisian skor dalam SPPB dibuka sehingga 30 November 2026',
    statusPengisian: 'selesai',
  },
  {
    id: 'segak-04',
    sistemId: 'pajsk-segak',
    kumpulan: 'SEGAK Penggal 2 (T1 – T5)',
    standard: 'Pengisian Skor SEGAK Penggal 2 (SPPB)',
    sesi: 'Perekodan Skor SPPB',
    tahun: '2026',
    tarikhMula: '07/09/2026',
    tarikhTamat: '30/11/2026',
    penyelaras: 'Guru PJPK',
    catatan: 'Tarikh akhir pengisian skor SEGAK Penggal 2 dalam SPPB',
    statusPengisian: 'sedang-diisi',
  },
  {
    id: 'pajsk-01',
    sistemId: 'pajsk-segak',
    kumpulan: 'PAJSK (T1–T5, T6 & STAM)',
    standard: 'Perekodan Aktiviti PAJSK',
    sesi: 'Kehadiran, Jawatan, Penglibatan & Pencapaian',
    tahun: '2026',
    tarikhMula: '12/01/2026',
    tarikhTamat: '05/12/2026',
    penyelaras: 'Guru Penasihat Kokurikulum & Guru Kelas',
    catatan:
      'Kelab/Persatuan, Badan Beruniform, Sukan/Permainan & Ekstrakurikulum (dilanjutkan daripada 30 Nov 2026)',
    statusPengisian: 'sedang-diisi',
  },
  {
    id: 'pajsk-02',
    sistemId: 'pajsk-segak',
    kumpulan: 'PAJSK (T1–T5, T6 & STAM)',
    standard: 'Rayuan Semakan Skor PAJSK',
    sesi: 'Tempoh Rayuan',
    tahun: '2026',
    tarikhMula: '01/12/2026',
    tarikhTamat: '13/12/2026',
    penyelaras: 'SU Kokurikulum / GPK Kokurikulum',
    catatan: 'Tempoh rayuan semakan markah merit 10% PAJSK',
    statusPengisian: 'sedang-diisi',
  },

  // 4A. SKPM Kualiti@Sekolah (SK@S)
  {
    id: 'skas-01',
    sistemId: 'skas',
    kumpulan: 'Kekuatan Kami',
    standard: 'Kekuatan Kami',
    sesi: 'Kendiri',
    tahun: '2026',
    tarikhMula: '13/09/2026',
    tarikhTamat: '29/11/2026',
    penyelaras: 'JK SK@S / Pengurusan Sekolah',
    catatan:
      'Pengisian sekolah: 13 Sep – 6 Nov 2026 · Pengesahan PPD sehingga 20 Nov 2026 · Tutup sistem 29 Nov 2026',
    statusPengisian: 'sedang-diisi',
  },
  {
    id: 'skas-02',
    sistemId: 'skas',
    kumpulan: 'Pengurusan Kami',
    standard: 'Standard 1',
    sesi: 'Kendiri',
    tahun: '2026',
    tarikhMula: '13/09/2026',
    tarikhTamat: '25/12/2026',
    penyelaras: 'Pengetua & Barisan Pentadbir (SLT)',
    catatan: 'Kepemimpinan · Fasa pengisian & kemas kini MOEIS: 13 Sep – 4 Dis 2026',
    statusPengisian: 'sedang-diisi',
  },
  {
    id: 'skas-03',
    sistemId: 'skas',
    kumpulan: 'Pengurusan Kami',
    standard: 'Standard 2',
    sesi: 'Kendiri',
    tahun: '2026',
    tarikhMula: '13/09/2026',
    tarikhTamat: '25/12/2026',
    penyelaras: 'GPK Pentadbiran & JK Pengurusan Organisasi',
    catatan: 'Pengurusan Organisasi · Fasa pengisian & kemas kini MOEIS: 13 Sep – 4 Dis 2026',
    statusPengisian: 'sedang-diisi',
  },
  {
    id: 'skas-04',
    sistemId: 'skas',
    kumpulan: 'Pengurusan Kami',
    standard: 'Standard 3.1',
    sesi: 'Kendiri',
    tahun: '2026',
    tarikhMula: '13/09/2026',
    tarikhTamat: '25/12/2026',
    penyelaras: 'GPK Pentadbiran & JK Kurikulum',
    catatan: 'Pengurusan Kurikulum · Fasa pengisian & kemas kini MOEIS: 13 Sep – 4 Dis 2026',
    statusPengisian: 'sedang-diisi',
  },
  {
    id: 'skas-05',
    sistemId: 'skas',
    kumpulan: 'Pengurusan Kami',
    standard: 'Standard 3.2',
    sesi: 'Kendiri',
    tahun: '2026',
    tarikhMula: '13/09/2026',
    tarikhTamat: '25/12/2026',
    penyelaras: 'GPK Kokurikulum & JK Kokurikulum',
    catatan: 'Pengurusan Kokurikulum · Fasa pengisian & kemas kini MOEIS: 13 Sep – 4 Dis 2026',
    statusPengisian: 'sedang-diisi',
  },
  {
    id: 'skas-06',
    sistemId: 'skas',
    kumpulan: 'Pengurusan Kami',
    standard: 'Standard 3.3',
    sesi: 'Kendiri',
    tahun: '2026',
    tarikhMula: '13/09/2026',
    tarikhTamat: '25/12/2026',
    penyelaras: 'GPK HEM & JK Hal Ehwal Murid',
    catatan: 'Pengurusan Hal Ehwal Murid · Fasa pengisian & kemas kini MOEIS: 13 Sep – 4 Dis 2026',
    statusPengisian: 'sedang-diisi',
  },
  {
    id: 'skas-07',
    sistemId: 'skas',
    kumpulan: 'Pengurusan Kami',
    standard: 'Standard 4',
    sesi: 'Pencerapan Pertama',
    tahun: '2026',
    tarikhMula: '13/09/2026',
    tarikhTamat: '25/12/2026',
    penyelaras: 'SLT / ML / Pencerap PdPc',
    catatan: 'Pembelajaran dan Pemudahcaraan (PdPc) — Rekod 1 (Fasa kemas kini: 13 Sep – 4 Dis 2026)',
    statusPengisian: 'sedang-diisi',
  },
  {
    id: 'skas-08',
    sistemId: 'skas',
    kumpulan: 'Pengurusan Kami',
    standard: 'Standard 4',
    sesi: 'Pencerapan Pertama',
    tahun: '2026',
    tarikhMula: '13/09/2026',
    tarikhTamat: '25/12/2026',
    penyelaras: 'SLT / ML / Pencerap PdPc',
    catatan: 'Pembelajaran dan Pemudahcaraan (PdPc) — Rekod 2 (Fasa kemas kini: 13 Sep – 4 Dis 2026)',
    statusPengisian: 'sedang-diisi',
  },
  {
    id: 'skas-09',
    sistemId: 'skas',
    kumpulan: 'Pencapaian Kami',
    standard: 'Standard 5',
    sesi: 'Kendiri',
    tahun: '2026',
    tarikhMula: '13/09/2026',
    tarikhTamat: '25/12/2026',
    penyelaras: 'Unit Pentaksiran, HEM & Kokurikulum',
    catatan: 'Kemenjadian Murid · Fasa pengisian & kemas kini MOEIS: 13 Sep – 4 Dis 2026',
    statusPengisian: 'sedang-diisi',
  },

  // 4B. Kehadiran Murid (MOEIS / APDM) & Sahsiah Diri Murid (SSDM v2)
  {
    id: 'hem-01',
    sistemId: 'hem-operasi',
    kumpulan: 'Kehadiran Murid (MOEIS / APDM)',
    standard: 'Perekodan Kehadiran Harian Murid',
    sesi: 'Harian Persekolahan',
    tahun: '2026',
    tarikhMula: '11/01/2026',
    tarikhTamat: '04/12/2026',
    tarikhMulaLabel: '11/12 Jan 2026',
    tarikhTamatLabel: '3/4 Dis 2026',
    penyelaras: 'Guru Kelas',
    catatan: 'Direkodkan setiap hari persekolahan sebelum waktu rehat atau masa ditetapkan sekolah',
    statusPengisian: 'sedang-diisi',
  },
  {
    id: 'hem-02',
    sistemId: 'hem-operasi',
    kumpulan: 'Sahsiah Diri Murid (SSDM v2)',
    standard: 'Perekodan Amalan Baik & Kes Salah Laku',
    sesi: 'Berterusan Sepanjang Tahun',
    tahun: '2026',
    tarikhMula: '01/01/2026',
    tarikhTamat: '31/12/2026',
    tarikhMulaLabel: 'Jan 2026',
    tarikhTamatLabel: 'Dis 2026 (Sepanjang Tahun)',
    penyelaras: 'Semua Guru & Guru Disiplin',
    catatan: 'Perekodan amalan baik dan kes salah laku murid secara berterusan sepanjang tahun',
    statusPengisian: 'sedang-diisi',
  },

  // =========================================================================
  // SISTEM PENGEMASKINIAN GURU (e-Operasi, HRMIS 2.0, e-Prestasi, SPLKPM)
  // =========================================================================

  // 1. Modul Pengurusan Guru (e-Operasi)
  {
    id: 'eop-01',
    sistemId: 'e-operasi',
    kumpulan: 'Fasa 1 · Awal Tahun',
    standard: 'Pengesahan Maklumat oleh Guru (Kali Pertama)',
    sesi: 'Perakuan Rasmi Guru',
    tahun: '2026',
    tarikhMula: '01/01/2026',
    tarikhTamat: '28/02/2026',
    tarikhMulaLabel: 'Jan 2026',
    tarikhTamatLabel: 'Feb 2026',
    penyelaras: 'Semua Guru',
    catatan: 'Wajib sekurang-kurangnya 2 kali setahun — semak semua maklumat dan tekan butang perakuan/pengesahan',
    statusPengisian: 'selesai',
  },
  {
    id: 'eop-02',
    sistemId: 'e-operasi',
    kumpulan: 'Fasa 1 · Verifikasi PPD/JPN',
    standard: 'Kemaskini Opsyen, Subjek, Kelas & Enrolmen (Fasa 1)',
    sesi: 'Verifikasi Data',
    tahun: '2026',
    tarikhMula: '01/01/2026',
    tarikhTamat: '28/02/2026',
    tarikhMulaLabel: 'Jan 2026',
    tarikhTamatLabel: 'Feb 2026',
    penyelaras: 'PK Pentadbiran / Pembantu Tadbir',
    catatan: 'Selaras tarikh tutup verifikasi data peringkat PPD/JPN Fasa 1',
    statusPengisian: 'selesai',
  },
  {
    id: 'eop-03',
    sistemId: 'e-operasi',
    kumpulan: 'Fasa 2 · Verifikasi PPD/JPN',
    standard: 'Kemaskini Opsyen, Subjek & Enrolmen (Fasa 2)',
    sesi: 'Verifikasi Data',
    tahun: '2026',
    tarikhMula: '01/04/2026',
    tarikhTamat: '30/04/2026',
    tarikhMulaLabel: 'April 2026',
    tarikhTamatLabel: 'April 2026',
    penyelaras: 'PK Pentadbiran / Pembantu Tadbir',
    catatan: 'Kemaskini opsyen mata pelajaran, kelas & enrolmen Fasa 2 PPD/JPN',
    statusPengisian: 'selesai',
  },
  {
    id: 'eop-04',
    sistemId: 'e-operasi',
    kumpulan: 'Fasa 3 · Pertengahan Tahun',
    standard: 'Pengesahan Rasmi Guru (Kali Kedua) & Verifikasi Fasa 3',
    sesi: 'Pengesahan Guru & Verifikasi PPD/JPN',
    tahun: '2026',
    tarikhMula: '01/07/2026',
    tarikhTamat: '31/07/2026',
    tarikhMulaLabel: 'Julai 2026',
    tarikhTamatLabel: 'Julai 2026',
    penyelaras: 'Semua Guru, PK Pentadbiran & Pembantu Tadbir',
    catatan: 'Pengesahan maklumat kali kedua oleh guru dan verifikasi Fasa 3 PPD/JPN',
    statusPengisian: 'selesai',
  },
  {
    id: 'eop-05',
    sistemId: 'e-operasi',
    kumpulan: 'Fasa 4 · Verifikasi PPD/JPN',
    standard: 'Kemaskini Opsyen, Subjek & Data Guru (Fasa 4)',
    sesi: 'Verifikasi Data',
    tahun: '2026',
    tarikhMula: '01/10/2026',
    tarikhTamat: '31/10/2026',
    tarikhMulaLabel: 'Oktober 2026',
    tarikhTamatLabel: 'Oktober 2026',
    penyelaras: 'PK Pentadbiran / Pembantu Tadbir',
    catatan: 'Verifikasi data akhir tahun peringkat PPD/JPN Fasa 4',
    statusPengisian: 'selesai',
  },
  {
    id: 'eop-06',
    sistemId: 'e-operasi',
    kumpulan: 'Perubahan Segera',
    standard: 'Kemaskini Status Perkahwinan, Alamat & Kelayakan Akademik',
    sesi: 'Sepanjang Tahun (Segera)',
    tahun: '2026',
    tarikhMula: '01/01/2026',
    tarikhTamat: '31/12/2026',
    tarikhMulaLabel: 'Sepanjang Tahun',
    tarikhTamatLabel: 'Segera Apabila Berubah',
    penyelaras: 'Semua Guru & Pentadbir Sekolah',
    catatan: 'Dimaklumkan segera kepada pentadbir sekolah tanpa menunggu tarikh verifikasi',
    statusPengisian: 'sedang-diisi',
  },

  // 2. Sistem Maklumat Pengurusan Sumber Manusia (HRMIS 2.0)
  {
    id: 'hrmis-01',
    sistemId: 'hrmis',
    kumpulan: 'Rekod Peribadi & Akademik',
    standard: 'Kemaskini Profil Peribadi, Keluarga & Kelayakan Akademik',
    sesi: 'Berterusan (Pemilik Kompetensi)',
    tahun: '2026',
    tarikhMula: '01/01/2026',
    tarikhTamat: '31/12/2026',
    tarikhMulaLabel: 'Sepanjang Tahun',
    tarikhTamatLabel: 'Berterusan',
    penyelaras: 'Pemilik Kompetensi (Semua Guru)',
    catatan: 'Dikemas kini segera apabila berlaku perubahan seperti pertambahan ahli keluarga atau tamat pengajian lanjutan',
    statusPengisian: 'sedang-diisi',
  },
  {
    id: 'hrmis-02',
    sistemId: 'hrmis',
    kumpulan: 'Perisytiharan Harta',
    standard: 'Pengisytiharan & Kemaskini Aset / Harta',
    sesi: 'Setiap 5 Tahun / Perubahan Aset',
    tahun: '2026',
    tarikhMula: '01/01/2026',
    tarikhTamat: '31/12/2026',
    tarikhMulaLabel: 'Sepanjang Tahun',
    tarikhTamatLabel: 'Setiap 5 Tahun / Aset Baharu',
    penyelaras: 'Pemilik Kompetensi (Semua Guru)',
    catatan: 'Wajib sekurang-kurangnya sekali dalam tempoh 5 tahun atau setiap kali terdapat pertambahan/pelupusan aset baharu',
    statusPengisian: 'sedang-diisi',
  },
  {
    id: 'hrmis-03',
    sistemId: 'hrmis',
    kumpulan: 'Kelayakan Cuti Tahunan',
    standard: 'Penjanaan Kelayakan Cuti (CRK) Tahun Berikutnya',
    sesi: 'Penjanaan Hujung Tahun',
    tahun: '2026',
    tarikhMula: '01/11/2026',
    tarikhTamat: '31/12/2026',
    tarikhMulaLabel: 'Nov 2026',
    tarikhTamatLabel: 'Dis 2026',
    penyelaras: 'Pentadbir HRMIS Sekolah & Semua Guru',
    catatan: 'Lazimnya dibuka pada Nov–Dis selepas pentadbir HRMIS sekolah membuat penjanaan cuti',
    statusPengisian: 'sedang-diisi',
  },

  // 3. Sistem Penilaian Prestasi (e-Prestasi / PBPPP)
  {
    id: 'ep-01',
    sistemId: 'eprestasi',
    kumpulan: 'Fasa 1 · Penetapan & Semakan',
    standard: 'Semakan Maklumat PYD (Selari e-Operasi) & Penetapan PP',
    sesi: 'Penetapan & Semakan',
    tahun: '2026',
    tarikhMula: '01/03/2026',
    tarikhTamat: '30/04/2026',
    tarikhMulaLabel: 'Mac 2026',
    tarikhTamatLabel: 'Apr 2026',
    penyelaras: 'Pentadbir & Semua Guru (PYD)',
    catatan: 'Pastikan maklumat Pegawai Yang Dinilai (PYD) selari dengan data e-Operasi serta penetapan Pegawai Penilai & borang keberhasilan',
    statusPengisian: 'selesai',
  },
  {
    id: 'ep-02',
    sistemId: 'eprestasi',
    kumpulan: 'Fasa 2 · Penilaian Pertama',
    standard: 'Penilaian Pertama PBPPP & Semakan Borang Keberhasilan',
    sesi: 'Penilaian Pertama',
    tahun: '2026',
    tarikhMula: '01/04/2026',
    tarikhTamat: '30/06/2026',
    tarikhMulaLabel: 'Apr 2026',
    tarikhTamatLabel: 'Jun 2026',
    penyelaras: 'Pegawai Penilai (PP1/PP2) & PYD',
    catatan: 'Pelaksanaan penilaian pertama skor prestasi dan penyelarasan keberhasilan',
    statusPengisian: 'selesai',
  },
  {
    id: 'ep-03',
    sistemId: 'eprestasi',
    kumpulan: 'Fasa 3 · Penilaian Akhir',
    standard: 'Semakan Semula Keberhasilan & Penilaian Akhir PBPPP',
    sesi: 'Penilaian Akhir',
    tahun: '2026',
    tarikhMula: '01/09/2026',
    tarikhTamat: '15/12/2026',
    tarikhMulaLabel: 'Sept 2026',
    tarikhTamatLabel: 'Awal Dis 2026',
    penyelaras: 'Pegawai Penilai (PP1/PP2) & PYD',
    catatan: 'Semakan semula keberhasilan dan pengisian skor penilaian akhir prestasi',
    statusPengisian: 'sedang-diisi',
  },

  // 4. Sistem Pengurusan Latihan KPM (SPLKPM)
  {
    id: 'spl-01',
    sistemId: 'splkpm',
    kumpulan: 'Latihan & Pembelajaran Kendiri',
    standard: 'Perekodan Ladap, PLC, Bengkel & Ulasan Buku (Min 5 Hari / 42 Mata Kredit)',
    sesi: 'Berkala Setiap Bulan',
    tahun: '2026',
    tarikhMula: '01/01/2026',
    tarikhTamat: '30/11/2026',
    tarikhMulaLabel: 'Jan 2026',
    tarikhTamatLabel: 'Nov 2026',
    penyelaras: 'Semua Guru & SU LDP',
    catatan: 'Merekod kehadiran kursus, bengkel, LDP (minimum 5 hari / 42 mata kredit) dan pembacaan buku secara berkala setiap bulan',
    statusPengisian: 'sedang-diisi',
  },
  {
    id: 'spl-02',
    sistemId: 'splkpm',
    kumpulan: 'Tutup Akaun & KPI Latihan',
    standard: 'Semakan Akhir & Tarikh Tutup Pelaporan KPI Latihan Tahunan',
    sesi: 'Penutup Tahunan',
    tahun: '2026',
    tarikhMula: '15/10/2026',
    tarikhTamat: '30/11/2026',
    tarikhMulaLabel: 'Hujung Okt 2026',
    tarikhTamatLabel: 'Sebelum Dis 2026',
    penyelaras: 'SU LDP / PPD & Semua Guru',
    catatan: 'Tarikh tutup pengisian hujung Oktober atau November bagi tujuan pelaporan KPI latihan tahunan',
    statusPengisian: 'sedang-diisi',
  },

  // Sistem Guru 5: Sistem Guru Malaysia (SGMy 2026 / SGM 2.0)
  {
    id: 'sgmy-01',
    sistemId: 'sgmy',
    kumpulan: 'Penaiktarafan Sistem (SGMy 2026)',
    standard: 'Pendaftaran Kali Pertama & Penciptaan Kata Laluan Baharu',
    sesi: 'Pengaktifan Akaun',
    tahun: '2026',
    tarikhMula: '01/03/2026',
    tarikhTamat: '31/12/2026',
    tarikhMulaLabel: 'Mulai Mac 2026',
    tarikhTamatLabel: 'Berterusan',
    penyelaras: 'Semua Guru',
    catatan:
      'Klik menu Daftar Pengguna di halaman utama SGMy 2026 dan masukkan No. KP tanpa tanda sengkang (-) untuk mencipta kata laluan baharu yang berasingan daripada SPLKPM',
    statusPengisian: 'selesai',
  },
  {
    id: 'sgmy-02',
    sistemId: 'sgmy',
    kumpulan: 'Profil & Kepakaran',
    standard: 'Kemaskini Maklumat Penempatan, Akaun Pengguna & Sijil Kepakaran',
    sesi: 'Berterusan',
    tahun: '2026',
    tarikhMula: '01/01/2026',
    tarikhTamat: '31/12/2026',
    tarikhMulaLabel: 'Sepanjang Tahun',
    tarikhTamatLabel: '31/12/2026',
    penyelaras: 'Semua Guru',
    catatan:
      'Dibuka sepanjang tahun secara berterusan untuk mengemaskini maklumat penempatan, akaun pengguna dan sijil kepakaran melalui portal rasmi SGMy',
    statusPengisian: 'sedang-diisi',
  },
  {
    id: 'sgmy-03',
    sistemId: 'sgmy',
    kumpulan: 'SSKD (SGM 2.0)',
    standard: 'Pengisian Instrumen Senarai Semak Kompetensi Diri (SSKD) SGM 2.0',
    sesi: 'Tahunan 2026',
    tahun: '2026',
    tarikhMula: '01/01/2026',
    tarikhTamat: '30/10/2026',
    tarikhMulaLabel: 'Jan 2026',
    tarikhTamatLabel: '30 Okt 2026',
    penyelaras: 'Semua Guru',
    catatan:
      'Tempoh umum pengisian instrumen SSKD SGM 2.0 ditetapkan dari Januari hingga 30 Oktober 2026',
    statusPengisian: 'sedang-diisi',
  },
  {
    id: 'sgmy-04',
    sistemId: 'sgmy',
    kumpulan: 'SSKD (SGM 2.0) · Pemantauan',
    standard: 'Fasa Pemantauan Pengisian SSKD Peringkat Sekolah & Daerah',
    sesi: 'Pemantauan',
    tahun: '2026',
    tarikhMula: '10/08/2026',
    tarikhTamat: '11/09/2026',
    tarikhMulaLabel: '10 Ogos 2026',
    tarikhTamatLabel: '11 Sept 2026',
    penyelaras: 'Pentadbir Sekolah / PPD / JPN',
    catatan:
      'Tarikh tutup pemantauan boleh berbeza mengikut ketetapan JPN, PPD atau pentadbir sekolah — sila rujuk surat siaran dalaman terkini di sekolah',
    statusPengisian: 'belum-mula',
  },
  {
    id: 'sgmy-05',
    sistemId: 'sgmy',
    kumpulan: 'Pelaporan KPP',
    standard: 'Pelaporan Komuniti Pembelajaran Profesional (KPP)',
    sesi: 'Integrasi Modul',
    tahun: '2026',
    tarikhMula: '01/08/2026',
    tarikhTamat: '31/12/2026',
    tarikhMulaLabel: 'Sejak Ogos 2026',
    tarikhTamatLabel: 'Mengikut Arahan',
    penyelaras: 'Semua Guru & Pentadbir Sekolah',
    catatan:
      'Modul pelaporan Komuniti Pembelajaran Profesional (KPP) mula diintegrasikan dalam SGMy sejak Ogos 2026 mengikut arahan pentadbir sekolah masing-masing',
    statusPengisian: 'belum-mula',
  },
];

export const DEFAULT_ROLE_CHECKLIST: RoleChecklistItem[] = [
  {
    id: 'role-gmp',
    peranan: 'Guru Mata Pelajaran',
    tugasan:
      'Mengisi tahap penguasaan PBD (Pertengahan & Akhir) dan markah UASA/PASA dalam SPPB sebelum 28 November 2026.',
    tarikhAkhir: 'Sebelum 28 Nov 2026',
    sistemIds: ['sppb-akademik'],
    disemak: false,
  },
  {
    id: 'role-gk',
    peranan: 'Guru Kelas',
    tugasan:
      'Mengemaskini kehadiran harian, melengkapkan rekod profil murid, dan memastikan skor PAJSK (ekstrakurikulum & pengesahan) selesai diisi sebelum 5 Disember 2026.',
    tarikhAkhir: 'Harian & Sebelum 5 Dis 2026',
    sistemIds: ['hem-operasi', 'pajsk-segak'],
    disemak: false,
  },
  {
    id: 'role-koku-pjpk',
    peranan: 'Guru Penasihat Kokurikulum & PJPK',
    tugasan:
      'Mengisi rekod penyertaan kokurikulum dalam PAJSK sebelum 5 Disember 2026, serta markah ujian SEGAK Fasa 1 dan Fasa 2 mengikut jadual.',
    tarikhAkhir: '30 Jun / 30 Nov / 5 Dis 2026',
    sistemIds: ['pajsk-segak'],
    disemak: false,
  },
  {
    id: 'role-gbk',
    peranan: 'Guru Bimbingan & Kaunseling (GBK)',
    tugasan:
      'Mentadbir dan merekodkan skor PPsi bagi Tingkatan 1 hingga 5 mengikut fasa bulan April hingga September 2026.',
    tarikhAkhir: 'April – September 2026',
    sistemIds: ['ppsi-moeis'],
    disemak: false,
  },
  {
    id: 'role-semua-guru',
    peranan: 'Semua Guru (Sistem Pengurusan Guru)',
    tugasan:
      'Mengesahkan e-Operasi (Jan–Feb & Julai), kemaskini profil & harta HRMIS 2.0, semak keberhasilan e-Prestasi, lengkapkan 5 hari/42 mata kredit SPLKPM, serta daftar akaun SGMy 2026 (No. KP tanpa sengkang), kemaskini profil/kepakaran, isi SSKD SGM 2.0 (sebelum 30 Okt) & lapor KPP.',
    tarikhAkhir: 'SSKD 30 Okt · Tutup Nov/Dis 2026',
    sistemIds: ['e-operasi', 'hrmis', 'eprestasi', 'splkpm', 'sgmy'],
    disemak: false,
  },
  {
    id: 'role-pentadbir',
    peranan: 'Pentadbir Sekolah (SLT / PK Pentadbiran / PT)',
    tugasan:
      'Melaksanakan verifikasi e-Operasi 4 fasa (Jan–Feb, Apr, Jul, Okt), penjanaan cuti HRMIS (Nov–Dis), penilaian PBPPP Fasa 1 & Akhir, pemantauan SSKD SGMy (10 Ogos – 11 Sept) & arahan KPP, serta pemantauan SK@S.',
    tarikhAkhir: '4 Fasa, Ogos–Sept & Nov–Dis 2026',
    sistemIds: ['e-operasi', 'hrmis', 'eprestasi', 'sgmy', 'skas'],
    disemak: false,
  },
];

export type DateWindowState = 'akan-datang' | 'dibuka' | 'hampir-tamat' | 'tamat' | 'tiada-tarikh';

export interface DateWindowInfo {
  state: DateWindowState;
  label: string;
  daysDiff: number | null;
}

/** Parse DD/MM/YYYY or YYYY-MM-DD into a local midnight Date */
export function parseMalayDate(raw: string): Date | null {
  const s = raw.trim();
  if (!s) return null;

  const dmy = /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/.exec(s);
  if (dmy) {
    const day = Number(dmy[1]);
    const month = Number(dmy[2]);
    const year = Number(dmy[3]);
    const dt = new Date(year, month - 1, day);
    if (dt.getFullYear() === year && dt.getMonth() === month - 1 && dt.getDate() === day) {
      return dt;
    }
    return null;
  }

  const ymd = /^(\d{4})[/-](\d{1,2})[/-](\d{1,2})$/.exec(s);
  if (ymd) {
    const year = Number(ymd[1]);
    const month = Number(ymd[2]);
    const day = Number(ymd[3]);
    const dt = new Date(year, month - 1, day);
    if (dt.getFullYear() === year && dt.getMonth() === month - 1 && dt.getDate() === day) {
      return dt;
    }
  }
  return null;
}

export function getDateWindowInfo(
  tarikhMula: string,
  tarikhTamat: string,
  referenceDate: Date = new Date()
): DateWindowInfo {
  const start = parseMalayDate(tarikhMula);
  const end = parseMalayDate(tarikhTamat);
  if (!start || !end) {
    return { state: 'tiada-tarikh', label: 'Tarikh Tidak Sah', daysDiff: null };
  }

  const today = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate()
  );
  const msPerDay = 86400000;

  if (today.getTime() < start.getTime()) {
    const daysUntil = Math.round((start.getTime() - today.getTime()) / msPerDay);
    return {
      state: 'akan-datang',
      label: `Mula dalam ${daysUntil} hari`,
      daysDiff: daysUntil,
    };
  }

  if (today.getTime() > end.getTime()) {
    const daysOver = Math.round((today.getTime() - end.getTime()) / msPerDay);
    return {
      state: 'tamat',
      label: `Tamat ${daysOver} hari lepas`,
      daysDiff: -daysOver,
    };
  }

  const daysLeft = Math.round((end.getTime() - today.getTime()) / msPerDay);
  if (daysLeft <= 14) {
    return {
      state: 'hampir-tamat',
      label: daysLeft === 0 ? 'Tamat hari ini' : `Baki ${daysLeft} hari lagi`,
      daysDiff: daysLeft,
    };
  }

  return {
    state: 'dibuka',
    label: `Dibuka · Baki ${daysLeft} hari`,
    daysDiff: daysLeft,
  };
}

export function buildTakwimSistemCsv(
  entries: TakwimSistemEntry[],
  systems: SistemPengisianConfig[]
): string {
  const sysMap = new Map(systems.map((s) => [s.id, s]));
  const esc = (v: string) => `"${String(v).replace(/"/g, '""')}"`;

  const lines = [
    [esc('SEKOLAH MENENGAH SAINS MACHANG — TAKWIM PENGISIAN & PENGEMASKINIAN SISTEM 2026')].join(','),
    '',
    [
      'Sistem',
      'Domain',
      'Kumpulan / Fasa',
      'Standard / Komponen',
      'Sesi',
      'Tahun',
      'Tarikh Mula',
      'Tarikh Tamat',
      'Status Pengisian',
      'Tindakan Utama / Penyelaras',
      'Catatan',
    ]
      .map(esc)
      .join(','),
  ];

  for (const e of entries) {
    const sys = sysMap.get(e.sistemId);
    const statusText =
      e.statusPengisian === 'selesai'
        ? 'Selesai'
        : e.statusPengisian === 'sedang-diisi'
        ? 'Sedang Diisi'
        : 'Belum Mula';
    lines.push(
      [
        sys ? `${sys.kod} - ${sys.nama}` : e.sistemId,
        sys?.domain === 'sistem-guru' ? 'Sistem Guru' : 'Pentaksiran Murid & Kualiti',
        e.kumpulan,
        e.standard,
        e.sesi,
        e.tahun,
        e.tarikhMulaLabel ?? e.tarikhMula,
        e.tarikhTamatLabel ?? e.tarikhTamat,
        statusText,
        e.penyelaras ?? '',
        e.catatan ?? '',
      ]
        .map(esc)
        .join(',')
    );
  }

  return lines.join('\n');
}
