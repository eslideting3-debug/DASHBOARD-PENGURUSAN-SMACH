import React, { useMemo, useState } from 'react';
import {
  Check,
  Clock,
  Globe,
  Home,
  Pencil,
  Phone,
  Plus,
  RotateCcw,
  Search,
  ShieldAlert,
  Trash2,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { SCHOOL_INFO } from '../data/schoolInfo';
import {
  ENROLMEN_METADATA,
  ENROLMEN_MURID,
  HEM_COMMITTEES,
  KETUA_WARDEN,
  WAKTU_TUGAS_WARDEN,
  WARDEN_GROUPS,
  WARDEN_MONTHLY_SCHEDULES,
  WardenMonthSchedule,
} from '../data/hemData';
import { GURU_KELAS_LIST, SISTEM_RUMAH_LIST } from '../data/staffData';
import { ClassEnrolment, SistemRumah, StaffMember, WardenGroup } from '../data/types';
import { useEditableSlice } from '../utils/editableDataStore';
import { findStaffByText } from '../utils/staffLookup';
import { CommitteeViewer } from './CommitteeViewer';
import { TakwimView } from './TakwimView';

type HemTab = 'fokus' | 'jawatankuasa' | 'enrolmen' | 'rumah' | 'warden' | 'takwim';

interface HemSectionProps {
  activeSubTab: string;
  onChangeSubTab: (tab: string) => void;
  onSelectStaff: (staff: StaffMember) => void;
}

const DEFAULT_FOKUS_HEM = SCHOOL_INFO.fokusHem;
const WARDEN_GROUP_OPTIONS = ['A', 'B', 'C', 'D', 'E', 'F', '-'] as const;

export const HemSection: React.FC<HemSectionProps> = ({
  activeSubTab,
  onChangeSubTab,
  onSelectStaff,
}) => {
  const [fokusHem, setFokusHem, resetFokusHem, isFokusCustom] = useEditableSlice(
    'fokus_hem',
    DEFAULT_FOKUS_HEM
  );
  const [liveCommittees] = useEditableSlice('committees_hem', HEM_COMMITTEES);
  const [enrolmenMeta, setEnrolmenMeta, resetEnrolmenMeta, isEnrolmenMetaCustom] =
    useEditableSlice('enrolmen_metadata', ENROLMEN_METADATA);
  const [enrolmenList, setEnrolmenList, resetEnrolmenList, isEnrolmenCustom] =
    useEditableSlice('enrolmen_murid', ENROLMEN_MURID);
  const [guruKelasList] = useEditableSlice('guru_kelas', GURU_KELAS_LIST);
  const [rumahList, setRumahList, resetRumahList, isRumahCustom] = useEditableSlice(
    'sistem_rumah',
    SISTEM_RUMAH_LIST
  );
  const [ketuaWarden, setKetuaWarden, resetKetuaWarden, isKetuaWardenCustom] = useEditableSlice(
    'ketua_warden',
    KETUA_WARDEN
  );
  const [waktuTugas, setWaktuTugas, resetWaktuTugas, isWaktuTugasCustom] = useEditableSlice(
    'waktu_tugas_warden',
    WAKTU_TUGAS_WARDEN
  );
  const [wardenGroups, setWardenGroups, resetWardenGroups, isWardenGroupsCustom] =
    useEditableSlice('warden_groups', WARDEN_GROUPS);
  const [monthlySchedules, setMonthlySchedules, resetMonthlySchedules, isMonthlyCustom] =
    useEditableSlice<WardenMonthSchedule[]>('warden_monthly_schedules', WARDEN_MONTHLY_SCHEDULES);

  const totalEnrolmen = useMemo(
    () => enrolmenList.reduce((sum, item) => sum + item.jumlah, 0),
    [enrolmenList]
  );

  const SUB_TABS: { id: HemTab; label: string }[] = [
    { id: 'fokus', label: `Fokus HEM (${fokusHem.length})` },
    { id: 'jawatankuasa', label: `Jawatankuasa HEM (${liveCommittees.length})` },
    { id: 'enrolmen', label: `Enrolmen Murid (${totalEnrolmen})` },
    { id: 'rumah', label: `Sistem Rumah (${rumahList.length} Rumah)` },
    { id: 'warden', label: 'Jadual Warden 2026' },
    { id: 'takwim', label: 'Takwim HEM' },
  ];

  const currentTab: HemTab = SUB_TABS.some((t) => t.id === activeSubTab)
    ? (activeSubTab as HemTab)
    : 'jawatankuasa';

  const [selectedWardenMonth, setSelectedWardenMonth] = useState<string>('Februari');
  const [highlightGroup, setHighlightGroup] = useState<string>('semua');
  const [selectedTingkatan, setSelectedTingkatan] = useState<string>('semua');
  const [enrolmenQuery, setEnrolmenQuery] = useState<string>('');

  // Edit states
  const [editingFokus, setEditingFokus] = useState(false);
  const [fokusDraft, setFokusDraft] = useState('');

  const [editingMeta, setEditingMeta] = useState(false);
  const [metaDraft, setMetaDraft] = useState(ENROLMEN_METADATA);

  const [editingClassIdx, setEditingClassIdx] = useState<number | 'new' | null>(null);
  const [classDraft, setClassDraft] = useState<ClassEnrolment>({
    tingkatan: 1,
    kelasMoeis: '',
    kodKelas: '',
    jumlah: 0,
    lelaki: 0,
    perempuan: 0,
    bukanWarganegara: 0,
  });

  const [editingRumahId, setEditingRumahId] = useState<string | null>(null);
  const [rumahDraft, setRumahDraft] = useState<{
    nama: string;
    warna: string;
    colorHex: string;
    penyelaras: string;
    mentorKamar: { nama: string; kamar: string }[];
    akpText: string;
  }>({
    nama: '',
    warna: '',
    colorHex: '#0F2547',
    penyelaras: '',
    mentorKamar: [],
    akpText: '',
  });

  const [editingKetuaWarden, setEditingKetuaWarden] = useState(false);
  const [ketuaWardenDraft, setKetuaWardenDraft] = useState(KETUA_WARDEN);

  const [editingWaktu, setEditingWaktu] = useState(false);
  const [waktuDraft, setWaktuDraft] = useState(WAKTU_TUGAS_WARDEN);

  const [editingGroupKey, setEditingGroupKey] = useState<WardenGroup['kumpulan'] | null>(null);
  const [groupDraft, setGroupDraft] = useState<WardenGroup>({
    kumpulan: 'A',
    warden1: '',
    tel1: '',
    warden2: '',
    tel2: '',
  });

  const [editingScheduleMonth, setEditingScheduleMonth] = useState(false);

  const activeMonthSchedule =
    monthlySchedules.find((m) => m.bulan === selectedWardenMonth) ??
    monthlySchedules[1] ??
    monthlySchedules[0];

  const enrolmentStats = useMemo(() => {
    const total = enrolmenList.reduce((acc, c) => acc + c.jumlah, 0);
    const lelaki = enrolmenList.reduce((acc, c) => acc + c.lelaki, 0);
    const perempuan = enrolmenList.reduce((acc, c) => acc + c.perempuan, 0);
    const bukanWarganegara = enrolmenList.reduce((acc, c) => acc + c.bukanWarganegara, 0);
    const byTingkatan = [1, 2, 3, 4, 5].map((t) => {
      const classes = enrolmenList.filter((c) => c.tingkatan === t);
      const tJumlah = classes.reduce((s, c) => s + c.jumlah, 0);
      const tLelaki = classes.reduce((s, c) => s + c.lelaki, 0);
      const tPerempuan = classes.reduce((s, c) => s + c.perempuan, 0);
      const tBw = classes.reduce((s, c) => s + c.bukanWarganegara, 0);
      return {
        tingkatan: t,
        bilKelas: classes.length,
        jumlah: tJumlah,
        lelaki: tLelaki,
        perempuan: tPerempuan,
        bukanWarganegara: tBw,
      };
    });
    return { total, lelaki, perempuan, bukanWarganegara, byTingkatan };
  }, [enrolmenList]);

  const enrichedClasses = useMemo(() => {
    const q = enrolmenQuery.trim().toLowerCase();
    return enrolmenList
      .map((cls, originalIdx) => {
        const teacherEntry = guruKelasList.find((g) => g.kelas === cls.kodKelas);
        const namaGuru = teacherEntry?.namaGuru ?? '-';
        const staff = teacherEntry ? findStaffByText(teacherEntry.namaGuru) : undefined;
        return { ...cls, originalIdx, namaGuru, staff };
      })
      .filter((cls) => {
        const matchesTingkatan =
          selectedTingkatan === 'semua' || cls.tingkatan === Number(selectedTingkatan);
        const matchesQuery =
          !q ||
          cls.kelasMoeis.toLowerCase().includes(q) ||
          cls.kodKelas.toLowerCase().includes(q) ||
          cls.namaGuru.toLowerCase().includes(q);
        return matchesTingkatan && matchesQuery;
      });
  }, [enrolmenList, guruKelasList, selectedTingkatan, enrolmenQuery]);

  const handleSaveClass = (e: React.FormEvent) => {
    e.preventDefault();
    const lelaki = Math.max(0, Number(classDraft.lelaki) || 0);
    const perempuan = Math.max(0, Number(classDraft.perempuan) || 0);
    const bukanWarganegara = Math.max(0, Number(classDraft.bukanWarganegara) || 0);
    const nextItem: ClassEnrolment = {
      tingkatan: Number(classDraft.tingkatan) || 1,
      kelasMoeis: classDraft.kelasMoeis.trim().toUpperCase() || 'KELAS BAHARU',
      kodKelas: classDraft.kodKelas.trim().toUpperCase() || '1XX',
      lelaki,
      perempuan,
      bukanWarganegara,
      jumlah: lelaki + perempuan,
    };

    if (editingClassIdx === 'new') {
      setEnrolmenList((prev) => [...prev, nextItem]);
    } else if (typeof editingClassIdx === 'number') {
      setEnrolmenList((prev) => prev.map((c, idx) => (idx === editingClassIdx ? nextItem : c)));
    }
    setEditingClassIdx(null);
  };

  const startEditRumah = (rumah: SistemRumah) => {
    const mentorRows =
      rumah.mentorKamar ?? rumah.guru.map((g) => ({ nama: g, kamar: '-' }));
    setEditingRumahId(rumah.id);
    setRumahDraft({
      nama: rumah.nama,
      warna: rumah.warna,
      colorHex: rumah.colorHex,
      penyelaras: rumah.penyelaras,
      mentorKamar: mentorRows.map((m) => ({ ...m })),
      akpText: rumah.akp.join('\n'),
    });
  };

  const handleSaveRumah = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRumahId) return;
    const cleanedMentors = rumahDraft.mentorKamar
      .map((m) => ({ nama: m.nama.trim(), kamar: m.kamar.trim() || '-' }))
      .filter((m) => m.nama);
    const cleanedAkp = rumahDraft.akpText
      .split('\n')
      .map((a) => a.trim())
      .filter(Boolean);

    setRumahList((prev) =>
      prev.map((r) =>
        r.id === editingRumahId
          ? {
              ...r,
              nama: rumahDraft.nama.trim() || r.nama,
              warna: rumahDraft.warna.trim() || r.warna,
              colorHex: rumahDraft.colorHex || r.colorHex,
              penyelaras: rumahDraft.penyelaras.trim() || r.penyelaras,
              mentorKamar: cleanedMentors,
              guru: cleanedMentors.map((m) => m.nama),
              akp: cleanedAkp,
            }
          : r
      )
    );
    setEditingRumahId(null);
  };

  const handleCycleDayGroup = (tarikh: number, nextGroup: string) => {
    setMonthlySchedules((prev) =>
      prev.map((m) =>
        m.bulan === activeMonthSchedule.bulan
          ? {
              ...m,
              days: m.days.map((d) => (d.tarikh === tarikh ? { ...d, kumpulan: nextGroup } : d)),
            }
          : m
      )
    );
  };

  const handleToggleDayWeekend = (tarikh: number) => {
    setMonthlySchedules((prev) =>
      prev.map((m) =>
        m.bulan === activeMonthSchedule.bulan
          ? {
              ...m,
              days: m.days.map((d) =>
                d.tarikh === tarikh ? { ...d, isWeekend: !d.isWeekend } : d
              ),
            }
          : m
      )
    );
  };

  const renderStaffButton = (name: string) => {
    const found = findStaffByText(name);
    if (found) {
      return (
        <button
          type="button"
          onClick={() => onSelectStaff(found)}
          className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-left text-xs font-medium text-slate-800 hover:border-[#0F2547] hover:text-[#0F2547]"
        >
          <UserCheck className="h-3 w-3 shrink-0 text-[#C89B2B]" />
          <span>{name}</span>
        </button>
      );
    }
    return (
      <span className="inline-flex items-center rounded-md bg-slate-100 px-2.5 py-1 text-xs text-slate-700">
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

      {currentTab === 'fokus' && (
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-100 pb-4">
            <div>
              <div className="text-xs font-semibold tracking-wider text-[#C89B2B] uppercase">
                Komponen 3 · Sahsiah, Disiplin & Kesejahteraan Asrama
              </div>
              <h2 className="font-display mt-1 text-lg font-bold text-slate-900">
                Fokus Pengurusan Hal Ehwal Murid 2026
              </h2>
            </div>
            <div className="no-print flex items-center gap-2">
              {isFokusCustom && (
                <button
                  type="button"
                  onClick={resetFokusHem}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Set Semula</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setFokusDraft(fokusHem.join('\n'));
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
                setFokusHem(
                  fokusDraft
                    .split('\n')
                    .map((s) => s.trim())
                    .filter(Boolean)
                );
                setEditingFokus(false);
              }}
              className="no-print mt-4 space-y-3"
            >
              <label className="block text-xs font-semibold text-slate-700">
                Senarai Fokus Pengurusan HEM (satu perkara setiap baris)
              </label>
              <textarea
                rows={10}
                value={fokusDraft}
                onChange={(e) => setFokusDraft(e.target.value)}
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
              {fokusHem.map((item, idx) => (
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
          committees={HEM_COMMITTEES}
          onSelectStaff={onSelectStaff}
          title="Jawatankuasa Hal Ehwal Murid (HEM)"
          subtitle={`${liveCommittees.length} jawatankuasa disiplin, intervensi, MPM, pengawas, BADAR, UBK, kebajikan, asrama, 3K & Sistem Rumah (Disegerak automatik)`}
        />
      )}

      {currentTab === 'enrolmen' && (
        <div className="space-y-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="text-xs font-semibold tracking-wider text-[#C89B2B] uppercase">
                {enrolmenMeta.sumber}
              </div>
              <h2 className="font-display mt-1 text-lg font-bold text-slate-900">
                Enrolmen Murid Sekolah Mengikut Tingkatan & Kelas
              </h2>
              <p className="text-sm text-slate-600">
                Data rasmi bilangan murid Tingkatan 1 hingga Tingkatan 5 merentasi{' '}
                {enrolmenList.length} buah kelas ({enrolmenMeta.tarikhKemaskini})
              </p>
            </div>
            <div className="no-print flex flex-wrap items-center gap-2">
              {(isEnrolmenMetaCustom || isEnrolmenCustom) && (
                <button
                  type="button"
                  onClick={() => {
                    resetEnrolmenMeta();
                    resetEnrolmenList();
                    setEditingMeta(false);
                    setEditingClassIdx(null);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Set Semula Asal</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setMetaDraft(enrolmenMeta);
                  setEditingMeta((p) => !p);
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-[#0F2547]"
              >
                <Pencil className="h-3.5 w-3.5 text-[#C89B2B]" />
                <span>{editingMeta ? 'Batal Sumber' : 'Edit Sumber'}</span>
              </button>
            </div>
          </div>

          {editingMeta && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setEnrolmenMeta({
                  sumber: metaDraft.sumber.trim() || ENROLMEN_METADATA.sumber,
                  tarikhKemaskini:
                    metaDraft.tarikhKemaskini.trim() || ENROLMEN_METADATA.tarikhKemaskini,
                });
                setEditingMeta(false);
              }}
              className="no-print rounded-xl border border-[#0F2547]/30 bg-white p-4 space-y-3"
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 uppercase">
                    Sumber Data Enrolmen
                  </label>
                  <input
                    type="text"
                    value={metaDraft.sumber}
                    onChange={(e) => setMetaDraft({ ...metaDraft, sumber: e.target.value })}
                    className="mt-1 h-8 w-full rounded-lg border border-slate-300 px-2.5 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 uppercase">
                    Tarikh Kemaskini
                  </label>
                  <input
                    type="text"
                    value={metaDraft.tarikhKemaskini}
                    onChange={(e) =>
                      setMetaDraft({ ...metaDraft, tarikhKemaskini: e.target.value })
                    }
                    className="mt-1 h-8 w-full rounded-lg border border-slate-300 px-2.5 text-xs"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingMeta(false)}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#0F2547] px-3.5 py-1.5 text-xs font-semibold text-white"
                >
                  Simpan Sumber
                </button>
              </div>
            </form>
          )}

          {/* 4 KPI Summary Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-[#0F2547] p-5 text-white">
              <div className="flex items-center justify-between text-xs font-semibold text-[#E5C158] uppercase">
                <span>Bilangan Murid</span>
                <Users className="h-4 w-4" />
              </div>
              <div className="font-display mt-2 text-3xl font-bold tabular-nums">
                {enrolmentStats.total}
              </div>
              <div className="mt-1 text-xs text-slate-300 tabular-nums">
                {enrolmenList.length} kelas aktif (Tingkatan 1–5)
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500 uppercase">
                <span>Bil. Murid Lelaki</span>
                <span className="h-2.5 w-2.5 rounded-sm bg-[#0F2547]" aria-hidden="true" />
              </div>
              <div className="font-display mt-2 text-3xl font-bold text-[#0F2547] tabular-nums">
                {enrolmentStats.lelaki}
              </div>
              <div className="mt-1 text-xs text-slate-500 tabular-nums">
                {enrolmentStats.total > 0
                  ? ((enrolmentStats.lelaki / enrolmentStats.total) * 100).toFixed(1)
                  : '0.0'}
                % daripada keseluruhan
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500 uppercase">
                <span>Bil. Murid Perempuan</span>
                <span className="h-2.5 w-2.5 rounded-sm bg-[#C89B2B]" aria-hidden="true" />
              </div>
              <div className="font-display mt-2 text-3xl font-bold text-[#0F2547] tabular-nums">
                {enrolmentStats.perempuan}
              </div>
              <div className="mt-1 text-xs text-slate-500 tabular-nums">
                {enrolmentStats.total > 0
                  ? ((enrolmentStats.perempuan / enrolmentStats.total) * 100).toFixed(1)
                  : '0.0'}
                % daripada keseluruhan
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500 uppercase">
                <span>Bukan Warganegara</span>
                <Globe className="h-4 w-4 text-slate-400" />
              </div>
              <div className="font-display mt-2 text-3xl font-bold text-slate-900 tabular-nums">
                {enrolmentStats.bukanWarganegara}
              </div>
              <div className="mt-1 text-xs text-slate-500">
                {enrolmentStats.bukanWarganegara === 0
                  ? '100% warganegara Malaysia'
                  : `${enrolmentStats.bukanWarganegara} murid antarabangsa`}
              </div>
            </div>
          </div>

          {/* Ringkasan Mengikut Tingkatan */}
          <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
            <div className="flex flex-col gap-2 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="font-display text-base font-bold text-slate-900">
                  Ringkasan Enrolmen Mengikut Tingkatan
                </h3>
                <p className="text-xs text-slate-500">
                  Perbandingan bilangan murid lelaki dan perempuan setiap tingkatan
                </p>
              </div>
              <div className="flex items-center gap-4 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-[#0F2547]" aria-hidden="true" />
                  Lelaki
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-[#C89B2B]" aria-hidden="true" />
                  Perempuan
                </span>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold text-slate-600 uppercase">
                  <tr>
                    <th className="px-5 py-3">Tingkatan</th>
                    <th className="px-4 py-3 text-right">Bil. Kelas</th>
                    <th className="px-4 py-3 text-right">Lelaki</th>
                    <th className="px-4 py-3 text-right">Perempuan</th>
                    <th className="px-4 py-3 text-right">Bukan Warganegara</th>
                    <th className="px-4 py-3 text-right">Jumlah</th>
                    <th className="hidden px-5 py-3 md:table-cell">Nisbah L : P</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {enrolmentStats.byTingkatan.map((row) => {
                    const pctLelaki = row.jumlah > 0 ? (row.lelaki / row.jumlah) * 100 : 0;
                    const pctPerempuan = row.jumlah > 0 ? (row.perempuan / row.jumlah) * 100 : 0;
                    const isFiltered = selectedTingkatan === String(row.tingkatan);
                    return (
                      <tr
                        key={row.tingkatan}
                        onClick={() =>
                          setSelectedTingkatan(
                            isFiltered ? 'semua' : String(row.tingkatan)
                          )
                        }
                        className={`cursor-pointer transition-colors hover:bg-slate-50 ${
                          isFiltered ? 'bg-amber-50/60' : ''
                        }`}
                      >
                        <td className="px-5 py-3 font-semibold text-slate-900">
                          Tingkatan {row.tingkatan}
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-slate-600 tabular-nums">
                          {row.bilKelas}
                        </td>
                        <td className="px-4 py-3 text-right font-mono font-medium text-[#0F2547] tabular-nums">
                          {row.lelaki}
                        </td>
                        <td className="px-4 py-3 text-right font-mono font-medium text-amber-800 tabular-nums">
                          {row.perempuan}
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-slate-500 tabular-nums">
                          {row.bukanWarganegara}
                        </td>
                        <td className="px-4 py-3 text-right font-mono font-bold text-slate-900 tabular-nums">
                          {row.jumlah}
                        </td>
                        <td className="hidden px-5 py-3 md:table-cell">
                          <div className="flex items-center gap-2">
                            <div className="flex h-2.5 w-36 overflow-hidden rounded-sm bg-slate-100">
                              <div
                                className="bg-[#0F2547]"
                                style={{ width: `${pctLelaki}%` }}
                              />
                              <div
                                className="bg-[#C89B2B]"
                                style={{ width: `${pctPerempuan}%` }}
                              />
                            </div>
                            <span className="font-mono text-xs text-slate-500 tabular-nums">
                              {pctLelaki.toFixed(0)}% / {pctPerempuan.toFixed(0)}%
                            </span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot className="border-t border-slate-200 bg-slate-50 font-bold text-slate-900">
                  <tr>
                    <td className="px-5 py-3">Jumlah Keseluruhan</td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums">
                      {enrolmenList.length}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-[#0F2547] tabular-nums">
                      {enrolmentStats.lelaki}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-amber-800 tabular-nums">
                      {enrolmentStats.perempuan}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-slate-600 tabular-nums">
                      {enrolmentStats.bukanWarganegara}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-[#0F2547] tabular-nums">
                      {enrolmentStats.total}
                    </td>
                    <td className="hidden px-5 py-3 font-mono text-xs text-slate-600 tabular-nums md:table-cell">
                      {enrolmentStats.total > 0
                        ? `${((enrolmentStats.lelaki / enrolmentStats.total) * 100).toFixed(1)}% / ${(
                            (enrolmentStats.perempuan / enrolmentStats.total) *
                            100
                          ).toFixed(1)}%`
                        : '0.0% / 0.0%'}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>

          {/* Jadual Terperinci Mengikut Kelas */}
          <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
            <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="font-display text-base font-bold text-slate-900">
                  Pecahan Enrolmen Mengikut Kelas ({enrichedClasses.length} Kelas)
                </h3>
                <p className="text-xs text-slate-500">
                  Klik nama guru kelas untuk profil atau klik Edit untuk mengemaskini enrolmen
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={enrolmenQuery}
                    onChange={(e) => setEnrolmenQuery(e.target.value)}
                    placeholder="Cari kelas atau guru kelas..."
                    className="h-9 w-48 rounded-lg border border-slate-200 bg-slate-50 pr-3 pl-8 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#0F2547] focus:bg-white focus:outline-none"
                  />
                </div>
                <select
                  value={selectedTingkatan}
                  onChange={(e) => setSelectedTingkatan(e.target.value)}
                  className="h-9 rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm font-medium text-slate-800 focus:border-[#0F2547] focus:outline-none"
                  aria-label="Tapis tingkatan"
                >
                  <option value="semua">Semua Tingkatan (T1–T5)</option>
                  {[1, 2, 3, 4, 5].map((t) => (
                    <option key={t} value={String(t)}>
                      Tingkatan {t}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => {
                    setEditingClassIdx('new');
                    setClassDraft({
                      tingkatan: selectedTingkatan === 'semua' ? 1 : Number(selectedTingkatan),
                      kelasMoeis: '',
                      kodKelas: '',
                      jumlah: 0,
                      lelaki: 0,
                      perempuan: 0,
                      bukanWarganegara: 0,
                    });
                  }}
                  className="no-print inline-flex h-9 items-center gap-1 rounded-lg bg-[#0F2547] px-3 text-xs font-semibold text-white hover:bg-[#163464]"
                >
                  <Plus className="h-3.5 w-3.5 text-[#E5C158]" />
                  <span>Tambah Kelas</span>
                </button>
              </div>
            </div>

            {editingClassIdx !== null && (
              <form
                onSubmit={handleSaveClass}
                className="no-print border-b border-slate-200 bg-slate-50/80 p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#0F2547] uppercase">
                    {editingClassIdx === 'new'
                      ? 'Tambah Kelas Enrolmen Baharu'
                      : `Edit Enrolmen ${classDraft.kelasMoeis}`}
                  </span>
                  <button
                    type="button"
                    onClick={() => setEditingClassIdx(null)}
                    className="rounded-md p-1 text-slate-400 hover:text-slate-700"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-6">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 uppercase">
                      Tingkatan
                    </label>
                    <select
                      value={classDraft.tingkatan}
                      onChange={(e) =>
                        setClassDraft({ ...classDraft, tingkatan: Number(e.target.value) })
                      }
                      className="mt-1 h-8 w-full rounded-lg border border-slate-300 bg-white px-2 text-xs"
                    >
                      {[1, 2, 3, 4, 5].map((t) => (
                        <option key={t} value={t}>
                          T{t}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="col-span-2">
                    <label className="block text-[11px] font-semibold text-slate-600 uppercase">
                      Nama Kelas (MOEIS)
                    </label>
                    <input
                      type="text"
                      value={classDraft.kelasMoeis}
                      onChange={(e) =>
                        setClassDraft({ ...classDraft, kelasMoeis: e.target.value })
                      }
                      placeholder="cth: T1 AL BIRUNI"
                      className="mt-1 h-8 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 uppercase">
                      Kod
                    </label>
                    <input
                      type="text"
                      value={classDraft.kodKelas}
                      onChange={(e) =>
                        setClassDraft({ ...classDraft, kodKelas: e.target.value })
                      }
                      placeholder="1AB"
                      className="mt-1 h-8 w-full rounded-lg border border-slate-300 bg-white px-2.5 font-mono text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 uppercase">
                      Lelaki
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={classDraft.lelaki}
                      onChange={(e) =>
                        setClassDraft({ ...classDraft, lelaki: Number(e.target.value) || 0 })
                      }
                      className="mt-1 h-8 w-full rounded-lg border border-slate-300 bg-white px-2.5 font-mono text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 uppercase">
                      Perempuan
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={classDraft.perempuan}
                      onChange={(e) =>
                        setClassDraft({ ...classDraft, perempuan: Number(e.target.value) || 0 })
                      }
                      className="mt-1 h-8 w-full rounded-lg border border-slate-300 bg-white px-2.5 font-mono text-xs"
                    />
                  </div>
                  <div className="col-span-2 sm:col-span-2">
                    <label className="block text-[11px] font-semibold text-slate-600 uppercase">
                      Bukan Warganegara
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={classDraft.bukanWarganegara}
                      onChange={(e) =>
                        setClassDraft({
                          ...classDraft,
                          bukanWarganegara: Number(e.target.value) || 0,
                        })
                      }
                      className="mt-1 h-8 w-full rounded-lg border border-slate-300 bg-white px-2.5 font-mono text-xs"
                    />
                  </div>
                  <div className="col-span-2 sm:col-span-4 flex items-end justify-between">
                    <div className="text-xs text-slate-600">
                      Jumlah Automatik:{' '}
                      <strong className="font-mono text-[#0F2547]">
                        {(Number(classDraft.lelaki) || 0) + (Number(classDraft.perempuan) || 0)}
                      </strong>{' '}
                      murid
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingClassIdx(null)}
                        className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700"
                      >
                        Batal
                      </button>
                      <button
                        type="submit"
                        className="rounded-lg bg-[#0F2547] px-3.5 py-1.5 text-xs font-semibold text-white"
                      >
                        Simpan Kelas
                      </button>
                    </div>
                  </div>
                </div>
              </form>
            )}

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold text-slate-600 uppercase">
                  <tr>
                    <th className="px-5 py-3">Kelas (MOEIS)</th>
                    <th className="px-4 py-3">Kod</th>
                    <th className="px-4 py-3">Guru Kelas</th>
                    <th className="px-4 py-3 text-right">Lelaki</th>
                    <th className="px-4 py-3 text-right">Perempuan</th>
                    <th className="px-4 py-3 text-right">Bukan Warganegara</th>
                    <th className="px-4 py-3 text-right">Jumlah</th>
                    <th className="no-print px-4 py-3 text-right">Edit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {enrichedClasses.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-5 py-8 text-center text-sm text-slate-500">
                        Tiada kelas sepadan dengan carian anda.
                      </td>
                    </tr>
                  ) : (
                    enrichedClasses.map((cls) => (
                      <tr key={`${cls.kodKelas}-${cls.originalIdx}`} className="hover:bg-slate-50">
                        <td className="px-5 py-3 font-semibold text-slate-900">
                          {cls.kelasMoeis}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs font-semibold text-[#0F2547]">
                          {cls.kodKelas}
                        </td>
                        <td className="px-4 py-3">
                          {cls.staff ? (
                            <button
                              type="button"
                              onClick={() => onSelectStaff(cls.staff!)}
                              className="inline-flex items-center gap-1.5 text-left text-xs font-medium text-slate-800 hover:text-[#0F2547] hover:underline"
                            >
                              <UserCheck className="h-3.5 w-3.5 shrink-0 text-[#C89B2B]" />
                              <span>{cls.namaGuru}</span>
                            </button>
                          ) : (
                            <span className="text-xs text-slate-700">{cls.namaGuru}</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right font-mono font-medium text-[#0F2547] tabular-nums">
                          {cls.lelaki}
                        </td>
                        <td className="px-4 py-3 text-right font-mono font-medium text-amber-800 tabular-nums">
                          {cls.perempuan}
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-slate-500 tabular-nums">
                          {cls.bukanWarganegara}
                        </td>
                        <td className="px-4 py-3 text-right font-mono font-bold text-slate-900 tabular-nums">
                          {cls.jumlah}
                        </td>
                        <td className="no-print px-4 py-3 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingClassIdx(cls.originalIdx);
                                setClassDraft({
                                  tingkatan: cls.tingkatan,
                                  kelasMoeis: cls.kelasMoeis,
                                  kodKelas: cls.kodKelas,
                                  jumlah: cls.jumlah,
                                  lelaki: cls.lelaki,
                                  perempuan: cls.perempuan,
                                  bukanWarganegara: cls.bukanWarganegara,
                                });
                              }}
                              className="rounded-md border border-slate-200 bg-white p-1 text-slate-600 hover:border-[#0F2547] hover:text-[#0F2547]"
                              title="Edit kelas"
                            >
                              <Pencil className="h-3.5 w-3.5 text-[#C89B2B]" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setEnrolmenList((prev) =>
                                  prev.filter((_, i) => i !== cls.originalIdx)
                                )
                              }
                              className="rounded-md p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                              title="Padam kelas"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
                {enrichedClasses.length > 0 && (
                  <tfoot className="border-t border-slate-200 bg-slate-50 font-bold text-slate-900">
                    <tr>
                      <td colSpan={3} className="px-5 py-3">
                        Jumlah Paparan ({enrichedClasses.length} Kelas)
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-[#0F2547] tabular-nums">
                        {enrichedClasses.reduce((s, c) => s + c.lelaki, 0)}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-amber-800 tabular-nums">
                        {enrichedClasses.reduce((s, c) => s + c.perempuan, 0)}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-slate-600 tabular-nums">
                        {enrichedClasses.reduce((s, c) => s + c.bukanWarganegara, 0)}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-[#0F2547] tabular-nums">
                        {enrichedClasses.reduce((s, c) => s + c.jumlah, 0)}
                      </td>
                      <td className="no-print px-4 py-3" />
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>
          </div>
        </div>
      )}

      {currentTab === 'rumah' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                Senarai Mentor Rumah (Ayahbonda Penyayang) & AKP Sistem Rumah
              </h2>
              <p className="text-sm text-slate-600">
                Ketua Guru Rumah (K), Penolong (P), agihan kamar mentor dan AKP bagi keempat-empat rumah SMACH
              </p>
            </div>
            {isRumahCustom && (
              <button
                type="button"
                onClick={() => {
                  resetRumahList();
                  setEditingRumahId(null);
                }}
                className="no-print inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Set Semula Rumah</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {rumahList.map((rumah) => {
              const mentorRows =
                rumah.mentorKamar ?? rumah.guru.map((g) => ({ nama: g, kamar: '-' }));
              const isEditingThis = editingRumahId === rumah.id;
              return (
                <div
                  key={rumah.id}
                  className="rounded-xl border border-slate-200 bg-white p-5"
                >
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="h-3.5 w-3.5 shrink-0 rounded-sm"
                        style={{ backgroundColor: rumah.colorHex }}
                        aria-hidden="true"
                      />
                      <div>
                        <h3 className="font-display text-base font-bold text-slate-900">
                          Rumah {rumah.nama}
                        </h3>
                        <div className="text-xs text-slate-500">
                          Warna {rumah.warna} · Penyelaras: {rumah.penyelaras}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          isEditingThis ? setEditingRumahId(null) : startEditRumah(rumah)
                        }
                        className="no-print inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-[#0F2547]"
                      >
                        <Pencil className="h-3 w-3 text-[#C89B2B]" />
                        <span>{isEditingThis ? 'Batal' : 'Edit'}</span>
                      </button>
                      <Home className="h-4 w-4 text-slate-400" />
                    </div>
                  </div>

                  {isEditingThis ? (
                    <form onSubmit={handleSaveRumah} className="no-print mt-4 space-y-3">
                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 uppercase">
                            Nama Rumah
                          </label>
                          <input
                            type="text"
                            value={rumahDraft.nama}
                            onChange={(e) =>
                              setRumahDraft({ ...rumahDraft, nama: e.target.value })
                            }
                            className="mt-1 h-8 w-full rounded-lg border border-slate-300 px-2.5 text-xs font-semibold"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 uppercase">
                            Warna
                          </label>
                          <input
                            type="text"
                            value={rumahDraft.warna}
                            onChange={(e) =>
                              setRumahDraft({ ...rumahDraft, warna: e.target.value })
                            }
                            className="mt-1 h-8 w-full rounded-lg border border-slate-300 px-2.5 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 uppercase">
                            Penyelaras
                          </label>
                          <input
                            type="text"
                            value={rumahDraft.penyelaras}
                            onChange={(e) =>
                              setRumahDraft({ ...rumahDraft, penyelaras: e.target.value })
                            }
                            className="mt-1 h-8 w-full rounded-lg border border-slate-300 px-2.5 text-xs"
                          />
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <label className="text-[11px] font-semibold text-slate-600 uppercase">
                            Mentor / Ayahbonda & Kamar
                          </label>
                          <button
                            type="button"
                            onClick={() =>
                              setRumahDraft((prev) => ({
                                ...prev,
                                mentorKamar: [...prev.mentorKamar, { nama: '', kamar: '' }],
                              }))
                            }
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0F2547] hover:underline"
                          >
                            <Plus className="h-3 w-3" />
                            <span>Tambah Mentor</span>
                          </button>
                        </div>
                        <div className="space-y-1.5 max-h-60 overflow-y-auto pr-1">
                          {rumahDraft.mentorKamar.map((m, idx) => (
                            <div key={idx} className="flex items-center gap-1.5">
                              <input
                                type="text"
                                value={m.nama}
                                onChange={(e) =>
                                  setRumahDraft((prev) => ({
                                    ...prev,
                                    mentorKamar: prev.mentorKamar.map((row, rIdx) =>
                                      rIdx === idx ? { ...row, nama: e.target.value } : row
                                    ),
                                  }))
                                }
                                placeholder="Nama Mentor (K)/(P)"
                                className="h-8 flex-1 rounded-md border border-slate-300 px-2 text-xs"
                              />
                              <input
                                type="text"
                                value={m.kamar}
                                onChange={(e) =>
                                  setRumahDraft((prev) => ({
                                    ...prev,
                                    mentorKamar: prev.mentorKamar.map((row, rIdx) =>
                                      rIdx === idx ? { ...row, kamar: e.target.value } : row
                                    ),
                                  }))
                                }
                                placeholder="Kamar"
                                className="h-8 w-20 rounded-md border border-slate-300 px-2 font-mono text-xs"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  setRumahDraft((prev) => ({
                                    ...prev,
                                    mentorKamar: prev.mentorKamar.filter((_, rIdx) => rIdx !== idx),
                                  }))
                                }
                                className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 uppercase">
                          Senarai AKP Rumah (satu nama setiap baris)
                        </label>
                        <textarea
                          rows={3}
                          value={rumahDraft.akpText}
                          onChange={(e) =>
                            setRumahDraft({ ...rumahDraft, akpText: e.target.value })
                          }
                          className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                        />
                      </div>

                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingRumahId(null)}
                          className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700"
                        >
                          Batal
                        </button>
                        <button
                          type="submit"
                          className="rounded-lg bg-[#0F2547] px-3.5 py-1.5 text-xs font-semibold text-white"
                        >
                          Simpan Rumah
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="mt-4 space-y-4">
                      <div>
                        <div className="mb-2 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                          Senarai Mentor / Ayahbonda Penyayang ({mentorRows.length})
                        </div>
                        <div className="overflow-hidden rounded-lg border border-slate-200">
                          <table className="w-full text-left text-xs">
                            <thead className="bg-slate-50 text-[11px] font-semibold text-slate-600 uppercase">
                              <tr>
                                <th className="w-10 px-3 py-2">Bil</th>
                                <th className="px-3 py-2">Nama Ayahbonda Penyayang</th>
                                <th className="w-24 px-3 py-2 text-right">Kamar</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                              {mentorRows.map((m, i) => {
                                const found = findStaffByText(m.nama);
                                return (
                                  <tr key={i} className="hover:bg-slate-50/70">
                                    <td className="px-3 py-2 font-mono text-slate-500 tabular-nums">
                                      {i + 1}.
                                    </td>
                                    <td className="px-3 py-2">
                                      {found ? (
                                        <button
                                          type="button"
                                          onClick={() => onSelectStaff(found)}
                                          className="inline-flex items-center gap-1.5 text-left font-medium text-slate-800 hover:text-[#0F2547] hover:underline"
                                        >
                                          <UserCheck className="h-3 w-3 shrink-0 text-[#C89B2B]" />
                                          <span>{m.nama}</span>
                                        </button>
                                      ) : (
                                        <span className="font-medium text-slate-800">
                                          {m.nama}
                                        </span>
                                      )}
                                    </td>
                                    <td className="px-3 py-2 text-right font-mono font-semibold text-[#0F2547] tabular-nums whitespace-nowrap">
                                      {m.kamar}
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      </div>

                      <div className="border-t border-slate-100 pt-3">
                        <div className="mb-2 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                          Senarai AKP Rumah ({rumah.akp.length})
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {rumah.akp.map((a, i) => (
                            <React.Fragment key={i}>{renderStaffButton(a)}</React.Fragment>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {currentTab === 'warden' && (
        <div className="space-y-6">
          {/* Ketua Warden & Waktu Tugas */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="rounded-xl border border-slate-200 bg-[#0F2547] p-5 text-white lg:col-span-5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#E5C158] uppercase">
                  <ShieldAlert className="h-4 w-4" />
                  <span>Ketua Warden Asrama</span>
                </div>
                <div className="no-print flex items-center gap-1.5">
                  {isKetuaWardenCustom && (
                    <button
                      type="button"
                      onClick={() => {
                        resetKetuaWarden();
                        setEditingKetuaWarden(false);
                      }}
                      className="rounded-md border border-white/20 px-2 py-0.5 text-[11px] text-white hover:bg-white/10"
                    >
                      Asal
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setKetuaWardenDraft(ketuaWarden);
                      setEditingKetuaWarden((p) => !p);
                    }}
                    className="inline-flex items-center gap-1 rounded-md bg-white/10 px-2 py-0.5 text-[11px] font-semibold text-white hover:bg-white/20"
                  >
                    <Pencil className="h-3 w-3 text-[#E5C158]" />
                    <span>{editingKetuaWarden ? 'Batal' : 'Edit'}</span>
                  </button>
                </div>
              </div>

              {editingKetuaWarden ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setKetuaWarden({
                      nama: ketuaWardenDraft.nama.trim() || KETUA_WARDEN.nama,
                      telefon: ketuaWardenDraft.telefon.trim() || '-',
                      tempoh: ketuaWardenDraft.tempoh.trim() || KETUA_WARDEN.tempoh,
                    });
                    setEditingKetuaWarden(false);
                  }}
                  className="no-print mt-3 space-y-2"
                >
                  <input
                    type="text"
                    value={ketuaWardenDraft.nama}
                    onChange={(e) =>
                      setKetuaWardenDraft({ ...ketuaWardenDraft, nama: e.target.value })
                    }
                    placeholder="Nama Ketua Warden"
                    className="h-8 w-full rounded-md bg-white px-2.5 text-xs font-semibold text-slate-900"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={ketuaWardenDraft.telefon}
                      onChange={(e) =>
                        setKetuaWardenDraft({ ...ketuaWardenDraft, telefon: e.target.value })
                      }
                      placeholder="No. Telefon"
                      className="h-8 rounded-md bg-white px-2.5 text-xs text-slate-900"
                    />
                    <input
                      type="text"
                      value={ketuaWardenDraft.tempoh}
                      onChange={(e) =>
                        setKetuaWardenDraft({ ...ketuaWardenDraft, tempoh: e.target.value })
                      }
                      placeholder="Tempoh"
                      className="h-8 rounded-md bg-white px-2.5 text-xs text-slate-900"
                    />
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      className="rounded-md bg-[#C89B2B] px-3 py-1 text-xs font-bold text-[#0B1930]"
                    >
                      Simpan
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  <div className="font-display mt-2 text-lg font-bold">{ketuaWarden.nama}</div>
                  <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-slate-300">
                    <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                      <Phone className="h-3.5 w-3.5 text-[#E5C158]" />
                      {ketuaWarden.telefon}
                    </span>
                    <span>Tempoh: {ketuaWarden.tempoh}</span>
                  </div>
                </>
              )}
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-7">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 uppercase">
                  <Clock className="h-4 w-4 text-[#C89B2B]" />
                  <span>Waktu Bertugas Rasmi Warden & Guru Bertugas</span>
                </div>
                <div className="no-print flex items-center gap-1.5">
                  {isWaktuTugasCustom && (
                    <button
                      type="button"
                      onClick={() => {
                        resetWaktuTugas();
                        setEditingWaktu(false);
                      }}
                      className="rounded-md border border-slate-200 px-2 py-0.5 text-[11px] font-semibold text-slate-600"
                    >
                      Asal
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setWaktuDraft(waktuTugas.map((w) => ({ ...w })));
                      setEditingWaktu((p) => !p);
                    }}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700 hover:border-[#0F2547]"
                  >
                    <Pencil className="h-3 w-3 text-[#C89B2B]" />
                    <span>{editingWaktu ? 'Batal' : 'Edit'}</span>
                  </button>
                </div>
              </div>

              {editingWaktu ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setWaktuTugas(
                      waktuDraft.filter((w) => w.kategori.trim() || w.masa.trim())
                    );
                    setEditingWaktu(false);
                  }}
                  className="no-print mt-3 space-y-2"
                >
                  {waktuDraft.map((w, idx) => (
                    <div key={idx} className="grid grid-cols-1 gap-2 sm:grid-cols-12">
                      <input
                        type="text"
                        value={w.kategori}
                        onChange={(e) =>
                          setWaktuDraft((prev) =>
                            prev.map((row, rIdx) =>
                              rIdx === idx ? { ...row, kategori: e.target.value } : row
                            )
                          )
                        }
                        className="h-8 rounded-md border border-slate-300 px-2 text-xs sm:col-span-7"
                      />
                      <input
                        type="text"
                        value={w.masa}
                        onChange={(e) =>
                          setWaktuDraft((prev) =>
                            prev.map((row, rIdx) =>
                              rIdx === idx ? { ...row, masa: e.target.value } : row
                            )
                          )
                        }
                        className="h-8 rounded-md border border-slate-300 px-2 font-mono text-xs sm:col-span-5"
                      />
                    </div>
                  ))}
                  <div className="flex justify-end gap-2">
                    <button
                      type="submit"
                      className="rounded-lg bg-[#0F2547] px-3 py-1 text-xs font-semibold text-white"
                    >
                      Simpan Waktu
                    </button>
                  </div>
                </form>
              ) : (
                <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  {waktuTugas.map((w, idx) => (
                    <div key={idx} className="rounded-lg bg-slate-50 p-3">
                      <div className="text-[11px] font-medium text-slate-600">{w.kategori}</div>
                      <div className="mt-1 font-mono text-xs font-bold text-[#0F2547] tabular-nums">
                        {w.masa}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Kumpulan Warden A-F */}
          <div className="space-y-2.5">
            {isWardenGroupsCustom && (
              <div className="no-print flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    resetWardenGroups();
                    setEditingGroupKey(null);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Set Semula Kumpulan Warden</span>
                </button>
              </div>
            )}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {wardenGroups.map((wg) => {
                const s1 = findStaffByText(wg.warden1);
                const s2 = findStaffByText(wg.warden2);
                const isEditingGroup = editingGroupKey === wg.kumpulan;
                return (
                  <div
                    key={wg.kumpulan}
                    className="rounded-xl border border-slate-200 bg-white p-4"
                  >
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                      <span className="font-display text-sm font-bold text-[#0F2547]">
                        Kumpulan {wg.kumpulan}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            if (isEditingGroup) {
                              setEditingGroupKey(null);
                            } else {
                              setEditingGroupKey(wg.kumpulan);
                              setGroupDraft({ ...wg });
                            }
                          }}
                          className="no-print rounded-md border border-slate-200 p-1 text-slate-600 hover:border-[#0F2547]"
                          title="Edit kumpulan warden"
                        >
                          <Pencil className="h-3 w-3 text-[#C89B2B]" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setHighlightGroup(
                              highlightGroup === wg.kumpulan ? 'semua' : wg.kumpulan
                            )
                          }
                          className={`rounded-md px-2 py-0.5 text-[11px] font-semibold transition-colors ${
                            highlightGroup === wg.kumpulan
                              ? 'bg-[#0F2547] text-white'
                              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                          }`}
                        >
                          {highlightGroup === wg.kumpulan ? 'Sedang Ditapis' : 'Serlah Tarikh'}
                        </button>
                      </div>
                    </div>

                    {isEditingGroup ? (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          setWardenGroups((prev) =>
                            prev.map((item) =>
                              item.kumpulan === wg.kumpulan ? groupDraft : item
                            )
                          );
                          setEditingGroupKey(null);
                        }}
                        className="no-print mt-3 space-y-2 text-xs"
                      >
                        <input
                          type="text"
                          value={groupDraft.warden1}
                          onChange={(e) =>
                            setGroupDraft({ ...groupDraft, warden1: e.target.value })
                          }
                          placeholder="Warden 1"
                          className="h-8 w-full rounded-md border border-slate-300 px-2 text-xs font-semibold"
                        />
                        <input
                          type="text"
                          value={groupDraft.tel1}
                          onChange={(e) =>
                            setGroupDraft({ ...groupDraft, tel1: e.target.value })
                          }
                          placeholder="Tel 1"
                          className="h-8 w-full rounded-md border border-slate-300 px-2 font-mono text-xs"
                        />
                        <input
                          type="text"
                          value={groupDraft.warden2}
                          onChange={(e) =>
                            setGroupDraft({ ...groupDraft, warden2: e.target.value })
                          }
                          placeholder="Warden 2"
                          className="h-8 w-full rounded-md border border-slate-300 px-2 text-xs font-semibold"
                        />
                        <input
                          type="text"
                          value={groupDraft.tel2}
                          onChange={(e) =>
                            setGroupDraft({ ...groupDraft, tel2: e.target.value })
                          }
                          placeholder="Tel 2"
                          className="h-8 w-full rounded-md border border-slate-300 px-2 font-mono text-xs"
                        />
                        <div className="flex justify-end gap-1.5 pt-1">
                          <button
                            type="button"
                            onClick={() => setEditingGroupKey(null)}
                            className="rounded border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-600"
                          >
                            Batal
                          </button>
                          <button
                            type="submit"
                            className="rounded bg-[#0F2547] px-2.5 py-1 text-[11px] font-semibold text-white"
                          >
                            Simpan
                          </button>
                        </div>
                      </form>
                    ) : (
                      <div className="mt-3 space-y-2.5 text-xs">
                        <div>
                          {s1 ? (
                            <button
                              type="button"
                              onClick={() => onSelectStaff(s1)}
                              className="font-semibold text-slate-900 hover:text-[#0F2547] hover:underline"
                            >
                              {wg.warden1}
                            </button>
                          ) : (
                            <div className="font-semibold text-slate-900">{wg.warden1}</div>
                          )}
                          <div className="font-mono text-slate-500 tabular-nums">{wg.tel1}</div>
                        </div>
                        <div>
                          {s2 ? (
                            <button
                              type="button"
                              onClick={() => onSelectStaff(s2)}
                              className="font-semibold text-slate-900 hover:text-[#0F2547] hover:underline"
                            >
                              {wg.warden2}
                            </button>
                          ) : (
                            <div className="font-semibold text-slate-900">{wg.warden2}</div>
                          )}
                          <div className="font-mono text-slate-500 tabular-nums">{wg.tel2}</div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Monthly Warden Schedule */}
          <div className="rounded-xl border border-slate-200 bg-white">
            <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="font-display text-base font-bold text-slate-900">
                  Jadual Giliran Harian Warden 2026
                </h3>
                <p className="text-xs text-slate-500">
                  Jumaat & Sabtu ditanda sebagai hujung minggu (WB 24 jam)
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {isMonthlyCustom && (
                  <button
                    type="button"
                    onClick={() => {
                      resetMonthlySchedules();
                      setEditingScheduleMonth(false);
                    }}
                    className="no-print inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Asal</span>
                  </button>
                )}
                {selectedWardenMonth !== 'Januari' && (
                  <button
                    type="button"
                    onClick={() => setEditingScheduleMonth((p) => !p)}
                    className={`no-print inline-flex h-9 items-center gap-1 rounded-lg border px-3 text-xs font-semibold ${
                      editingScheduleMonth
                        ? 'border-[#0F2547] bg-[#0F2547] text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-[#0F2547]'
                    }`}
                  >
                    <Pencil className="h-3.5 w-3.5 text-[#C89B2B]" />
                    <span>{editingScheduleMonth ? 'Selesai Edit' : 'Edit Giliran'}</span>
                  </button>
                )}
                <select
                  value={selectedWardenMonth}
                  onChange={(e) => {
                    setSelectedWardenMonth(e.target.value);
                    setEditingScheduleMonth(false);
                  }}
                  className="h-9 rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm font-medium text-slate-800 focus:border-[#0F2547] focus:outline-none"
                  aria-label="Pilih bulan jadual warden"
                >
                  {monthlySchedules.map((m) => (
                    <option key={m.bulan} value={m.bulan}>
                      {m.bulan} 2026
                    </option>
                  ))}
                </select>
                <select
                  value={highlightGroup}
                  onChange={(e) => setHighlightGroup(e.target.value)}
                  className="h-9 rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm font-medium text-slate-800 focus:border-[#0F2547] focus:outline-none"
                  aria-label="Tapis kumpulan warden"
                >
                  <option value="semua">Semua Kumpulan (A–F)</option>
                  {wardenGroups.map((wg) => (
                    <option key={wg.kumpulan} value={wg.kumpulan}>
                      Kumpulan {wg.kumpulan}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {selectedWardenMonth === 'Januari' ? (
              <div className="p-6 text-sm text-slate-600">
                Jadual huruf kumpulan giliran warden dalam Buku Pengurusan 2026 bermula secara rasmi pada bulan <strong>Februari 2026</strong> (Kumpulan E pada 1 Feb 2026). Sila pilih bulan Februari–Disember 2026 untuk paparan atau suntingan giliran harian A–F.
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2 p-4 sm:grid-cols-4 md:grid-cols-7">
                {activeMonthSchedule.days.map((d) => {
                  const isHighlighted =
                    highlightGroup !== 'semua' && d.kumpulan === highlightGroup;
                  const isDimmed =
                    highlightGroup !== 'semua' && d.kumpulan !== highlightGroup;
                  return (
                    <div
                      key={d.tarikh}
                      className={`rounded-lg border p-2.5 transition-colors ${
                        isHighlighted
                          ? 'border-[#0F2547] bg-[#0F2547] text-white'
                          : d.isWeekend
                          ? 'border-amber-200 bg-amber-50/70 text-slate-900'
                          : 'border-slate-200 bg-white text-slate-900'
                      } ${isDimmed ? 'opacity-40' : ''}`}
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-mono font-bold tabular-nums">
                          {String(d.tarikh).padStart(2, '0')}
                        </span>
                        <span
                          className={`text-[11px] ${
                            isHighlighted ? 'text-slate-200' : 'text-slate-500'
                          }`}
                        >
                          {d.hari.slice(0, 3)}
                        </span>
                      </div>

                      {editingScheduleMonth ? (
                        <div className="no-print mt-2 space-y-1.5">
                          <select
                            value={d.kumpulan}
                            onChange={(e) => handleCycleDayGroup(d.tarikh, e.target.value)}
                            className="h-7 w-full rounded border border-slate-300 bg-white px-1.5 font-mono text-xs font-bold text-[#0F2547]"
                          >
                            {WARDEN_GROUP_OPTIONS.map((g) => (
                              <option key={g} value={g}>
                                Kump. {g}
                              </option>
                            ))}
                          </select>
                          <label className="flex items-center gap-1 text-[10px] font-medium text-slate-600">
                            <input
                              type="checkbox"
                              checked={d.isWeekend}
                              onChange={() => handleToggleDayWeekend(d.tarikh)}
                            />
                            <span>WB 24j</span>
                          </label>
                        </div>
                      ) : (
                        <div className="mt-2 flex items-center justify-between">
                          <span
                            className={`font-display text-sm font-bold ${
                              isHighlighted ? 'text-[#E5C158]' : 'text-[#0F2547]'
                            }`}
                          >
                            Kump. {d.kumpulan}
                          </span>
                          <span
                            className={`font-mono text-[10px] ${
                              isHighlighted ? 'text-slate-200' : 'text-slate-500'
                            }`}
                          >
                            {d.isWeekend ? 'WB' : 'GB/WB'}
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {currentTab === 'takwim' && <TakwimView defaultPillar="hem" lockPillarFilter={true} />}
    </div>
  );
};
