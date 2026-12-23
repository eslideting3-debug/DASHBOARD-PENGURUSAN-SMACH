import { Committee, RegulationItem, WeeklyDuty } from './types';
import { LINKED_PENTADBIRAN_COMMITTEES } from './linkedCommitteeDefaults';

export const PENTADBIRAN_COMMITTEES: Committee[] = LINKED_PENTADBIRAN_COMMITTEES;

export const PROFESIONALISME_GURU: RegulationItem[] = [
  { number: '1', title: 'Pakaian Guru Semasa Bertugas', clauses: ['Guru-guru adalah wajib mematuhi Surat Pekeliling Bil. 7/2001.'] },
  { number: '2', title: 'Waktu Rasmi Persekolahan', clauses: ['Waktu rasmi persekolahan adalah seperti tercatat dalam jadual waktu setiap sesi pengajian.', 'Semua guru wajib berada dalam kawasan sekolah sepanjang waktu persekolahan kecuali menjalankan tugas rasmi sekolah.'] },
  { number: '3', title: 'Masa Tiba Di Sekolah', clauses: ['Semua guru hendaklah sampai dan berada di sekolah sekurang-kurangnya 5 minit sebelum PdP dimulakan iaitu pukul 7.40 pagi.'] },
  { number: '4', title: 'Kehadiran Guru', clauses: ['Semua guru wajib "punch card" kehadiran (datang dan balik) di pejabat.', 'Kehadiran guru adalah dokumen yang membantu Pengetua untuk membuat Penilaian Prestasi Tahunan.', 'Guru-guru yang hadir untuk kegiatan kokurikulum dan kelas tambahan juga dikehendaki menandatangani Buku Kehadiran Kokurikulum / Kelas Tambahan.'] },
  { number: '5', title: 'Keluar Kawasan Sekolah Sewaktu Bertugas', clauses: ['Guru tidak dibenarkan keluar dari kawasan sekolah sewaktu bertugas kecuali mendapat kebenaran Pengetua.', 'Permohonan keluar kawasan sekolah hendaklah dibuat melalui sistem HRMIS.', 'Guru yang mendapat arahan JPN/PPD/PSPN/MSSK mesti memaklumkan kepada Pengetua terlebih dahulu.'] },
  { number: '6', title: 'Cuti Sakit', clauses: ['Guru yang tidak hadir kerana sakit hendaklah memaklumkan kepada Pengetua / GPK Pentadbiran / GPK HEM / GPK Kokurikulum melalui telefon segera, pesanan guru lain, atau SMS/e-mel.'] },
  { number: '7', title: 'Sijil Perakuan Doktor', clauses: ['Sijil perakuan doktor mesti diserahkan segera kepada Pengetua atau Penolong Kanan apabila datang bertugas kembali.'] },
  { number: '8', title: 'Cuti Rehat', clauses: ['Permohonan cuti rehat khas hendaklah dibuat melalui HRMIS sebelum bercuti untuk mengelakkan perkara tidak diingini.'] },
  { number: '9', title: 'Cuti Tanpa Gaji', clauses: ['Cuti ini tidak digalakkan kecuali tidak dapat dielakkan.'] },
  { number: '10', title: 'Cuti Tanpa Rekod Berkelompok', clauses: ['Sila rujuk Surat PPSM (Kemudahan Cuti – versi 1.0 2024).'] },
  { number: '11', title: 'Ke Luar Negara', clauses: ['Guru mesti mengisi Borang Kebenaran Keluar Negara sama ada semasa cuti sekolah atau penggal persekolahan satu bulan sebelum ke luar negara.'] },
  { number: '12', title: 'Persediaan Mengajar Harian (eRPH)', clauses: ['Persediaan Mengajar Harian (eRPH) adalah dokumen penting dan merupakan harta kerajaan.', 'Guru perlu menghantar eRPH kepada Pengetua tiap-tiap minggu.', 'Semakan eRPH mesti dilengkapi Sukatan Pelajaran, Jadual Waktu Kelas/Persendirian dan Markah Ujian bagi membantu penyediaan SKT.'] },
  { number: '13', title: 'Waktu Mengajar & Buku Latihan Pelajar', clauses: ['Mematuhi jadual waktu mengajar serta memastikan kelas teratur, bersih, dan bilangan pelajar akur dengan borang kawalan kelas.', 'Buku rampaian / buku kerja / nota pelajar hendaklah diperiksa teliti dengan tandatangan ringkas dan tarikh serta segera dikembalikan kepada pelajar.', 'Pengetua, Penolong Kanan dan GKMP akan menyemak buku latihan mengikut jadual ditetapkan.'] },
  { number: '14', title: 'Guru Ganti', clauses: ['Guru-guru hendaklah mematuhi jadual guru ganti yang ditetapkan selaras dengan Surat Pekeliling KPM mengenai Masa Luang (Free Period).'] },
  { number: '15', title: 'Guru Sebagai Guru Disiplin dan Guru Bimbingan', clauses: ['Semua guru di SM Sains Machang ialah guru disiplin dan guru bimbingan.', 'Mengawal tingkah laku pelajar pada setiap masa melalui pendekatan "touch the heart" dan budaya Sekolah Penyayang.'] },
  { number: '16', title: 'Keselamatan Pelajar', clauses: ['Menjadi tanggungjawab semua guru menjaga keselamatan pelajar di dalam kawasan sekolah.', 'Jika berlaku kemalangan atau kecederaan, maklumkan segera kepada Pengetua / PK dan ibu bapa/penjaga.', 'Latihan Kebakaran wajib diadakan sekali sepenggal.'] },
  { number: '17', title: 'Kokurikulum', clauses: ['Semua guru terlibat dan kehadirannya diwajibkan.', 'Ketidakhadiran memerlukan sebab bertulis kepada GPK Kokurikulum dan kehadiran wajib ditandatangani dalam Buku Kehadiran Kokurikulum.'] },
  { number: '18', title: 'Perhimpunan Mingguan', clauses: ['Semua guru diwajibkan hadir ke perhimpunan mingguan sekolah (mematuhi SPI Bil. 4/1984).', 'Guru bertugas mingguan memastikan tempat perhimpunan teratur sebelum majlis dimulakan.'] },
  { number: '19', title: 'Mesyuarat Guru', clauses: ['Segala mesyuarat yang dirancang sekolah adalah tugas rasmi yang wajib dihadiri dengan agenda dan minit.', 'Mesyuarat luar takwim diadakan di luar waktu persekolahan.'] },
  { number: '20', title: 'Kursus', clauses: ['Guru diwajibkan menghadiri kursus anjuran PPD/JPN/SBP/PSPN/IAB atau KPM sebagai tugas rasmi perguruan.'] },
  { number: '21', title: 'Bilik Guru', clauses: ['Keceriaan dan kebersihan Bilik Guru adalah tanggungjawab setiap guru. Pelajar dan pelawat tidak dibenarkan menggunakan Bilik Guru.'] },
  { number: '22', title: 'Surat Rasmi Sekolah', clauses: ['Tidak boleh digunakan untuk urusan peribadi. Semua surat rasmi kepada pihak luar mesti ditandatangani oleh Pengetua atau PK yang mewakili.'] },
  { number: '23', title: 'Fail Sekolah', clauses: ['Perlu mendapat kebenaran Pembantu Tadbir untuk meminjam Fail Rasmi Sekolah dan segera memulangkannya selepas digunakan.'] },
  { number: '24', title: 'Penggunaan Alat-Alat / Harta Sekolah', clauses: ['Harta kerajaan dilarang untuk kegunaan peribadi; pinjaman rasmi memerlukan kebenaran GKMP dengan Borang Pinjaman.'] },
  { number: '25', title: 'Pembelian Peralatan', clauses: ['Dikemukakan melalui GKMP berkenaan; barang melebihi RM 500.00 seunit wajib mendapat Sebut Harga mengikut Peraturan Kewangan KPM.'] },
  { number: '26', title: 'Pengumuman Melalui Pembesar Suara', clauses: ['Pengumuman melalui pembesar suara hanya boleh dibuat sekiranya pengumuman tersebut adalah penting.'] },
  { number: '27', title: 'Pelawat', clauses: ['Pelawat tidak dibenarkan berjumpa guru atau pelajar tanpa kebenaran Pengetua. Gunakan Bilik Gerakan untuk berjumpa pelawat.'] },
  { number: '28', title: 'Telefon Pejabat', clauses: ['Hanya untuk urusan rasmi sahaja; kegunaan peribadi memerlukan kebenaran Pengetua dan bayaran kos direkodkan.'] },
  { number: '29', title: 'Surat Pekeliling', clauses: ['Semua surat pekeliling KPM/SBP/JPN/PPD hendaklah dibaca, difahami, ditandatangani dan disimpan dalam fail edaran.'] },
  { number: '30', title: 'Menulis Surat Rasmi', clauses: ['Semua surat rasmi berkaitan perjawatan atau sekolah dihantar melalui Pengetua; draf surat kelab/persatuan disemak GPK HEM atau Pengetua dan salinan disimpan dalam Fail Sekolah.'] },
  { number: '31', title: 'MOEIS (Kehadiran Pelajar)', clauses: ['Guru tingkatan hendaklah mengisi butiran kehadiran sebelum jam 12.00 tengah hari dan mengemas kini butiran pelajar secara berkala.'] },
  { number: '32', title: 'Kenyataan Akhbar (Media Sosial)', clauses: ['Guru-guru dilarang sama sekali membuat kenyataan akhbar berhubung dengan sekolah / PPD / SBP / JPN.'] },
  { number: '33', title: 'Bilik Mesyuarat Al-Ghazali', clauses: ['Digunakan untuk mesyuarat dalam pengetahuan Penyelaras bilik dan setiap aktiviti wajib dicatat dalam buku rekod penggunaan.'] },
  { number: '34', title: 'Perkara-Perkara Lain', clauses: ['Tertakluk kepada maklumat semasa yang disampaikan oleh Pengetua, GPK Pentadbiran atau GPK HEM sebagai panduan terkini.'] },
];

