import { ClassEnrolment, Committee, WardenGroup } from './types';
import { LINKED_HEM_COMMITTEES } from './linkedCommitteeDefaults';

export const HEM_COMMITTEES: Committee[] = LINKED_HEM_COMMITTEES;

export const KETUA_WARDEN = {
  nama: 'Pn. Bibi Masnizam binti Yusoff (PK HEM)',
  telefon: '019-2303367',
  tempoh: 'Ahad hingga Sabtu',
};

export const WARDEN_GROUPS: WardenGroup[] = [
  { kumpulan: 'A', warden1: 'En. Azizan bin Hussain', tel1: '011-14929437', warden2: 'Pn. Wan Salawani binti Wan Sabri', tel2: '012-7880905' },
  { kumpulan: 'B', warden1: 'En. Md. Radzi bin Abdullah', tel1: '017-5220941', warden2: 'Cik Siti Norain binti Mohamad Azmi', tel2: '014-8093728' },
  { kumpulan: 'C', warden1: 'En. Mohd Faisal bin Abdullah', tel1: '010-2039691', warden2: 'Pn. Siti Munirah binti Mansor', tel2: '012-6646023' },
  { kumpulan: 'D', warden1: 'En. Saimizi bin Othman', tel1: '013-9507273', warden2: 'Cik Nurulhasanah binti Abdul Rahman', tel2: '011-19972648' },
  { kumpulan: 'E', warden1: 'En. Mohd Ismadi bin Ismail', tel1: '012-9653806', warden2: 'Cik Nurul Najwa binti Abdullah Sani', tel2: '019-5126590' },
  { kumpulan: 'F', warden1: 'Tn. Hj. Asmawi bin Muhamad', tel1: '019-5796810', warden2: 'Cik Nur Aqilah Wildani binti Shaidi', tel2: '010-8655018' },
];

export const WAKTU_TUGAS_WARDEN = [
  { kategori: 'Hari Bekerja — Guru Bertugas Mingguan (GBM)', masa: '7.00 PG – 5.00 PTG' },
  { kategori: 'Hari Bekerja — Warden On Duty (WOD)', masa: '5.00 PTG – 7.00 PG (Hari Berikutnya)' },
  { kategori: 'Hujung Minggu / Cuti — Warden On Duty (WOD)', masa: '8.00 PG – 8.00 PG (Hari Berikutnya)' },
];

export interface WardenMonthSchedule {
  bulan: string;
  days: { tarikh: number; hari: string; isWeekend: boolean; kumpulan: string }[];
}

// Verified exact 12-day Warden On Duty (3 orang sehari) rotation cycle from Buku Pengurusan SMACH 2027 (p. 73):
// Example: A/D-L = 2 warden Kumpulan A (L & P) + 1 warden Lelaki (Putera) Kumpulan D
const WARDEN_2027_CYCLE_12 = [
  'A/D-L',
  'B/E-P',
  'C/F-L',
  'D/A-P',
  'E/B-L',
  'F/C-P',
  'A/D-P',
  'B/E-L',
  'C/F-P',
  'D/A-L',
  'E/B-P',
  'F/C-L',
] as const;

const HARI_NAMES = ['Ahad', 'Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu'];

function buildMonthWardenSchedule2027(
  bulan: string,
  monthIndex: number,
  daysInMonth: number
): WardenMonthSchedule {
  const days = [];
  const jan1Ms = Date.UTC(2027, 0, 1);
  for (let d = 1; d <= daysInMonth; d++) {
    const dt = new Date(2027, monthIndex, d);
    const dow = dt.getDay(); // 0=Sun..6=Sat
    const hari = HARI_NAMES[dow];
    const isWeekend = dow === 5 || dow === 6; // Jumaat & Sabtu (Kelantan weekend)
    const dayOfYear = Math.floor((Date.UTC(2027, monthIndex, d) - jan1Ms) / 86400000) + 1;
    // Rotation starts 3 Jan 2027 = A/D-L (idx 0) and ends 27 Dis 2027 = F/C-L (idx 11)
    const kumpulan =
      dayOfYear < 3 || (monthIndex === 11 && d > 27)
        ? '-'
        : WARDEN_2027_CYCLE_12[(dayOfYear - 3) % 12];
    days.push({ tarikh: d, hari, isWeekend, kumpulan });
  }
  return { bulan, days };
}

export const WARDEN_MONTHLY_SCHEDULES: WardenMonthSchedule[] = [
  buildMonthWardenSchedule2027('Januari', 0, 31),
  buildMonthWardenSchedule2027('Februari', 1, 28),
  buildMonthWardenSchedule2027('Mac', 2, 31),
  buildMonthWardenSchedule2027('April', 3, 30),
  buildMonthWardenSchedule2027('Mei', 4, 31),
  buildMonthWardenSchedule2027('Jun', 5, 30),
  buildMonthWardenSchedule2027('Julai', 6, 31),
  buildMonthWardenSchedule2027('Ogos', 7, 31),
  buildMonthWardenSchedule2027('September', 8, 30),
  buildMonthWardenSchedule2027('Oktober', 9, 31),
  buildMonthWardenSchedule2027('November', 10, 30),
  buildMonthWardenSchedule2027('Disember', 11, 31),
];

