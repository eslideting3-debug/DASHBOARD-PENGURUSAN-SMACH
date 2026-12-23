import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Building2,
  CalendarCheck2,
  Check,
  CheckCircle2,
  Database,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import { SCHOOL_INFO } from '../data/schoolInfo';
import {
  CATATAN_TUGAS_GBM,
  JADUAL_GURU_BERTUGAS,
  PENTADBIRAN_COMMITTEES,
  PROFESIONALISME_GURU,
} from '../data/pentadbiranData';
import { RegulationItem, StaffMember, WeeklyDuty } from '../data/types';
import { useEditableSlice } from '../utils/editableDataStore';
import { findStaffByText } from '../utils/staffLookup';
import { CommitteeViewer } from './CommitteeViewer';
import { EmisDashboardView } from './EmisDashboardView';
import { TakwimPengisianSistemView } from './TakwimPengisianSistemView';
import { TakwimView } from './TakwimView';

type PentadbiranTab =
  | 'fokus'
  | 'jawatankuasa'
  | 'profesionalisme'
  | 'bertugas'
  | 'pelan'
  | 'emis'
  | 'takwim-sistem'
  | 'takwim';

interface PentadbiranSectionProps {
  activeSubTab: string;
  onChangeSubTab: (tab: string) => void;
  onSelectStaff: (staff: StaffMember) => void;
}

const DEFAULT_FOKUS_PENTADBIRAN = SCHOOL_INFO.fokusPentadbiran;
const DEFAULT_PELAN_KELAS = SCHOOL_INFO.pelanSusunanKelas;