export const CATATAN_TUGAS_GBM: string[] = [
  'Semua 5 ahli kumpulan Guru Bertugas Mingguan (GBM) bertugas setiap hari dari pukul 7.10 pagi hingga 4.30 petang sepanjang minggu bertugas.',
  'Ketua GBM mengetuai penyelarasan fokus tugasan F1 (Pintu Pagar & Ketepatan Masa), F2 (Perhimpunan & Pengumuman), F3 (Kantin & Waktu Rehat), F4 (Kebersihan, Keselamatan & Kesihatan / Rawatan Klinik) serta F5 (Solat Zuhur, Suis & Laporan Harian).',
  'Jadual klinik harian menetapkan seorang guru bertugas bagi setiap hari (Ahad hingga Khamis) untuk pengurusan murid sakit, surat pengesahan rawatan dan makluman ibu bapa/warden.',
  'GBM hendaklah memantau disiplin, sahsiah, kebajikan, kebersihan bilik darjah, tandas, kantin, bilik khas dan kawasan sekolah sepanjang waktu persekolahan.',
  'GBM merekodkan ketidakhadiran guru, murid sakit/pulang awal, aktiviti sekolah serta tindakan harian dan membentangkan rumusan pada awal minggu berikutnya.',
  'Sebarang pertukaran tugas GBM secara suka sama suka hendaklah dimaklumkan lebih awal kepada Penyelaras GBM (SU Unit HEM: Pn. Nor Sahaini Mustafa / Pen. SU: Pn. Fatin Amira Awang).',
];

