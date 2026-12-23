import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ArrowRight,
  BarChart3,
  BookOpen,
  Brain,
  CalendarClock,
  Check,
  CheckCircle2,
  FolderOpen,
  GraduationCap,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  Table2,
  Trash2,
  TrendingDown,
  TrendingUp,
  UserCheck,
  Wallet,
  X,
} from 'lucide-react';
import { SCHOOL_INFO } from '../data/schoolInfo';
import { KURIKULUM_COMMITTEES, PANITIA_BY_BIDANG } from '../data/kurikulumData';
import { GURU_KELAS_LIST, TUGAS_GURU_KELAS } from '../data/staffData';
import { ClassTeacher, StaffMember } from '../data/types';
import { useEditableSlice } from '../utils/editableDataStore';
import { findStaffByText } from '../utils/staffLookup';
import { CommitteeViewer } from './CommitteeViewer';
import { JadualSubView, JadualWaktuView } from './JadualWaktuView';
import { PanitiaFilesView, PanitiaSubView } from './PanitiaFilesView';
import { PbsPbdView, PbsSubView } from './PbsPbdView';
import { PcgPanitiaDashboard } from './PcgPanitiaDashboard';
import { PenjaminanMutuDashboard } from './PenjaminanMutuDashboard';
import {
  PentaksiranPeperiksaanView,
  PentaksiranSubView,
} from './PentaksiranPeperiksaanView';
import { TakwimView } from './TakwimView';

type KurikulumTab =
  | 'penjaminan-mutu'
  | 'fokus'
  | 'jawatankuasa'
  | 'pbs-pbd'
  | 'pentaksiran'
  | 'panitia'
  | 'fail-panitia'
  | 'jadual-waktu'
  | 'guru-kelas'
  | 'takwim';

interface KurikulumSectionProps {
  activeSubTab: string;
  onChangeSubTab: (tab: string) => void;
  onSelectStaff: (staff: StaffMember) => void;
}

const DEFAULT_FOKUS_KURIKULUM = SCHOOL_INFO.fokusKurikulum;

