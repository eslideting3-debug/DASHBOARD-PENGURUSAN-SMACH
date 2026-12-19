import { ClassEnrolment, Committee, WardenGroup } from './types';
import { LINKED_HEM_COMMITTEES } from './linkedCommitteeDefaults';

export const HEM_COMMITTEES: Committee[] = LINKED_HEM_COMMITTEES;

export const KETUA_WARDEN = {
  nama: 'En. Ahmad Sahli bin Mohd Hasan (PK HEM)',
  telefon: '019-3815877',
  tempoh: 'Ahad hingga Sabtu',
};

export const WARDEN_GROUPS: WardenGroup[] = [
  { kumpulan: 'A', warden1: 'En. Md. Radzi bin Abdullah', tel1: '017-5220941', warden2: 'Cik Nurul Najwa binti Abdullah Sani', tel2: '019-5126590' },
  { kumpulan: 'B', warden1: 'En. Mohd Faisal bin Abdullah', tel1: '010-2039691', warden2: 'Pn. Siti Munirah binti Mansor', tel2: '012-6646023' },
  { kumpulan: 'C', warden1: 'En. Saimizi bin Othman', tel1: '013-9507273', warden2: 'En. Nur Hidayat bin Shafia', tel2: '013-9432260' },
  { kumpulan: 'D', warden1: 'En. Azizan bin Hussain', tel1: '011-14929437', warden2: 'Pn. Wan Salawani binti Wan Sabri', tel2: '012-7880905' },
  { kumpulan: 'E', warden1: 'En. Syamzulani bin Mat Jusoh', tel1: '013-3405379', warden2: 'Pn. Nooraini binti Che Hassan', tel2: '011-28938685' },
  { kumpulan: 'F', warden1: 'En. Mohd Ismadi bin Ismail', tel1: '012-9653806', warden2: 'Pn. Alinawati binti Ismail', tel2: '019-9469671' },
];

export const WAKTU_TUGAS_WARDEN = [
  { kategori: 'Hari Bekerja — Guru Bertugas (GB)', masa: '8.00 PG – 5.00 PTG' },
  { kategori: 'Hari Bekerja — Warden Bertugas (WB)', masa: '5.00 PTG – 8.00 PG' },
  { kategori: 'Hari Hujung Minggu / Cuti — Warden Bertugas (WB)', masa: '8.00 PG – 8.00 PG' },
];

export interface WardenMonthSchedule {
  bulan: string;
  days: { tarikh: number; hari: string; isWeekend: boolean; kumpulan: string }[];
}

const GROUPS_CYCLE = ['A', 'B', 'C', 'D', 'E', 'F'] as const;
const HARI_NAMES = ['Ahad', 'Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu'];

function buildMonthWardenSchedule(
  bulan: string,
  year: number,
  monthIndex: number,
  daysInMonth: number,
  startGroupIdx: number | null
): WardenMonthSchedule {
  const days = [];
  for (let d = 1; d <= daysInMonth; d++) {
    const dt = new Date(year, monthIndex, d);
    const dow = dt.getDay(); // 0=Sun..6=Sat
    const hari = HARI_NAMES[dow];
    const isWeekend = dow === 5 || dow === 6; // Jumaat & Sabtu (Kelantan weekend)
    const kumpulan = startGroupIdx === null ? '-' : GROUPS_CYCLE[(startGroupIdx + (d - 1)) % 6];
    days.push({ tarikh: d, hari, isWeekend, kumpulan });
  }
  return { bulan, days };
}

// Verified exact starting groups from Page 62 of Buku Pengurusan 2026:
// Jan: unlettered in PDF table
// Feb 1 = E (index 4)
// Mar 1 = C (index 2)
// Apr 1 = D (index 3)
// Mei 1 = D (index 3)
// Jun 1 = E (index 4)
// Jul 1 = E (index 4)
// Ogos 1 = F (index 5)
// Sept 1 = A (index 0)
// Okt 1 = A (index 0)
// Nov 1 = B (index 1)
// Dis 1 = B (index 1)
export const WARDEN_MONTHLY_SCHEDULES: WardenMonthSchedule[] = [
  buildMonthWardenSchedule('Januari', 2026, 0, 31, null),
  buildMonthWardenSchedule('Februari', 2026, 1, 28, 4),
  buildMonthWardenSchedule('Mac', 2026, 2, 31, 2),
  buildMonthWardenSchedule('April', 2026, 3, 30, 3),
  buildMonthWardenSchedule('Mei', 2026, 4, 31, 3),
  buildMonthWardenSchedule('Jun', 2026, 5, 30, 4),
  buildMonthWardenSchedule('Julai', 2026, 6, 31, 4),
  buildMonthWardenSchedule('Ogos', 2026, 7, 31, 5),
  buildMonthWardenSchedule('September', 2026, 8, 30, 0),
  buildMonthWardenSchedule('Oktober', 2026, 9, 31, 0),
  buildMonthWardenSchedule('November', 2026, 10, 30, 1),
  buildMonthWardenSchedule('Disember', 2026, 11, 31, 1),
];

export const ENROLMEN_METADATA = {
  sumber: 'MOEIS - Pelajar (moeispel.moe.gov.my)',
  tarikhKemaskini: '29 November 2026',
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
