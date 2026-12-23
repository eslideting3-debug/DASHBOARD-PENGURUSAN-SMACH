import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Building2,
  CalendarDays,
  Database,
  Search,
  ShieldCheck,
  Trophy,
  User,
  X,
} from 'lucide-react';
import { AKP_LIST, GURU_KELAS_LIST, GURU_LIST } from '../data/staffData';
import { PENTADBIRAN_COMMITTEES, PROFESIONALISME_GURU } from '../data/pentadbiranData';
import { KURIKULUM_COMMITTEES } from '../data/kurikulumData';
import { HEM_COMMITTEES } from '../data/hemData';
import { CO_CURRICULAR_UNITS, KOKURIKULUM_COMMITTEES } from '../data/kokurikulumData';
import { TAKWIM_EVENTS } from '../data/takwimData';
import { MainPillar, StaffMember } from '../data/types';
import { useCentralDataHub } from '../utils/centralDataHub';
import { useEditableSlice } from '../utils/editableDataStore';

interface SearchResult {
  id: string;
  category: string;
  title: string;
  subtitle: string;
  type: 'staff' | 'navigation';
  staff?: StaffMember;
  targetPillar?: MainPillar;
  targetSubTab?: string;
}

interface GlobalSearchModalProps {
  open: boolean;
  onClose: () => void;
  onSelectStaff: (staff: StaffMember) => void;
  onNavigate: (pillar: MainPillar, subTab?: string) => void;
}

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({
  open,
  onClose,
  onSelectStaff,
  onNavigate,
}) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const [guruList] = useEditableSlice('staff_guru', GURU_LIST);
  const [akpList] = useEditableSlice('staff_akp', AKP_LIST);
  const [guruKelasList] = useEditableSlice('guru_kelas', GURU_KELAS_LIST);
  const [pentadbiranCommittees] = useEditableSlice('committees_pentadbiran', PENTADBIRAN_COMMITTEES);
  const [kurikulumCommittees] = useEditableSlice('committees_kurikulum', KURIKULUM_COMMITTEES);
  const [hemCommittees] = useEditableSlice('committees_hem', HEM_COMMITTEES);
  const [kokurikulumCommittees] = useEditableSlice('committees_kokurikulum', KOKURIKULUM_COMMITTEES);
  const [units] = useEditableSlice('unit_kokurikulum', CO_CURRICULAR_UNITS);
  const [peraturanGuru] = useEditableSlice('profesionalisme_guru', PROFESIONALISME_GURU);
  const [takwimEvents] = useEditableSlice('takwim_events', TAKWIM_EVENTS);
  const { snapshot: hubSnapshot } = useCentralDataHub();

  const allLiveStaff = useMemo(() => [...guruList, ...akpList], [guruList, akpList]);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    const t = setTimeout(() => inputRef.current?.focus(), 40);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      clearTimeout(t);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  const results = useMemo<SearchResult[]>(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return [
        {
          id: 'quick-data-hub',
          category: 'Pangkalan Data Utama',
          title: 'SMACH Central Data Hub (Analitik & Segerakan Berpusat)',
          subtitle: 'Rujukan, analisis dan penghantaran data pelbagai unit SMACH secara automatik',
          type: 'navigation',
          targetPillar: 'data-hub',
          targetSubTab: 'analitik',
        },
        {
          id: 'quick-pentadbiran',
          category: 'Komponen 1',
          title: `Pengurusan & Pentadbiran (${pentadbiranCommittees.length} Jawatankuasa & Guru Bertugas)`,
          subtitle: 'EXCO, Kewangan, TS25, Jadual Guru Bertugas Mingguan & Peraturan Guru',
          type: 'navigation',
          targetPillar: 'pentadbiran',
          targetSubTab: 'jawatankuasa',
        },
        {
          id: 'quick-kurikulum',
          category: 'Komponen 2',
          title: 'Kurikulum (Panitia 4 Bidang & Guru Kelas)',
          subtitle: `${kurikulumCommittees.length} Jawatankuasa Kurikulum, 18 Panitia Mata Pelajaran & 20 Kelas 1AB–5AR`,
          type: 'navigation',
          targetPillar: 'kurikulum',
          targetSubTab: 'panitia',
        },
        {
          id: 'quick-hem',
          category: 'Komponen 3',
          title: 'Hal Ehwal Murid (Sistem Rumah & Jadual Warden)',
          subtitle: `${hemCommittees.length} Jawatankuasa HEM, 4 Rumah & Giliran Warden A–F`,
          type: 'navigation',
          targetPillar: 'hem',
          targetSubTab: 'warden',
        },
        {
          id: 'quick-koku',
          category: 'Komponen 4',
          title: `Kokurikulum (${kokurikulumCommittees.length} Jawatankuasa & ${units.length} Unit)`,
          subtitle: 'Kelab, Persatuan Akademik, Sukan & Permainan, Unit Beruniform & PAJSK',
          type: 'navigation',
          targetPillar: 'kokurikulum',
          targetSubTab: 'unit',
        },
        {
          id: 'quick-pautan',
          category: 'Komponen 5',
          title: 'Pautan Penting (idMe, HRMIS, SPADS App & Portal Online)',
          subtitle: 'Pautan terus aplikasi rasmi KPM, JPA & Portal Online SMSM',
          type: 'navigation',
          targetPillar: 'pautan',
          targetSubTab: 'semua',
        },
        {
          id: 'quick-lokasi',
          category: 'Utama & Rujukan Am',
          title: 'Lokasi & Peta Sekolah (SM Sains Machang · Google Maps)',
          subtitle: 'Peta interaktif Google Maps, maklumat alamat kampus & kiraan laluan memandu',
          type: 'navigation',
          targetPillar: 'utama',
          targetSubTab: 'lokasi',
        },
      ];
    }

    const out: SearchResult[] = [];

    if (
      'smach central data hub pangkalan data utama database segerak sync apps script rekod berpusat'.includes(
        q
      ) ||
      q.includes('hub') ||
      q.includes('database') ||
      q.includes('pangkalan') ||
      q.includes('segerak')
    ) {
      out.push({
        id: 'nav-central-data-hub',
        category: 'Pangkalan Data Utama',
        title: 'SMACH Central Data Hub (Analitik & Rekod Berpusat)',
        subtitle: `${hubSnapshot.totalRecords} rekod daripada ${hubSnapshot.tables.length} helaian disegerak · Konfigurasi & Skrip Apps Script`,
        type: 'navigation',
        targetPillar: 'data-hub',
        targetSubTab: 'analitik',
      });
    }

    // Search synced records inside SMACH Central Data Hub
    for (const table of hubSnapshot.tables) {
      for (let i = 0; i < table.rows.length; i += 1) {
        const row = table.rows[i];
        const values = Object.values(row).filter(Boolean);
        const hay = `${table.name} ${table.unit} ${values.join(' ')}`.toLowerCase();
        if (hay.includes(q)) {
          out.push({
            id: `hub-rec-${table.id}-${i}`,
            category: `Data Hub · ${table.name}`,
            title: values[0] || table.name,
            subtitle: values.slice(1, 4).join(' · ') || table.unit,
            type: 'navigation',
            targetPillar: 'data-hub',
            targetSubTab: 'analitik',
          });
          if (out.length >= 10) break;
        }
      }
      if (out.length >= 10) break;
    }

    if (
      'analisis peperiksaan unit pentaksiran peperiksaan fail spm uasa pasa headcount infografik keputusan ujian carian murid individu prestasi murid gps gpmp gred tingkatan profil murid berprestasi rendah intervensi track record tingkatan 4 t4'.includes(
        q
      ) ||
      q.includes('analisis') ||
      q.includes('peperiksaan') ||
      q.includes('infografik') ||
      q.includes('carian murid') ||
      q.includes('prestasi') ||
      q.includes('profil murid') ||
      q.includes('rendah') ||
      q.includes('intervensi') ||
      q.includes('track') ||
      q.includes('record') ||
      q.includes('gpmp') ||
      q.includes('gps')
    ) {
      out.push(
        {
          id: 'kurikulum-infografik-peperiksaan',
          category: 'Kurikulum · Unit Pentaksiran & Peperiksaan',
          title: 'Dashboard Infografik Keputusan Peperiksaan (Tingkatan 1 – 5)',
          subtitle: 'Rumusan GPS, % Lulus, taburan gred A+–G, analisis GPMP subjek & trend merentas peperiksaan',
          type: 'navigation',
          targetPillar: 'kurikulum',
          targetSubTab: 'infografik-peperiksaan',
        },
        {
          id: 'kurikulum-carian-murid-individu',
          category: 'Kurikulum · Unit Pentaksiran & Peperiksaan',
          title: 'Carian Murid Individu (Semua Mata Pelajaran · T1 – T5)',
          subtitle: 'Cari nama atau No. KP murid untuk semak matriks prestasi setiap subjek merentas semua tingkatan & peperiksaan',
          type: 'navigation',
          targetPillar: 'kurikulum',
          targetSubTab: 'carian-murid',
        },
        {
          id: 'kurikulum-profil-murid-rendah',
          category: 'Kurikulum · Unit Pentaksiran & Peperiksaan',
          title: 'Profil Murid Berprestasi Rendah 2026',
          subtitle: 'Dashboard langsung profil & intervensi murid berprestasi rendah SMACH',
          type: 'navigation',
          targetPillar: 'kurikulum',
          targetSubTab: 'profil-murid-rendah',
        },
        {
          id: 'kurikulum-track-record-t4',
          category: 'Kurikulum · Unit Pentaksiran & Peperiksaan',
          title: 'Track Record Akademik Murid Tingkatan 4',
          subtitle: 'Dashboard pemantauan prestasi akademik individu Tingkatan 4 (Rekod 2023–2026)',
          type: 'navigation',
          targetPillar: 'kurikulum',
          targetSubTab: 'track-record-t4',
        },
        {
          id: 'kurikulum-analisis-peperiksaan',
          category: 'Kurikulum · Unit Pentaksiran & Peperiksaan',
          title: 'Analisis Peperiksaan (Repositori Fail Dipautkan)',
          subtitle: 'Muat naik fail Excel/CSV/PDF atau pautan Google Sheets analisis SPM, Percubaan, PASA, UASA & Headcount',
          type: 'navigation',
          targetPillar: 'kurikulum',
          targetSubTab: 'analisis-peperiksaan',
        }
      );
    }

    if (
      'fail panitia pengurusan panitia minit mesyuarat rpt dskp bank soalan bahasa sains matematik kemanusiaan teknik vokasional'.includes(
        q
      ) ||
      q.includes('panitia') ||
      q.includes('fail')
    ) {
      out.push({
        id: 'kurikulum-fail-panitia',
        category: 'Kurikulum · Jawatankuasa Pengurusan Panitia',
        title: 'Fail Panitia (Semua 17 Panitia · Link / Muat Naik Fail)',
        subtitle: 'Repositori pautan dan fail pengurusan panitia mengikut 4 bidang mata pelajaran',
        type: 'navigation',
        targetPillar: 'kurikulum',
        targetSubTab: 'fail-panitia',
      });
    }

    if (
      'pcg peruntukan panitia kewangan baki terimaan bayaran belanja kwk lpbt nota minta lo pss'.includes(
        q
      ) ||
      q.includes('pcg') ||
      q.includes('peruntukan') ||
      q.includes('baki') ||
      q.includes('kwk') ||
      q.includes('lpbt')
    ) {
      out.push({
        id: 'kurikulum-pcg-panitia',
        category: 'Kurikulum · Panitia',
        title: 'PCG Panitia — Dashboard Pemakluman & Kemaskini (Bil. 1–30)',
        subtitle: 'Laporan Peruntukan PCG KWK Berakhir Oktober 2026: Terimaan RM 181,565.27 · Belanja 56.25% · Baki RM 79,847.12',
        type: 'navigation',
        targetPillar: 'kurikulum',
        targetSubTab: 'pcg-panitia',
      });
    }

    if (
      'jadual waktu winjaws 5 winjaws5 guru ganti induk kelas smart relief ahad isnin selasa rabu khamis dashboard analisis beban'.includes(q) ||
      q.includes('jadual') ||
      q.includes('winjaws') ||
      q.includes('induk') ||
      q.includes('guru ganti')
    ) {
      out.push(
        {
          id: 'kurikulum-jadual-induk',
          category: 'Kurikulum · Unit Jadual Waktu & Guru Ganti',
          title: 'Dashboard Analisis & Jadual Waktu Induk (57 Guru · 1,116 Waktu)',
          subtitle: 'KPI beban guru, peta kepadatan waktu, semakan guru ganti, pecahan 4 bidang & 20 kelas serta PDF rasmi',
          type: 'navigation',
          targetPillar: 'kurikulum',
          targetSubTab: 'jadual-induk',
        },
        {
          id: 'kurikulum-jadual-waktu',
          category: 'Kurikulum · Unit Jadual Waktu',
          title: 'Portal Winjaws 5 & Fail Jadual Waktu',
          subtitle: 'Pautan rasmi Winjaws 5, paparan jadual induk/kelas/guru & fail jadual waktu',
          type: 'navigation',
          targetPillar: 'kurikulum',
          targetSubTab: 'jadual-winjaws',
        }
      );
    }

    if (
      'pbs pbd segak psikometrik ppsi moeis moies idme sppb kecergasan'.includes(q) ||
      q.includes('segak') ||
      q.includes('psikometrik') ||
      q.includes('moeis') ||
      q.includes('moies') ||
      q.includes('pbs') ||
      q.includes('pbd')
    ) {
      out.push(
        {
          id: 'kurikulum-pbs-segak',
          category: 'Kurikulum · Jawatankuasa PBS / PBD',
          title: 'SEGAK & Aplikasi MOEIS (idMe)',
          subtitle: 'Pautan terus ke Aplikasi MOEIS serta rekod ujian SEGAK & BMI murid',
          type: 'navigation',
          targetPillar: 'kurikulum',
          targetSubTab: 'pbs-segak',
        },
        {
          id: 'kurikulum-pbs-psikometrik',
          category: 'Kurikulum · Jawatankuasa PBS / PBD',
          title: 'Psikometrik (PPsi) & Aplikasi MOEIS (idMe)',
          subtitle: 'Pautan terus ke Aplikasi MOEIS serta rekod Pentaksiran Psikometrik murid',
          type: 'navigation',
          targetPillar: 'kurikulum',
          targetSubTab: 'pbs-psikometrik',
        }
      );
    }

    if (
      'enrolmen murid pelajar lelaki perempuan jumlah moeis tingkatan'.includes(q) ||
      q.includes('enrolmen') ||
      q.includes('murid')
    ) {
      out.push({
        id: 'hem-enrolmen-murid',
        category: 'Hal Ehwal Murid (HEM)',
        title: 'Enrolmen Murid (556 Pelajar · MOEIS)',
        subtitle: 'Pecahan bilangan murid lelaki & perempuan mengikut tingkatan dan 20 kelas',
        type: 'navigation',
        targetPillar: 'hem',
        targetSubTab: 'enrolmen',
      });
    }

    if (
      'pautan penting idme hrmis spads app appsheet portal online delima eoperasi epangkat ssdm epenyata gaji didik digital info murid smart hem opr kosbp ekoko'.includes(
        q
      ) ||
      q.includes('pautan') ||
      q.includes('idme') ||
      q.includes('hrmis') ||
      q.includes('spads')
    ) {
      out.push({
        id: 'pautan-penting-portal',
        category: 'Komponen 5 · Pautan Penting',
        title: 'Pautan Penting (idMe · HRMIS · SPADS App · Portal Online)',
        subtitle: 'Akses terus ke idMe, HRMIS, SPADS App, DELIMa, eOperasi, ePangkat, SSDM & Portal SMACH',
        type: 'navigation',
        targetPillar: 'pautan',
        targetSubTab: 'semua',
      });
    }

    if (
      'emis maklumat sekolah fizikal pengesahan bangunan kuarters bilik darjah fadhilah'.includes(q) ||
      q.includes('emis') ||
      q.includes('fizikal')
    ) {
      out.push({
        id: 'pentadbiran-maklumat-emis',
        category: 'Pengurusan & Pentadbiran · JK Pembangunan Fizikal',
        title: 'Maklumat EMIS (Dashboard Rumusan Sekolah)',
        subtitle: 'Rekod pengesahan EMIS, rumusan ruang fizikal, enrolmen, asrama & lampiran pengesahan',
        type: 'navigation',
        targetPillar: 'pentadbiran',
        targetSubTab: 'emis',
      });
    }

    if (
      'takwim pengisian sistem sk@s skas skpm kualiti@sekolah sppb idme pbd uasa pasa pat ppsi imk itp ikp pajsk segak rayuan apdm moeis ssdm kehadiran sahsiah kekuatan kami pengurusan kami pencapaian kami standard pencerapan e-operasi eoperasi hrmis e-prestasi eprestasi pbppp splkpm ldp ladap crk perisytiharan harta pyd keberhasilan sistem guru sgmy sgm sskd kpp kompetensi daftar pengguna kepakaran'.includes(
        q
      ) ||
      q.includes('sk@s') ||
      q.includes('skas') ||
      q.includes('skpm') ||
      q.includes('pengisian') ||
      q.includes('sppb') ||
      q.includes('ssdm') ||
      q.includes('apdm') ||
      q.includes('e-operasi') ||
      q.includes('eoperasi') ||
      q.includes('hrmis') ||
      q.includes('e-prestasi') ||
      q.includes('eprestasi') ||
      q.includes('pbppp') ||
      q.includes('splkpm') ||
      q.includes('keberhasilan') ||
      q.includes('crk') ||
      q.includes('harta') ||
      q.includes('sgmy') ||
      q.includes('sskd') ||
      q.includes('kpp') ||
      q.includes('sgm')
    ) {
      out.push({
        id: 'pentadbiran-takwim-sistem',
        category: 'Pengurusan & Pentadbiran · Takwim Pengisian Sistem',
        title: 'Pemantauan Pengisian Data KPM 2027 (Bersepadu · 13 Sistem)',
        subtitle:
          'Dipautkan terus ke Google Sheets · SPPB (idMe), PPsi, PAJSK & SEGAK, SK@S, SSDM v2, e-Operasi, HRMIS 2.0, PBPPP, SPLKPM, SGMy, APDM, e-Pangkat & EMIS (34 tugasan)',
        type: 'navigation',
        targetPillar: 'pentadbiran',
        targetSubTab: 'takwim-sistem',
      });
    }

    if (
      'lokasi peta google map maps alamat sekolah machang kelantan arah laluan gps kampus'.includes(
        q
      ) ||
      q.includes('lokasi') ||
      q.includes('peta') ||
      q.includes('map') ||
      q.includes('alamat')
    ) {
      out.push({
        id: 'utama-lokasi-sekolah',
        category: 'Utama & Rujukan Am · Lokasi Kampus',
        title: 'Lokasi & Peta Sekolah (SM Sains Machang · Google Maps)',
        subtitle: 'Peta interaktif Google Maps, paparan satelit, profil lokasi & pengiraan laluan',
        type: 'navigation',
        targetPillar: 'utama',
        targetSubTab: 'lokasi',
      });
    }

    if (
      'penjaminan mutu pbs pbd ppsi segak bmi pajsk v3 instrumen pementoran pengesanan pemantauan penyelarasan slt ml gmp gbk drive'.includes(
        q
      ) ||
      q.includes('penjaminan') ||
      q.includes('mutu') ||
      q.includes('instrumen') ||
      q.includes('pajsk') ||
      q.includes('ppsi') ||
      q.includes('pbd') ||
      q.includes('segak')
    ) {
      out.push({
        id: 'kurikulum-penjaminan-mutu-v3',
        category: 'Kurikulum · Dashboard Penjaminan Mutu PBS',
        title: 'Dashboard Penjaminan Mutu PBS (11 Instrumen KPM V3 · 246 Item)',
        subtitle:
          'Analisis & borang penilaian digital PBD, PPsi, SEGAK & PAJSK daripada Google Drive Kurikulum',
        type: 'navigation',
        targetPillar: 'kurikulum',
        targetSubTab: 'penjaminan-mutu',
      });
    }

    for (const s of allLiveStaff) {
      if (
        s.nama.toLowerCase().includes(q) ||
        s.jawatan.toLowerCase().includes(q) ||
        s.angkaPejabat.toLowerCase().includes(q)
      ) {
        out.push({
          id: `staff-${s.category}-${s.id}`,
          category: s.category === 'guru' ? 'Direktori Guru' : 'Direktori AKP',
          title: s.nama,
          subtitle: `${s.jawatan} · ${s.telefon}`,
          type: 'staff',
          staff: s,
        });
      }
      if (out.length >= 24) break;
    }

    const allCommittees = [
      ...pentadbiranCommittees,
      ...kurikulumCommittees,
      ...hemCommittees,
      ...kokurikulumCommittees,
    ];
    for (const c of allCommittees) {
      const hay = `${c.title} ${c.roles.map((r) => r.members.join(' ')).join(' ')}`.toLowerCase();
      if (hay.includes(q)) {
        out.push({
          id: `comm-${c.pillar}-${c.id}`,
          category: `Jawatankuasa ${c.pillar.toUpperCase()}`,
          title: `${c.number}. ${c.title}`,
          subtitle: `Buka senarai jawatankuasa & bidang tugas`,
          type: 'navigation',
          targetPillar: c.pillar,
          targetSubTab: 'jawatankuasa',
        });
      }
      if (out.length >= 30) break;
    }

    for (const gk of guruKelasList) {
      if (`${gk.kelas} ${gk.namaGuru}`.toLowerCase().includes(q)) {
        out.push({
          id: `gk-${gk.kelas}`,
          category: 'Guru Kelas 2027',
          title: `Kelas ${gk.kelas} (Tingkatan ${gk.tingkatan})`,
          subtitle: gk.namaGuru,
          type: 'navigation',
          targetPillar: 'kurikulum',
          targetSubTab: 'guru-kelas',
        });
      }
    }

    for (const u of units) {
      if (`${u.nama} ${u.guruPenasihat.join(' ')}`.toLowerCase().includes(q)) {
        out.push({
          id: `unit-${u.id}`,
          category: u.kategori,
          title: u.nama,
          subtitle: u.guruPenasihat.join(', '),
          type: 'navigation',
          targetPillar: 'kokurikulum',
          targetSubTab: 'unit',
        });
      }
    }

    for (const reg of peraturanGuru) {
      if (`${reg.title} ${reg.clauses.join(' ')}`.toLowerCase().includes(q)) {
        out.push({
          id: `reg-${reg.number}`,
          category: 'Profesionalisme Guru',
          title: `${reg.number}. ${reg.title}`,
          subtitle: reg.clauses[0],
          type: 'navigation',
          targetPillar: 'pentadbiran',
          targetSubTab: 'profesionalisme',
        });
      }
    }

    for (const ev of takwimEvents) {
      const hay = `${ev.bulan} ${ev.pentadbiran ?? ''} ${ev.kurikulum ?? ''} ${ev.hem ?? ''} ${ev.kokurikulum ?? ''}`.toLowerCase();
      if (hay.includes(q)) {
        out.push({
          id: `takwim-${ev.bulanIndex}-${ev.tarikh}`,
          category: 'Takwim 2027',
          title: `${ev.tarikh} ${ev.bulan}`,
          subtitle: [ev.pentadbiran, ev.kurikulum, ev.hem, ev.kokurikulum].filter(Boolean).join(' · '),
          type: 'navigation',
          targetPillar: 'utama',
          targetSubTab: 'takwim',
        });
      }
      if (out.length >= 40) break;
    }

    return out.slice(0, 35);
  }, [
    query,
    allLiveStaff,
    pentadbiranCommittees,
    kurikulumCommittees,
    hemCommittees,
    kokurikulumCommittees,
    guruKelasList,
    units,
    peraturanGuru,
    takwimEvents,
    hubSnapshot,
  ]);

  if (!open) return null;

  const renderIcon = (res: SearchResult) => {
    if (res.type === 'staff') return <User className="h-4 w-4 text-[#0F2547]" />;
    if (res.targetPillar === 'data-hub') return <Database className="h-4 w-4 text-[#0F2547]" />;
    if (res.targetPillar === 'pentadbiran') return <Building2 className="h-4 w-4 text-[#0F2547]" />;
    if (res.targetPillar === 'kurikulum') return <BookOpen className="h-4 w-4 text-[#0F2547]" />;
    if (res.targetPillar === 'hem') return <ShieldCheck className="h-4 w-4 text-[#0F2547]" />;
    if (res.targetPillar === 'kokurikulum') return <Trophy className="h-4 w-4 text-[#0F2547]" />;
    return <CalendarDays className="h-4 w-4 text-[#0F2547]" />;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-16 sm:pt-24">
      <div
        className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        className="relative z-10 w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
        role="dialog"
        aria-modal="true"
        aria-label="Carian Pantas Buku Pengurusan"
      >
        <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-3.5">
          <Search className="h-5 w-5 shrink-0 text-slate-400" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nama guru, AKP, jawatankuasa, kelas (cth: 5AB), unit kokurikulum, takwim..."
            className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Tutup carian"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[60vh] divide-y divide-slate-100 overflow-y-auto">
          {results.length === 0 ? (
            <div className="px-6 py-10 text-center text-sm text-slate-500">
              Tiada rekod ditemui untuk &ldquo;{query}&rdquo;. Cuba kata kunci lain.
            </div>
          ) : (
            results.map((res) => (
              <button
                key={res.id}
                type="button"
                onClick={() => {
                  if (res.type === 'staff' && res.staff) {
                    onClose();
                    onSelectStaff(res.staff);
                  } else if (res.targetPillar) {
                    onNavigate(res.targetPillar, res.targetSubTab);
                    onClose();
                  }
                }}
                className="flex w-full items-start gap-3 px-5 py-3 text-left transition-colors hover:bg-slate-50"
              >
                <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100">
                  {renderIcon(res)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-semibold tracking-wide text-[#C89B2B] uppercase">
                      {res.category}
                    </span>
                  </div>
                  <div className="truncate text-sm font-semibold text-slate-900">{res.title}</div>
                  <div className="truncate text-xs text-slate-500">{res.subtitle}</div>
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