export const KurikulumSection: React.FC<KurikulumSectionProps> = ({
  activeSubTab,
  onChangeSubTab,
  onSelectStaff,
}) => {
  const [fokusList, setFokusList, resetFokus, isFokusCustom] = useEditableSlice(
    'fokus_kurikulum',
    DEFAULT_FOKUS_KURIKULUM
  );
  const [liveCommittees] = useEditableSlice('committees_kurikulum', KURIKULUM_COMMITTEES);
  const [panitiaBidang, setPanitiaBidang, resetPanitiaBidang, isPanitiaCustom] =
    useEditableSlice('panitia_bidang', PANITIA_BY_BIDANG);
  const [guruKelasList, setGuruKelasList, resetGuruKelas, isGuruKelasCustom] =
    useEditableSlice('guru_kelas', GURU_KELAS_LIST);
  const [tugasGuruKelas, setTugasGuruKelas, resetTugasGuruKelas, isTugasCustom] =
    useEditableSlice('tugas_guru_kelas', TUGAS_GURU_KELAS);

  const totalPanitia = useMemo(
    () => panitiaBidang.reduce((sum, b) => sum + b.panitiaList.length, 0),
    [panitiaBidang]
  );

  const SUB_TABS: { id: KurikulumTab; label: string }[] = [
    { id: 'penjaminan-mutu', label: 'Dashboard Penjaminan Mutu PBS (V3)' },
    { id: 'fokus', label: `Fokus Kurikulum (${fokusList.length})` },
    { id: 'jawatankuasa', label: `Majlis & Jawatankuasa (${liveCommittees.length})` },
    { id: 'pbs-pbd', label: 'PBS / PBD (SEGAK & Psikometrik)' },
    { id: 'pentaksiran', label: 'Unit Pentaksiran & Peperiksaan' },
    { id: 'panitia', label: `Panitia 4 Bidang (${totalPanitia})` },
    { id: 'fail-panitia', label: 'Fail Panitia' },
    { id: 'jadual-waktu', label: 'Jadual Waktu & Induk' },
    { id: 'guru-kelas', label: `Guru Kelas 2027 (${guruKelasList.length} Kelas)` },
    { id: 'takwim', label: 'Takwim Kurikulum' },
  ];

  const [pentaksiranSubView, setPentaksiranSubView] =
    useState<PentaksiranSubView>('infografik');
  const [panitiaSubView, setPanitiaSubView] = useState<PanitiaSubView>('fail');
  const [panitiaFileFilter, setPanitiaFileFilter] = useState<string | undefined>(undefined);
  const [panitiaSectionView, setPanitiaSectionView] = useState<'senarai' | 'pcg'>('senarai');
  const [pcgPanitiaFilter, setPcgPanitiaFilter] = useState<string | undefined>(undefined);
  const [jadualSubView, setJadualSubView] = useState<JadualSubView>('induk');
  const [pbsSubView, setPbsSubView] = useState<PbsSubView>('segak');

  // Fokus editing state
  const [editingFokus, setEditingFokus] = useState(false);
  const [fokusDraftText, setFokusDraftText] = useState('');

  // Panitia editing state
  const [editingBidangIdx, setEditingBidangIdx] = useState<number | null>(null);
  const [bidangDraft, setBidangDraft] = useState({ gkmp: '', setiausahaBidang: '' });
  const [editingPanitiaTarget, setEditingPanitiaTarget] = useState<{
    bidangIdx: number;
    panitiaIdx: number;
  } | null>(null);
  const [panitiaDraft, setPanitiaDraft] = useState({
    nama: '',
    ketua: '',
    setiausaha: '',
    ahliText: '',
  });

  // Guru Kelas editing state
  const [editingKelasIdx, setEditingKelasIdx] = useState<number | 'new' | null>(null);
  const [kelasDraft, setKelasDraft] = useState<ClassTeacher>({
    kelas: '',
    tingkatan: 1,
    namaGuru: '',
  });
  const [editingTugasKelas, setEditingTugasKelas] = useState(false);
  const [tugasKelasDraftText, setTugasKelasDraftText] = useState('');

  useEffect(() => {
    if (activeSubTab === 'analisis-peperiksaan') {
      setPentaksiranSubView('analisis');
    } else if (activeSubTab === 'infografik-peperiksaan') {
      setPentaksiranSubView('infografik');
    } else if (activeSubTab === 'carian-murid') {
      setPentaksiranSubView('carian-murid');
    } else if (activeSubTab === 'profil-murid-rendah') {
      setPentaksiranSubView('profil-murid-rendah');
    } else if (activeSubTab === 'track-record-t4') {
      setPentaksiranSubView('track-record-t4');
    } else if (activeSubTab === 'fail-panitia') {
      setPanitiaSubView('fail');
    } else if (activeSubTab === 'pcg-panitia') {
      setPanitiaSectionView('pcg');
    } else if (activeSubTab === 'panitia') {
      setPanitiaSectionView('senarai');
    } else if (activeSubTab === 'jadual-waktu' || activeSubTab === 'jadual-induk') {
      setJadualSubView('induk');
    } else if (activeSubTab === 'jadual-winjaws') {
      setJadualSubView('winjaws');
    } else if (activeSubTab === 'pbs-segak') {
      setPbsSubView('segak');
    } else if (activeSubTab === 'pbs-psikometrik') {
      setPbsSubView('psikometrik');
    }
  }, [activeSubTab]);

  const currentTab: KurikulumTab =
    activeSubTab === 'analisis-peperiksaan' ||
    activeSubTab === 'infografik-peperiksaan' ||
    activeSubTab === 'carian-murid' ||
    activeSubTab === 'profil-murid-rendah' ||
    activeSubTab === 'track-record-t4'
      ? 'pentaksiran'
      : activeSubTab === 'pcg-panitia'
      ? 'panitia'
      : activeSubTab === 'jadual-induk' || activeSubTab === 'jadual-winjaws'
      ? 'jadual-waktu'
      : activeSubTab === 'pbs-segak' || activeSubTab === 'pbs-psikometrik'
      ? 'pbs-pbd'
      : SUB_TABS.some((t) => t.id === activeSubTab)
      ? (activeSubTab as KurikulumTab)
      : 'jawatankuasa';

  const [selectedTingkatan, setSelectedTingkatan] = useState<number | 'semua'>('semua');

  const filteredClasses = useMemo(() => {
    return guruKelasList
      .map((c, originalIdx) => ({ c, originalIdx }))
      .filter(({ c }) => selectedTingkatan === 'semua' || c.tingkatan === selectedTingkatan);
  }, [guruKelasList, selectedTingkatan]);

  const renderStaffChip = (name: string, label?: string) => {
    const found = findStaffByText(name);
    if (found) {
      return (
        <button
          type="button"
          onClick={() => onSelectStaff(found)}
          className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-left text-xs font-medium text-slate-800 hover:border-[#0F2547] hover:text-[#0F2547]"
        >
          <UserCheck className="h-3.5 w-3.5 shrink-0 text-[#C89B2B]" />
          <span>
            {label ? `${label}: ` : ''}
            {name}
          </span>
        </button>
      );
    }
    return (
      <span className="inline-flex items-center rounded-md bg-slate-100 px-2.5 py-1 text-xs text-slate-700">
        {label ? `${label}: ` : ''}
        {name}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      <div className="no-print flex items-center gap-1.5 overflow-x-auto rounded-xl border border-slate-200 bg-white p-1.5">
        {SUB_TABS.map((tab) => {
          const active = currentTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChangeSubTab(tab.id)}
              className={`rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-[#0F2547] text-white'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {currentTab === 'penjaminan-mutu' && (
        <PenjaminanMutuDashboard onSelectStaff={onSelectStaff} />
      )}

      {currentTab === 'fokus' && (
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-100 pb-4">
            <div>
              <div className="text-xs font-semibold tracking-wider text-[#C89B2B] uppercase">
                Komponen 2 · Sasaran & Transformasi PdP
              </div>
              <h2 className="font-display mt-1 text-lg font-bold text-slate-900">
                Fokus Pengurusan Kurikulum 2027
              </h2>
            </div>
            <div className="no-print flex items-center gap-2">
              {isFokusCustom && (
                <button
                  type="button"
                  onClick={resetFokus}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Set Semula</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setFokusDraftText(fokusList.join('\n'));
                  setEditingFokus((p) => !p);
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-[#0F2547]"
              >
                <Pencil className="h-3.5 w-3.5 text-[#C89B2B]" />
                <span>{editingFokus ? 'Batal' : 'Edit'}</span>
              </button>
            </div>
          </div>

          {editingFokus ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setFokusList(
                  fokusDraftText
                    .split('\n')
                    .map((s) => s.trim())
                    .filter(Boolean)
                );
                setEditingFokus(false);
              }}
              className="no-print mt-4 space-y-3"
            >
              <textarea
                rows={14}
                value={fokusDraftText}
                onChange={(e) => setFokusDraftText(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs leading-relaxed text-slate-900"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingFokus(false)}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 rounded-lg bg-[#0F2547] px-3.5 py-1.5 text-xs font-semibold text-white"
                >
                  <Check className="h-3.5 w-3.5 text-[#E5C158]" />
                  <span>Simpan</span>
                </button>
              </div>
            </form>
          ) : (
            <ol className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
              {fokusList.map((item, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-3 rounded-lg bg-slate-50 px-4 py-3 text-sm leading-relaxed text-slate-800"
                >
                  <span className="mt-0.5 font-mono text-xs font-bold text-[#0F2547] tabular-nums">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ol>
          )}
        </div>
      )}

      {currentTab === 'jawatankuasa' && (
        <CommitteeViewer
          committees={KURIKULUM_COMMITTEES}
          onSelectStaff={onSelectStaff}
          title="Majlis & Jawatankuasa Kurikulum"
          subtitle={`${liveCommittees.length} jawatankuasa akademik, panitia 4 bidang, kecemerlangan T1–T5, PBS/PBD, pentaksiran & jadual waktu (Disegerak automatik)`}
          renderDetailHeaderAction={(committee) => {
            if (committee.id === 'pentaksiran-peperiksaan') {
              return (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setPentaksiranSubView('infografik');
                      onChangeSubTab('infografik-peperiksaan');
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#C89B2B] px-3 py-2 text-xs font-bold text-[#0B1930] transition-colors hover:bg-[#E5C158] whitespace-nowrap shrink-0"
                  >
                    <BarChart3 className="h-3.5 w-3.5" />
                    <span>Dashboard Infografik</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPentaksiranSubView('carian-murid');
                      onChangeSubTab('carian-murid');
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F2547] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#163464] whitespace-nowrap shrink-0"
                  >
                    <Search className="h-3.5 w-3.5 text-[#E5C158]" />
                    <span>Carian Murid</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPentaksiranSubView('profil-murid-rendah');
                      onChangeSubTab('profil-murid-rendah');
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F2547] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#163464] whitespace-nowrap shrink-0"
                  >
                    <TrendingDown className="h-3.5 w-3.5 text-[#E5C158]" />
                    <span>Profil Murid Berprestasi Rendah</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPentaksiranSubView('track-record-t4');
                      onChangeSubTab('track-record-t4');
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F2547] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#163464] whitespace-nowrap shrink-0"
                  >
                    <TrendingUp className="h-3.5 w-3.5 text-[#E5C158]" />
                    <span>Track Record T4</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPentaksiranSubView('analisis');
                      onChangeSubTab('analisis-peperiksaan');
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#0F2547] transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
                  >
                    <span>Fail Analisis</span>
                    <ArrowRight className="h-3.5 w-3.5 text-[#C89B2B]" />
                  </button>
                </div>
              );
            }
            if (committee.id === 'pengurusan-panitia') {
              return (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setPcgPanitiaFilter(undefined);
                      setPanitiaSectionView('pcg');
                      onChangeSubTab('pcg-panitia');
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#C89B2B] px-3 py-2 text-xs font-bold text-[#0B1930] transition-colors hover:bg-[#E5C158] whitespace-nowrap shrink-0"
                  >
                    <Wallet className="h-3.5 w-3.5" />
                    <span>PCG Panitia</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPanitiaFileFilter(undefined);
                      setPanitiaSubView('fail');
                      onChangeSubTab('fail-panitia');
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F2547] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#163464] whitespace-nowrap shrink-0"
                  >
                    <FolderOpen className="h-3.5 w-3.5 text-[#E5C158]" />
                    <span>Semua Fail Panitia</span>
                    <ArrowRight className="h-3.5 w-3.5 text-[#E5C158]" />
                  </button>
                </div>
              );
            }
            if (committee.id === 'pbs-pbd') {
              return (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onChangeSubTab('penjaminan-mutu')}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#C89B2B] px-3 py-2 text-xs font-bold text-[#0B1930] transition-colors hover:bg-[#E5C158] whitespace-nowrap shrink-0"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    <span>Dashboard Penjaminan Mutu V3</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPbsSubView('segak');
                      onChangeSubTab('pbs-pbd');
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F2547] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#163464] whitespace-nowrap shrink-0"
                  >
                    <Activity className="h-3.5 w-3.5 text-[#E5C158]" />
                    <span>SEGAK (MOEIS)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPbsSubView('psikometrik');
                      onChangeSubTab('pbs-pbd');
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F2547] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#163464] whitespace-nowrap shrink-0"
                  >
                    <Brain className="h-3.5 w-3.5 text-[#E5C158]" />
                    <span>Psikometrik (MOEIS)</span>
                  </button>
                </div>
              );
            }
            if (committee.id === 'jadual-waktu') {
              return (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setJadualSubView('induk');
                      onChangeSubTab('jadual-induk');
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#C89B2B] px-3 py-2 text-xs font-bold text-[#0B1930] transition-colors hover:bg-[#E5C158] whitespace-nowrap shrink-0"
                  >
                    <Table2 className="h-3.5 w-3.5" />
                    <span>Dashboard Jadual Induk</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setJadualSubView('winjaws');
                      onChangeSubTab('jadual-winjaws');
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F2547] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#163464] whitespace-nowrap shrink-0"
                  >
                    <CalendarClock className="h-3.5 w-3.5 text-[#E5C158]" />
                    <span>Portal Winjaws 5</span>
                    <ArrowRight className="h-3.5 w-3.5 text-[#E5C158]" />
                  </button>
                </div>
              );
            }
            return null;
          }}
        />
      )}

      {currentTab === 'pbs-pbd' && (
        <PbsPbdView
          subView={pbsSubView}
          onChangeSubView={setPbsSubView}
          onSelectStaff={onSelectStaff}
        />
      )}

      {currentTab === 'pentaksiran' && (
        <PentaksiranPeperiksaanView
          subView={pentaksiranSubView}
          onChangeSubView={(view) => {
            setPentaksiranSubView(view);
            const tabMap: Record<PentaksiranSubView, string> = {
              infografik: 'infografik-peperiksaan',
              'carian-murid': 'carian-murid',
              'profil-murid-rendah': 'profil-murid-rendah',
              'track-record-t4': 'track-record-t4',
              analisis: 'analisis-peperiksaan',
              jawatankuasa: 'pentaksiran',
            };
            onChangeSubTab(tabMap[view]);
          }}
          onSelectStaff={onSelectStaff}
        />
      )}

      {currentTab === 'fail-panitia' && (
        <PanitiaFilesView
          subView={panitiaSubView}
          onChangeSubView={setPanitiaSubView}
          onSelectStaff={onSelectStaff}
          initialPanitiaFilter={panitiaFileFilter}
          onOpenPcg={() => {
            setPcgPanitiaFilter(undefined);
            setPanitiaSectionView('pcg');
            onChangeSubTab('pcg-panitia');
          }}
        />
      )}

      {currentTab === 'jadual-waktu' && (
        <JadualWaktuView
          subView={jadualSubView}
          onChangeSubView={setJadualSubView}
          onSelectStaff={onSelectStaff}
        />
      )}

      {currentTab === 'panitia' && (
        <div className="space-y-6">
          {/* Sub-menu Panitia Switcher: Senarai Panitia 4 Bidang | PCG Panitia */}
          <div className="no-print flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="text-xs font-semibold text-[#C89B2B]">
                Kurikulum · Sub Menu Panitia
              </div>
              <div className="font-display mt-0.5 text-base font-bold text-slate-900">
                {panitiaSectionView === 'pcg'
                  ? 'PCG Panitia (Pemakluman & Kemaskini Peruntukan)'
                  : `Senarai Panitia Mata Pelajaran Mengikut 4 Bidang (${totalPanitia} Panitia)`}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 rounded-lg bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => {
                  setPanitiaSectionView('senarai');
                  onChangeSubTab('panitia');
                }}
                className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  panitiaSectionView === 'senarai'
                    ? 'bg-[#0F2547] text-white'
                    : 'text-slate-700 hover:text-slate-900'
                }`}
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>Senarai Panitia ({totalPanitia})</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setPcgPanitiaFilter(undefined);
                  setPanitiaSectionView('pcg');
                  onChangeSubTab('pcg-panitia');
                }}
                className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  panitiaSectionView === 'pcg'
                    ? 'bg-[#0F2547] text-white'
                    : 'text-slate-700 hover:text-slate-900'
                }`}
              >
                <Wallet className="h-3.5 w-3.5" />
                <span>PCG Panitia</span>
              </button>
            </div>
          </div>

          {panitiaSectionView === 'pcg' ? (
            <PcgPanitiaDashboard
              onSelectStaff={onSelectStaff}
              initialPanitiaFilter={pcgPanitiaFilter}
              onClearPanitiaFilter={() => setPcgPanitiaFilter(undefined)}
            />
          ) : (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    Senarai Panitia Mata Pelajaran Mengikut 4 Bidang
                  </h2>
                  <p className="text-sm text-slate-600">
                    Ketua Panitia, Setiausaha dan ahli panitia di bawah seliaan 4 Guru Kanan Mata Pelajaran (GKMP)
                  </p>
                </div>
                {isPanitiaCustom && (
                  <button
                    type="button"
                    onClick={resetPanitiaBidang}
                    className="no-print inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Set Semula Panitia</span>
                  </button>
                )}
              </div>

              <div className="space-y-6">
            {panitiaBidang.map((bidang, bIdx) => (
              <div
                key={bidang.bidang}
                className="rounded-xl border border-slate-200 bg-white p-6"
              >
                <div className="flex flex-col gap-2 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-2.5">
                    <BookOpen className="h-5 w-5 text-[#C89B2B]" />
                    <h3 className="font-display text-base font-bold text-[#0F2547]">
                      {bidang.bidang}
                    </h3>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {renderStaffChip(bidang.gkmp, 'GKMP')}
                    {renderStaffChip(bidang.setiausahaBidang, 'SU Bidang')}
                    <button
                      type="button"
                      onClick={() => {
                        if (editingBidangIdx === bIdx) {
                          setEditingBidangIdx(null);
                        } else {
                          setEditingBidangIdx(bIdx);
                          setBidangDraft({
                            gkmp: bidang.gkmp,
                            setiausahaBidang: bidang.setiausahaBidang,
                          });
                        }
                      }}
                      className="no-print inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-[#0F2547]"
                    >
                      <Pencil className="h-3 w-3 text-[#C89B2B]" />
                      <span>{editingBidangIdx === bIdx ? 'Batal' : 'Edit Bidang'}</span>
                    </button>
                  </div>
                </div>

                {editingBidangIdx === bIdx && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      setPanitiaBidang((prev) =>
                        prev.map((b, i) =>
                          i === bIdx
                            ? {
                                ...b,
                                gkmp: bidangDraft.gkmp.trim() || b.gkmp,
                                setiausahaBidang:
                                  bidangDraft.setiausahaBidang.trim() || b.setiausahaBidang,
                              }
                            : b
                        )
                      );
                      setEditingBidangIdx(null);
                    }}
                    className="no-print mt-3 grid grid-cols-1 gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3 sm:grid-cols-12"
                  >
                    <div className="sm:col-span-5">
                      <label className="block text-[11px] font-semibold text-slate-600 uppercase">
                        GKMP
                      </label>
                      <input
                        type="text"
                        value={bidangDraft.gkmp}
                        onChange={(e) =>
                          setBidangDraft({ ...bidangDraft, gkmp: e.target.value })
                        }
                        className="mt-1 h-8 w-full rounded-md border border-slate-300 bg-white px-2.5 text-xs"
                      />
                    </div>
                    <div className="sm:col-span-5">
                      <label className="block text-[11px] font-semibold text-slate-600 uppercase">
                        Setiausaha Bidang
                      </label>
                      <input
                        type="text"
                        value={bidangDraft.setiausahaBidang}
                        onChange={(e) =>
                          setBidangDraft({
                            ...bidangDraft,
                            setiausahaBidang: e.target.value,
                          })
                        }
                        className="mt-1 h-8 w-full rounded-md border border-slate-300 bg-white px-2.5 text-xs"
                      />
                    </div>
                    <div className="flex items-end sm:col-span-2">
                      <button
                        type="submit"
                        className="h-8 w-full rounded-md bg-[#0F2547] text-xs font-semibold text-white"
                      >
                        Simpan
                      </button>
                    </div>
                  </form>
                )}

                <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {bidang.panitiaList.map((panitia, pIdx) => {
                    const isEditingThis =
                      editingPanitiaTarget?.bidangIdx === bIdx &&
                      editingPanitiaTarget?.panitiaIdx === pIdx;
                    return (
                      <div
                        key={`${panitia.nama}-${pIdx}`}
                        className="rounded-lg bg-slate-50 p-4"
                      >
                        {isEditingThis ? (
                          <form
                            onSubmit={(e) => {
                              e.preventDefault();
                              setPanitiaBidang((prev) =>
                                prev.map((b, i) =>
                                  i === bIdx
                                    ? {
                                        ...b,
                                        panitiaList: b.panitiaList.map((p, j) =>
                                          j === pIdx
                                            ? {
                                                nama: panitiaDraft.nama.trim() || p.nama,
                                                ketua: panitiaDraft.ketua.trim() || p.ketua,
                                                setiausaha: panitiaDraft.setiausaha.trim(),
                                                ahli: panitiaDraft.ahliText
                                                  .split('\n')
                                                  .map((a) => a.trim())
                                                  .filter(Boolean),
                                              }
                                            : p
                                        ),
                                      }
                                    : b
                                )
                              );
                              setEditingPanitiaTarget(null);
                            }}
                            className="no-print space-y-2"
                          >
                            <input
                              type="text"
                              value={panitiaDraft.nama}
                              onChange={(e) =>
                                setPanitiaDraft({ ...panitiaDraft, nama: e.target.value })
                              }
                              placeholder="Nama Panitia"
                              className="h-8 w-full rounded-md border border-slate-300 bg-white px-2 text-xs font-bold"
                            />
                            <input
                              type="text"
                              value={panitiaDraft.ketua}
                              onChange={(e) =>
                                setPanitiaDraft({ ...panitiaDraft, ketua: e.target.value })
                              }
                              placeholder="Ketua Panitia"
                              className="h-8 w-full rounded-md border border-slate-300 bg-white px-2 text-xs"
                            />
                            <input
                              type="text"
                              value={panitiaDraft.setiausaha}
                              onChange={(e) =>
                                setPanitiaDraft({ ...panitiaDraft, setiausaha: e.target.value })
                              }
                              placeholder="Setiausaha (pilihan)"
                              className="h-8 w-full rounded-md border border-slate-300 bg-white px-2 text-xs"
                            />
                            <textarea
                              rows={4}
                              value={panitiaDraft.ahliText}
                              onChange={(e) =>
                                setPanitiaDraft({ ...panitiaDraft, ahliText: e.target.value })
                              }
                              placeholder="Ahli Panitia (satu nama setiap baris)"
                              className="w-full rounded-md border border-slate-300 bg-white px-2 py-1 text-xs"
                            />
                            <div className="flex justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => setEditingPanitiaTarget(null)}
                                className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700"
                              >
                                Batal
                              </button>
                              <button
                                type="submit"
                                className="rounded-md bg-[#0F2547] px-2.5 py-1 text-xs font-semibold text-white"
                              >
                                Simpan
                              </button>
                            </div>
                          </form>
                        ) : (
                          <>
                            <div className="flex items-start justify-between gap-2">
                              <div className="font-display text-sm font-bold text-slate-900">
                                {panitia.nama}
                              </div>
                              <div className="flex shrink-0 items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingPanitiaTarget({
                                      bidangIdx: bIdx,
                                      panitiaIdx: pIdx,
                                    });
                                    setPanitiaDraft({
                                      nama: panitia.nama,
                                      ketua: panitia.ketua,
                                      setiausaha: panitia.setiausaha ?? '',
                                      ahliText: panitia.ahli.join('\n'),
                                    });
                                  }}
                                  className="no-print inline-flex items-center rounded-md border border-slate-200 bg-white p-1 text-slate-600 hover:border-[#0F2547]"
                                  title={`Edit ${panitia.nama}`}
                                >
                                  <Pencil className="h-3 w-3 text-[#C89B2B]" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setPcgPanitiaFilter(panitia.nama);
                                    setPanitiaSectionView('pcg');
                                    onChangeSubTab('pcg-panitia');
                                  }}
                                  className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-[#0F2547] hover:border-[#0F2547]"
                                  title={`Semak PCG ${panitia.nama}`}
                                >
                                  <Wallet className="h-3 w-3 text-[#C89B2B]" />
                                  <span>PCG</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setPanitiaFileFilter(panitia.nama);
                                    setPanitiaSubView('fail');
                                    onChangeSubTab('fail-panitia');
                                  }}
                                  className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-[#0F2547] hover:border-[#0F2547]"
                                >
                                  <FolderOpen className="h-3 w-3 text-[#C89B2B]" />
                                  <span>Fail</span>
                                </button>
                              </div>
                            </div>
                            <div className="mt-2.5 space-y-2">
                              <div className="flex flex-wrap gap-1.5">
                                {renderStaffChip(panitia.ketua, 'Ketua')}
                                {panitia.setiausaha && renderStaffChip(panitia.setiausaha, 'SU')}
                              </div>
                              {panitia.ahli.length > 0 && (
                                <div className="border-t border-slate-200/70 pt-2">
                                  <div className="mb-1.5 text-[11px] font-semibold text-slate-500 uppercase">
                                    Ahli Panitia
                                  </div>
                                  <div className="flex flex-wrap gap-1.5">
                                    {panitia.ahli.map((a, aIdx) => (
                                      <React.Fragment key={aIdx}>
                                        {renderStaffChip(a)}
                                      </React.Fragment>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
              </div>
            </div>
          )}
        </div>
      )}

      {currentTab === 'guru-kelas' && (
        <div className="space-y-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                Senarai Guru Kelas 2027 ({guruKelasList.length} Kelas)
              </h2>
              <p className="text-sm text-slate-600">
                Agihan kelas Al-Biruni (AB), Al-Farabi (AF), Al-Jahiz (AJ) dan Ar-Razi (AR) · Penyelaras Kelas: Pn. Hjh. Khadijah Che Mat
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {(['semua', 1, 2, 3, 4, 5] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setSelectedTingkatan(t)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    selectedTingkatan === t
                      ? 'bg-[#0F2547] text-white'
                      : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {t === 'semua' ? 'Semua Tingkatan' : `Tingkatan ${t}`}
                </button>
              ))}
              {isGuruKelasCustom && (
                <button
                  type="button"
                  onClick={resetGuruKelas}
                  className="no-print inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Asal</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setEditingKelasIdx('new');
                  setKelasDraft({
                    kelas: '',
                    tingkatan: selectedTingkatan === 'semua' ? 1 : selectedTingkatan,
                    namaGuru: '',
                  });
                }}
                className="no-print inline-flex items-center gap-1 rounded-lg bg-[#0F2547] px-3 py-1.5 text-xs font-semibold text-white"
              >
                <Plus className="h-3.5 w-3.5 text-[#E5C158]" />
                <span>Tambah Kelas</span>
              </button>
            </div>
          </div>

          {editingKelasIdx !== null && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const cleaned: ClassTeacher = {
                  kelas: kelasDraft.kelas.trim(),
                  tingkatan: Number(kelasDraft.tingkatan) || 1,
                  namaGuru: kelasDraft.namaGuru.trim(),
                };
                if (!cleaned.kelas || !cleaned.namaGuru) return;
                if (editingKelasIdx === 'new') {
                  setGuruKelasList((prev) => [...prev, cleaned]);
                } else {
                  setGuruKelasList((prev) =>
                    prev.map((c, idx) => (idx === editingKelasIdx ? cleaned : c))
                  );
                }
                setEditingKelasIdx(null);
              }}
              className="no-print rounded-xl border border-[#0F2547]/30 bg-white p-4"
            >
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-bold text-[#0F2547] uppercase">
                  {editingKelasIdx === 'new' ? 'Tambah Guru Kelas' : 'Edit Guru Kelas'}
                </span>
                <button
                  type="button"
                  onClick={() => setEditingKelasIdx(null)}
                  className="rounded-md p-1 text-slate-400 hover:text-slate-700"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                <div className="sm:col-span-3">
                  <label className="block text-[11px] font-semibold text-slate-600 uppercase">
                    Kod Kelas
                  </label>
                  <input
                    type="text"
                    value={kelasDraft.kelas}
                    onChange={(e) => setKelasDraft({ ...kelasDraft, kelas: e.target.value })}
                    placeholder="cth: 1AB"
                    className="mt-1 h-8 w-full rounded-lg border border-slate-300 px-2.5 text-xs font-bold"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="block text-[11px] font-semibold text-slate-600 uppercase">
                    Tingkatan
                  </label>
                  <select
                    value={kelasDraft.tingkatan}
                    onChange={(e) =>
                      setKelasDraft({ ...kelasDraft, tingkatan: Number(e.target.value) })
                    }
                    className="mt-1 h-8 w-full rounded-lg border border-slate-300 bg-white px-2 text-xs"
                  >
                    {[1, 2, 3, 4, 5].map((t) => (
                      <option key={t} value={t}>
                        Tingkatan {t}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-6">
                  <label className="block text-[11px] font-semibold text-slate-600 uppercase">
                    Nama Guru Kelas
                  </label>
                  <input
                    type="text"
                    value={kelasDraft.namaGuru}
                    onChange={(e) => setKelasDraft({ ...kelasDraft, namaGuru: e.target.value })}
                    className="mt-1 h-8 w-full rounded-lg border border-slate-300 px-2.5 text-xs"
                  />
                </div>
              </div>
              <div className="mt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingKelasIdx(null)}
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
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {filteredClasses.map(({ c: gk, originalIdx }) => {
              const found = findStaffByText(gk.namaGuru);
              return (
                <div
                  key={`${gk.kelas}-${originalIdx}`}
                  className="rounded-xl border border-slate-200 bg-white p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-lg font-bold text-[#0F2547] tabular-nums">
                      {gk.kelas}
                    </span>
                    <div className="flex items-center gap-1">
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600 tabular-nums">
                        Tingkatan {gk.tingkatan}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingKelasIdx(originalIdx);
                          setKelasDraft({ ...gk });
                        }}
                        className="no-print rounded-md border border-slate-200 p-1 text-slate-600 hover:border-[#0F2547]"
                        title={`Edit ${gk.kelas}`}
                      >
                        <Pencil className="h-3 w-3 text-[#C89B2B]" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setGuruKelasList((prev) => prev.filter((_, i) => i !== originalIdx))
                        }
                        className="no-print rounded-md p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                        title={`Padam ${gk.kelas}`}
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                  <div className="mt-3">
                    {found ? (
                      <button
                        type="button"
                        onClick={() => onSelectStaff(found)}
                        className="flex items-start gap-2 text-left text-xs font-semibold text-slate-800 hover:text-[#0F2547] hover:underline"
                      >
                        <GraduationCap className="mt-0.5 h-4 w-4 shrink-0 text-[#C89B2B]" />
                        <span>{gk.namaGuru}</span>
                      </button>
                    ) : (
                      <div className="flex items-start gap-2 text-xs font-semibold text-slate-800">
                        <GraduationCap className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                        <span>{gk.namaGuru}</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-base font-bold text-slate-900">
                Senarai Tugas Rasmi Guru Kelas
              </h3>
              <div className="no-print flex items-center gap-1.5">
                {isTugasCustom && (
                  <button
                    type="button"
                    onClick={resetTugasGuruKelas}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-600"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Asal</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setTugasKelasDraftText(tugasGuruKelas.join('\n'));
                    setEditingTugasKelas((p) => !p);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-[#0F2547]"
                >
                  <Pencil className="h-3 w-3 text-[#C89B2B]" />
                  <span>{editingTugasKelas ? 'Batal' : 'Edit'}</span>
                </button>
              </div>
            </div>
            {editingTugasKelas ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setTugasGuruKelas(
                    tugasKelasDraftText
                      .split('\n')
                      .map((s) => s.trim())
                      .filter(Boolean)
                  );
                  setEditingTugasKelas(false);
                }}
                className="no-print mt-3 space-y-3"
              >
                <textarea
                  rows={6}
                  value={tugasKelasDraftText}
                  onChange={(e) => setTugasKelasDraftText(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingTugasKelas(false)}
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
              <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
                {tugasGuruKelas.map((t, i) => (
                  <li
                    key={i}
                    className="flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2 text-xs font-medium text-slate-800"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#0F2547]" />
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {currentTab === 'takwim' && (
        <TakwimView defaultPillar="kurikulum" lockPillarFilter={true} />
      )}
    </div>
  );
};