const GBM_KUMPULAN = {
  K1: [
    'En. Mohd Zuki bin Mat Zin',
    'Pn. Shafika Ameera binti Salleh',
    'Pn. Nur Afifah binti Suhaimi',
    'Pn. Asiah binti Mohammad',
    'Pn. Norazwar binti Zahari',
  ],
  K2: [
    'Tn. Hj. Azman bin Ishak',
    'Pn. Maslizaini binti Mohamad Zainudin',
    'Pn. Fadhilah binti Mohd Ariff',
    'Pn. Nor Atiqah Fatihah binti Abdullah',
    'Pn. Nor Hidayah binti Ibrahim',
  ],
  K3: [
    'En. Syamzulani bin Mat Jusoh',
    'Tn. Hj. Nur Hidayat bin Shafia',
    'Pn. Raja Nurul Syazwani binti Raja Ahmed',
    'Pn. Siti Nurashiken binti Muhammad',
    'Pn. Hjh. Siti Hajar binti Shuhaimi',
  ],
  K4: [
    'En. Ahmad Ashadi bin Abdullah',
    'Pn. Hjh. Norazila binti Saat',
    'Pn. Hjh. Khadijah binti Che Mat @ Che Mohamed',
    'Pn. Nor Azdilah binti Ramli',
    'Pn. Nor Azean binti Aziz',
  ],
  K5: [
    'En. Muhammad Fazli bin Mat Zin',
    'En. Mohd Fairos bin Ibrahim',
    'Pn. Haslinda binti Hussin',
    'Pn. Siti Zaharah binti Senik',
    'Pn. Wan Nasihah binti Wan Ahmad',
  ],
  K6: [
    'En. Mohd Nor Afizi bin Mohamed',
    'Pn. Noor Azira binti Abdullah',
    'Pn. Ani Hayati binti Abu Bakar',
    'Pn. Rohairani binti Hasan',
    'Pn. Siti Sarah binti Mohamed Ariffin',
  ],
  K7: [
    'Tn. Hj. Mhd Hulaimi bin Md Nawi',
    'Pn. Nor Roziati binti Mohamad',
    'Pn. Fatin Amira binti Awang',
    'Pn. Robiatul Adawiah binti Ripin',
    'Pn. Fauziah binti Abu Samah',
  ],
} as const;

