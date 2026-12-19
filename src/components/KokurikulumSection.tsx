import React, { useMemo, useState } from 'react';
import {
  Calendar,
  Check,
  CheckCircle2,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Trophy,
  UserCheck,
  X,
} from 'lucide-react';
import { SCHOOL_INFO } from '../data/schoolInfo';
import {
  BIDANG_TUGAS_PENASIHAT_KOKU,
  CO_CURRICULAR_UNITS,
  KOKURIKULUM_COMMITTEES,
  PENYELARAS_KOKURIKULUM,
  TAKWIM_PERJUMPAAN_KOKU,
} from '../data/kokurikulumData';
import { CoCurricularUnit, KokurikulumMeeting, StaffMember } from '../data/types';
import { useEditableSlice } from '../utils/editableDataStore';
import { findStaffByText } from '../utils/staffLookup';
import { CommitteeViewer } from './CommitteeViewer';
import { TakwimView } from './TakwimView';

type KokurikulumTab = 'fokus' | 'jawatankuasa' | 'unit' | 'perjumpaan' | 'takwim';

interface KokurikulumSectionProps {
  activeSubTab: string;
  onChangeSubTab: (tab: string) => void;
  onSelectStaff: (staff: StaffMember) => void;
}

const DEFAULT_FOKUS_KOKURIKULUM = SCHOOL_INFO.fokusKokurikulum;

