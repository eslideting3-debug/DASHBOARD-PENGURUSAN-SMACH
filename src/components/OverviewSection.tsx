import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Award,
  BookOpen,
  Building2,
  CalendarClock,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Database,
  Expand,
  ExternalLink,
  Eye,
  Home,
  Layers,
  Link2,
  Mail,
  MapPin,
  Music,
  Pencil,
  Phone,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  Trash2,
  Trophy,
  UserCheck,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { ENROLMEN_MURID } from '../data/hemData';
import { CO_CURRICULAR_UNITS } from '../data/kokurikulumData';
import { DEFAULT_SCHOOL_IDENTITY, SCHOOL_INFO, SchoolIdentityData } from '../data/schoolInfo';
import { AKP_LIST, GURU_LIST, GURU_KELAS_LIST } from '../data/staffData';
import { MainPillar, StaffMember } from '../data/types';
import { useCentralDataHub } from '../utils/centralDataHub';
import { useEditableSlice } from '../utils/editableDataStore';
import { findStaffByText } from '../utils/staffLookup';
import { InfoTicker } from './InfoTicker';
import { SchoolLocationView } from './SchoolLocationView';
import { TakwimView } from './TakwimView';
import { WeeklyProgramNotice } from './WeeklyProgramNotice';

type OverviewTab = 'ringkasan' | 'exco' | 'identiti' | 'direktori' | 'takwim' | 'lokasi';

interface CampusPhoto {
  src: string;
  title: string;
  subtitle: string;
  objectPosition: string;
}

const SCHOOL_CAMPUS_PHOTOS: CampusPhoto[] = [
  {
    src: '/assets/school/gerbang-utama.jpg',
    title: 'Pintu Gerbang Utama',
    subtitle: 'SM Sains Machang · Kelantan',
    objectPosition: '50% 52%',
  },
  {
    src: '/assets/school/mercu-smach.jpg',
    title: 'Mercu Tanda WE ♥ SMACH',
    subtitle: 'Berusaha · Berilmu · Berbakti',
    objectPosition: '50% 44%',
  },
  {
    src: '/assets/school/laman-pentadbiran.jpg',
    title: 'Laman & Blok Pentadbiran',
    subtitle: 'Di Sini Pemimpin Dilahirkan',
    objectPosition: '50% 48%',
  },
  {
    src: '/assets/school/dewan-ibn-khaldun.jpg',
    title: 'Dewan Ibn Khaldun',
    subtitle: 'Dewan Rasmi Sekolah',
    objectPosition: '50% 50%',
  },
];

interface OverviewSectionProps {
  activeSubTab: string;
  onChangeSubTab: (tab: string) => void;
  onNavigatePillar: (pillar: MainPillar, subTab?: string) => void;
  onSelectStaff: (staff: StaffMember) => void;
}

const DEFAULT_EXCO = SCHOOL_INFO.exco;
const DEFAULT_PRINCIPAL = SCHOOL_INFO.principal;
const DEFAULT_STATISTIK_STAF = SCHOOL_INFO.statistikStaf;