type GbmGroupKey = keyof typeof GBM_KUMPULAN;

function makeGbmWeek(
  minggu: number,
  tarikhMula: string,
  tarikhAkhir: string,
  kump: GbmGroupKey,
  ketuaIdx: number,
  klinik: [string, string, string, string, string]
): WeeklyDuty {
  const members = [...GBM_KUMPULAN[kump]];
  const ketua = members[ketuaIdx];
  const ordered = [
    `${ketua} (Ketua GBM · ${kump})`,
    ...members.filter((_, idx) => idx !== ketuaIdx),
  ];
  const fmtDate = (iso: string) => {
    const [y, m, d] = iso.split('-');
    return `${d}.${m}.${y}`;
  };
  const days = ['Ahad', 'Isnin', 'Selasa', 'Rabu', 'Khamis'];
  const catatan = days.map((hari, i) => ({
    hari,
    aktiviti: klinik[i] === '-' ? 'Cuti / Tiada Sesi' : `Klinik: ${klinik[i]}`,
  }));
  return {
    minggu,
    tarikhMula,
    tarikhAkhir,
    tarikhLabel: `${fmtDate(tarikhMula)} - ${fmtDate(tarikhAkhir)}`,
    guruBertugas: ordered,
    catatan,
  };
}

export const JADUAL_GURU_BERTUGAS: WeeklyDuty[] = [
  makeGbmWeek(1, '2027-01-04', '2027-01-07', 'K1', 0, ['-', 'Norazwar', 'Asiah', 'Nur Afifah', 'Mohd Zuki']),
  makeGbmWeek(2, '2027-01-10', '2027-01-14', 'K2', 0, ['Fadhilah', 'Maslizaini', 'Nor Atiqah', 'Azman', 'Nor Hidayah']),
  makeGbmWeek(3, '2027-01-17', '2027-01-21', 'K3', 0, ['Syamzulani', 'Siti Hajar', 'Nurashiken', 'Raja Nurul', 'Nur Hidayat']),
  makeGbmWeek(4, '2027-01-24', '2027-01-28', 'K4', 0, ['Khadijah', 'Nor Azdilah', 'Ahmad Ashadi', 'Hjh. Norazila', 'Nor Azean']),
  makeGbmWeek(5, '2027-01-31', '2027-02-04', 'K5', 0, ['Haslinda', 'Siti Zaharah', 'Mohd Fairos', 'M. Fazli', 'Wan Nasihah']),
  { minggu: 6, tarikhMula: '2027-02-07', tarikhAkhir: '2027-02-11', tarikhLabel: '07.02.2027 - 11.02.2027', isHoliday: true, holidayLabel: 'CUTI TAHUN BAHARU CINA 2027 (TIADA GB)', guruBertugas: [], catatan: [{ hari: 'Cuti Perayaan', aktiviti: 'Tahun Baharu Cina & Cuti Tambahan KPM (M6 Tiada GB)' }] },
  makeGbmWeek(7, '2027-02-14', '2027-02-18', 'K6', 0, ['Noor Azira', 'Mohd Nor Afizi', 'Rohairani', 'Siti Sarah', 'Ani Hayati']),
  makeGbmWeek(8, '2027-02-21', '2027-02-25', 'K7', 0, ['Hulaimi', 'Fatin Amira', 'Nor Roziati', 'Fauziah', 'Robiatul']),
  makeGbmWeek(9, '2027-02-28', '2027-03-04', 'K1', 1, ['Norazwar', 'Shafika Ameera', 'Asiah', 'Mohd Zuki', 'Nur Afifah']),
  { minggu: 'Cuti 1', tarikhMula: '2027-03-05', tarikhAkhir: '2027-03-13', tarikhLabel: '05.03.2027 - 13.03.2027', isHoliday: true, holidayLabel: 'CUTI PENGGAL 1 & HARI RAYA AIDILFITRI 2027', guruBertugas: [], catatan: [{ hari: 'Cuti Penggal 1', aktiviti: '05.03.2027 – 13.03.2027 (Hari Raya Aidilfitri 10 & 11 Mac 2027)' }] },
  makeGbmWeek(10, '2027-03-14', '2027-03-18', 'K2', 1, ['-', 'Nor Hidayah', 'Azman', 'Fadhilah', 'Maslizaini']),
  makeGbmWeek(11, '2027-03-21', '2027-03-25', 'K3', 1, ['Nurashiken', 'Nur Hidayat', 'Siti Hajar', 'Raja Nurul', 'Syamzulani']),
  makeGbmWeek(12, '2027-03-28', '2027-04-01', 'K4', 1, ['Nor Azean', 'Ahmad Ashadi', 'Hjh. Norazila', 'Nor Azdilah', 'Khadijah']),
  makeGbmWeek(13, '2027-04-04', '2027-04-08', 'K5', 1, ['Wan Nasihah', 'Haslinda', 'Mohd Fairos', 'Siti Zaharah', 'M. Fazli']),
  makeGbmWeek(14, '2027-04-11', '2027-04-15', 'K6', 1, ['Siti Sarah', 'Noor Azira', 'Ani Hayati', 'Mohd Nor Afizi', 'Rohairani']),
  makeGbmWeek(15, '2027-04-18', '2027-04-22', 'K7', 1, ['Fauziah', 'Nor Roziati', 'Fatin Amira', 'Hulaimi', 'Robiatul']),
  makeGbmWeek(16, '2027-04-25', '2027-04-29', 'K1', 2, ['Shafika Ameera', 'Nur Afifah', 'Mohd Zuki', 'Asiah', 'Norazwar']),
  makeGbmWeek(17, '2027-05-02', '2027-05-06', 'K2', 2, ['-', 'Azman', 'Fadhilah', 'Nor Atiqah', 'Nor Hidayah']),
  makeGbmWeek(18, '2027-05-09', '2027-05-13', 'K3', 2, ['Nur Hidayat', 'Syamzulani', 'Raja Nurul', 'Siti Hajar', 'Nurashiken']),
  { minggu: 19, tarikhMula: '2027-05-23', tarikhAkhir: '2027-06-05', tarikhLabel: '23.05.2027 - 05.06.2027', isHoliday: true, holidayLabel: 'CUTI PERTENGAHAN TAHUN 2027 (TIADA GB)', guruBertugas: [], catatan: [{ hari: 'Cuti Pertengahan', aktiviti: 'Cuti Pertengahan Tahun 2027 & Hari Raya Aidiladha (M19 Tiada GB)' }] },
  makeGbmWeek(20, '2027-06-06', '2027-06-10', 'K4', 2, ['-', '-', 'Ahmad Ashadi', 'Khadijah', 'Nor Azdilah']),
  makeGbmWeek(21, '2027-06-13', '2027-06-17', 'K5', 2, ['Siti Zaharah', 'M. Fazli', 'Wan Nasihah', 'Haslinda', 'Mohd Fairos']),
  makeGbmWeek(22, '2027-06-20', '2027-06-24', 'K6', 2, ['Rohairani', 'Siti Sarah', 'Noor Azira', 'Ani Hayati', 'Mohd Nor Afizi']),
  makeGbmWeek(23, '2027-06-27', '2027-07-01', 'K7', 2, ['Robiatul', 'Fauziah', 'Hulaimi', 'Nor Roziati', 'Fatin Amira']),
  makeGbmWeek(24, '2027-07-04', '2027-07-08', 'K1', 3, ['Norazwar', 'Mohd Zuki', 'Nur Afifah', 'Shafika Ameera', 'Asiah']),
  makeGbmWeek(25, '2027-07-11', '2027-07-15', 'K2', 3, ['Fadhilah', 'Nor Atiqah', 'Nor Hidayah', 'Maslizaini', 'Azman']),
  makeGbmWeek(26, '2027-07-18', '2027-07-22', 'K3', 3, ['Siti Hajar', 'Nurashiken', 'Syamzulani', 'Nur Hidayat', 'Raja Nurul']),
  makeGbmWeek(27, '2027-07-25', '2027-07-29', 'K4', 3, ['Nor Azean', 'Nor Azdilah', 'Khadijah', 'Hjh. Norazila', 'Ahmad Ashadi']),
  makeGbmWeek(28, '2027-08-01', '2027-08-05', 'K5', 3, ['M. Fazli', 'Wan Nasihah', 'Haslinda', 'Mohd Fairos', 'Siti Zaharah']),
  makeGbmWeek(29, '2027-08-08', '2027-08-12', 'K6', 3, ['Rohairani', 'Ani Hayati', 'Siti Sarah', 'Noor Azira', 'Mohd Nor Afizi']),
  makeGbmWeek(30, '2027-08-15', '2027-08-19', 'K7', 3, ['-', 'Hulaimi', 'Nor Roziati', 'Fauziah', 'Robiatul']),
  makeGbmWeek(31, '2027-08-22', '2027-08-26', 'K1', 4, ['Mohd Zuki', 'Asiah', 'Shafika Ameera', 'Norazwar', 'Nur Afifah']),
  { minggu: 'Cuti 2', tarikhMula: '2027-08-27', tarikhAkhir: '2027-09-04', tarikhLabel: '27.08.2027 - 04.09.2027', isHoliday: true, holidayLabel: 'CUTI PENGGAL 2 & HARI KEBANGSAAN 2027', guruBertugas: [], catatan: [{ hari: 'Cuti Penggal 2', aktiviti: '27.08.2027 – 04.09.2027 (Hari Kebangsaan 31 Ogos 2027)' }] },
  makeGbmWeek(32, '2027-09-05', '2027-09-09', 'K2', 4, ['Nor Hidayah', 'Nor Atiqah', 'Maslizaini', 'Azman', 'Fadhilah']),
  makeGbmWeek(33, '2027-09-12', '2027-09-16', 'K3', 4, ['Nur Hidayat', 'Raja Nurul', 'Syamzulani', 'Nurashiken', '-']),
  makeGbmWeek(34, '2027-09-19', '2027-09-23', 'K4', 4, ['Nor Azdilah', 'Khadijah', 'Nor Azean', 'Ahmad Ashadi', 'Hjh. Norazila']),
  makeGbmWeek(35, '2027-09-26', '2027-09-30', 'K5', 4, ['Mohd Fairos', 'Haslinda', 'Siti Zaharah', '-', '-']),
  makeGbmWeek(36, '2027-10-03', '2027-10-07', 'K6', 4, ['Mohd Nor Afizi', 'Ani Hayati', 'Siti Sarah', 'Rohairani', 'Noor Azira']),
  makeGbmWeek(37, '2027-10-10', '2027-10-14', 'K7', 4, ['Hulaimi', 'Fauziah', 'Robiatul', 'Fatin Amira', 'Nor Roziati']),
  makeGbmWeek(38, '2027-10-17', '2027-10-21', 'K1', 0, ['Asiah', 'Mohd Zuki', 'Norazwar', 'Nur Afifah', 'Shafika Ameera']),
  makeGbmWeek(39, '2027-10-24', '2027-10-28', 'K2', 0, ['Nor Atiqah', 'Azman', 'Maslizaini', '-', '-']),
  makeGbmWeek(40, '2027-10-31', '2027-11-04', 'K3', 0, ['Raja Nurul', 'Nurashiken', 'Nur Hidayat', 'Syamzulani', 'Siti Hajar']),
  makeGbmWeek(41, '2027-11-07', '2027-11-11', 'K4', 0, ['Ahmad Ashadi', 'Hjh. Norazila', 'Nor Azdilah', 'Nor Azean', 'Khadijah']),
  makeGbmWeek(42, '2027-11-14', '2027-11-18', 'K5', 0, ['M. Fazli', 'Mohd Fairos', 'Siti Zaharah', 'Wan Nasihah', 'Haslinda']),
  makeGbmWeek(43, '2027-11-21', '2027-11-25', 'K6', 0, ['Ani Hayati', 'Rohairani', 'Mohd Nor Afizi', 'Noor Azira', 'Siti Sarah']),
  makeGbmWeek(44, '2027-11-28', '2027-12-02', 'K7', 0, ['Fatin Amira', 'Robiatul', 'Fauziah', 'Nor Roziati', 'Hulaimi']),
  { minggu: 'Cuti Akhir', tarikhMula: '2027-12-03', tarikhAkhir: '2027-12-31', tarikhLabel: '03.12.2027 - 31.12.2027', isHoliday: true, holidayLabel: 'CUTI AKHIR PERSEKOLAHAN TAHUN 2027', guruBertugas: [], catatan: [] },
];