export const KokurikulumSection: React.FC<KokurikulumSectionProps> = ({
  activeSubTab,
  onChangeSubTab,
  onSelectStaff,
}) => {
  const [fokusKoku, setFokusKoku, resetFokusKoku, isFokusCustom] = useEditableSlice(
    'fokus_kokurikulum',
    DEFAULT_FOKUS_KOKURIKULUM
  );
  const [liveCommittees] = useEditableSlice('committees_kokurikulum', KOKURIKULUM_COMMITTEES);
  const [penyelarasList, setPenyelarasList, resetPenyelarasList, isPenyelarasCustom] =
    useEditableSlice('penyelaras_kokurikulum', PENYELARAS_KOKURIKULUM);
  const [unitList, setUnitList, resetUnitList, isUnitCustom] = useEditableSlice(
    'unit_kokurikulum',
    CO_CURRICULAR_UNITS
  );
  const [bidangTugasKoku, setBidangTugasKoku, resetBidangTugasKoku, isBidangTugasCustom] =
    useEditableSlice('bidang_tugas_koku', BIDANG_TUGAS_PENASIHAT_KOKU);
  const [meetingList, setMeetingList, resetMeetingList, isMeetingCustom] = useEditableSlice(
    'takwim_perjumpaan_koku',
    TAKWIM_PERJUMPAAN_KOKU
  );

  const SUB_TABS: { id: KokurikulumTab; label: string }[] = [
    { id: 'fokus', label: `Fokus Kokurikulum (${fokusKoku.length})` },
    { id: 'jawatankuasa', label: `Jawatankuasa (${liveCommittees.length})` },
    { id: 'unit', label: `Unit Kokurikulum (${unitList.length})` },
    { id: 'perjumpaan', label: `Perjumpaan Rabu (${meetingList.length})` },
    { id: 'takwim', label: 'Takwim Kokurikulum' },
  ];

  const currentTab: KokurikulumTab = SUB_TABS.some((t) => t.id === activeSubTab)
    ? (activeSubTab as KokurikulumTab)
    : 'jawatankuasa';

  const [unitCategory, setUnitCategory] = useState<'Semua' | CoCurricularUnit['kategori']>(
    'Semua'
  );
  const [unitQuery, setUnitQuery] = useState('');

  // Edit states
  const [editingFokus, setEditingFokus] = useState(false);
  const [fokusDraft, setFokusDraft] = useState('');

  const [editingPenyelaras, setEditingPenyelaras] = useState(false);
  const [penyelarasDraft, setPenyelarasDraft] = useState(PENYELARAS_KOKURIKULUM);

  const [editingUnitId, setEditingUnitId] = useState<string | 'new' | null>(null);
  const [unitDraft, setUnitDraft] = useState<{
    kategori: CoCurricularUnit['kategori'];
    nama: string;
    guruText: string;
  }>({
    kategori: 'Kelab',
    nama: '',
    guruText: '',
  });

  const [editingBidangTugas, setEditingBidangTugas] = useState(false);
  const [bidangTugasDraft, setBidangTugasDraft] = useState('');

  const [editingMeetingIdx, setEditingMeetingIdx] = useState<number | 'new' | null>(null);
  const [meetingDraft, setMeetingDraft] = useState<KokurikulumMeeting>({
    bil: 1,
    tarikh: '',
    kelabPersatuan: '',
    badanUniform: '',
    sukanPermainan: '',
    catatan: '',
    isBreakNotice: false,
  });

  const filteredUnits = useMemo(() => {
    const q = unitQuery.trim().toLowerCase();
    return unitList.filter((u) => {
      if (unitCategory !== 'Semua' && u.kategori !== unitCategory) return false;
      if (!q) return true;
      return (
        u.nama.toLowerCase().includes(q) ||
        u.kategori.toLowerCase().includes(q) ||
        u.guruPenasihat.some((g) => g.toLowerCase().includes(q))
      );
    });
  }, [unitList, unitCategory, unitQuery]);

  const handleSaveUnit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = unitDraft.nama.trim();
    if (!cleanName) return;
    const guruPenasihat = unitDraft.guruText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    if (editingUnitId === 'new') {
      const newUnit: CoCurricularUnit = {
        id: `unit-${Date.now()}`,
        kategori: unitDraft.kategori,
        nama: cleanName,
        guruPenasihat,
      };
      setUnitList((prev) => [...prev, newUnit]);
    } else if (editingUnitId) {
      setUnitList((prev) =>
        prev.map((u) =>
          u.id === editingUnitId
            ? { ...u, kategori: unitDraft.kategori, nama: cleanName, guruPenasihat }
            : u
        )
      );
    }
    setEditingUnitId(null);
  };

  const handleSaveMeeting = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned: KokurikulumMeeting = {
      bil: Number(meetingDraft.bil) || meetingList.length + 1,
      tarikh: meetingDraft.tarikh.trim() || '-',
      isBreakNotice: Boolean(meetingDraft.isBreakNotice),
      kelabPersatuan: meetingDraft.isBreakNotice
        ? undefined
        : meetingDraft.kelabPersatuan?.trim() || undefined,
      badanUniform: meetingDraft.isBreakNotice
        ? undefined
        : meetingDraft.badanUniform?.trim() || undefined,
      sukanPermainan: meetingDraft.isBreakNotice
        ? undefined
        : meetingDraft.sukanPermainan?.trim() || undefined,
      catatan: meetingDraft.catatan?.trim() || undefined,
    };

    if (editingMeetingIdx === 'new') {
      setMeetingList((prev) => [...prev, cleaned]);
    } else if (typeof editingMeetingIdx === 'number') {
      setMeetingList((prev) => prev.map((m, i) => (i === editingMeetingIdx ? cleaned : m)));
    }
    setEditingMeetingIdx(null);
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
                Komponen 4 · Pembangunan Bakat, Sukan & PAJSK
              </div>
              <h2 className="font-display mt-1 text-lg font-bold text-slate-900">
                Fokus Pengurusan Kokurikulum 2026
              </h2>
            </div>
            <div className="no-print flex items-center gap-2">
              {isFokusCustom && (
                <button
                  type="button"
                  onClick={resetFokusKoku}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Set Semula</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setFokusDraft(fokusKoku.join('\n'));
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
                setFokusKoku(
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
                Senarai Fokus Kokurikulum (satu perkara setiap baris)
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
              {fokusKoku.map((item, idx) => (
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
          committees={KOKURIKULUM_COMMITTEES}
          onSelectStaff={onSelectStaff}
          title="Jawatankuasa Pengurusan Kokurikulum"
          subtitle={`${liveCommittees.length} jawatankuasa induk, pembangunan sukan, PAJSK, Redaksi Nukleus, Koperasi, PIKeBM & Tugas Khas (Disegerak automatik)`}
        />
      )}

      {currentTab === 'unit' && (
        <div className="space-y-6">
          {/* Penyelaras Induk */}
          <div className="space-y-2.5">
            <div className="no-print flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                Penyelaras Induk Kokurikulum
              </div>
              <div className="flex items-center gap-1.5">
                {isPenyelarasCustom && (
                  <button
                    type="button"
                    onClick={() => {
                      resetPenyelarasList();
                      setEditingPenyelaras(false);
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-600"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Asal</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setPenyelarasDraft(penyelarasList.map((p) => ({ ...p })));
                    setEditingPenyelaras((p) => !p);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-[#0F2547]"
                >
                  <Pencil className="h-3 w-3 text-[#C89B2B]" />
                  <span>{editingPenyelaras ? 'Batal' : 'Edit Penyelaras'}</span>
                </button>
              </div>
            </div>

            {editingPenyelaras ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setPenyelarasList(
                    penyelarasDraft.filter((p) => p.bidang.trim() || p.nama.trim())
                  );
                  setEditingPenyelaras(false);
                }}
                className="no-print rounded-xl border border-[#0F2547]/30 bg-white p-4 space-y-2.5"
              >
                {penyelarasDraft.map((p, idx) => (
                  <div key={idx} className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <input
                      type="text"
                      value={p.bidang}
                      onChange={(e) =>
                        setPenyelarasDraft((prev) =>
                          prev.map((row, rIdx) =>
                            rIdx === idx ? { ...row, bidang: e.target.value } : row
                          )
                        )
                      }
                      className="h-8 rounded-lg border border-slate-300 px-2.5 text-xs font-semibold"
                    />
                    <input
                      type="text"
                      value={p.nama}
                      onChange={(e) =>
                        setPenyelarasDraft((prev) =>
                          prev.map((row, rIdx) =>
                            rIdx === idx ? { ...row, nama: e.target.value } : row
                          )
                        )
                      }
                      className="h-8 rounded-lg border border-slate-300 px-2.5 text-xs"
                    />
                  </div>
                ))}
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingPenyelaras(false)}
                    className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-700"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="rounded-lg bg-[#0F2547] px-3.5 py-1 text-xs font-semibold text-white"
                  >
                    Simpan Penyelaras
                  </button>
                </div>
              </form>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {penyelarasList.map((p) => {
                  const found = findStaffByText(p.nama);
                  return (
                    <div
                      key={p.bidang}
                      className="rounded-xl border border-slate-200 bg-white p-4"
                    >
                      <div className="text-xs font-semibold text-[#C89B2B] uppercase">
                        {p.bidang}
                      </div>
                      {found ? (
                        <button
                          type="button"
                          onClick={() => onSelectStaff(found)}
                          className="mt-1 flex items-center gap-1.5 text-left text-sm font-bold text-[#0F2547] hover:underline"
                        >
                          <UserCheck className="h-4 w-4 shrink-0 text-[#C89B2B]" />
                          <span>{p.nama}</span>
                        </button>
                      ) : (
                        <div className="mt-1 text-sm font-bold text-slate-900">{p.nama}</div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Filter, Search & Unit Actions */}
          <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  'Semua',
                  'Kelab',
                  'Persatuan Akademik',
                  'Sukan & Permainan',
                  'Unit Beruniform',
                ] as const
              ).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setUnitCategory(cat)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    unitCategory === cat
                      ? 'bg-[#0F2547] text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative w-full sm:w-64">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={unitQuery}
                  onChange={(e) => setUnitQuery(e.target.value)}
                  placeholder="Cari unit atau guru penasihat..."
                  className="h-9 w-full rounded-lg border border-slate-200 bg-white pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F2547] focus:outline-none"
                />
              </div>
              {isUnitCustom && (
                <button
                  type="button"
                  onClick={() => {
                    resetUnitList();
                    setEditingUnitId(null);
                  }}
                  className="no-print inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Set Semula</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setEditingUnitId('new');
                  setUnitDraft({
                    kategori: unitCategory === 'Semua' ? 'Kelab' : unitCategory,
                    nama: '',
                    guruText: '',
                  });
                }}
                className="no-print inline-flex h-9 items-center gap-1 rounded-lg bg-[#0F2547] px-3 text-xs font-semibold text-white hover:bg-[#163464]"
              >
                <Plus className="h-3.5 w-3.5 text-[#E5C158]" />
                <span>Tambah Unit</span>
              </button>
            </div>
          </div>

          {/* Add / Edit Unit Form */}
          {editingUnitId !== null && (
            <form
              onSubmit={handleSaveUnit}
              className="no-print rounded-xl border border-[#0F2547]/30 bg-white p-5 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#0F2547] uppercase">
                  {editingUnitId === 'new'
                    ? 'Tambah Unit Kokurikulum Baharu'
                    : `Edit Unit: ${unitDraft.nama}`}
                </span>
                <button
                  type="button"
                  onClick={() => setEditingUnitId(null)}
                  className="rounded-md p-1 text-slate-400 hover:text-slate-700"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 uppercase">
                    Kategori
                  </label>
                  <select
                    value={unitDraft.kategori}
                    onChange={(e) =>
                      setUnitDraft({
                        ...unitDraft,
                        kategori: e.target.value as CoCurricularUnit['kategori'],
                      })
                    }
                    className="mt-1 h-8 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs"
                  >
                    <option value="Kelab">Kelab</option>
                    <option value="Persatuan Akademik">Persatuan Akademik</option>
                    <option value="Sukan & Permainan">Sukan & Permainan</option>
                    <option value="Unit Beruniform">Unit Beruniform</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 uppercase">
                    Nama Unit Kokurikulum
                  </label>
                  <input
                    type="text"
                    value={unitDraft.nama}
                    onChange={(e) => setUnitDraft({ ...unitDraft, nama: e.target.value })}
                    placeholder="cth: Kelab Robotik"
                    className="mt-1 h-8 w-full rounded-lg border border-slate-300 px-2.5 text-xs font-semibold"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 uppercase">
                  Senarai Guru Penasihat (satu nama setiap baris, tambah (K) untuk ketua)
                </label>
                <textarea
                  rows={4}
                  value={unitDraft.guruText}
                  onChange={(e) => setUnitDraft({ ...unitDraft, guruText: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingUnitId(null)}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#0F2547] px-3.5 py-1.5 text-xs font-semibold text-white"
                >
                  Simpan Unit
                </button>
              </div>
            </form>
          )}

          {/* Units Grid */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredUnits.map((u) => (
              <div
                key={u.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold tracking-wider text-[#C89B2B] uppercase">
                      {u.kategori}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingUnitId(u.id);
                          setUnitDraft({
                            kategori: u.kategori,
                            nama: u.nama,
                            guruText: u.guruPenasihat.join('\n'),
                          });
                        }}
                        className="no-print rounded border border-slate-200 p-1 text-slate-600 hover:border-[#0F2547]"
                        title="Edit unit"
                      >
                        <Pencil className="h-3 w-3 text-[#C89B2B]" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setUnitList((prev) => prev.filter((item) => item.id !== u.id))
                        }
                        className="no-print rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                        title="Padam unit"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                      <Trophy className="h-3.5 w-3.5 text-slate-400" />
                    </div>
                  </div>
                  <h3 className="font-display mt-1 text-base font-bold text-slate-900">
                    {u.nama}
                  </h3>
                </div>
                <div className="mt-3 border-t border-slate-100 pt-3">
                  <div className="mb-1.5 text-[11px] font-semibold text-slate-500 uppercase">
                    Guru Penasihat ({u.guruPenasihat.length})
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {u.guruPenasihat.map((g, idx) => {
                      const found = findStaffByText(g);
                      return found ? (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => onSelectStaff(found)}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-left text-xs font-medium text-slate-800 hover:border-[#0F2547] hover:text-[#0F2547]"
                        >
                          <UserCheck className="h-3 w-3 shrink-0 text-[#C89B2B]" />
                          <span>{g}</span>
                        </button>
                      ) : (
                        <span
                          key={idx}
                          className="rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-700"
                        >
                          {g}
                        </span>
                      );
                    })}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Bidang Tugas Penasihat */}
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-base font-bold text-slate-900">
                Bidang Tugas Guru Penasihat Kelab, Persatuan, Sukan & Unit Beruniform
              </h3>
              <div className="no-print flex items-center gap-1.5">
                {isBidangTugasCustom && (
                  <button
                    type="button"
                    onClick={resetBidangTugasKoku}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-600"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Asal</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setBidangTugasDraft(bidangTugasKoku.join('\n'));
                    setEditingBidangTugas((p) => !p);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-[#0F2547]"
                >
                  <Pencil className="h-3 w-3 text-[#C89B2B]" />
                  <span>{editingBidangTugas ? 'Batal' : 'Edit'}</span>
                </button>
              </div>
            </div>

            {editingBidangTugas ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setBidangTugasKoku(
                    bidangTugasDraft
                      .split('\n')
                      .map((s) => s.trim())
                      .filter(Boolean)
                  );
                  setEditingBidangTugas(false);
                }}
                className="no-print mt-3 space-y-3"
              >
                <textarea
                  rows={7}
                  value={bidangTugasDraft}
                  onChange={(e) => setBidangTugasDraft(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingBidangTugas(false)}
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
              <ul className="mt-3 space-y-2">
                {bidangTugasKoku.map((t, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm text-slate-700">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0F2547]" />
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {currentTab === 'perjumpaan' && (
        <div className="rounded-xl border border-slate-200 bg-white">
          <div className="flex flex-col gap-3 border-b border-slate-200 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-[#C89B2B]" />
                <h2 className="font-display text-base font-bold text-slate-900">
                  Takwim Perjumpaan Kokurikulum Hari Rabu Tahun 2026
                </h2>
              </div>
              <p className="mt-0.5 text-xs text-slate-500">
                Jadual giliran waktu perjumpaan Kelab & Persatuan, Badan Beruniform dan Sukan & Permainan
              </p>
            </div>
            <div className="no-print flex flex-wrap items-center gap-2">
              {isMeetingCustom && (
                <button
                  type="button"
                  onClick={() => {
                    resetMeetingList();
                    setEditingMeetingIdx(null);
                  }}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 px-2.5 text-xs font-semibold text-slate-600"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Set Semula</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setEditingMeetingIdx('new');
                  setMeetingDraft({
                    bil: meetingList.length + 1,
                    tarikh: '',
                    kelabPersatuan: '',
                    badanUniform: '',
                    sukanPermainan: '',
                    catatan: '',
                    isBreakNotice: false,
                  });
                }}
                className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#0F2547] px-3 text-xs font-semibold text-white hover:bg-[#163464]"
              >
                <Plus className="h-3.5 w-3.5 text-[#E5C158]" />
                <span>Tambah Tarikh</span>
              </button>
            </div>
          </div>

          {editingMeetingIdx !== null && (
            <form
              onSubmit={handleSaveMeeting}
              className="no-print border-b border-slate-200 bg-slate-50/80 p-4 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#0F2547] uppercase">
                  {editingMeetingIdx === 'new'
                    ? 'Tambah Perjumpaan Kokurikulum'
                    : `Edit Perjumpaan Bil. ${meetingDraft.bil}`}
                </span>
                <button
                  type="button"
                  onClick={() => setEditingMeetingIdx(null)}
                  className="rounded-md p-1 text-slate-400 hover:text-slate-700"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-6">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 uppercase">
                    Bil
                  </label>
                  <input
                    type="number"
                    value={meetingDraft.bil}
                    onChange={(e) =>
                      setMeetingDraft({ ...meetingDraft, bil: Number(e.target.value) || 1 })
                    }
                    className="mt-1 h-8 w-full rounded-lg border border-slate-300 bg-white px-2.5 font-mono text-xs"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-semibold text-slate-600 uppercase">
                    Tarikh (Rabu)
                  </label>
                  <input
                    type="text"
                    value={meetingDraft.tarikh}
                    onChange={(e) => setMeetingDraft({ ...meetingDraft, tarikh: e.target.value })}
                    placeholder="cth: 15/7/2026"
                    className="mt-1 h-8 w-full rounded-lg border border-slate-300 bg-white px-2.5 font-mono text-xs"
                  />
                </div>
                <div className="flex items-end sm:col-span-3">
                  <label className="inline-flex items-center gap-2 pb-1.5 text-xs font-semibold text-slate-700">
                    <input
                      type="checkbox"
                      checked={Boolean(meetingDraft.isBreakNotice)}
                      onChange={(e) =>
                        setMeetingDraft({ ...meetingDraft, isBreakNotice: e.target.checked })
                      }
                    />
                    <span>Notis Tiada Perjumpaan / Cuti</span>
                  </label>
                </div>

                {!meetingDraft.isBreakNotice && (
                  <>
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-semibold text-slate-600 uppercase">
                        Kelab & Persatuan
                      </label>
                      <input
                        type="text"
                        value={meetingDraft.kelabPersatuan ?? ''}
                        onChange={(e) =>
                          setMeetingDraft({ ...meetingDraft, kelabPersatuan: e.target.value })
                        }
                        placeholder="3.00 – 4.00 pm"
                        className="mt-1 h-8 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-semibold text-slate-600 uppercase">
                        Badan Beruniform
                      </label>
                      <input
                        type="text"
                        value={meetingDraft.badanUniform ?? ''}
                        onChange={(e) =>
                          setMeetingDraft({ ...meetingDraft, badanUniform: e.target.value })
                        }
                        placeholder="4.00 – 5.00 pm"
                        className="mt-1 h-8 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-semibold text-slate-600 uppercase">
                        Sukan & Permainan
                      </label>
                      <input
                        type="text"
                        value={meetingDraft.sukanPermainan ?? ''}
                        onChange={(e) =>
                          setMeetingDraft({ ...meetingDraft, sukanPermainan: e.target.value })
                        }
                        placeholder="3.00 – 4.00 pm"
                        className="mt-1 h-8 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs"
                      />
                    </div>
                  </>
                )}

                <div className="sm:col-span-6">
                  <label className="block text-[11px] font-semibold text-slate-600 uppercase">
                    Catatan
                  </label>
                  <input
                    type="text"
                    value={meetingDraft.catatan ?? ''}
                    onChange={(e) => setMeetingDraft({ ...meetingDraft, catatan: e.target.value })}
                    className="mt-1 h-8 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingMeetingIdx(null)}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#0F2547] px-3.5 py-1.5 text-xs font-semibold text-white"
                >
                  Simpan Baris
                </button>
              </div>
            </form>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold tracking-wider text-slate-500 uppercase">
                <tr>
                  <th className="px-4 py-3">Bil</th>
                  <th className="px-4 py-3">Tarikh (Rabu)</th>
                  <th className="px-4 py-3">Kelab & Persatuan</th>
                  <th className="px-4 py-3">Badan Beruniform</th>
                  <th className="px-4 py-3">Sukan & Permainan</th>
                  <th className="px-4 py-3">Catatan</th>
                  <th className="no-print px-4 py-3 text-right">Edit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {meetingList.map((row, idx) => (
                  <tr
                    key={`${row.bil}-${idx}`}
                    className={row.isBreakNotice ? 'bg-amber-50/70' : 'hover:bg-slate-50/70'}
                  >
                    <td className="px-4 py-3 font-mono text-xs font-bold text-[#0F2547] tabular-nums">
                      {row.bil}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-800 tabular-nums whitespace-nowrap">
                      {row.tarikh}
                    </td>
                    {row.isBreakNotice ? (
                      <td colSpan={4} className="px-4 py-3 text-xs font-semibold text-amber-900">
                        {row.catatan}
                      </td>
                    ) : (
                      <>
                        <td className="px-4 py-3 font-mono text-xs text-slate-700 tabular-nums">
                          {row.kelabPersatuan || '—'}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-slate-700 tabular-nums">
                          {row.badanUniform || '—'}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-slate-700 tabular-nums">
                          {row.sukanPermainan || '—'}
                        </td>
                        <td className="px-4 py-3 text-xs font-medium text-slate-700">
                          {row.catatan || '—'}
                        </td>
                      </>
                    )}
                    <td className="no-print px-4 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingMeetingIdx(idx);
                            setMeetingDraft({ ...row });
                          }}
                          className="rounded-md border border-slate-200 bg-white p-1 text-slate-600 hover:border-[#0F2547]"
                          title="Edit perjumpaan"
                        >
                          <Pencil className="h-3.5 w-3.5 text-[#C89B2B]" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setMeetingList((prev) => prev.filter((_, i) => i !== idx))
                          }
                          className="rounded-md p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                          title="Padam perjumpaan"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {currentTab === 'takwim' && (
        <TakwimView defaultPillar="kokurikulum" lockPillarFilter={true} />
      )}
    </div>
  );
};