export const PentadbiranSection: React.FC<PentadbiranSectionProps> = ({
  activeSubTab,
  onChangeSubTab,
  onSelectStaff,
}) => {
  const [fokusList, setFokusList, resetFokus, isFokusCustom] = useEditableSlice(
    'fokus_pentadbiran',
    DEFAULT_FOKUS_PENTADBIRAN
  );
  const [liveCommittees] = useEditableSlice('committees_pentadbiran', PENTADBIRAN_COMMITTEES);
  const [regulations, setRegulations, resetRegulations, isRegCustom] = useEditableSlice(
    'profesionalisme_guru',
    PROFESIONALISME_GURU
  );
  const [catatanGbm, setCatatanGbm, resetCatatanGbm, isCatatanGbmCustom] = useEditableSlice(
    'catatan_tugas_gbm',
    CATATAN_TUGAS_GBM
  );
  const [dutyList, setDutyList, resetDutyList, isDutyCustom] = useEditableSlice(
    'jadual_guru_bertugas',
    JADUAL_GURU_BERTUGAS
  );
  const [pelanList, setPelanList, resetPelan, isPelanCustom] = useEditableSlice(
    'pelan_susunan_kelas',
    DEFAULT_PELAN_KELAS
  );

  const SUB_TABS: { id: PentadbiranTab; label: string }[] = [
    { id: 'fokus', label: `Fokus 2027 (${fokusList.length})` },
    { id: 'jawatankuasa', label: `Jawatankuasa (${liveCommittees.length})` },
    { id: 'profesionalisme', label: `Profesionalisme Guru (${regulations.length})` },
    { id: 'bertugas', label: 'Guru Bertugas Mingguan' },
    { id: 'pelan', label: 'Pelan Susunan Kelas 2027' },
    { id: 'emis', label: 'Maklumat EMIS' },
    { id: 'takwim-sistem', label: 'Takwim Pengisian Sistem' },
    { id: 'takwim', label: 'Takwim Pentadbiran' },
  ];

  const currentTab: PentadbiranTab = SUB_TABS.some((t) => t.id === activeSubTab)
    ? (activeSubTab as PentadbiranTab)
    : 'jawatankuasa';

  const [regQuery, setRegQuery] = useState('');
  const [dutyQuery, setDutyQuery] = useState('');

  // Fokus edit state
  const [editingFokus, setEditingFokus] = useState(false);
  const [fokusDraftText, setFokusDraftText] = useState('');

  // Peraturan edit state
  const [editingRegIndex, setEditingRegIndex] = useState<number | 'new' | null>(null);
  const [regDraft, setRegDraft] = useState<{ number: string; title: string; clausesText: string }>({
    number: '',
    title: '',
    clausesText: '',
  });

  // Catatan GBM edit state
  const [editingCatatanGbm, setEditingCatatanGbm] = useState(false);
  const [catatanGbmDraft, setCatatanGbmDraft] = useState('');

  // Duty edit state
  const [editingDutyIdx, setEditingDutyIdx] = useState<number | null>(null);
  const [dutyDraft, setDutyDraft] = useState<{
    tarikhLabel: string;
    isHoliday: boolean;
    holidayLabel: string;
    guruText: string;
    catatanText: string;
  }>({
    tarikhLabel: '',
    isHoliday: false,
    holidayLabel: '',
    guruText: '',
    catatanText: '',
  });

  // Pelan edit state
  const [editingPelanIdx, setEditingPelanIdx] = useState<number | null>(null);
  const [pelanDraft, setPelanDraft] = useState<{
    blok: string;
    aras: { tingkat: string; bilikText: string }[];
  }>({ blok: '', aras: [] });

  const filteredRegulations = useMemo(() => {
    const q = regQuery.trim().toLowerCase();
    return regulations
      .map((r, originalIdx) => ({ r, originalIdx }))
      .filter(({ r }) => {
        if (!q) return true;
        return (
          r.title.toLowerCase().includes(q) ||
          r.clauses.some((c) => c.toLowerCase().includes(q))
        );
      });
  }, [regulations, regQuery]);

  const filteredDuties = useMemo(() => {
    const q = dutyQuery.trim().toLowerCase();
    return dutyList
      .map((w, originalIdx) => ({ w, originalIdx }))
      .filter(({ w }) => {
        if (!q) return true;
        const hay = [
          String(w.minggu),
          w.tarikhLabel,
          w.holidayLabel ?? '',
          ...w.guruBertugas,
          ...w.catatan.map((c) => `${c.hari} ${c.aktiviti}`),
        ]
          .join(' ')
          .toLowerCase();
        return hay.includes(q);
      });
  }, [dutyList, dutyQuery]);

  const startEditReg = (idx: number, reg: RegulationItem) => {
    setEditingRegIndex(idx);
    setRegDraft({
      number: reg.number,
      title: reg.title,
      clausesText: reg.clauses.join('\n'),
    });
  };

  const handleSaveReg = (e: React.FormEvent) => {
    e.preventDefault();
    const item: RegulationItem = {
      number: regDraft.number.trim() || String(regulations.length + 1),
      title: regDraft.title.trim() || 'Peraturan Baharu',
      clauses: regDraft.clausesText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
    };
    if (editingRegIndex === 'new') {
      setRegulations((prev) => [...prev, item]);
    } else if (typeof editingRegIndex === 'number') {
      setRegulations((prev) => prev.map((r, i) => (i === editingRegIndex ? item : r)));
    }
    setEditingRegIndex(null);
  };

  const startEditDuty = (originalIdx: number, w: WeeklyDuty) => {
    setEditingDutyIdx(originalIdx);
    setDutyDraft({
      tarikhLabel: w.tarikhLabel,
      isHoliday: Boolean(w.isHoliday),
      holidayLabel: w.holidayLabel ?? '',
      guruText: w.guruBertugas.join('\n'),
      catatanText: w.catatan.map((c) => `${c.hari}: ${c.aktiviti}`).join('\n'),
    });
  };

  const handleSaveDuty = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingDutyIdx === null) return;
    const parsedCatatan = dutyDraft.catatanText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const colonIdx = line.indexOf(':');
        if (colonIdx > 0) {
          return {
            hari: line.slice(0, colonIdx).trim(),
            aktiviti: line.slice(colonIdx + 1).trim(),
          };
        }
        return { hari: 'Catatan', aktiviti: line };
      });

    setDutyList((prev) =>
      prev.map((w, idx) =>
        idx === editingDutyIdx
          ? {
              ...w,
              tarikhLabel: dutyDraft.tarikhLabel.trim() || w.tarikhLabel,
              isHoliday: dutyDraft.isHoliday,
              holidayLabel: dutyDraft.isHoliday
                ? dutyDraft.holidayLabel.trim() || 'CUTI PERSEKOLAHAN'
                : undefined,
              guruBertugas: dutyDraft.isHoliday
                ? []
                : dutyDraft.guruText
                    .split('\n')
                    .map((g) => g.trim())
                    .filter(Boolean),
              catatan: parsedCatatan,
            }
          : w
      )
    );
    setEditingDutyIdx(null);
  };

  return (
    <div className="space-y-6">
      {/* Sub-tabs */}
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
                Komponen 1 · Halatuju Pengurusan
              </div>
              <h2 className="font-display mt-1 text-lg font-bold text-slate-900">
                Fokus Pengurusan & Pentadbiran Sekolah Tahun 2027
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
              <label className="block text-xs font-semibold text-slate-700">
                Senarai Fokus Pengurusan & Pentadbiran (satu perkara setiap baris)
              </label>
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
          committees={PENTADBIRAN_COMMITTEES}
          onSelectStaff={onSelectStaff}
          title="Jawatankuasa Pengurusan & Pentadbiran"
          subtitle={`Semua ${liveCommittees.length} jawatankuasa induk, ahli jawatankuasa dan bidang tugas terkini (Disegerak automatik daripada fail rujukan)`}
          renderDetailHeaderAction={(committee) => {
            if (committee.id === 'pembangunan-fizikal') {
              return (
                <button
                  type="button"
                  onClick={() => onChangeSubTab('emis')}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F2547] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#163464] whitespace-nowrap shrink-0"
                >
                  <Database className="h-3.5 w-3.5 text-[#E5C158]" />
                  <span>Maklumat EMIS</span>
                  <ArrowRight className="h-3.5 w-3.5 text-[#E5C158]" />
                </button>
              );
            }
            return null;
          }}
        />
      )}

      {currentTab === 'profesionalisme' && (
        <div className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                Peraturan & Profesionalisme Guru
              </h2>
              <p className="text-sm text-slate-600">
                {regulations.length} panduan rasmi kehadiran, etika kerja, RPH, keselamatan dan tatacara pentadbiran
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative w-full sm:w-64">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={regQuery}
                  onChange={(e) => setRegQuery(e.target.value)}
                  placeholder="Cari peraturan (cth: HRMIS, RPH)..."
                  className="h-9 w-full rounded-lg border border-slate-200 bg-white pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F2547] focus:outline-none"
                />
              </div>
              {isRegCustom && (
                <button
                  type="button"
                  onClick={resetRegulations}
                  className="no-print inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Set Semula</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setEditingRegIndex('new');
                  setRegDraft({
                    number: String(regulations.length + 1),
                    title: '',
                    clausesText: '',
                  });
                }}
                className="no-print inline-flex h-9 items-center gap-1 rounded-lg bg-[#0F2547] px-3 text-xs font-semibold text-white hover:bg-[#163464]"
              >
                <Plus className="h-3.5 w-3.5 text-[#E5C158]" />
                <span>Tambah Peraturan</span>
              </button>
            </div>
          </div>

          {editingRegIndex !== null && (
            <form
              onSubmit={handleSaveReg}
              className="no-print rounded-xl border border-[#0F2547]/30 bg-white p-5 space-y-3"
            >
              <div className="flex items-center justify-between">
                <div className="text-xs font-bold text-[#0F2547] uppercase">
                  {editingRegIndex === 'new' ? 'Tambah Peraturan Baharu' : 'Edit Peraturan'}
                </div>
                <button
                  type="button"
                  onClick={() => setEditingRegIndex(null)}
                  className="rounded-md p-1 text-slate-400 hover:text-slate-700"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-semibold text-slate-600 uppercase">
                    No.
                  </label>
                  <input
                    type="text"
                    value={regDraft.number}
                    onChange={(e) => setRegDraft({ ...regDraft, number: e.target.value })}
                    className="mt-1 h-8 w-full rounded-lg border border-slate-300 px-2.5 font-mono text-xs"
                  />
                </div>
                <div className="sm:col-span-10">
                  <label className="block text-[11px] font-semibold text-slate-600 uppercase">
                    Tajuk Peraturan
                  </label>
                  <input
                    type="text"
                    value={regDraft.title}
                    onChange={(e) => setRegDraft({ ...regDraft, title: e.target.value })}
                    className="mt-1 h-8 w-full rounded-lg border border-slate-300 px-2.5 text-xs font-semibold"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 uppercase">
                  Klausa / Perincian (satu perkara setiap baris)
                </label>
                <textarea
                  rows={5}
                  value={regDraft.clausesText}
                  onChange={(e) => setRegDraft({ ...regDraft, clausesText: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingRegIndex(null)}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#0F2547] px-3.5 py-1.5 text-xs font-semibold text-white"
                >
                  Simpan Peraturan
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {filteredRegulations.map(({ r: reg, originalIdx }) => (
              <div
                key={`${reg.number}-${originalIdx}`}
                className="rounded-xl border border-slate-200 bg-white p-5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-3">
                    <span className="inline-flex h-7 min-w-7 shrink-0 items-center justify-center rounded-md bg-[#0F2547] px-2 font-mono text-xs font-bold text-[#E5C158] tabular-nums">
                      {reg.number}
                    </span>
                    <div>
                      <h3 className="font-display text-base font-bold text-slate-900">
                        {reg.title}
                      </h3>
                      <ul className="mt-2.5 space-y-1.5">
                        {reg.clauses.map((clause, cIdx) => (
                          <li
                            key={cIdx}
                            className="flex items-start gap-2 text-xs leading-relaxed text-slate-600"
                          >
                            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C89B2B]" />
                            <span>{clause}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  <div className="no-print flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => startEditReg(originalIdx, reg)}
                      className="rounded-md border border-slate-200 p-1 text-slate-600 hover:border-[#0F2547] hover:text-[#0F2547]"
                      title="Edit peraturan"
                    >
                      <Pencil className="h-3.5 w-3.5 text-[#C89B2B]" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setRegulations((prev) => prev.filter((_, i) => i !== originalIdx))
                      }
                      className="rounded-md p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                      title="Padam peraturan"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {currentTab === 'bertugas' && (
        <div className="space-y-6">
          {/* Catatan Tugas GBM */}
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <CalendarCheck2 className="h-4 w-4 text-[#C89B2B]" />
                <h2 className="font-display text-base font-bold text-slate-900">
                  Garis Panduan Tugas Guru Bertugas Mingguan (7.20 PG – 4.30 PTG)
                </h2>
              </div>
              <div className="no-print flex items-center gap-1.5">
                {isCatatanGbmCustom && (
                  <button
                    type="button"
                    onClick={resetCatatanGbm}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-600"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Asal</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setCatatanGbmDraft(catatanGbm.join('\n'));
                    setEditingCatatanGbm((p) => !p);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-[#0F2547]"
                >
                  <Pencil className="h-3 w-3 text-[#C89B2B]" />
                  <span>{editingCatatanGbm ? 'Batal' : 'Edit'}</span>
                </button>
              </div>
            </div>
            {editingCatatanGbm ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setCatatanGbm(
                    catatanGbmDraft
                      .split('\n')
                      .map((s) => s.trim())
                      .filter(Boolean)
                  );
                  setEditingCatatanGbm(false);
                }}
                className="no-print mt-3 space-y-3"
              >
                <textarea
                  rows={6}
                  value={catatanGbmDraft}
                  onChange={(e) => setCatatanGbmDraft(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingCatatanGbm(false)}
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
              <ul className="mt-3 grid grid-cols-1 gap-2 md:grid-cols-2">
                {catatanGbm.map((note, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 rounded-lg bg-slate-50 px-3.5 py-2.5 text-xs leading-relaxed text-slate-700"
                  >
                    <span className="font-mono font-bold text-[#0F2547] tabular-nums">
                      {idx + 1}.
                    </span>
                    <span>{note}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Search & Schedule Table */}
          <div className="rounded-xl border border-slate-200 bg-white">
            <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="font-display text-base font-bold text-slate-900">
                  Jadual Guru Bertugas Mingguan Tahun 2027
                </h3>
                <p className="text-xs text-slate-500">
                  44 minggu persekolahan & minggu cuti penggal (7 Kumpulan Tetap · klik nama guru untuk profil)
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {isDutyCustom && (
                  <button
                    type="button"
                    onClick={() => {
                      resetDutyList();
                      setEditingDutyIdx(null);
                    }}
                    className="no-print inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Set Semula Jadual</span>
                  </button>
                )}
                <div className="relative w-full sm:w-72">
                  <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={dutyQuery}
                    onChange={(e) => setDutyQuery(e.target.value)}
                    placeholder="Cari minggu, tarikh atau nama guru..."
                    className="h-9 w-full rounded-lg border border-slate-200 bg-white pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F2547] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {editingDutyIdx !== null && (
              <form
                onSubmit={handleSaveDuty}
                className="no-print border-b border-slate-200 bg-slate-50/80 p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#0F2547] uppercase">
                    Edit Minggu {dutyList[editingDutyIdx]?.minggu}
                  </span>
                  <button
                    type="button"
                    onClick={() => setEditingDutyIdx(null)}
                    className="rounded-md p-1 text-slate-400 hover:text-slate-700"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 uppercase">
                      Tarikh
                    </label>
                    <input
                      type="text"
                      value={dutyDraft.tarikhLabel}
                      onChange={(e) =>
                        setDutyDraft({ ...dutyDraft, tarikhLabel: e.target.value })
                      }
                      className="mt-1 h-8 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs"
                    />
                  </div>
                  <div className="flex items-end gap-2">
                    <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 pb-1.5">
                      <input
                        type="checkbox"
                        checked={dutyDraft.isHoliday}
                        onChange={(e) =>
                          setDutyDraft({ ...dutyDraft, isHoliday: e.target.checked })
                        }
                      />
                      <span>Minggu Cuti Persekolahan</span>
                    </label>
                  </div>
                  {dutyDraft.isHoliday ? (
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-semibold text-slate-600 uppercase">
                        Label Cuti
                      </label>
                      <input
                        type="text"
                        value={dutyDraft.holidayLabel}
                        onChange={(e) =>
                          setDutyDraft({ ...dutyDraft, holidayLabel: e.target.value })
                        }
                        className="mt-1 h-8 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs"
                      />
                    </div>
                  ) : (
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 uppercase">
                        Guru Bertugas (satu nama setiap baris)
                      </label>
                      <textarea
                        rows={5}
                        value={dutyDraft.guruText}
                        onChange={(e) =>
                          setDutyDraft({ ...dutyDraft, guruText: e.target.value })
                        }
                        className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                      />
                    </div>
                  )}
                  <div className={dutyDraft.isHoliday ? 'sm:col-span-2' : ''}>
                    <label className="block text-[11px] font-semibold text-slate-600 uppercase">
                      Catatan / Perhimpunan (cth: Ahad: Perhimpunan Rasmi)
                    </label>
                    <textarea
                      rows={5}
                      value={dutyDraft.catatanText}
                      onChange={(e) =>
                        setDutyDraft({ ...dutyDraft, catatanText: e.target.value })
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingDutyIdx(null)}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="rounded-lg bg-[#0F2547] px-3.5 py-1.5 text-xs font-semibold text-white"
                  >
                    Simpan Minggu
                  </button>
                </div>
              </form>
            )}

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold tracking-wider text-slate-500 uppercase">
                  <tr>
                    <th className="w-28 px-4 py-3">Minggu</th>
                    <th className="w-48 px-4 py-3">Tarikh</th>
                    <th className="px-4 py-3">Kumpulan Guru Bertugas</th>
                    <th className="px-4 py-3">Catatan / Perhimpunan</th>
                    <th className="no-print px-4 py-3 text-right">Edit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredDuties.map(({ w, originalIdx }) => (
                    <tr
                      key={`${w.minggu}-${originalIdx}`}
                      className={w.isHoliday ? 'bg-amber-50/60' : 'align-top hover:bg-slate-50/70'}
                    >
                      <td className="px-4 py-3 font-mono text-xs font-bold text-[#0F2547] tabular-nums whitespace-nowrap">
                        {typeof w.minggu === 'number' ? `Minggu ${w.minggu}` : w.minggu}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-700 tabular-nums whitespace-nowrap">
                        {w.tarikhLabel}
                      </td>
                      <td className="px-4 py-3">
                        {w.isHoliday ? (
                          <span className="text-xs font-bold text-amber-900 uppercase">
                            {w.holidayLabel}
                          </span>
                        ) : (
                          <div className="flex flex-wrap gap-1.5">
                            {w.guruBertugas.map((g, gIdx) => {
                              const found = findStaffByText(g);
                              return found ? (
                                <button
                                  key={gIdx}
                                  type="button"
                                  onClick={() => onSelectStaff(found)}
                                  className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-medium text-slate-800 hover:border-[#0F2547] hover:text-[#0F2547]"
                                >
                                  <UserCheck className="h-3 w-3 text-[#C89B2B]" />
                                  <span>{g}</span>
                                </button>
                              ) : (
                                <span
                                  key={gIdx}
                                  className="rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-700"
                                >
                                  {g}
                                </span>
                              );
                            })}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {w.catatan.length > 0 ? (
                          <div className="space-y-1 text-xs text-slate-600">
                            {w.catatan.map((c, cIdx) => (
                              <div key={cIdx}>
                                <span className="font-semibold text-slate-800">{c.hari}:</span>{' '}
                                <span>{c.aktiviti}</span>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
                      </td>
                      <td className="no-print px-4 py-3 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => startEditDuty(originalIdx, w)}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-[#0F2547]"
                        >
                          <Pencil className="h-3 w-3 text-[#C89B2B]" />
                          <span>Edit</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {currentTab === 'pelan' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                Pelan Susunan Kelas, Makmal & Bilik Khas 2027
              </h2>
              <p className="text-sm text-slate-600">
                Susun atur rasmi bilik darjah Tingkatan 1–5 serta kemudahan pembelajaran mengikut blok
              </p>
            </div>
            {isPelanCustom && (
              <button
                type="button"
                onClick={resetPelan}
                className="no-print inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Set Semula Pelan</span>
              </button>
            )}
          </div>
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {pelanList.map((blok, idx) => (
              <div key={idx} className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <Building2 className="h-4 w-4 text-[#C89B2B]" />
                    <h3 className="font-display text-base font-bold text-[#0F2547]">
                      {blok.blok}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (editingPelanIdx === idx) {
                        setEditingPelanIdx(null);
                      } else {
                        setEditingPelanIdx(idx);
                        setPelanDraft({
                          blok: blok.blok,
                          aras: blok.aras.map((a) => ({
                            tingkat: a.tingkat,
                            bilikText: a.bilik.join(', '),
                          })),
                        });
                      }
                    }}
                    className="no-print inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-[#0F2547]"
                  >
                    <Pencil className="h-3 w-3 text-[#C89B2B]" />
                    <span>{editingPelanIdx === idx ? 'Batal' : 'Edit'}</span>
                  </button>
                </div>

                {editingPelanIdx === idx ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      setPelanList((prev) =>
                        prev.map((b, bIdx) =>
                          bIdx === idx
                            ? {
                                blok: pelanDraft.blok.trim() || b.blok,
                                aras: pelanDraft.aras.map((a) => ({
                                  tingkat: a.tingkat.trim() || 'Aras',
                                  bilik: a.bilikText
                                    .split(',')
                                    .map((x) => x.trim())
                                    .filter(Boolean),
                                })),
                              }
                            : b
                        )
                      );
                      setEditingPelanIdx(null);
                    }}
                    className="no-print mt-4 space-y-3"
                  >
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 uppercase">
                        Nama Blok
                      </label>
                      <input
                        type="text"
                        value={pelanDraft.blok}
                        onChange={(e) =>
                          setPelanDraft({ ...pelanDraft, blok: e.target.value })
                        }
                        className="mt-1 h-8 w-full rounded-lg border border-slate-300 px-2.5 text-xs font-semibold"
                      />
                    </div>
                    {pelanDraft.aras.map((aras, aIdx) => (
                      <div key={aIdx} className="space-y-1 rounded-lg bg-slate-50 p-2.5">
                        <input
                          type="text"
                          value={aras.tingkat}
                          onChange={(e) =>
                            setPelanDraft((prev) => ({
                              ...prev,
                              aras: prev.aras.map((row, rIdx) =>
                                rIdx === aIdx ? { ...row, tingkat: e.target.value } : row
                              ),
                            }))
                          }
                          className="h-7 w-full rounded-md border border-slate-300 bg-white px-2 text-xs font-semibold"
                        />
                        <input
                          type="text"
                          value={aras.bilikText}
                          onChange={(e) =>
                            setPelanDraft((prev) => ({
                              ...prev,
                              aras: prev.aras.map((row, rIdx) =>
                                rIdx === aIdx ? { ...row, bilikText: e.target.value } : row
                              ),
                            }))
                          }
                          placeholder="Senarai bilik dipisahkan dengan koma (,)"
                          className="h-8 w-full rounded-md border border-slate-300 bg-white px-2 text-xs"
                        />
                      </div>
                    ))}
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingPelanIdx(null)}
                        className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700"
                      >
                        Batal
                      </button>
                      <button
                        type="submit"
                        className="rounded-lg bg-[#0F2547] px-3.5 py-1.5 text-xs font-semibold text-white"
                      >
                        Simpan Pelan
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="mt-4 space-y-4">
                    {blok.aras.map((aras, aIdx) => (
                      <div key={aIdx}>
                        <div className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                          {aras.tingkat}
                        </div>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {aras.bilik.map((bilik, bIdx) => {
                            const isKelas = /^[1-5][A-Z]{2}$/.test(bilik);
                            return (
                              <span
                                key={bIdx}
                                className={`rounded-md px-2.5 py-1.5 text-xs font-semibold ${
                                  isKelas
                                    ? 'bg-[#0F2547] text-white'
                                    : 'border border-slate-200 bg-slate-50 text-slate-700'
                                }`}
                              >
                                {bilik}
                              </span>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {currentTab === 'emis' && (
        <EmisDashboardView
          onSelectStaff={onSelectStaff}
          onBackToCommittee={() => onChangeSubTab('jawatankuasa')}
        />
      )}

      {currentTab === 'takwim-sistem' && <TakwimPengisianSistemView />}

      {currentTab === 'takwim' && (
        <TakwimView defaultPillar="pentadbiran" lockPillarFilter={true} />
      )}
    </div>
  );
};
