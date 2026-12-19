export type ManagementPillar = 'pentadbiran' | 'kurikulum' | 'hem' | 'kokurikulum';
export type MainPillar = 'utama' | 'data-hub' | ManagementPillar | 'pautan';

export interface StaffMember {
  id: number;
  category: 'guru' | 'akp';
  nama: string;
  jawatan: string;
  gred: string;
  angkaPejabat: string;
  kelulusan?: string;
  alamat: string;
  telefon: string;
  emel?: string;
}

export interface CommitteeRoleRow {
  role: string;
  members: string[];
}

export interface Committee {
  id: string;
  number: string;
  title: string;
  pillar: ManagementPillar;
  roles: CommitteeRoleRow[];
  bidangTugas: string[];
  subUnits?: {
    title: string;
    roles: CommitteeRoleRow[];
    bidangTugas?: string[];
  }[];
}

export interface ClassTeacher {
  kelas: string;
  tingkatan: number;
  namaGuru: string;
}

export interface WeeklyDuty {
  minggu: number | string;
  tarikhMula: string;
  tarikhAkhir: string;
  tarikhLabel: string;
  isHoliday?: boolean;
  holidayLabel?: string;
  guruBertugas: string[];
  catatan: {
    hari: string;
    aktiviti: string;
  }[];
}

export interface WardenGroup {
  kumpulan: 'A' | 'B' | 'C' | 'D' | 'E' | 'F';
  warden1: string;
  tel1: string;
  warden2: string;
  tel2: string;
}

export interface WardenDayEntry {
  day: number;
  hari: string;
  type: 'GB / WB' | 'WB';
  groups: Record<string, string>; // month key -> group letter ('A'..'F')
}

export interface TakwimDayEvent {
  bulan: string;
  bulanIndex: number; // 0 = Jan 2026 .. 11 = Dis 2026, 12 = Jan 2027
  tarikh: number;
  hari: string;
  pentadbiran?: string;
  kurikulum?: string;
  hem?: string;
  kokurikulum?: string;
}

export interface PenggalItem {
  penggal: number;
  perkara: string;
  mula: string;
  akhir: string;
  bilHari: number;
  bilMinggu?: number;
  perincian?: string;
}

export interface CutiPerayaan2027Item {
  perayaan: string;
  tarikhPerayaan: string;
  cutiTambahanKpm: string[];
  catatan: string;
}

export interface PublicHoliday {
  nama: string;
  tarikh: string;
  hari: string;
  kategori: 'Persekutuan' | 'Negeri Kelantan';
}

export interface SistemRumah {
  id: string;
  nama: string;
  warna: string;
  colorHex: string;
  penyelaras: string;
  guru: string[];
  mentorKamar?: { nama: string; kamar: string }[];
  akp: string[];
}

export interface CoCurricularUnit {
  id: string;
  kategori: 'Kelab' | 'Persatuan Akademik' | 'Sukan & Permainan' | 'Unit Beruniform';
  nama: string;
  guruPenasihat: string[];
}

export interface KokurikulumMeeting {
  bil: number;
  tarikh: string;
  kelabPersatuan?: string;
  badanUniform?: string;
  sukanPermainan?: string;
  catatan?: string;
  isBreakNotice?: boolean;
}

export interface RegulationItem {
  number: string;
  title: string;
  clauses: string[];
}

export interface ClassEnrolment {
  tingkatan: number;
  kelasMoeis: string;
  kodKelas: string;
  jumlah: number;
  lelaki: number;
  perempuan: number;
  bukanWarganegara: number;
}
