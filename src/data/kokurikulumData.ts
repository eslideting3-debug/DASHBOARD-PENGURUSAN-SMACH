import { CoCurricularUnit, Committee, KokurikulumMeeting } from './types';
import {
  LINKED_CO_CURRICULAR_UNITS,
  LINKED_KOKURIKULUM_COMMITTEES,
  LINKED_PENYELARAS_KOKURIKULUM,
} from './linkedCommitteeDefaults';

export const KOKURIKULUM_COMMITTEES: Committee[] = LINKED_KOKURIKULUM_COMMITTEES;

export const PENYELARAS_KOKURIKULUM = LINKED_PENYELARAS_KOKURIKULUM;

export const CO_CURRICULAR_UNITS: CoCurricularUnit[] = LINKED_CO_CURRICULAR_UNITS;

export const BIDANG_TUGAS_PENASIHAT_KOKU: string[] = [
  'Memikir dan mencari idea-idea untuk memaju dan mempertingkatkan kelab / persatuan / permainan / unit beruniform.',
  'Membentuk Jawatankuasa Pelajar serta memberi latihan tentang pelaksanaan mesyuarat yang betul.',
  'Membuat anggaran perbelanjaan dan menentukan peruntukan kewangan yang digunakan.',
  'Merancang, melaksana, menyelia kegiatan serta membantu merancang takwim di semua peringkat.',
  'Memastikan perjalanan aktiviti tidak menyeleweng atau menyalahi perlembagaan dan peraturan sekolah.',
  'Memastikan keselamatan alatan serta menjaga disiplin dan keselamatan ahli semasa aktiviti dan rombongan.',
  'Memastikan semua surat-menyurat kepada pihak luar dibuat melalui Pengetua.',
];

export const TAKWIM_PERJUMPAAN_KOKU: KokurikulumMeeting[] = [
  { bil: 1, tarikh: '21/1/2026', kelabPersatuan: 'Masa Persekolahan', badanUniform: 'Masa Persekolahan', sukanPermainan: 'Masa Persekolahan', catatan: 'Hari Pendaftaran Unit Kokurikulum (Masa Persekolahan)' },
  { bil: 2, tarikh: '28/1/2026', kelabPersatuan: '3.00 – 3.40 pm', badanUniform: '3.40 – 4.20 pm', sukanPermainan: '4.20 – 5.00 pm', catatan: 'Mesyuarat Agong Kokurikulum' },
  { bil: 3, tarikh: '04/2/2026', kelabPersatuan: '3.40 – 4.20 pm', badanUniform: '4.20 – 5.00 pm', sukanPermainan: '3.00 – 3.40 pm', catatan: 'Menyiapkan Papan Kenyataan' },
  { bil: 4, tarikh: '11/2/2026', badanUniform: '3.00 – 4.00 pm', sukanPermainan: '4.00 – 5.00 pm' },
  { bil: 5, tarikh: '18/2/2026', kelabPersatuan: '4.00 – 5.00 pm', sukanPermainan: '3.00 – 4.00 pm' },
  { bil: 6, tarikh: '25/2/2026', kelabPersatuan: '3.00 – 4.00 pm', badanUniform: '4.00 – 5.00 pm' },
  { bil: 7, tarikh: '4/3/2026', badanUniform: '3.00 – 4.00 pm', sukanPermainan: '4.00 – 5.00 pm' },
  { bil: 8, tarikh: '11/3 & 18/3/2026', isBreakNotice: true, catatan: 'Tiada Perjumpaan Kokurikulum sempena dua minggu terakhir Ramadhan' },
  { bil: 9, tarikh: '1/4/2026', kelabPersatuan: '4.00 – 5.00 pm', sukanPermainan: '3.00 – 4.00 pm' },
  { bil: 10, tarikh: '8/4/2026', kelabPersatuan: '3.00 – 4.00 pm', badanUniform: '4.00 – 5.00 pm' },
  { bil: 11, tarikh: '15/4/2026', badanUniform: '3.00 – 4.00 pm', sukanPermainan: '4.00 – 5.00 pm' },
  { bil: 12, tarikh: '22/4/2026', kelabPersatuan: '4.00 – 5.00 pm', sukanPermainan: '3.00 – 4.00 pm' },
  { bil: 13, tarikh: '29/4/2026', kelabPersatuan: '3.00 – 4.00 pm', badanUniform: '4.00 – 5.00 pm' },
  { bil: 14, tarikh: '6/5/2026', badanUniform: '3.00 – 4.00 pm', sukanPermainan: '4.00 – 5.00 pm' },
  { bil: 15, tarikh: '13/5/2026', kelabPersatuan: '4.00 – 5.00 pm', sukanPermainan: '3.00 – 4.00 pm' },
  { bil: 16, tarikh: '17/6/2026', kelabPersatuan: '3.00 – 4.00 pm', badanUniform: '4.00 – 5.00 pm' },
  { bil: 17, tarikh: '24/6/2026', badanUniform: '3.00 – 4.00 pm', sukanPermainan: '4.00 – 5.00 pm', catatan: 'Pengisian Buku PAJSK' },
  { bil: 18, tarikh: '1/7/2026', kelabPersatuan: '3.00 – 4.00 pm', catatan: 'Pengisian Buku PAJSK' },
];