export const OverviewSection: React.FC<OverviewSectionProps> = ({
  activeSubTab,
  onChangeSubTab,
  onNavigatePillar,
  onSelectStaff,
}) => {
  const [identity, setIdentity, resetIdentity, isIdentityCustom] =
    useEditableSlice<SchoolIdentityData>('school_identity', DEFAULT_SCHOOL_IDENTITY);
  const [excoList, setExcoList, resetExco, isExcoCustom] = useEditableSlice(
    'school_exco',
    DEFAULT_EXCO
  );
  const [principal, setPrincipal, resetPrincipal, isPrincipalCustom] = useEditableSlice(
    'school_principal',
    DEFAULT_PRINCIPAL
  );
  const [statistikStaf, setStatistikStaf, resetStatistikStaf, isStatistikCustom] =
    useEditableSlice('school_statistik_staf', DEFAULT_STATISTIK_STAF);
  const [guruList, setGuruList, resetGuruList, isGuruCustom] = useEditableSlice(
    'staff_guru',
    GURU_LIST
  );
  const [akpList, setAkpList, resetAkpList, isAkpCustom] = useEditableSlice(
    'staff_akp',
    AKP_LIST
  );
  const [enrolmenList] = useEditableSlice('enrolmen_murid', ENROLMEN_MURID);
  const [guruKelasList] = useEditableSlice('guru_kelas', GURU_KELAS_LIST);
  const [unitKokuList] = useEditableSlice('unit_kokurikulum', CO_CURRICULAR_UNITS);
  const { config: hubConfig, snapshot: hubSnapshot } = useCentralDataHub();

  const allStaff = useMemo(() => [...guruList, ...akpList], [guruList, akpList]);
  const totalMurid = useMemo(
    () => enrolmenList.reduce((sum, item) => sum + item.jumlah, 0),
    [enrolmenList]
  );

  const SUB_TABS: { id: OverviewTab; label: string }[] = [
    { id: 'ringkasan', label: 'Menu Utama' },
    { id: 'exco', label: 'EXCO & Perutusan' },
    { id: 'identiti', label: 'Identiti, Visi & Lagu' },
    { id: 'direktori', label: `Direktori Staf (${allStaff.length})` },
    { id: 'takwim', label: 'Takwim 2026/27' },
    { id: 'lokasi', label: 'Lokasi & Peta' },
  ];

  const currentTab: OverviewTab = SUB_TABS.some((t) => t.id === activeSubTab)
    ? (activeSubTab as OverviewTab)
    : 'ringkasan';

  const [imgError, setImgError] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [staffFilter, setStaffFilter] = useState<'semua' | 'guru' | 'akp'>('semua');
  const [staffQuery, setStaffQuery] = useState('');
  const [showStaffCanvaPreview, setShowStaffCanvaPreview] = useState(false);

  // Inline edit panels state
  const [editingHero, setEditingHero] = useState(false);
  const [heroDraft, setHeroDraft] = useState({
    name: identity.name,
    shortName: identity.shortName,
    year: String(identity.year),
    motto: identity.motto,
    tagline: identity.tagline,
    hashtag: identity.hashtag,
    location: identity.location,
  });

  const [editingExco, setEditingExco] = useState(false);
  const [excoDraft, setExcoDraft] = useState(excoList);

  const [editingPrincipal, setEditingPrincipal] = useState(false);
  const [principalDraft, setPrincipalDraft] = useState({
    name: principal.name,
    title: principal.title,
    greetingTitle: principal.greetingTitle,
    paragraphsText: principal.paragraphs.join('\n\n'),
  });

  // Identiti section edit toggles
  const [editingVisiMisi, setEditingVisiMisi] = useState(false);
  const [visiMisiDraft, setVisiMisiDraft] = useState({
    visiSekolah: identity.visiSekolah,
    misiSekolah: identity.misiSekolah,
    falsafahSekolah: identity.falsafahSekolah,
  });

  const [editingFpkSbp, setEditingFpkSbp] = useState(false);
  const [fpkSbpDraft, setFpkSbpDraft] = useState({
    falsafahPendidikanKebangsaan: identity.falsafahPendidikanKebangsaan,
    falsafahSBP: identity.falsafahSBP,
    misiSBP: identity.misiSBP,
  });

  const [editingJuara, setEditingJuara] = useState(false);
  const [juaraDraft, setJuaraDraft] = useState({
    hashtag: identity.hashtag,
    mentalitiJuara: identity.mentalitiJuara,
    nilaiTerasText: identity.nilaiTerasSBP.join('\n'),
  });

  const [editingHemat, setEditingHemat] = useState(false);
  const [hematDraft, setHematDraft] = useState(identity.nilaiPenjawatAwam);

  const [editingPiagam, setEditingPiagam] = useState(false);
  const [piagamDraftText, setPiagamDraftText] = useState(identity.piagamPelanggan.join('\n'));

  const [editingBudaya, setEditingBudaya] = useState(false);
  const [budayaDraft, setBudayaDraft] = useState({
    budayaText: identity.budayaKerjaSekolah.join('\n'),
    etikaText: identity.etikaKerjaIslam.join('\n'),
  });

  const [editingLogoMakna, setEditingLogoMakna] = useState(false);
  const [logoMaknaDraft, setLogoMaknaDraft] = useState(identity.maknaLogo);

  const [editingLagu, setEditingLagu] = useState(false);
  const [laguDraft, setLaguDraft] = useState(
    identity.laguSekolah.map((l) => ({
      tajuk: l.tajuk,
      lirikText: l.rangkap.map((b) => b.join('\n')).join('\n\n'),
    }))
  );

  // Direktori edit/add state
  const [editingStats, setEditingStats] = useState<'guru' | 'akp' | null>(null);
  const [statsDraft, setStatsDraft] = useState(statistikStaf.guru);

  const [staffFormMode, setStaffFormMode] = useState<'add' | 'edit' | null>(null);
  const [editingStaffTarget, setEditingStaffTarget] = useState<{
    id: number;
    category: 'guru' | 'akp';
  } | null>(null);
  const [staffDraft, setStaffDraft] = useState<Omit<StaffMember, 'id'>>({
    category: 'guru',
    nama: '',
    jawatan: '',
    gred: 'DG 12',
    angkaPejabat: '',
    kelulusan: '',
    alamat: '',
    telefon: '',
    emel: '',
  });

  const filteredStaff = useMemo(() => {
    const q = staffQuery.trim().toLowerCase();
    return allStaff.filter((s) => {
      if (staffFilter !== 'semua' && s.category !== staffFilter) return false;
      if (!q) return true;
      return (
        s.nama.toLowerCase().includes(q) ||
        s.jawatan.toLowerCase().includes(q) ||
        s.gred.toLowerCase().includes(q) ||
        s.angkaPejabat.toLowerCase().includes(q) ||
        (s.kelulusan?.toLowerCase().includes(q) ?? false) ||
        (s.emel?.toLowerCase().includes(q) ?? false) ||
        s.telefon.toLowerCase().includes(q)
      );
    });
  }, [allStaff, staffFilter, staffQuery]);

  const mainMenuButtons: {
    id: string;
    num: string;
    title: string;
    subtitle: string;
    icon: React.ComponentType<{ className?: string }>;
    onClick: () => void;
  }[] = [
    {
      id: 'pentadbiran',
      num: '01',
      title: 'Pengurusan & Pentadbiran',
      subtitle: 'Jawatankuasa, Guru Bertugas, EMIS & Takwim Sistem',
      icon: Building2,
      onClick: () => onNavigatePillar('pentadbiran'),
    },
    {
      id: 'kurikulum',
      num: '02',
      title: 'Kurikulum',
      subtitle: 'Penjaminan Mutu, Panitia, PCG & Jadual Waktu',
      icon: BookOpen,
      onClick: () => onNavigatePillar('kurikulum'),
    },
    {
      id: 'hem',
      num: '03',
      title: 'Hal Ehwal Murid',
      subtitle: `Jawatankuasa, ${totalMurid} Murid, Sistem Rumah & Warden`,
      icon: ShieldCheck,
      onClick: () => onNavigatePillar('hem'),
    },
    {
      id: 'kokurikulum',
      num: '04',
      title: 'Kokurikulum',
      subtitle: `${unitKokuList.length} Unit Kokurikulum, Perjumpaan Rabu & PAJSK`,
      icon: Trophy,
      onClick: () => onNavigatePillar('kokurikulum'),
    },
    {
      id: 'pautan',
      num: '05',
      title: 'Pautan Penting',
      subtitle: 'idMe, HRMIS, SPADS App, DELIMa & Portal Online',
      icon: Link2,
      onClick: () => onNavigatePillar('pautan', 'semua'),
    },
    {
      id: 'exco',
      num: '06',
      title: 'EXCO, Perutusan & Makluman',
      subtitle: 'Barisan Pentadbir, Perutusan Pengetua & Program Mingguan',
      icon: Award,
      onClick: () => onChangeSubTab('exco'),
    },
  ];

  const quickShortcutButtons: {
    id: string;
    label: string;
    meta: string;
    icon: React.ComponentType<{ className?: string }>;
    onClick: () => void;
  }[] = [
    {
      id: 'takwim-sistem',
      label: 'Takwim Pengisian Sistem',
      meta: 'SPPB · SK@S · SGMy · e-Operasi',
      icon: CalendarClock,
      onClick: () => onNavigatePillar('pentadbiran', 'takwim-sistem'),
    },
    {
      id: 'pcg-panitia',
      label: 'PCG Panitia',
      meta: 'Peruntukan & Baki Bil. 1–30',
      icon: Wallet,
      onClick: () => onNavigatePillar('kurikulum', 'pcg-panitia'),
    },
    {
      id: 'jadual-induk',
      label: 'Jadual Waktu Induk',
      meta: 'Analisis Beban & Guru Ganti',
      icon: Clock,
      onClick: () => onNavigatePillar('kurikulum', 'jadual-induk'),
    },
    {
      id: 'guru-bertugas',
      label: 'Guru Bertugas Mingguan',
      meta: 'Jadual 42 Minggu 2026',
      icon: UserCheck,
      onClick: () => onNavigatePillar('pentadbiran', 'bertugas'),
    },
    {
      id: 'direktori',
      label: 'Direktori Guru & AKP',
      meta: `${guruList.length} Guru · ${akpList.length} AKP`,
      icon: Users,
      onClick: () => onChangeSubTab('direktori'),
    },
    {
      id: 'takwim',
      label: 'Penggal & Takwim',
      meta: 'Kalendar Akademik 2026 & 2027',
      icon: CalendarDays,
      onClick: () => onChangeSubTab('takwim'),
    },
    {
      id: 'identiti',
      label: 'Identiti, Visi & Lagu',
      meta: 'Piagam, Nilai & Lagu Sekolah',
      icon: Music,
      onClick: () => onChangeSubTab('identiti'),
    },
    {
      id: 'lokasi',
      label: 'Lokasi & Peta Sekolah',
      meta: 'Google Maps Kampus SMACH',
      icon: MapPin,
      onClick: () => onChangeSubTab('lokasi'),
    },
  ];

  const openAddStaffForm = () => {
    setStaffFormMode('add');
    setEditingStaffTarget(null);
    setStaffDraft({
      category: staffFilter === 'akp' ? 'akp' : 'guru',
      nama: '',
      jawatan: '',
      gred: staffFilter === 'akp' ? 'N 2' : 'DG 12',
      angkaPejabat: '',
      kelulusan: '',
      alamat: '',
      telefon: '',
      emel: '',
    });
  };

  const openEditStaffForm = (s: StaffMember) => {
    setStaffFormMode('edit');
    setEditingStaffTarget({ id: s.id, category: s.category });
    setStaffDraft({
      category: s.category,
      nama: s.nama,
      jawatan: s.jawatan,
      gred: s.gred,
      angkaPejabat: s.angkaPejabat,
      kelulusan: s.kelulusan ?? '',
      alamat: s.alamat,
      telefon: s.telefon,
      emel: s.emel ?? '',
    });
  };

  const handleSaveStaffForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!staffDraft.nama.trim()) return;

    if (staffFormMode === 'add') {
      if (staffDraft.category === 'guru') {
        const nextId = guruList.reduce((m, s) => Math.max(m, s.id), 0) + 1;
        setGuruList((prev) => [...prev, { ...staffDraft, id: nextId }]);
      } else {
        const nextId = akpList.reduce((m, s) => Math.max(m, s.id), 0) + 1;
        setAkpList((prev) => [...prev, { ...staffDraft, id: nextId }]);
      }
    } else if (staffFormMode === 'edit' && editingStaffTarget) {
      if (editingStaffTarget.category === staffDraft.category) {
        const updated: StaffMember = { ...staffDraft, id: editingStaffTarget.id };
        if (staffDraft.category === 'guru') {
          setGuruList((prev) =>
            prev.map((s) => (s.id === editingStaffTarget.id ? updated : s))
          );
        } else {
          setAkpList((prev) =>
            prev.map((s) => (s.id === editingStaffTarget.id ? updated : s))
          );
        }
      } else {
        // Moved between Guru and AKP
        if (editingStaffTarget.category === 'guru') {
          setGuruList((prev) => prev.filter((s) => s.id !== editingStaffTarget.id));
          const nextId = akpList.reduce((m, s) => Math.max(m, s.id), 0) + 1;
          setAkpList((prev) => [...prev, { ...staffDraft, id: nextId }]);
        } else {
          setAkpList((prev) => prev.filter((s) => s.id !== editingStaffTarget.id));
          const nextId = guruList.reduce((m, s) => Math.max(m, s.id), 0) + 1;
          setGuruList((prev) => [...prev, { ...staffDraft, id: nextId }]);
        }
      }
    }
    setStaffFormMode(null);
    setEditingStaffTarget(null);
  };

  const handleDeleteStaff = (s: StaffMember) => {
    if (s.category === 'guru') {
      setGuruList((prev) => prev.filter((item) => item.id !== s.id));
    } else {
      setAkpList((prev) => prev.filter((item) => item.id !== s.id));
    }
    setStaffFormMode(null);
    setEditingStaffTarget(null);
  };

  return (
    <div className="space-y-6">
      {/* Sub-tab navigation (shown cleanly when exploring sub-pages; hidden on Home Hub for minimal clutter) */}
      {currentTab !== 'ringkasan' && (
        <div className="no-print flex items-center gap-1.5 overflow-x-auto rounded-xl border border-slate-200 bg-white p-1.5">
          {SUB_TABS.map((tab) => {
            const active = currentTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onChangeSubTab(tab.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#0F2547] text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                {tab.id === 'ringkasan' && <Home className="h-3.5 w-3.5" />}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      )}

      {currentTab === 'ringkasan' && (
        <div className="space-y-6">
          {/* Institutional Header + 4 Real Campus Photos Showcase */}
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div className="bg-[#0F2547] px-5 py-5 text-white sm:px-7">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex items-center gap-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white p-1.5 sm:h-16 sm:w-16">
                    {!imgError ? (
                      <img
                        src={SCHOOL_INFO.logoPath}
                        alt="Lencana Rasmi SM Sains Machang"
                        referrerPolicy="no-referrer"
                        onError={() => setImgError(true)}
                        className="h-full w-full object-contain"
                      />
                    ) : (
                      <span className="font-display text-base font-bold text-[#0F2547]">SMSM</span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[#E5C158]">
                      <span>Portal Pengurusan Rasmi {identity.year}</span>
                      <span aria-hidden="true" className="text-white/30">
                        ·
                      </span>
                      <span className="text-slate-300">{identity.location}</span>
                    </div>
                    <h1 className="font-display mt-0.5 text-xl font-bold tracking-tight text-white sm:text-2xl">
                      {identity.name}
                    </h1>
                    <p className="mt-0.5 text-xs text-slate-300 sm:text-sm">
                      {identity.motto} · {identity.hashtag}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 lg:justify-end">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-slate-200 tabular-nums">
                    <span>
                      <strong className="text-white">{guruList.length}</strong> Guru
                    </span>
                    <span aria-hidden="true" className="text-white/30">
                      ·
                    </span>
                    <span>
                      <strong className="text-white">{akpList.length}</strong> AKP
                    </span>
                    <span aria-hidden="true" className="text-white/30">
                      ·
                    </span>
                    <span>
                      <strong className="text-white">{totalMurid}</strong> Murid
                    </span>
                    <span aria-hidden="true" className="text-white/30">
                      ·
                    </span>
                    <span>
                      <strong className="text-white">{guruKelasList.length}</strong> Kelas
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setHeroDraft({
                        name: identity.name,
                        shortName: identity.shortName,
                        year: String(identity.year),
                        motto: identity.motto,
                        tagline: identity.tagline,
                        hashtag: identity.hashtag,
                        location: identity.location,
                      });
                      setEditingHero((p) => !p);
                    }}
                    className="no-print inline-flex items-center gap-1 rounded-lg border border-white/20 bg-white/10 px-2.5 py-1 text-xs font-semibold text-white transition-colors hover:bg-white/20"
                  >
                    <Pencil className="h-3 w-3 text-[#E5C158]" />
                    <span>{editingHero ? 'Batal' : 'Edit'}</span>
                  </button>
                </div>
              </div>

              {editingHero && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setIdentity((prev) => ({
                      ...prev,
                      name: heroDraft.name.trim() || prev.name,
                      shortName: heroDraft.shortName.trim() || prev.shortName,
                      year: Number(heroDraft.year) || prev.year,
                      motto: heroDraft.motto.trim() || prev.motto,
                      tagline: heroDraft.tagline.trim() || prev.tagline,
                      hashtag: heroDraft.hashtag.trim() || prev.hashtag,
                      location: heroDraft.location.trim() || prev.location,
                    }));
                    setEditingHero(false);
                  }}
                  className="no-print mt-4 rounded-xl border border-white/15 bg-white/8 p-4"
                >
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-semibold text-slate-300 uppercase">
                        Nama Sekolah
                      </label>
                      <input
                        type="text"
                        value={heroDraft.name}
                        onChange={(e) => setHeroDraft({ ...heroDraft, name: e.target.value })}
                        className="mt-1 h-8 w-full rounded-lg bg-white px-2.5 text-xs font-semibold text-slate-900 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-300 uppercase">
                        Singkatan
                      </label>
                      <input
                        type="text"
                        value={heroDraft.shortName}
                        onChange={(e) => setHeroDraft({ ...heroDraft, shortName: e.target.value })}
                        className="mt-1 h-8 w-full rounded-lg bg-white px-2.5 text-xs text-slate-900 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-300 uppercase">
                        Tahun
                      </label>
                      <input
                        type="number"
                        value={heroDraft.year}
                        onChange={(e) => setHeroDraft({ ...heroDraft, year: e.target.value })}
                        className="mt-1 h-8 w-full rounded-lg bg-white px-2.5 text-xs text-slate-900 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-300 uppercase">
                        Moto
                      </label>
                      <input
                        type="text"
                        value={heroDraft.motto}
                        onChange={(e) => setHeroDraft({ ...heroDraft, motto: e.target.value })}
                        className="mt-1 h-8 w-full rounded-lg bg-white px-2.5 text-xs text-slate-900 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-300 uppercase">
                        Slogan
                      </label>
                      <input
                        type="text"
                        value={heroDraft.tagline}
                        onChange={(e) => setHeroDraft({ ...heroDraft, tagline: e.target.value })}
                        className="mt-1 h-8 w-full rounded-lg bg-white px-2.5 text-xs text-slate-900 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-300 uppercase">
                        Hashtag
                      </label>
                      <input
                        type="text"
                        value={heroDraft.hashtag}
                        onChange={(e) => setHeroDraft({ ...heroDraft, hashtag: e.target.value })}
                        className="mt-1 h-8 w-full rounded-lg bg-white px-2.5 text-xs text-slate-900 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-300 uppercase">
                        Lokasi
                      </label>
                      <input
                        type="text"
                        value={heroDraft.location}
                        onChange={(e) => setHeroDraft({ ...heroDraft, location: e.target.value })}
                        className="mt-1 h-8 w-full rounded-lg bg-white px-2.5 text-xs text-slate-900 focus:outline-none"
                      />
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    {isIdentityCustom ? (
                      <button
                        type="button"
                        onClick={() => {
                          resetIdentity();
                          setEditingHero(false);
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-white/20 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/10"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>Set Semula Asal</span>
                      </button>
                    ) : (
                      <span />
                    )}
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingHero(false)}
                        className="rounded-lg border border-white/20 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/10"
                      >
                        Batal
                      </button>
                      <button
                        type="submit"
                        className="inline-flex items-center gap-1 rounded-lg bg-[#C89B2B] px-3.5 py-1.5 text-xs font-bold text-[#0B1930] hover:bg-[#E5C158]"
                      >
                        <Check className="h-3.5 w-3.5" />
                        <span>Simpan Identiti</span>
                      </button>
                    </div>
                  </div>
                </form>
              )}
            </div>

            {/* 4 Real SMACH Campus Photographs Strip */}
            <div className="grid grid-cols-2 gap-3 p-4 lg:grid-cols-4">
              {SCHOOL_CAMPUS_PHOTOS.map((photo, idx) => (
                <button
                  key={photo.src}
                  type="button"
                  onClick={() => setLightboxIdx(idx)}
                  className="group relative aspect-[4/3] overflow-hidden rounded-xl bg-slate-100 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F2547]"
                >
                  <img
                    src={photo.src}
                    alt={`${photo.title} — ${photo.subtitle}`}
                    style={{ objectPosition: photo.objectPosition }}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0B1930]/85 via-[#0B1930]/35 to-transparent px-3 pt-8 pb-2.5">
                    <div className="flex items-end justify-between gap-2">
                      <div className="min-w-0">
                        <div className="truncate text-xs font-bold text-white">{photo.title}</div>
                        <div className="truncate text-[11px] text-slate-200/90">
                          {photo.subtitle}
                        </div>
                      </div>
                      <Expand className="h-3.5 w-3.5 shrink-0 text-[#E5C158] opacity-0 transition-opacity group-hover:opacity-100" />
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* SMACH Central Data Hub — Primary Database Banner */}
          <section className="rounded-xl border border-slate-200 bg-white px-5 py-4">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div className="flex min-w-0 items-center gap-3.5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0F2547] text-[#E5C158]">
                  <Database className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <h2 className="font-display text-sm font-bold text-slate-900">
                      SMACH Central Data Hub
                    </h2>
                    <span className="text-xs font-semibold text-[#C89B2B]">
                      Pangkalan Data Utama Dashboard
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-600 tabular-nums">
                    {hubSnapshot.totalRecords > 0
                      ? `${hubSnapshot.totalRecords.toLocaleString('ms-MY')} rekod daripada ${hubSnapshot.tables.length} helaian telah disegerak untuk rujukan & analitik segera.`
                      : 'Dipautkan sebagai hab pengkalan data berpusat untuk penyegerakan automatik maklumat pelbagai unit SMACH.'}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onNavigatePillar('data-hub', 'analitik')}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0F2547] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#163464] whitespace-nowrap"
                >
                  <span>Buka Analitik Data Hub</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#E5C158]" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigatePillar('data-hub', 'canva')}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#C89B2B]/40 bg-amber-50/70 px-3.5 text-xs font-semibold text-[#0F2547] transition-colors hover:bg-amber-100/70 whitespace-nowrap"
                >
                  <Layers className="h-3.5 w-3.5 text-[#C89B2B]" />
                  <span>Rujukan Canva 2026</span>
                </button>
                <a
                  href={hubConfig.endpointUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 transition-colors hover:border-[#0F2547] hover:text-[#0F2547] whitespace-nowrap"
                >
                  <span>Portal Asal</span>
                  <ExternalLink className="h-3.5 w-3.5 text-slate-500" />
                </a>
              </div>
            </div>
          </section>

          {/* Menu Utama Pengurusan (6 Clean Symmetrical Menu Buttons) */}
          <section>
            <div className="mb-3 flex items-baseline justify-between gap-2">
              <h2 className="font-display text-base font-bold text-slate-900">
                Menu Utama Pengurusan
              </h2>
              <span className="text-xs text-slate-500">Pilih bahagian untuk akses terus</span>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {mainMenuButtons.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={item.onClick}
                    className="group flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-4 text-left transition-colors hover:border-[#0F2547] hover:bg-slate-50/50"
                  >
                    <div className="flex min-w-0 items-center gap-3.5">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0F2547] text-[#E5C158] transition-colors group-hover:bg-[#163464]">
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-[11px] font-semibold text-[#C89B2B] tabular-nums">
                            {item.num}
                          </span>
                          <span className="truncate font-display text-sm font-bold text-slate-900 group-hover:text-[#0F2547]">
                            {item.title}
                          </span>
                        </div>
                        <p className="mt-0.5 truncate text-xs text-slate-500">{item.subtitle}</p>
                      </div>
                    </div>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#0F2547]" />
                  </button>
                );
              })}
            </div>
          </section>

          {/* Akses Pantas (8 Direct Shortcut Buttons) */}
          <section>
            <div className="mb-3 flex items-baseline justify-between gap-2">
              <h2 className="font-display text-base font-bold text-slate-900">Akses Pantas</h2>
              <span className="text-xs text-slate-500">Pintasan terus ke modul harian</span>
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
              {quickShortcutButtons.map((btn) => {
                const Icon = btn.icon;
                return (
                  <button
                    key={btn.id}
                    type="button"
                    onClick={btn.onClick}
                    className="group flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-left transition-colors hover:border-[#0F2547]"
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-[#0F2547] transition-colors group-hover:bg-[#0F2547] group-hover:text-[#E5C158]">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-xs font-bold text-slate-900 group-hover:text-[#0F2547]">
                        {btn.label}
                      </div>
                      <div className="mt-0.5 truncate text-[11px] text-slate-500">{btn.meta}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Campus Photo Lightbox Modal */}
          {lightboxIdx !== null && (
            <div className="fixed inset-0 z-50 flex items-center justify-center px-4 py-6">
              <div
                className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs"
                onClick={() => setLightboxIdx(null)}
                aria-hidden="true"
              />
              <div
                role="dialog"
                aria-modal="true"
                aria-label={SCHOOL_CAMPUS_PHOTOS[lightboxIdx].title}
                className="relative z-10 flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
              >
                <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
                  <div>
                    <h3 className="font-display text-sm font-bold text-slate-900">
                      {SCHOOL_CAMPUS_PHOTOS[lightboxIdx].title}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {SCHOOL_CAMPUS_PHOTOS[lightboxIdx].subtitle} · Foto {lightboxIdx + 1} /{' '}
                      {SCHOOL_CAMPUS_PHOTOS.length}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxIdx(
                          (lightboxIdx - 1 + SCHOOL_CAMPUS_PHOTOS.length) %
                            SCHOOL_CAMPUS_PHOTOS.length
                        )
                      }
                      className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:border-[#0F2547] hover:text-[#0F2547]"
                      aria-label="Foto sebelumnya"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxIdx((lightboxIdx + 1) % SCHOOL_CAMPUS_PHOTOS.length)
                      }
                      className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:border-[#0F2547] hover:text-[#0F2547]"
                      aria-label="Foto seterusnya"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setLightboxIdx(null)}
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                      aria-label="Tutup paparan foto"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <div className="overflow-auto bg-slate-950/90 p-4">
                  <img
                    src={SCHOOL_CAMPUS_PHOTOS[lightboxIdx].src}
                    alt={SCHOOL_CAMPUS_PHOTOS[lightboxIdx].title}
                    className="mx-auto max-h-[75vh] w-auto rounded-lg object-contain"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {currentTab === 'exco' && (
        <div className="space-y-6">
          {/* Jalur Informasi Bergerak */}
          <InfoTicker />

          {/* Kotak Makluman Program Terdekat (Mingguan) & WhatsApp Admin */}
          <WeeklyProgramNotice onOpenTakwim={() => onChangeSubTab('takwim')} />

          {/* EXCO + Principal Greeting */}
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
            {/* Barisan EXCO */}
            <div className="rounded-xl border border-slate-200 bg-white xl:col-span-5">
              <div className="flex items-start justify-between gap-2 border-b border-slate-200 px-5 py-4">
                <div>
                  <h2 className="font-display text-base font-bold text-slate-900">
                    Barisan EXCO Pengurusan Sekolah {identity.year}
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Klik nama pentadbir untuk melihat maklumat dan tugas penuh
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setExcoDraft(excoList.map((e) => ({ ...e })));
                    setEditingExco((p) => !p);
                  }}
                  className="no-print inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-[#0F2547] hover:text-[#0F2547]"
                >
                  <Pencil className="h-3 w-3 text-[#C89B2B]" />
                  <span>{editingExco ? 'Batal' : 'Edit'}</span>
                </button>
              </div>

              {editingExco ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setExcoList(
                      excoDraft.filter((r) => r.name.trim() || r.role.trim())
                    );
                    setEditingExco(false);
                  }}
                  className="no-print space-y-3 p-4"
                >
                  <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
                    {excoDraft.map((row, idx) => (
                      <div
                        key={idx}
                        className="space-y-1.5 rounded-lg border border-slate-200 bg-slate-50 p-2.5"
                      >
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={row.role}
                            onChange={(e) =>
                              setExcoDraft((prev) =>
                                prev.map((r, i) =>
                                  i === idx ? { ...r, role: e.target.value } : r
                                )
                              )
                            }
                            placeholder="Jawatan (cth: Pengetua)"
                            className="h-7 flex-1 rounded-md border border-slate-300 bg-white px-2 text-xs font-semibold text-slate-900"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setExcoDraft((prev) => prev.filter((_, i) => i !== idx))
                            }
                            className="rounded-md p-1 text-slate-400 hover:text-red-600"
                            title="Buang ahli EXCO"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <input
                          type="text"
                          value={row.name}
                          onChange={(e) =>
                            setExcoDraft((prev) =>
                              prev.map((r, i) =>
                                i === idx ? { ...r, name: e.target.value } : r
                              )
                            )
                          }
                          placeholder="Nama Pentadbir"
                          className="h-7 w-full rounded-md border border-slate-300 bg-white px-2 text-xs text-slate-900"
                        />
                        <input
                          type="text"
                          value={row.note}
                          onChange={(e) =>
                            setExcoDraft((prev) =>
                              prev.map((r, i) =>
                                i === idx ? { ...r, note: e.target.value } : r
                              )
                            )
                          }
                          placeholder="Catatan / Peranan EXCO"
                          className="h-7 w-full rounded-md border border-slate-300 bg-white px-2 text-xs text-slate-700"
                        />
                      </div>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setExcoDraft((prev) => [...prev, { role: '', name: '', note: '' }])
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-[#0F2547] hover:bg-slate-50"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Tambah Ahli EXCO</span>
                  </button>
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                    {isExcoCustom ? (
                      <button
                        type="button"
                        onClick={() => {
                          resetExco();
                          setEditingExco(false);
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                      >
                        <RotateCcw className="h-3 w-3" />
                        <span>Asal</span>
                      </button>
                    ) : (
                      <span />
                    )}
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingExco(false)}
                        className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-700"
                      >
                        Batal
                      </button>
                      <button
                        type="submit"
                        className="rounded-lg bg-[#0F2547] px-3 py-1 text-xs font-semibold text-white hover:bg-[#163464]"
                      >
                        Simpan
                      </button>
                    </div>
                  </div>
                </form>
              ) : (
                <div className="divide-y divide-slate-100">
                  {excoList.map((member, idx) => {
                    const found = findStaffByText(member.name);
                    return (
                      <div
                        key={idx}
                        className="flex items-center justify-between gap-3 px-5 py-3"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-[#C89B2B] uppercase">
                            {member.role}
                          </div>
                          {found ? (
                            <button
                              type="button"
                              onClick={() => onSelectStaff(found)}
                              className="mt-0.5 text-left text-sm font-semibold text-slate-900 hover:text-[#0F2547] hover:underline"
                            >
                              {member.name}
                            </button>
                          ) : (
                            <div className="mt-0.5 text-sm font-semibold text-slate-900">
                              {member.name}
                            </div>
                          )}
                          <div className="mt-0.5 text-xs text-slate-500">{member.note}</div>
                        </div>
                        {found && (
                          <span className="shrink-0 font-mono text-xs text-slate-500 tabular-nums">
                            {found.gred}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Perutusan Pengetua */}
            <div className="rounded-xl border border-slate-200 bg-white p-6 xl:col-span-7">
              <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-4">
                <div>
                  <div className="text-xs font-semibold tracking-wider text-[#C89B2B] uppercase">
                    Perutusan Pengetua
                  </div>
                  <h2 className="font-display mt-1 text-lg font-bold text-slate-900">
                    {principal.greetingTitle}
                  </h2>
                  <div className="mt-1 text-xs font-medium text-slate-500">
                    {principal.name} · {principal.title}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setPrincipalDraft({
                      name: principal.name,
                      title: principal.title,
                      greetingTitle: principal.greetingTitle,
                      paragraphsText: principal.paragraphs.join('\n\n'),
                    });
                    setEditingPrincipal((p) => !p);
                  }}
                  className="no-print inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-[#0F2547] hover:text-[#0F2547]"
                >
                  <Pencil className="h-3 w-3 text-[#C89B2B]" />
                  <span>{editingPrincipal ? 'Batal' : 'Edit'}</span>
                </button>
              </div>

              {editingPrincipal ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setPrincipal({
                      name: principalDraft.name.trim() || principal.name,
                      title: principalDraft.title.trim() || principal.title,
                      greetingTitle:
                        principalDraft.greetingTitle.trim() || principal.greetingTitle,
                      paragraphs: principalDraft.paragraphsText
                        .split(/\n{2,}/)
                        .map((p) => p.trim())
                        .filter(Boolean),
                    });
                    setEditingPrincipal(false);
                  }}
                  className="no-print mt-4 space-y-3"
                >
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-semibold text-slate-600 uppercase">
                        Tajuk Perutusan
                      </label>
                      <input
                        type="text"
                        value={principalDraft.greetingTitle}
                        onChange={(e) =>
                          setPrincipalDraft({ ...principalDraft, greetingTitle: e.target.value })
                        }
                        className="mt-1 h-8 w-full rounded-lg border border-slate-300 px-2.5 text-xs font-semibold text-slate-900"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 uppercase">
                        Nama Pengetua
                      </label>
                      <input
                        type="text"
                        value={principalDraft.name}
                        onChange={(e) =>
                          setPrincipalDraft({ ...principalDraft, name: e.target.value })
                        }
                        className="mt-1 h-8 w-full rounded-lg border border-slate-300 px-2.5 text-xs text-slate-900"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 uppercase">
                        Jawatan
                      </label>
                      <input
                        type="text"
                        value={principalDraft.title}
                        onChange={(e) =>
                          setPrincipalDraft({ ...principalDraft, title: e.target.value })
                        }
                        className="mt-1 h-8 w-full rounded-lg border border-slate-300 px-2.5 text-xs text-slate-900"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 uppercase">
                      Teks Perutusan (asingkan perenggan dengan baris kosong)
                    </label>
                    <textarea
                      rows={9}
                      value={principalDraft.paragraphsText}
                      onChange={(e) =>
                        setPrincipalDraft({ ...principalDraft, paragraphsText: e.target.value })
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs leading-relaxed text-slate-900"
                    />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    {isPrincipalCustom ? (
                      <button
                        type="button"
                        onClick={() => {
                          resetPrincipal();
                          setEditingPrincipal(false);
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                      >
                        <RotateCcw className="h-3 w-3" />
                        <span>Set Semula Asal</span>
                      </button>
                    ) : (
                      <span />
                    )}
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingPrincipal(false)}
                        className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700"
                      >
                        Batal
                      </button>
                      <button
                        type="submit"
                        className="rounded-lg bg-[#0F2547] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#163464]"
                      >
                        Simpan Perutusan
                      </button>
                    </div>
                  </div>
                </form>
              ) : (
                <div className="mt-4 space-y-3 text-sm leading-relaxed text-slate-700">
                  {principal.paragraphs.map((p, idx) => (
                    <p key={idx}>{p}</p>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {currentTab === 'identiti' && (
        <div className="space-y-6">
          {/* Header bar if customized */}
          {isIdentityCustom && (
            <div className="no-print flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-2.5 text-xs text-amber-950">
              <span>Sebahagian maklumat identiti sekolah telah dikemaskini secara tempatan.</span>
              <button
                type="button"
                onClick={resetIdentity}
                className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-white px-2.5 py-1 font-semibold text-amber-900 hover:bg-amber-100"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Set Semula Semua Identiti</span>
              </button>
            </div>
          )}

          {/* Visi, Misi & Falsafah */}
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-display text-base font-bold text-slate-900">
                Visi, Misi & Falsafah Sekolah
              </h3>
              <button
                type="button"
                onClick={() => {
                  setVisiMisiDraft({
                    visiSekolah: identity.visiSekolah,
                    misiSekolah: identity.misiSekolah,
                    falsafahSekolah: identity.falsafahSekolah,
                  });
                  setEditingVisiMisi((p) => !p);
                }}
                className="no-print inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-[#0F2547]"
              >
                <Pencil className="h-3 w-3 text-[#C89B2B]" />
                <span>{editingVisiMisi ? 'Batal' : 'Edit'}</span>
              </button>
            </div>

            {editingVisiMisi ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setIdentity((prev) => ({
                    ...prev,
                    visiSekolah: visiMisiDraft.visiSekolah.trim() || prev.visiSekolah,
                    misiSekolah: visiMisiDraft.misiSekolah.trim() || prev.misiSekolah,
                    falsafahSekolah:
                      visiMisiDraft.falsafahSekolah.trim() || prev.falsafahSekolah,
                  }));
                  setEditingVisiMisi(false);
                }}
                className="no-print mt-4 space-y-3"
              >
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Visi Sekolah</label>
                  <input
                    type="text"
                    value={visiMisiDraft.visiSekolah}
                    onChange={(e) =>
                      setVisiMisiDraft({ ...visiMisiDraft, visiSekolah: e.target.value })
                    }
                    className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3 text-sm text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Misi Sekolah</label>
                  <textarea
                    rows={2}
                    value={visiMisiDraft.misiSekolah}
                    onChange={(e) =>
                      setVisiMisiDraft({ ...visiMisiDraft, misiSekolah: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Falsafah Sekolah
                  </label>
                  <textarea
                    rows={4}
                    value={visiMisiDraft.falsafahSekolah}
                    onChange={(e) =>
                      setVisiMisiDraft({ ...visiMisiDraft, falsafahSekolah: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingVisiMisi(false)}
                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="rounded-lg bg-[#0F2547] px-3.5 py-1.5 text-xs font-semibold text-white"
                  >
                    Simpan
                  </button>
                </div>
              </form>
            ) : (
              <div className="mt-4 grid grid-cols-1 gap-6 md:grid-cols-2">
                <div>
                  <div className="text-xs font-semibold tracking-wider text-[#C89B2B] uppercase">
                    Visi Sekolah
                  </div>
                  <p className="font-display mt-2 text-lg font-bold leading-snug text-[#0F2547]">
                    {identity.visiSekolah}
                  </p>
                  <div className="mt-5 text-xs font-semibold tracking-wider text-[#C89B2B] uppercase">
                    Misi Sekolah
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-slate-700">
                    {identity.misiSekolah}
                  </p>
                </div>
                <div>
                  <div className="text-xs font-semibold tracking-wider text-[#C89B2B] uppercase">
                    Falsafah Sekolah
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-slate-700">
                    {identity.falsafahSekolah}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* FPK, Falsafah & Misi SBP */}
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-display text-base font-bold text-slate-900">
                Falsafah Pendidikan Kebangsaan & SBP
              </h3>
              <button
                type="button"
                onClick={() => {
                  setFpkSbpDraft({
                    falsafahPendidikanKebangsaan: identity.falsafahPendidikanKebangsaan,
                    falsafahSBP: identity.falsafahSBP,
                    misiSBP: identity.misiSBP,
                  });
                  setEditingFpkSbp((p) => !p);
                }}
                className="no-print inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-[#0F2547]"
              >
                <Pencil className="h-3 w-3 text-[#C89B2B]" />
                <span>{editingFpkSbp ? 'Batal' : 'Edit'}</span>
              </button>
            </div>
            {editingFpkSbp ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setIdentity((prev) => ({
                    ...prev,
                    falsafahPendidikanKebangsaan:
                      fpkSbpDraft.falsafahPendidikanKebangsaan.trim() ||
                      prev.falsafahPendidikanKebangsaan,
                    falsafahSBP: fpkSbpDraft.falsafahSBP.trim() || prev.falsafahSBP,
                    misiSBP: fpkSbpDraft.misiSBP.trim() || prev.misiSBP,
                  }));
                  setEditingFpkSbp(false);
                }}
                className="no-print mt-4 space-y-3"
              >
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Falsafah Pendidikan Kebangsaan
                  </label>
                  <textarea
                    rows={3}
                    value={fpkSbpDraft.falsafahPendidikanKebangsaan}
                    onChange={(e) =>
                      setFpkSbpDraft({
                        ...fpkSbpDraft,
                        falsafahPendidikanKebangsaan: e.target.value,
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Falsafah SBP
                  </label>
                  <textarea
                    rows={3}
                    value={fpkSbpDraft.falsafahSBP}
                    onChange={(e) =>
                      setFpkSbpDraft({ ...fpkSbpDraft, falsafahSBP: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Misi SBP</label>
                  <textarea
                    rows={3}
                    value={fpkSbpDraft.misiSBP}
                    onChange={(e) =>
                      setFpkSbpDraft({ ...fpkSbpDraft, misiSBP: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingFpkSbp(false)}
                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="rounded-lg bg-[#0F2547] px-3.5 py-1.5 text-xs font-semibold text-white"
                  >
                    Simpan
                  </button>
                </div>
              </form>
            ) : (
              <div className="mt-4 grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div>
                  <h4 className="text-xs font-semibold text-[#C89B2B] uppercase">
                    Falsafah Pendidikan Kebangsaan
                  </h4>
                  <p className="mt-2 text-sm leading-relaxed text-slate-700">
                    {identity.falsafahPendidikanKebangsaan}
                  </p>
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-[#C89B2B] uppercase">
                    Falsafah & Misi Sekolah Berasrama Penuh (SBP)
                  </h4>
                  <p className="mt-2 text-sm leading-relaxed text-slate-700">
                    {identity.falsafahSBP}
                  </p>
                  <p className="mt-3 border-t border-slate-100 pt-3 text-sm leading-relaxed text-slate-700">
                    {identity.misiSBP}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* #mentalitiJUARA & HEMAT */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-base font-bold text-slate-900">
                  Konsep {identity.hashtag} & Nilai Teras SBP
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setJuaraDraft({
                      hashtag: identity.hashtag,
                      mentalitiJuara: identity.mentalitiJuara.map((m) => ({ ...m })),
                      nilaiTerasText: identity.nilaiTerasSBP.join('\n'),
                    });
                    setEditingJuara((p) => !p);
                  }}
                  className="no-print inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-[#0F2547]"
                >
                  <Pencil className="h-3 w-3 text-[#C89B2B]" />
                  <span>{editingJuara ? 'Batal' : 'Edit'}</span>
                </button>
              </div>
              {editingJuara ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setIdentity((prev) => ({
                      ...prev,
                      hashtag: juaraDraft.hashtag.trim() || prev.hashtag,
                      mentalitiJuara: juaraDraft.mentalitiJuara.filter(
                        (m) => m.huruf.trim() || m.maksud.trim()
                      ),
                      nilaiTerasSBP: juaraDraft.nilaiTerasText
                        .split('\n')
                        .map((s) => s.trim())
                        .filter(Boolean),
                    }));
                    setEditingJuara(false);
                  }}
                  className="no-print mt-4 space-y-3"
                >
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">Hashtag</label>
                    <input
                      type="text"
                      value={juaraDraft.hashtag}
                      onChange={(e) =>
                        setJuaraDraft({ ...juaraDraft, hashtag: e.target.value })
                      }
                      className="mt-1 h-8 w-full rounded-lg border border-slate-300 px-2.5 text-xs"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-slate-700">
                      Akronim JUARA
                    </label>
                    {juaraDraft.mentalitiJuara.map((item, idx) => (
                      <div key={idx} className="flex gap-2">
                        <input
                          type="text"
                          value={item.huruf}
                          onChange={(e) =>
                            setJuaraDraft((prev) => ({
                              ...prev,
                              mentalitiJuara: prev.mentalitiJuara.map((m, i) =>
                                i === idx ? { ...m, huruf: e.target.value } : m
                              ),
                            }))
                          }
                          className="h-8 w-12 rounded-lg border border-slate-300 px-2 text-center text-xs font-bold"
                        />
                        <input
                          type="text"
                          value={item.maksud}
                          onChange={(e) =>
                            setJuaraDraft((prev) => ({
                              ...prev,
                              mentalitiJuara: prev.mentalitiJuara.map((m, i) =>
                                i === idx ? { ...m, maksud: e.target.value } : m
                              ),
                            }))
                          }
                          className="h-8 flex-1 rounded-lg border border-slate-300 px-2.5 text-xs"
                        />
                      </div>
                    ))}
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Nilai Teras SBP (satu setiap baris)
                    </label>
                    <textarea
                      rows={4}
                      value={juaraDraft.nilaiTerasText}
                      onChange={(e) =>
                        setJuaraDraft({ ...juaraDraft, nilaiTerasText: e.target.value })
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingJuara(false)}
                      className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className="rounded-lg bg-[#0F2547] px-3.5 py-1.5 text-xs font-semibold text-white"
                    >
                      Simpan
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  <div className="mt-4 space-y-2.5">
                    {identity.mentalitiJuara.map((item, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-3 rounded-lg bg-slate-50 px-3.5 py-2.5"
                      >
                        <span className="font-display flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#0F2547] text-sm font-bold text-[#E5C158]">
                          {item.huruf}
                        </span>
                        <span className="text-sm font-semibold text-slate-800">{item.maksud}</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-5 border-t border-slate-100 pt-4">
                    <div className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                      {identity.nilaiTerasSBP.length} Nilai Teras SBP
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {identity.nilaiTerasSBP.map((v, i) => (
                        <span
                          key={i}
                          className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-800"
                        >
                          {v}
                        </span>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-base font-bold text-slate-900">
                  Nilai Penjawat Awam (H.E.M.A.T)
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setHematDraft(identity.nilaiPenjawatAwam.map((n) => ({ ...n })));
                    setEditingHemat((p) => !p);
                  }}
                  className="no-print inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-[#0F2547]"
                >
                  <Pencil className="h-3 w-3 text-[#C89B2B]" />
                  <span>{editingHemat ? 'Batal' : 'Edit'}</span>
                </button>
              </div>
              {editingHemat ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setIdentity((prev) => ({ ...prev, nilaiPenjawatAwam: hematDraft }));
                    setEditingHemat(false);
                  }}
                  className="no-print mt-4 space-y-3"
                >
                  {hematDraft.map((n, idx) => (
                    <div
                      key={idx}
                      className="space-y-1.5 rounded-lg border border-slate-200 bg-slate-50 p-3"
                    >
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={n.kod}
                          onChange={(e) =>
                            setHematDraft((prev) =>
                              prev.map((row, i) =>
                                i === idx ? { ...row, kod: e.target.value } : row
                              )
                            )
                          }
                          className="h-8 w-12 rounded-md border border-slate-300 bg-white px-2 text-center text-xs font-bold"
                        />
                        <input
                          type="text"
                          value={n.tajuk}
                          onChange={(e) =>
                            setHematDraft((prev) =>
                              prev.map((row, i) =>
                                i === idx ? { ...row, tajuk: e.target.value } : row
                              )
                            )
                          }
                          className="h-8 flex-1 rounded-md border border-slate-300 bg-white px-2.5 text-xs font-semibold"
                        />
                      </div>
                      <textarea
                        rows={2}
                        value={n.huraian}
                        onChange={(e) =>
                          setHematDraft((prev) =>
                            prev.map((row, i) =>
                              i === idx ? { ...row, huraian: e.target.value } : row
                            )
                          )
                        }
                        className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                      />
                    </div>
                  ))}
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingHemat(false)}
                      className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className="rounded-lg bg-[#0F2547] px-3.5 py-1.5 text-xs font-semibold text-white"
                    >
                      Simpan
                    </button>
                  </div>
                </form>
              ) : (
                <div className="mt-4 divide-y divide-slate-100">
                  {identity.nilaiPenjawatAwam.map((n, i) => (
                    <div key={i} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
                      <span className="font-display flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#C89B2B]/15 text-sm font-bold text-[#0F2547]">
                        {n.kod}
                      </span>
                      <div>
                        <div className="text-sm font-bold text-slate-900">{n.tajuk}</div>
                        <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                          {n.huraian}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Piagam Pelanggan & Budaya Kerja */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-white p-6">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-base font-bold text-slate-900">
                  Piagam Pelanggan ({identity.piagamPelanggan.length} Perkara)
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setPiagamDraftText(identity.piagamPelanggan.join('\n'));
                    setEditingPiagam((p) => !p);
                  }}
                  className="no-print inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-[#0F2547]"
                >
                  <Pencil className="h-3 w-3 text-[#C89B2B]" />
                  <span>{editingPiagam ? 'Batal' : 'Edit'}</span>
                </button>
              </div>
              {editingPiagam ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setIdentity((prev) => ({
                      ...prev,
                      piagamPelanggan: piagamDraftText
                        .split('\n')
                        .map((s) => s.trim())
                        .filter(Boolean),
                    }));
                    setEditingPiagam(false);
                  }}
                  className="no-print mt-4 space-y-3"
                >
                  <textarea
                    rows={10}
                    value={piagamDraftText}
                    onChange={(e) => setPiagamDraftText(e.target.value)}
                    placeholder="Satu perkara setiap baris"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs leading-relaxed text-slate-900"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingPiagam(false)}
                      className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className="rounded-lg bg-[#0F2547] px-3.5 py-1.5 text-xs font-semibold text-white"
                    >
                      Simpan
                    </button>
                  </div>
                </form>
              ) : (
                <ul className="mt-4 space-y-2.5">
                  {identity.piagamPelanggan.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-700">
                      <span className="mt-0.5 font-mono text-xs font-semibold text-[#C89B2B] tabular-nums">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-base font-bold text-slate-900">
                  Budaya Kerja Sekolah & Etika Kerja Islam
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setBudayaDraft({
                      budayaText: identity.budayaKerjaSekolah.join('\n'),
                      etikaText: identity.etikaKerjaIslam.join('\n'),
                    });
                    setEditingBudaya((p) => !p);
                  }}
                  className="no-print inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-[#0F2547]"
                >
                  <Pencil className="h-3 w-3 text-[#C89B2B]" />
                  <span>{editingBudaya ? 'Batal' : 'Edit'}</span>
                </button>
              </div>
              {editingBudaya ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setIdentity((prev) => ({
                      ...prev,
                      budayaKerjaSekolah: budayaDraft.budayaText
                        .split('\n')
                        .map((s) => s.trim())
                        .filter(Boolean),
                      etikaKerjaIslam: budayaDraft.etikaText
                        .split('\n')
                        .map((s) => s.trim())
                        .filter(Boolean),
                    }));
                    setEditingBudaya(false);
                  }}
                  className="no-print mt-4 space-y-3"
                >
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Budaya Kerja Sekolah (satu perkara setiap baris)
                    </label>
                    <textarea
                      rows={6}
                      value={budayaDraft.budayaText}
                      onChange={(e) =>
                        setBudayaDraft({ ...budayaDraft, budayaText: e.target.value })
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Etika Kerja Islam (satu perkara setiap baris)
                    </label>
                    <textarea
                      rows={4}
                      value={budayaDraft.etikaText}
                      onChange={(e) =>
                        setBudayaDraft({ ...budayaDraft, etikaText: e.target.value })
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingBudaya(false)}
                      className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className="rounded-lg bg-[#0F2547] px-3.5 py-1.5 text-xs font-semibold text-white"
                    >
                      Simpan
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  <ul className="mt-4 space-y-2.5">
                    {identity.budayaKerjaSekolah.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-700">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0F2547]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-5 border-t border-slate-100 pt-4">
                    <div className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                      Etika Kerja Islam
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
                      {identity.etikaKerjaIslam.join(' · ')}
                    </p>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Makna Logo & Lagu Sekolah */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-base font-bold text-slate-900">
                  Pengertian Warna & Simbol Lencana Sekolah
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setLogoMaknaDraft({
                      warna: identity.maknaLogo.warna.map((w) => ({ ...w })),
                      objek: identity.maknaLogo.objek.map((o) => ({ ...o })),
                    });
                    setEditingLogoMakna((p) => !p);
                  }}
                  className="no-print inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-[#0F2547]"
                >
                  <Pencil className="h-3 w-3 text-[#C89B2B]" />
                  <span>{editingLogoMakna ? 'Batal' : 'Edit'}</span>
                </button>
              </div>
              {editingLogoMakna ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setIdentity((prev) => ({
                      ...prev,
                      maknaLogo: {
                        warna: logoMaknaDraft.warna.filter((w) => w.item.trim()),
                        objek: logoMaknaDraft.objek.filter((o) => o.item.trim()),
                      },
                    }));
                    setEditingLogoMakna(false);
                  }}
                  className="no-print mt-4 space-y-3"
                >
                  <div className="space-y-1.5">
                    <div className="text-xs font-semibold text-slate-700">Warna</div>
                    {logoMaknaDraft.warna.map((w, i) => (
                      <div key={i} className="flex gap-2">
                        <input
                          type="text"
                          value={w.item}
                          onChange={(e) =>
                            setLogoMaknaDraft((prev) => ({
                              ...prev,
                              warna: prev.warna.map((row, idx) =>
                                idx === i ? { ...row, item: e.target.value } : row
                              ),
                            }))
                          }
                          className="h-7 w-20 rounded-md border border-slate-300 px-2 text-xs font-semibold"
                        />
                        <input
                          type="text"
                          value={w.makna}
                          onChange={(e) =>
                            setLogoMaknaDraft((prev) => ({
                              ...prev,
                              warna: prev.warna.map((row, idx) =>
                                idx === i ? { ...row, makna: e.target.value } : row
                              ),
                            }))
                          }
                          className="h-7 flex-1 rounded-md border border-slate-300 px-2 text-xs"
                        />
                      </div>
                    ))}
                  </div>
                  <div className="space-y-1.5">
                    <div className="text-xs font-semibold text-slate-700">Objek</div>
                    {logoMaknaDraft.objek.map((o, i) => (
                      <div key={i} className="flex gap-2">
                        <input
                          type="text"
                          value={o.item}
                          onChange={(e) =>
                            setLogoMaknaDraft((prev) => ({
                              ...prev,
                              objek: prev.objek.map((row, idx) =>
                                idx === i ? { ...row, item: e.target.value } : row
                              ),
                            }))
                          }
                          className="h-7 w-28 rounded-md border border-slate-300 px-2 text-xs font-semibold"
                        />
                        <input
                          type="text"
                          value={o.makna}
                          onChange={(e) =>
                            setLogoMaknaDraft((prev) => ({
                              ...prev,
                              objek: prev.objek.map((row, idx) =>
                                idx === i ? { ...row, makna: e.target.value } : row
                              ),
                            }))
                          }
                          className="h-7 flex-1 rounded-md border border-slate-300 px-2 text-xs"
                        />
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingLogoMakna(false)}
                      className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className="rounded-lg bg-[#0F2547] px-3.5 py-1.5 text-xs font-semibold text-white"
                    >
                      Simpan
                    </button>
                  </div>
                </form>
              ) : (
                <div className="mt-4 space-y-4">
                  <div>
                    <div className="text-xs font-semibold text-slate-500 uppercase">Warna</div>
                    <dl className="mt-2 space-y-1.5 text-xs">
                      {identity.maknaLogo.warna.map((w, i) => (
                        <div key={i} className="flex gap-2">
                          <dt className="w-16 shrink-0 font-semibold text-slate-900">{w.item}</dt>
                          <dd className="text-slate-600">{w.makna}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                  <div className="border-t border-slate-100 pt-3">
                    <div className="text-xs font-semibold text-slate-500 uppercase">Objek</div>
                    <dl className="mt-2 space-y-1.5 text-xs">
                      {identity.maknaLogo.objek.map((o, i) => (
                        <div key={i} className="flex gap-2">
                          <dt className="w-28 shrink-0 font-semibold text-slate-900">{o.item}</dt>
                          <dd className="text-slate-600">{o.makna}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                </div>
              )}
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Music className="h-4 w-4 text-[#C89B2B]" />
                  <h3 className="font-display text-base font-bold text-slate-900">Lagu Sekolah</h3>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setLaguDraft(
                      identity.laguSekolah.map((l) => ({
                        tajuk: l.tajuk,
                        lirikText: l.rangkap.map((b) => b.join('\n')).join('\n\n'),
                      }))
                    );
                    setEditingLagu((p) => !p);
                  }}
                  className="no-print inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-[#0F2547]"
                >
                  <Pencil className="h-3 w-3 text-[#C89B2B]" />
                  <span>{editingLagu ? 'Batal' : 'Edit'}</span>
                </button>
              </div>
              {editingLagu ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setIdentity((prev) => ({
                      ...prev,
                      laguSekolah: laguDraft.map((l) => ({
                        tajuk: l.tajuk.trim() || 'Lagu Sekolah',
                        rangkap: l.lirikText
                          .split(/\n{2,}/)
                          .map((bait) =>
                            bait
                              .split('\n')
                              .map((b) => b.trim())
                              .filter(Boolean)
                          )
                          .filter((bait) => bait.length > 0),
                      })),
                    }));
                    setEditingLagu(false);
                  }}
                  className="no-print mt-4 space-y-4"
                >
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {laguDraft.map((lagu, i) => (
                      <div key={i} className="space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-3">
                        <input
                          type="text"
                          value={lagu.tajuk}
                          onChange={(e) =>
                            setLaguDraft((prev) =>
                              prev.map((row, idx) =>
                                idx === i ? { ...row, tajuk: e.target.value } : row
                              )
                            )
                          }
                          className="h-8 w-full rounded-md border border-slate-300 bg-white px-2.5 text-xs font-bold"
                        />
                        <textarea
                          rows={10}
                          value={lagu.lirikText}
                          onChange={(e) =>
                            setLaguDraft((prev) =>
                              prev.map((row, idx) =>
                                idx === i ? { ...row, lirikText: e.target.value } : row
                              )
                            )
                          }
                          className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                        />
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingLagu(false)}
                      className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className="rounded-lg bg-[#0F2547] px-3.5 py-1.5 text-xs font-semibold text-white"
                    >
                      Simpan Lagu
                    </button>
                  </div>
                </form>
              ) : (
                <div className="mt-4 grid grid-cols-1 gap-6 md:grid-cols-2">
                  {identity.laguSekolah.map((lagu, i) => (
                    <div key={i} className="rounded-lg bg-slate-50 p-4">
                      <div className="font-display text-sm font-bold text-[#0F2547]">
                        {lagu.tajuk}
                      </div>
                      <div className="mt-3 space-y-3 text-xs leading-relaxed text-slate-700">
                        {lagu.rangkap.map((bait, rIdx) => (
                          <div key={rIdx}>
                            {bait.map((baris, bIdx) => (
                              <div key={bIdx}>{baris}</div>
                            ))}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {currentTab === 'direktori' && (
        <div className="space-y-6">
          {/* Canva 2027 Official Staff Reference Strip */}
          <div className="no-print overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="flex flex-col gap-3 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <div className="text-[11px] font-semibold tracking-wider text-[#C89B2B] uppercase">
                  Rujukan Utama Maklumat Guru 2027 (Canva)
                </div>
                <div className="mt-0.5 text-sm font-bold text-[#0F2547]">
                  MAKLUMAT GURU SMACH 2027 · {guruList.length} Guru Diselaraskan
                </div>
                <div className="mt-0.5 truncate font-mono text-[11px] text-slate-500">
                  {SCHOOL_INFO.staffCanvaRefUrl}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowStaffCanvaPreview((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-[#0F2547] transition-colors hover:border-[#0F2547] hover:bg-white whitespace-nowrap"
                >
                  <Eye className="h-3.5 w-3.5 text-[#C89B2B]" />
                  <span>{showStaffCanvaPreview ? 'Tutup Pratonton' : 'Pratonton Canva'}</span>
                </button>
                <a
                  href={SCHOOL_INFO.staffCanvaRefUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F2547] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#163464] whitespace-nowrap"
                >
                  <span>Buka Canva</span>
                  <ExternalLink className="h-3.5 w-3.5 text-[#E5C158]" />
                </a>
              </div>
            </div>
            {showStaffCanvaPreview && (
              <div className="border-t border-slate-200 bg-slate-100">
                <iframe
                  src={SCHOOL_INFO.staffCanvaEmbedUrl}
                  title="MAKLUMAT GURU SMACH 2027 (Canva)"
                  loading="lazy"
                  allowFullScreen
                  className="h-[68vh] min-h-[520px] w-full border-0 bg-white"
                />
              </div>
            )}
          </div>

          {/* Grade Summary Stats */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-sm font-bold text-slate-900">
                  Statistik Guru Mengikut Gred ({guruList.length} Orang)
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    if (editingStats === 'guru') {
                      setEditingStats(null);
                    } else {
                      setStatsDraft(statistikStaf.guru.map((r) => ({ ...r })));
                      setEditingStats('guru');
                    }
                  }}
                  className="no-print inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-1 text-[11px] font-semibold text-slate-700 hover:border-[#0F2547]"
                >
                  <Pencil className="h-3 w-3 text-[#C89B2B]" />
                  <span>{editingStats === 'guru' ? 'Batal' : 'Edit'}</span>
                </button>
              </div>
              {editingStats === 'guru' ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setStatistikStaf((prev) => ({
                      ...prev,
                      guru: statsDraft
                        .filter((r) => r.gred.trim())
                        .map((r) => ({ ...r, jumlah: r.lelaki + r.perempuan })),
                    }));
                    setEditingStats(null);
                  }}
                  className="no-print mt-3 space-y-2"
                >
                  {statsDraft.map((row, idx) => (
                    <div key={idx} className="grid grid-cols-12 items-center gap-2 text-xs">
                      <input
                        type="text"
                        value={row.gred}
                        onChange={(e) =>
                          setStatsDraft((prev) =>
                            prev.map((r, i) => (i === idx ? { ...r, gred: e.target.value } : r))
                          )
                        }
                        className="col-span-4 h-7 rounded-md border border-slate-300 px-2 font-mono"
                      />
                      <input
                        type="number"
                        min={0}
                        value={row.lelaki}
                        onChange={(e) =>
                          setStatsDraft((prev) =>
                            prev.map((r, i) =>
                              i === idx ? { ...r, lelaki: Number(e.target.value) || 0 } : r
                            )
                          )
                        }
                        className="col-span-3 h-7 rounded-md border border-slate-300 px-2 text-right font-mono"
                      />
                      <input
                        type="number"
                        min={0}
                        value={row.perempuan}
                        onChange={(e) =>
                          setStatsDraft((prev) =>
                            prev.map((r, i) =>
                              i === idx ? { ...r, perempuan: Number(e.target.value) || 0 } : r
                            )
                          )
                        }
                        className="col-span-3 h-7 rounded-md border border-slate-300 px-2 text-right font-mono"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setStatsDraft((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="col-span-2 flex justify-center text-slate-400 hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() =>
                        setStatsDraft((prev) => [
                          ...prev,
                          { gred: 'DG ', lelaki: 0, perempuan: 0, jumlah: 0 },
                        ])
                      }
                      className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-1 text-[11px] font-semibold text-[#0F2547]"
                    >
                      <Plus className="h-3 w-3" />
                      <span>Tambah Gred</span>
                    </button>
                    <div className="flex gap-1.5">
                      {isStatistikCustom && (
                        <button
                          type="button"
                          onClick={() => {
                            resetStatistikStaf();
                            setEditingStats(null);
                          }}
                          className="rounded-md border border-slate-200 px-2 py-1 text-[11px] font-semibold text-slate-600"
                        >
                          Asal
                        </button>
                      )}
                      <button
                        type="submit"
                        className="rounded-md bg-[#0F2547] px-3 py-1 text-[11px] font-semibold text-white"
                      >
                        Simpan
                      </button>
                    </div>
                  </div>
                </form>
              ) : (
                <div className="mt-3 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-200 text-slate-500 uppercase">
                      <tr>
                        <th className="py-2">Gred</th>
                        <th className="py-2 text-right">Lelaki</th>
                        <th className="py-2 text-right">Perempuan</th>
                        <th className="py-2 text-right">Jumlah</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 tabular-nums">
                      {statistikStaf.guru.map((row) => (
                        <tr key={row.gred}>
                          <td className="py-2 font-mono font-semibold text-slate-800">{row.gred}</td>
                          <td className="py-2 text-right text-slate-600">{row.lelaki}</td>
                          <td className="py-2 text-right text-slate-600">{row.perempuan}</td>
                          <td className="py-2 text-right font-semibold text-slate-900">
                            {row.jumlah}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-sm font-bold text-slate-900">
                  Statistik Anggota Kumpulan Pelaksana / AKP ({akpList.length} Orang)
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    if (editingStats === 'akp') {
                      setEditingStats(null);
                    } else {
                      setStatsDraft(statistikStaf.akp.map((r) => ({ ...r })));
                      setEditingStats('akp');
                    }
                  }}
                  className="no-print inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-1 text-[11px] font-semibold text-slate-700 hover:border-[#0F2547]"
                >
                  <Pencil className="h-3 w-3 text-[#C89B2B]" />
                  <span>{editingStats === 'akp' ? 'Batal' : 'Edit'}</span>
                </button>
              </div>
              {editingStats === 'akp' ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setStatistikStaf((prev) => ({
                      ...prev,
                      akp: statsDraft
                        .filter((r) => r.gred.trim())
                        .map((r) => ({ ...r, jumlah: r.lelaki + r.perempuan })),
                    }));
                    setEditingStats(null);
                  }}
                  className="no-print mt-3 space-y-2"
                >
                  {statsDraft.map((row, idx) => (
                    <div key={idx} className="grid grid-cols-12 items-center gap-2 text-xs">
                      <input
                        type="text"
                        value={row.gred}
                        onChange={(e) =>
                          setStatsDraft((prev) =>
                            prev.map((r, i) => (i === idx ? { ...r, gred: e.target.value } : r))
                          )
                        }
                        className="col-span-4 h-7 rounded-md border border-slate-300 px-2 font-mono"
                      />
                      <input
                        type="number"
                        min={0}
                        value={row.lelaki}
                        onChange={(e) =>
                          setStatsDraft((prev) =>
                            prev.map((r, i) =>
                              i === idx ? { ...r, lelaki: Number(e.target.value) || 0 } : r
                            )
                          )
                        }
                        className="col-span-3 h-7 rounded-md border border-slate-300 px-2 text-right font-mono"
                      />
                      <input
                        type="number"
                        min={0}
                        value={row.perempuan}
                        onChange={(e) =>
                          setStatsDraft((prev) =>
                            prev.map((r, i) =>
                              i === idx ? { ...r, perempuan: Number(e.target.value) || 0 } : r
                            )
                          )
                        }
                        className="col-span-3 h-7 rounded-md border border-slate-300 px-2 text-right font-mono"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setStatsDraft((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="col-span-2 flex justify-center text-slate-400 hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() =>
                        setStatsDraft((prev) => [
                          ...prev,
                          { gred: 'N ', lelaki: 0, perempuan: 0, jumlah: 0 },
                        ])
                      }
                      className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-1 text-[11px] font-semibold text-[#0F2547]"
                    >
                      <Plus className="h-3 w-3" />
                      <span>Tambah Gred</span>
                    </button>
                    <button
                      type="submit"
                      className="rounded-md bg-[#0F2547] px-3 py-1 text-[11px] font-semibold text-white"
                    >
                      Simpan
                    </button>
                  </div>
                </form>
              ) : (
                <div className="mt-3 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-200 text-slate-500 uppercase">
                      <tr>
                        <th className="py-2">Gred</th>
                        <th className="py-2 text-right">Lelaki</th>
                        <th className="py-2 text-right">Perempuan</th>
                        <th className="py-2 text-right">Jumlah</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 tabular-nums">
                      {statistikStaf.akp.map((row) => (
                        <tr key={row.gred}>
                          <td className="py-2 font-mono font-semibold text-slate-800">{row.gred}</td>
                          <td className="py-2 text-right text-slate-600">{row.lelaki}</td>
                          <td className="py-2 text-right text-slate-600">{row.perempuan}</td>
                          <td className="py-2 text-right font-semibold text-slate-900">
                            {row.jumlah}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          {/* Search & Directory Table */}
          <div className="rounded-xl border border-slate-200 bg-white">
            <div className="flex flex-col gap-3 border-b border-slate-200 p-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap items-center gap-1.5">
                {[
                  { id: 'semua', label: `Semua (${allStaff.length})` },
                  { id: 'guru', label: `Guru (${guruList.length})` },
                  { id: 'akp', label: `AKP (${akpList.length})` },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setStaffFilter(f.id as 'semua' | 'guru' | 'akp')}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                      staffFilter === f.id
                        ? 'bg-[#0F2547] text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="relative w-full sm:w-64">
                  <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={staffQuery}
                    onChange={(e) => setStaffQuery(e.target.value)}
                    placeholder="Cari nama, jawatan, gred..."
                    className="h-9 w-full rounded-lg border border-slate-200 bg-white pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F2547] focus:outline-none"
                  />
                </div>
                {(isGuruCustom || isAkpCustom) && (
                  <button
                    type="button"
                    onClick={() => {
                      resetGuruList();
                      resetAkpList();
                      setStaffFormMode(null);
                    }}
                    className="no-print inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Set Semula Asal</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={openAddStaffForm}
                  className="no-print inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0F2547] px-3.5 text-xs font-semibold text-white hover:bg-[#163464]"
                >
                  <Plus className="h-4 w-4 text-[#E5C158]" />
                  <span>Tambah Staf</span>
                </button>
              </div>
            </div>

            {staffFormMode && (
              <form
                onSubmit={handleSaveStaffForm}
                className="no-print border-b border-slate-200 bg-slate-50/80 p-5"
              >
                <div className="flex items-center justify-between pb-3">
                  <div className="text-xs font-bold text-[#0F2547] uppercase">
                    {staffFormMode === 'add' ? 'Tambah Staf Baharu' : 'Kemaskini Maklumat Staf'}
                  </div>
                  <button
                    type="button"
                    onClick={() => setStaffFormMode(null)}
                    className="rounded-md p-1 text-slate-400 hover:text-slate-700"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-semibold text-slate-600 uppercase">
                      Nama Penuh
                    </label>
                    <input
                      type="text"
                      value={staffDraft.nama}
                      onChange={(e) => setStaffDraft({ ...staffDraft, nama: e.target.value })}
                      required
                      className="mt-1 h-8 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-semibold text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 uppercase">
                      Kategori
                    </label>
                    <select
                      value={staffDraft.category}
                      onChange={(e) =>
                        setStaffDraft({
                          ...staffDraft,
                          category: e.target.value as 'guru' | 'akp',
                        })
                      }
                      className="mt-1 h-8 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-semibold text-slate-900"
                    >
                      <option value="guru">Guru</option>
                      <option value="akp">AKP</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 uppercase">
                      Gred
                    </label>
                    <input
                      type="text"
                      value={staffDraft.gred}
                      onChange={(e) => setStaffDraft({ ...staffDraft, gred: e.target.value })}
                      className="mt-1 h-8 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs text-slate-900"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-semibold text-slate-600 uppercase">
                      Jawatan
                    </label>
                    <input
                      type="text"
                      value={staffDraft.jawatan}
                      onChange={(e) =>
                        setStaffDraft({ ...staffDraft, jawatan: e.target.value })
                      }
                      className="mt-1 h-8 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 uppercase">
                      Angka Pejabat
                    </label>
                    <input
                      type="text"
                      value={staffDraft.angkaPejabat}
                      onChange={(e) =>
                        setStaffDraft({ ...staffDraft, angkaPejabat: e.target.value })
                      }
                      className="mt-1 h-8 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 uppercase">
                      No. Telefon
                    </label>
                    <input
                      type="text"
                      value={staffDraft.telefon}
                      onChange={(e) =>
                        setStaffDraft({ ...staffDraft, telefon: e.target.value })
                      }
                      className="mt-1 h-8 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs text-slate-900"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-semibold text-slate-600 uppercase">
                      E-mel Rasmi / Peribadi
                    </label>
                    <input
                      type="email"
                      value={staffDraft.emel ?? ''}
                      onChange={(e) => setStaffDraft({ ...staffDraft, emel: e.target.value })}
                      placeholder="cth: nama@moe-dl.edu.my"
                      className="mt-1 h-8 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs text-slate-900"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-semibold text-slate-600 uppercase">
                      Kelulusan Akademik & Ikhtisas
                    </label>
                    <input
                      type="text"
                      value={staffDraft.kelulusan ?? ''}
                      onChange={(e) =>
                        setStaffDraft({ ...staffDraft, kelulusan: e.target.value })
                      }
                      className="mt-1 h-8 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs text-slate-900"
                    />
                  </div>
                  <div className="sm:col-span-4">
                    <label className="block text-[11px] font-semibold text-slate-600 uppercase">
                      Alamat
                    </label>
                    <input
                      type="text"
                      value={staffDraft.alamat}
                      onChange={(e) => setStaffDraft({ ...staffDraft, alamat: e.target.value })}
                      className="mt-1 h-8 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs text-slate-900"
                    />
                  </div>
                </div>
                <div className="mt-3 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setStaffFormMode(null)}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="rounded-lg bg-[#0F2547] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#163464]"
                  >
                    {staffFormMode === 'add' ? 'Tambah Staf' : 'Simpan Perubahan'}
                  </button>
                </div>
              </form>
            )}

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold tracking-wider text-slate-500 uppercase">
                  <tr>
                    <th className="px-4 py-3">Bil</th>
                    <th className="px-4 py-3">Nama & Kelulusan</th>
                    <th className="px-4 py-3">Jawatan</th>
                    <th className="px-4 py-3">Angka Pejabat</th>
                    <th className="px-4 py-3">Telefon &amp; E-mel</th>
                    <th className="no-print px-4 py-3 text-right">Edit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredStaff.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-8 text-center text-sm text-slate-500">
                        Tiada staf sepadan dengan carian anda.
                      </td>
                    </tr>
                  ) : (
                    filteredStaff.map((s) => (
                      <tr
                        key={`${s.category}-${s.id}`}
                        onClick={() => onSelectStaff(s)}
                        className="cursor-pointer transition-colors hover:bg-slate-50"
                      >
                        <td className="px-4 py-3 font-mono text-xs text-slate-500 tabular-nums">
                          {s.category === 'guru' ? 'G' : 'A'}
                          {String(s.id).padStart(2, '0')}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2 font-semibold text-[#0F2547]">
                            <Users className="h-3.5 w-3.5 shrink-0 text-[#C89B2B]" />
                            <span>{s.nama}</span>
                          </div>
                          {s.kelulusan && (
                            <div className="mt-0.5 text-xs text-slate-500">{s.kelulusan}</div>
                          )}
                        </td>
                        <td className="px-4 py-3 text-xs font-medium text-slate-700">
                          {s.jawatan}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-slate-600 tabular-nums">
                          {s.angkaPejabat}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-slate-700 tabular-nums">
                          <div className="inline-flex items-center gap-1 whitespace-nowrap">
                            <Phone className="h-3 w-3 shrink-0 text-slate-400" />
                            <span>{s.telefon}</span>
                          </div>
                          {s.emel && (
                            <div className="mt-0.5 flex items-center gap-1 text-[11px] text-slate-500">
                              <Mail className="h-3 w-3 shrink-0 text-[#C89B2B]" />
                              <span className="max-w-[200px] truncate">{s.emel}</span>
                            </div>
                          )}
                        </td>
                        <td
                          className="no-print px-4 py-3 text-right whitespace-nowrap"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => openEditStaffForm(s)}
                              className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-slate-700 hover:border-[#0F2547] hover:text-[#0F2547]"
                              title={`Edit ${s.nama}`}
                            >
                              <Pencil className="h-3 w-3 text-[#C89B2B]" />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteStaff(s)}
                              className="rounded-md p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                              title={`Padam ${s.nama}`}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {currentTab === 'takwim' && <TakwimView includeSchoolTerms={true} />}

      {currentTab === 'lokasi' && <SchoolLocationView />}
    </div>
  );
};