export const ENROLMEN_METADATA = {
  sumber: 'MOEIS - Pelajar (moeispel.moe.gov.my)',
  tarikhKemaskini: 'Sesi Persekolahan 2027',
};

export const ENROLMEN_MURID: ClassEnrolment[] = [
  // Tingkatan 1 (116)
  { tingkatan: 1, kelasMoeis: 'T1 AL BIRUNI', kodKelas: '1AB', jumlah: 29, lelaki: 21, perempuan: 8, bukanWarganegara: 0 },
  { tingkatan: 1, kelasMoeis: 'T1 AL FARABI', kodKelas: '1AF', jumlah: 30, lelaki: 17, perempuan: 13, bukanWarganegara: 0 },
  { tingkatan: 1, kelasMoeis: 'T1 AL JAHIZ', kodKelas: '1AJ', jumlah: 28, lelaki: 19, perempuan: 9, bukanWarganegara: 0 },
  { tingkatan: 1, kelasMoeis: 'T1 AR RAZI', kodKelas: '1AR', jumlah: 29, lelaki: 21, perempuan: 8, bukanWarganegara: 0 },
  // Tingkatan 2 (109)
  { tingkatan: 2, kelasMoeis: 'T2 AL BIRUNI', kodKelas: '2AB', jumlah: 29, lelaki: 22, perempuan: 7, bukanWarganegara: 0 },
  { tingkatan: 2, kelasMoeis: 'T2 AL FARABI', kodKelas: '2AF', jumlah: 24, lelaki: 15, perempuan: 9, bukanWarganegara: 0 },
  { tingkatan: 2, kelasMoeis: 'T2 AL JAHIZ', kodKelas: '2AJ', jumlah: 29, lelaki: 18, perempuan: 11, bukanWarganegara: 0 },
  { tingkatan: 2, kelasMoeis: 'T2 AR RAZI', kodKelas: '2AR', jumlah: 27, lelaki: 18, perempuan: 9, bukanWarganegara: 0 },
  // Tingkatan 3 (101)
  { tingkatan: 3, kelasMoeis: 'T3 AL BIRUNI', kodKelas: '3AB', jumlah: 26, lelaki: 18, perempuan: 8, bukanWarganegara: 0 },
  { tingkatan: 3, kelasMoeis: 'T3 AL FARABI', kodKelas: '3AF', jumlah: 28, lelaki: 18, perempuan: 10, bukanWarganegara: 0 },
  { tingkatan: 3, kelasMoeis: 'T3 AL JAHIZ', kodKelas: '3AJ', jumlah: 22, lelaki: 15, perempuan: 7, bukanWarganegara: 0 },
  { tingkatan: 3, kelasMoeis: 'T3 AR RAZI', kodKelas: '3AR', jumlah: 25, lelaki: 17, perempuan: 8, bukanWarganegara: 0 },
  // Tingkatan 4 (116)
  { tingkatan: 4, kelasMoeis: 'T4 AL BIRUNI', kodKelas: '4AB', jumlah: 27, lelaki: 14, perempuan: 13, bukanWarganegara: 0 },
  { tingkatan: 4, kelasMoeis: 'T4 AL FARABI', kodKelas: '4AF', jumlah: 26, lelaki: 16, perempuan: 10, bukanWarganegara: 0 },
  { tingkatan: 4, kelasMoeis: 'T4 AL JAHIZ', kodKelas: '4AJ', jumlah: 32, lelaki: 24, perempuan: 8, bukanWarganegara: 0 },
  { tingkatan: 4, kelasMoeis: 'T4 AR RAZI', kodKelas: '4AR', jumlah: 31, lelaki: 24, perempuan: 7, bukanWarganegara: 0 },
  // Tingkatan 5 (114)
  { tingkatan: 5, kelasMoeis: 'T5 AL BIRUNI', kodKelas: '5AB', jumlah: 29, lelaki: 15, perempuan: 14, bukanWarganegara: 0 },
  { tingkatan: 5, kelasMoeis: 'T5 AL FARABI', kodKelas: '5AF', jumlah: 29, lelaki: 16, perempuan: 13, bukanWarganegara: 0 },
  { tingkatan: 5, kelasMoeis: 'T5 AL JAHIZ', kodKelas: '5AJ', jumlah: 29, lelaki: 19, perempuan: 10, bukanWarganegara: 0 },
  { tingkatan: 5, kelasMoeis: 'T5 AR RAZI', kodKelas: '5AR', jumlah: 27, lelaki: 16, perempuan: 11, bukanWarganegara: 0 },
];
