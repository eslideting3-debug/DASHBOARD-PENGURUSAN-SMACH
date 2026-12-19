import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Calendar,
  Check,
  Download,
  ExternalLink,
  Eye,
  FileText,
  GraduationCap,
  LayoutDashboard,
  Pencil,
  Printer,
  RotateCcw,
  Search,
  User,
  Users,
  X,
} from 'lucide-react';
import {
  INITIAL_JADUAL_INDUK_DATA,
  JADUAL_INDUK_CLASSES,
  JADUAL_INDUK_DAYS,
  JADUAL_INDUK_PERIODS,
  JADUAL_SUBJECT_NAMES,
  JadualDayKey,
  JadualIndukDataByDay,
  JadualIndukDayMeta,
  JadualIndukTeacherRow,
} from '../data/jadualIndukData';
import { StaffMember } from '../data/types';
import { useEditableSlice } from '../utils/editableDataStore';
import { findStaffByText } from '../utils/staffLookup';
import { JadualIndukDashboard } from './JadualIndukDashboard';

type IndukDisplayMode = 'dashboard' | 'guru' | 'kelas' | 'individu';

interface JadualIndukViewProps {
  onSelectStaff: (staff: StaffMember) => void;
}

const SUBJECT_COLOR_CLASS = (code: string): string => {
  switch (code) {
    case 'BM':
    case 'BI':
    case 'BA':
    case 'BC':
    case 'BP':
    case 'BK':
      return 'bg-sky-50 text-sky-900 border-sky-200';
    case 'MT':
    case 'MA':
      return 'bg-indigo-50 text-indigo-900 border-indigo-200';
    case 'SN':
    case 'FZ':
    case 'KM':
    case 'BIO':
      return 'bg-emerald-50 text-emerald-900 border-emerald-200';
    case 'PI':
    case 'SE':
    case 'GE':
      return 'bg-amber-50 text-amber-900 border-amber-200';
    case 'RBT':
    case 'ASK':
      return 'bg-violet-50 text-violet-900 border-violet-200';
    case 'PJK':
    case 'PS':
    case 'MZ':
      return 'bg-rose-50 text-rose-900 border-rose-200';
    default:
      return 'bg-slate-50 text-slate-900 border-slate-200';
  }
};

function parseSlotValue(raw?: string): { subject: string; kelas: string } | null {
  if (!raw || !raw.trim()) return null;
  const parts = raw.split('-').map((s) => s.trim());
  if (parts.length >= 2) {
    return { subject: parts[0], kelas: parts.slice(1).join(' - ') };
  }
  return { subject: raw.trim(), kelas: '' };
}

export const JadualIndukView: React.FC<JadualIndukViewProps> = ({ onSelectStaff }) => {
  const [timetableData, setTimetableData, resetTimetableData, isCustom] =
    useEditableSlice<JadualIndukDataByDay>('jadual_induk_guru_v1', INITIAL_JADUAL_INDUK_DATA);

  const [selectedDay, setSelectedDay] = useState<JadualDayKey>('ahad');
  const [displayMode, setDisplayMode] = useState<IndukDisplayMode>('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [subjectFilter, setSubjectFilter] = useState<string>('SEMUA');
  const [classFilter, setClassFilter] = useState<string>('SEMUA');
  const [selectedTingkatan, setSelectedTingkatan] = useState<number | 'semua'>('semua');
  const [selectedTeacherBil, setSelectedTeacherBil] = useState<number>(1);

  const [editMode, setEditMode] = useState(false);
  const [editingCell, setEditingCell] = useState<{
    day: JadualDayKey;
    bil: number;
    nama: string;
    period: number;
    value: string;
  } | null>(null);

  const [pdfPreview, setPdfPreview] = useState<JadualIndukDayMeta | null>(null);

  const dayMeta = useMemo(
    () => JADUAL_INDUK_DAYS.find((d) => d.key === selectedDay) ?? JADUAL_INDUK_DAYS[0],
    [selectedDay]
  );

  const dayRows: JadualIndukTeacherRow[] = timetableData[selectedDay] ?? [];

  const allSubjects = useMemo(() => {
    const set = new Set<string>();
    for (const dk of JADUAL_INDUK_DAYS) {
      for (const row of timetableData[dk.key] ?? []) {
        for (const val of Object.values(row.slots)) {
          const parsed = parseSlotValue(val);
          if (parsed?.subject) set.add(parsed.subject);
        }
      }
    }
    return Array.from(set).sort();
  }, [timetableData]);

  const dayStats = useMemo(() => {
    let totalSlots = 0;
    let activeTeachers = 0;
    for (const row of dayRows) {
      const count = Object.values(row.slots).filter((v) => Boolean(v && v.trim())).length;
      if (count > 0) activeTeachers += 1;
      totalSlots += count;
    }
    return { totalSlots, activeTeachers, totalTeachers: dayRows.length };
  }, [dayRows]);

  const filteredTeacherRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return dayRows.filter((row) => {
      const slotEntries = Object.values(row.slots).filter((v): v is string => Boolean(v && v.trim()));
      if (subjectFilter !== 'SEMUA') {
        const hasSubj = slotEntries.some((v) => parseSlotValue(v)?.subject === subjectFilter);
        if (!hasSubj) return false;
      }
      if (classFilter !== 'SEMUA') {
        const hasClass = slotEntries.some((v) => parseSlotValue(v)?.kelas === classFilter);
        if (!hasClass) return false;
      }
      if (!q) return true;
      if (row.nama.toLowerCase().includes(q) || String(row.bil) === q) return true;
      return slotEntries.some((v) => v.toLowerCase().includes(q));
    });
  }, [dayRows, searchQuery, subjectFilter, classFilter]);

  // Pivot by class for selected day
  const classScheduleRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return JADUAL_INDUK_CLASSES.filter((cls) => {
      if (selectedTingkatan !== 'semua' && !cls.startsWith(String(selectedTingkatan))) {
        return false;
      }
      if (classFilter !== 'SEMUA' && cls !== classFilter) return false;
      return true;
    })
      .map((cls) => {
        const slots: Partial<Record<number, { subject: string; teacher: string; bil: number }[]>> = {};
        let total = 0;
        for (const row of dayRows) {
          for (const [pStr, val] of Object.entries(row.slots)) {
            const parsed = parseSlotValue(val);
            if (!parsed || parsed.kelas !== cls) continue;
            if (subjectFilter !== 'SEMUA' && parsed.subject !== subjectFilter) continue;
            const p = Number(pStr);
            if (!slots[p]) slots[p] = [];
            slots[p]!.push({ subject: parsed.subject, teacher: row.nama, bil: row.bil });
            total += 1;
          }
        }
        return { kelas: cls, slots, total };
      })
      .filter((row) => {
        if (!q) return true;
        if (row.kelas.toLowerCase().includes(q)) return true;
        return Object.values(row.slots).some((items) =>
          items?.some(
            (item) =>
              item.subject.toLowerCase().includes(q) || item.teacher.toLowerCase().includes(q)
          )
        );
      });
  }, [dayRows, selectedTingkatan, classFilter, subjectFilter, searchQuery]);

  // Individual teacher weekly view
  const teacherDirectory = timetableData.ahad ?? INITIAL_JADUAL_INDUK_DATA.ahad;
  const activeTeacher =
    teacherDirectory.find((t) => t.bil === selectedTeacherBil) ?? teacherDirectory[0];

  const weeklySummary = useMemo(() => {
    let totalWeekly = 0;
    const subjectClassPairs = new Set<string>();
    for (const day of JADUAL_INDUK_DAYS) {
      const row = (timetableData[day.key] ?? []).find((r) => r.bil === selectedTeacherBil);
      if (!row) continue;
      for (const val of Object.values(row.slots)) {
        if (val && val.trim()) {
          totalWeekly += 1;
          subjectClassPairs.add(val.trim());
        }
      }
    }
    return { totalWeekly, combinations: Array.from(subjectClassPairs).sort() };
  }, [timetableData, selectedTeacherBil]);

  const handleSaveCell = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCell) return;
    const clean = editingCell.value.trim();
    setTimetableData((prev) => ({
      ...prev,
      [editingCell.day]: (prev[editingCell.day] ?? []).map((row) => {
        if (row.bil !== editingCell.bil) return row;
        const nextSlots = { ...row.slots };
        if (clean) {
          nextSlots[editingCell.period] = clean;
        } else {
          delete nextSlots[editingCell.period];
        }
        return { ...row, slots: nextSlots };
      }),
    }));
    setEditingCell(null);
  };

  const handleDeleteCell = () => {
    if (!editingCell) return;
    setTimetableData((prev) => ({
      ...prev,
      [editingCell.day]: (prev[editingCell.day] ?? []).map((row) => {
        if (row.bil !== editingCell.bil) return row;
        const nextSlots = { ...row.slots };
        delete nextSlots[editingCell.period];
        return { ...row, slots: nextSlots };
      }),
    }));
    setEditingCell(null);
  };

  const matchedStaff = activeTeacher ? findStaffByText(activeTeacher.nama) : undefined;

  return (
    <div className="space-y-4">
      {/* Control Banner: Title, View Mode, PDF Rasmi & Edit Controls */}
      <div className="no-print rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="text-xs font-semibold tracking-wider text-[#C89B2B] uppercase">
              Jadual Waktu Induk Guru · SM Sains Machang
            </div>
            <h3 className="font-display mt-0.5 text-base font-bold text-slate-900">
              Dashboard Analisis &amp; Jadual Induk Harian (Ahad – Khamis)
            </h3>
            <p className="mt-0.5 text-xs text-slate-600 tabular-nums">
              {displayMode === 'dashboard'
                ? 'Rumusan beban guru, peta kepadatan waktu, semakan guru ganti, 4 bidang & 20 kelas'
                : `${dayStats.totalTeachers} orang guru · ${dayStats.activeTeachers} guru bertugas PdP pada hari ${dayMeta.label} · ${dayStats.totalSlots} waktu mengajar`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Mode Switcher */}
            <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setDisplayMode('dashboard')}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  displayMode === 'dashboard'
                    ? 'bg-[#0F2547] text-white'
                    : 'text-slate-700 hover:text-slate-900'
                }`}
              >
                <LayoutDashboard className="h-3.5 w-3.5" />
                <span>Dashboard Analisis</span>
              </button>
              <button
                type="button"
                onClick={() => setDisplayMode('guru')}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  displayMode === 'guru'
                    ? 'bg-[#0F2547] text-white'
                    : 'text-slate-700 hover:text-slate-900'
                }`}
              >
                <Users className="h-3.5 w-3.5" />
                <span>Jadual Guru (57)</span>
              </button>
              <button
                type="button"
                onClick={() => setDisplayMode('kelas')}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  displayMode === 'kelas'
                    ? 'bg-[#0F2547] text-white'
                    : 'text-slate-700 hover:text-slate-900'
                }`}
              >
                <GraduationCap className="h-3.5 w-3.5" />
                <span>Mengikut Kelas (20)</span>
              </button>
              <button
                type="button"
                onClick={() => setDisplayMode('individu')}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  displayMode === 'individu'
                    ? 'bg-[#0F2547] text-white'
                    : 'text-slate-700 hover:text-slate-900'
                }`}
              >
                <User className="h-3.5 w-3.5" />
                <span>Individu (Mingguan)</span>
              </button>
            </div>

            {(displayMode === 'guru' || displayMode === 'individu') && (
              <button
                type="button"
                onClick={() => setEditMode((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  editMode
                    ? 'border-[#C89B2B] bg-[#C89B2B]/15 text-[#0F2547]'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-[#0F2547]'
                }`}
              >
                <Pencil className="h-3.5 w-3.5 text-[#C89B2B]" />
                <span>{editMode ? 'Selesai Edit' : 'Edit Jadual'}</span>
              </button>
            )}

            {isCustom && (
              <button
                type="button"
                onClick={resetTimetableData}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 whitespace-nowrap"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Set Semula Asal</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-[#0F2547] whitespace-nowrap"
            >
              <Printer className="h-3.5 w-3.5 text-[#0F2547]" />
              <span>Cetak</span>
            </button>
          </div>
        </div>

        {/* Official 5-Day PDF Documents Bar */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
            <FileText className="h-4 w-4 text-[#C89B2B]" />
            <span>Dokumen PDF Rasmi Jadual Induk:</span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {JADUAL_INDUK_DAYS.map((day) => (
              <div
                key={day.key}
                className="inline-flex items-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50"
              >
                <button
                  type="button"
                  onClick={() => setPdfPreview(day)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-[#0F2547] transition-colors hover:bg-slate-200/70"
                  title={`Papar ${day.pdfFileName}`}
                >
                  <Eye className="h-3 w-3 text-[#C89B2B]" />
                  <span>{day.label}</span>
                </button>
                <a
                  href={day.pdfUrl}
                  download={day.pdfFileName}
                  className="border-l border-slate-200 px-2 py-1 text-slate-500 transition-colors hover:bg-slate-200/70 hover:text-[#0F2547]"
                  title={`Muat turun ${day.pdfFileName}`}
                >
                  <Download className="h-3 w-3" />
                </a>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* MODE 0: Dashboard Analisis Jadual Waktu Induk */}
      {displayMode === 'dashboard' && (
        <JadualIndukDashboard
          timetableData={timetableData}
          onSelectStaff={onSelectStaff}
          onJumpToDay={(day) => {
            setSelectedDay(day);
            setSubjectFilter('SEMUA');
            setClassFilter('SEMUA');
            setSearchQuery('');
            setDisplayMode('guru');
          }}
          onJumpToTeacher={(bil) => {
            setSelectedTeacherBil(bil);
            setDisplayMode('individu');
          }}
          onJumpToSubject={(subjectCode) => {
            setSubjectFilter(subjectCode);
            setClassFilter('SEMUA');
            setSearchQuery('');
            setDisplayMode('guru');
          }}
          onJumpToClass={(kelas) => {
            setClassFilter(kelas);
            setSelectedTingkatan('semua');
            setSubjectFilter('SEMUA');
            setSearchQuery('');
            setDisplayMode('kelas');
          }}
        />
      )}

      {/* Day Tabs & Search/Filter Toolbar (for Guru & Kelas modes) */}
      {(displayMode === 'guru' || displayMode === 'kelas') && (
        <div className="no-print flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {JADUAL_INDUK_DAYS.map((day) => {
                const active = selectedDay === day.key;
                return (
                  <button
                    key={day.key}
                    type="button"
                    onClick={() => setSelectedDay(day.key)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[#0F2547] text-white'
                        : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <Calendar className={`h-3.5 w-3.5 ${active ? 'text-[#E5C158]' : 'text-slate-400'}`} />
                    <span>{day.label}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setPdfPreview(dayMeta)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-[#0F2547] hover:border-[#0F2547] whitespace-nowrap"
            >
              <Eye className="h-3.5 w-3.5 text-[#C89B2B]" />
              <span>Papar PDF {dayMeta.label}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-12">
            <div className="relative sm:col-span-6">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  displayMode === 'guru'
                    ? 'Cari nama guru, kod subjek (cth: MT, BIO) atau kelas (cth: 5AF)...'
                    : 'Cari kelas (cth: 3AB), subjek atau nama guru...'
                }
                className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 pr-3 pl-9 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#0F2547] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="sm:col-span-3">
              <select
                value={subjectFilter}
                onChange={(e) => setSubjectFilter(e.target.value)}
                aria-label="Tapis mengikut subjek"
                className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-medium text-slate-700 focus:border-[#0F2547] focus:bg-white focus:outline-none"
              >
                <option value="SEMUA">Semua Subjek ({allSubjects.length})</option>
                {allSubjects.map((subj) => (
                  <option key={subj} value={subj}>
                    {subj} · {JADUAL_SUBJECT_NAMES[subj] ?? subj}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-3">
              {displayMode === 'guru' ? (
                <select
                  value={classFilter}
                  onChange={(e) => setClassFilter(e.target.value)}
                  aria-label="Tapis mengikut kelas"
                  className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-medium text-slate-700 focus:border-[#0F2547] focus:bg-white focus:outline-none"
                >
                  <option value="SEMUA">Semua Kelas (20)</option>
                  {JADUAL_INDUK_CLASSES.map((cls) => (
                    <option key={cls} value={cls}>
                      Kelas {cls}
                    </option>
                  ))}
                </select>
              ) : (
                <select
                  value={selectedTingkatan}
                  onChange={(e) =>
                    setSelectedTingkatan(
                      e.target.value === 'semua' ? 'semua' : Number(e.target.value)
                    )
                  }
                  aria-label="Tapis mengikut tingkatan"
                  className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-medium text-slate-700 focus:border-[#0F2547] focus:bg-white focus:outline-none"
                >
                  <option value="semua">Semua Tingkatan (T1–T5)</option>
                  {[1, 2, 3, 4, 5].map((t) => (
                    <option key={t} value={t}>
                      Tingkatan {t}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>

          {dayMeta.assemblyNote && (
            <div className="rounded-lg border border-amber-200 bg-amber-50/70 px-3 py-2 text-xs text-amber-900">
              <span className="font-semibold">Nota Hari Ahad:</span> {dayMeta.assemblyNote}
            </div>
          )}

          {editMode && (
            <div className="rounded-lg border border-[#C89B2B]/40 bg-[#C89B2B]/10 px-3 py-2 text-xs text-[#0F2547]">
              <span className="font-semibold">Mod Edit Aktif:</span> Klik mana-mana petak waktu (W1–W13) untuk mengubah, menambah atau memadam slot subjek &amp; kelas.
            </div>
          )}
        </div>
      )}

      {/* MODE 1: Jadual Induk Guru (Matrix 57 Teachers × 13 Periods) */}
      {displayMode === 'guru' && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-2.5">
            <div className="text-xs font-bold text-[#0F2547]">
              JADUAL INDUK GURU · HARI {dayMeta.label.toUpperCase()} ({filteredTeacherRows.length} daripada {dayRows.length} guru)
            </div>
            <div className="text-[11px] text-slate-500">
              Klik nama guru untuk profil staf · Tatal mendatar untuk Waktu 1–13
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-[#0F2547] text-white">
                  <th className="sticky left-0 z-20 w-10 border-r border-white/15 bg-[#0F2547] px-2.5 py-2.5 text-center font-semibold tabular-nums">
                    Bil
                  </th>
                  <th className="sticky left-10 z-20 min-w-[210px] border-r border-white/15 bg-[#0F2547] px-3 py-2.5 font-semibold">
                    Nama Guru
                  </th>
                  {JADUAL_INDUK_PERIODS.map((p) => (
                    <th
                      key={p.period}
                      className="min-w-[82px] border-r border-white/10 px-1.5 py-2 text-center"
                    >
                      <div className="font-bold text-[#E5C158] tabular-nums">{p.period}</div>
                      <div className="font-mono text-[10px] font-normal text-slate-300 tabular-nums">
                        {p.time}
                      </div>
                    </th>
                  ))}
                  <th className="w-14 px-2 py-2 text-center font-semibold tabular-nums">Jum</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredTeacherRows.length === 0 ? (
                  <tr>
                    <td colSpan={16} className="px-6 py-10 text-center text-sm text-slate-500">
                      Tiada rekod jadual guru ditemui untuk tapisan semasa.
                    </td>
                  </tr>
                ) : (
                  filteredTeacherRows.map((row) => {
                    const rowCount = Object.values(row.slots).filter((v) =>
                      Boolean(v && v.trim())
                    ).length;
                    const staffMatch = findStaffByText(row.nama);
                    return (
                      <tr key={row.bil} className="hover:bg-slate-50/80">
                        <td className="sticky left-0 z-10 border-r border-slate-100 bg-white px-2.5 py-2 text-center font-mono text-[11px] font-semibold text-slate-500 tabular-nums">
                          {row.bil}
                        </td>
                        <td className="sticky left-10 z-10 border-r border-slate-200 bg-white px-3 py-2 font-semibold text-slate-900">
                          <div className="flex items-center justify-between gap-2">
                            {staffMatch ? (
                              <button
                                type="button"
                                onClick={() => onSelectStaff(staffMatch)}
                                className="truncate text-left hover:text-[#0F2547] hover:underline"
                                title="Lihat profil staf & jadual waktu individu"
                              >
                                {row.nama}
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedTeacherBil(row.bil);
                                  setDisplayMode('individu');
                                }}
                                className="truncate text-left hover:text-[#0F2547] hover:underline"
                                title="Lihat jadual waktu individu guru ini"
                              >
                                {row.nama}
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedTeacherBil(row.bil);
                                setDisplayMode('individu');
                              }}
                              className="no-print shrink-0 rounded px-1.5 py-0.5 text-[10px] font-semibold text-slate-500 hover:bg-slate-100 hover:text-[#0F2547]"
                              title="Lihat jadual mingguan guru ini"
                            >
                              Mingguan
                            </button>
                          </div>
                        </td>
                        {JADUAL_INDUK_PERIODS.map((p) => {
                          const rawVal = row.slots[p.period];
                          const parsed = parseSlotValue(rawVal);
                          const isAhadAssembly = selectedDay === 'ahad' && (p.period === 1 || p.period === 2);

                          return (
                            <td
                              key={p.period}
                              className={`border-r border-slate-100 p-1 text-center align-middle ${
                                isAhadAssembly && !parsed ? 'bg-amber-50/35' : ''
                              }`}
                            >
                              {editMode ? (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setEditingCell({
                                      day: selectedDay,
                                      bil: row.bil,
                                      nama: row.nama,
                                      period: p.period,
                                      value: rawVal ?? '',
                                    })
                                  }
                                  className={`w-full rounded border px-1 py-1 text-[11px] font-semibold transition-colors ${
                                    parsed
                                      ? `${SUBJECT_COLOR_CLASS(parsed.subject)} hover:ring-1 hover:ring-[#0F2547]`
                                      : 'border-dashed border-slate-200 text-slate-300 hover:border-[#0F2547] hover:text-slate-600'
                                  }`}
                                >
                                  {parsed ? `${parsed.subject}-${parsed.kelas}` : '+'}
                                </button>
                              ) : parsed ? (
                                <div
                                  className={`rounded border px-1 py-1 text-[11px] font-bold leading-tight whitespace-nowrap tabular-nums ${SUBJECT_COLOR_CLASS(parsed.subject)}`}
                                  title={`${JADUAL_SUBJECT_NAMES[parsed.subject] ?? parsed.subject} · Kelas ${parsed.kelas} · Waktu ${p.period} (${p.time})`}
                                >
                                  {parsed.subject} - {parsed.kelas}
                                </div>
                              ) : isAhadAssembly ? (
                                <span className="text-[10px] text-amber-700/60">PH</span>
                              ) : (
                                <span className="text-slate-300">—</span>
                              )}
                            </td>
                          );
                        })}
                        <td className="px-2 py-2 text-center font-mono text-xs font-bold text-[#0F2547] tabular-nums">
                          {rowCount}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODE 2: Mengikut Kelas (20 Classes × 13 Periods) */}
      {displayMode === 'kelas' && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-2.5">
            <div className="text-xs font-bold text-[#0F2547]">
              JADUAL KELAS · HARI {dayMeta.label.toUpperCase()} ({classScheduleRows.length} Kelas)
            </div>
            <div className="text-[11px] text-slate-500">
              Menunjukkan mata pelajaran &amp; guru bagi setiap kelas dari Waktu 1 hingga 13
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-[#0F2547] text-white">
                  <th className="sticky left-0 z-20 min-w-[84px] border-r border-white/15 bg-[#0F2547] px-3 py-2.5 font-semibold">
                    Kelas
                  </th>
                  {JADUAL_INDUK_PERIODS.map((p) => (
                    <th
                      key={p.period}
                      className="min-w-[104px] border-r border-white/10 px-1.5 py-2 text-center"
                    >
                      <div className="font-bold text-[#E5C158] tabular-nums">{p.period}</div>
                      <div className="font-mono text-[10px] font-normal text-slate-300 tabular-nums">
                        {p.time}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {classScheduleRows.map((clsRow) => (
                  <tr key={clsRow.kelas} className="hover:bg-slate-50/80">
                    <td className="sticky left-0 z-10 border-r border-slate-200 bg-white px-3 py-2.5 font-display text-sm font-bold text-[#0F2547] tabular-nums">
                      {clsRow.kelas}
                    </td>
                    {JADUAL_INDUK_PERIODS.map((p) => {
                      const items = clsRow.slots[p.period] ?? [];
                      const isAhadAssembly = selectedDay === 'ahad' && (p.period === 1 || p.period === 2);
                      return (
                        <td
                          key={p.period}
                          className={`border-r border-slate-100 p-1 align-top ${
                            isAhadAssembly && items.length === 0 ? 'bg-amber-50/35' : ''
                          }`}
                        >
                          {items.length > 0 ? (
                            <div className="space-y-1">
                              {items.map((item, idx) => (
                                <button
                                  key={`${item.bil}-${idx}`}
                                  type="button"
                                  onClick={() => {
                                    setSelectedTeacherBil(item.bil);
                                    setDisplayMode('individu');
                                  }}
                                  className={`block w-full rounded border px-1.5 py-1 text-left transition-colors hover:ring-1 hover:ring-[#0F2547] ${SUBJECT_COLOR_CLASS(item.subject)}`}
                                  title={`${JADUAL_SUBJECT_NAMES[item.subject] ?? item.subject} — ${item.teacher}`}
                                >
                                  <div className="text-[11px] font-bold leading-tight">
                                    {item.subject}
                                  </div>
                                  <div className="truncate text-[10px] opacity-85">
                                    {item.teacher.split(' ').slice(0, 2).join(' ')}
                                  </div>
                                </button>
                              ))}
                            </div>
                          ) : isAhadAssembly ? (
                            <div className="py-1 text-center text-[10px] text-amber-700/70">
                              Perhimpunan
                            </div>
                          ) : (
                            <div className="py-1 text-center text-slate-300">—</div>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODE 3: Jadual Individu Guru (Weekly Ahad–Khamis Grid) */}
      {displayMode === 'individu' && activeTeacher && (
        <div className="space-y-4">
          <div className="no-print flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex-1">
              <label className="block text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                Pilih Guru (57 Orang Guru)
              </label>
              <select
                value={selectedTeacherBil}
                onChange={(e) => setSelectedTeacherBil(Number(e.target.value))}
                className="mt-1 h-10 w-full max-w-md rounded-lg border border-slate-300 bg-slate-50 px-3 text-sm font-semibold text-slate-900 focus:border-[#0F2547] focus:bg-white focus:outline-none"
              >
                {teacherDirectory.map((t) => (
                  <option key={t.bil} value={t.bil}>
                    {String(t.bil).padStart(2, '0')}. {t.nama}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {matchedStaff && (
                <button
                  type="button"
                  onClick={() => onSelectStaff(matchedStaff)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0F2547] hover:border-[#0F2547]"
                >
                  <User className="h-3.5 w-3.5 text-[#C89B2B]" />
                  <span>Profil Staf</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setDisplayMode('guru')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Users className="h-3.5 w-3.5" />
                <span>Kembali ke Jadual Induk</span>
              </button>
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-[#0F2547] px-5 py-3.5 text-white">
              <div>
                <div className="text-[11px] font-semibold tracking-wider text-[#E5C158] uppercase">
                  Jadual Waktu Persendirian Mingguan · Bil. {activeTeacher.bil}
                </div>
                <h4 className="font-display text-base font-bold">{activeTeacher.nama}</h4>
              </div>
              <div className="text-right text-xs text-slate-200 tabular-nums">
                <div className="font-bold text-[#E5C158]">
                  {weeklySummary.totalWeekly} Waktu / Minggu
                </div>
                <div className="text-[11px] text-slate-300">
                  {weeklySummary.combinations.length > 0
                    ? weeklySummary.combinations.join(' · ')
                    : 'Tiada waktu PdP dijadualkan'}
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-700">
                    <th className="sticky left-0 z-10 min-w-[96px] border-r border-slate-200 bg-slate-50 px-3 py-2.5 font-bold">
                      Hari
                    </th>
                    {JADUAL_INDUK_PERIODS.map((p) => (
                      <th
                        key={p.period}
                        className="min-w-[84px] border-r border-slate-200 px-1.5 py-2 text-center"
                      >
                        <div className="font-bold text-[#0F2547] tabular-nums">{p.period}</div>
                        <div className="font-mono text-[10px] text-slate-500 tabular-nums">
                          {p.time}
                        </div>
                      </th>
                    ))}
                    <th className="w-14 px-2 py-2 text-center font-bold tabular-nums">Jum</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {JADUAL_INDUK_DAYS.map((day) => {
                    const row = (timetableData[day.key] ?? []).find(
                      (r) => r.bil === activeTeacher.bil
                    );
                    const slots = row?.slots ?? {};
                    const dayTotal = Object.values(slots).filter((v) =>
                      Boolean(v && v.trim())
                    ).length;

                    return (
                      <tr key={day.key} className="hover:bg-slate-50/70">
                        <td className="sticky left-0 z-10 border-r border-slate-200 bg-white px-3 py-3 font-bold text-[#0F2547]">
                          {day.label}
                        </td>
                        {JADUAL_INDUK_PERIODS.map((p) => {
                          const rawVal = slots[p.period];
                          const parsed = parseSlotValue(rawVal);
                          const isAhadAssembly =
                            day.key === 'ahad' && (p.period === 1 || p.period === 2);

                          return (
                            <td
                              key={p.period}
                              className={`border-r border-slate-100 p-1.5 text-center ${
                                isAhadAssembly && !parsed ? 'bg-amber-50/35' : ''
                              }`}
                            >
                              {editMode ? (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setEditingCell({
                                      day: day.key,
                                      bil: activeTeacher.bil,
                                      nama: activeTeacher.nama,
                                      period: p.period,
                                      value: rawVal ?? '',
                                    })
                                  }
                                  className={`w-full rounded border px-1.5 py-1.5 text-[11px] font-semibold ${
                                    parsed
                                      ? SUBJECT_COLOR_CLASS(parsed.subject)
                                      : 'border-dashed border-slate-200 text-slate-300 hover:border-[#0F2547]'
                                  }`}
                                >
                                  {parsed ? `${parsed.subject} - ${parsed.kelas}` : '+'}
                                </button>
                              ) : parsed ? (
                                <div
                                  className={`rounded border px-1.5 py-1.5 text-[11px] font-bold leading-tight whitespace-nowrap tabular-nums ${SUBJECT_COLOR_CLASS(parsed.subject)}`}
                                >
                                  {parsed.subject} - {parsed.kelas}
                                </div>
                              ) : isAhadAssembly ? (
                                <span className="text-[10px] text-amber-700/70">Perhimpunan</span>
                              ) : (
                                <span className="text-slate-300">—</span>
                              )}
                            </td>
                          );
                        })}
                        <td className="px-2 py-3 text-center font-mono text-xs font-bold text-[#0F2547] tabular-nums">
                          {dayTotal}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Subject Code Legend */}
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
          <BookOpen className="h-3.5 w-3.5 text-[#C89B2B]" />
          <span>Singkatan Kod Mata Pelajaran (Jadual Induk)</span>
        </div>
        <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-slate-600">
          {Object.entries(JADUAL_SUBJECT_NAMES).map(([code, name]) => (
            <span key={code} className="inline-flex items-center gap-1">
              <strong className="font-mono text-[#0F2547]">{code}</strong>
              <span className="text-slate-400">·</span>
              <span>{name}</span>
            </span>
          ))}
        </div>
      </div>

      {/* Edit Slot Modal */}
      {editingCell && (
        <div className="no-print fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
            onClick={() => setEditingCell(null)}
            aria-hidden="true"
          />
          <form
            onSubmit={handleSaveCell}
            className="relative z-10 w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-xl"
          >
            <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <div className="text-[11px] font-semibold tracking-wider text-[#C89B2B] uppercase">
                  Edit Slot Jadual · {editingCell.day.toUpperCase()} · Waktu {editingCell.period}
                </div>
                <h4 className="font-display mt-0.5 text-sm font-bold text-slate-900">
                  {editingCell.nama}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setEditingCell(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-2">
              <label className="block text-xs font-semibold text-slate-700">
                Subjek &amp; Kelas (Format: KOD - KELAS, cth: MT - 5AF)
              </label>
              <input
                type="text"
                autoFocus
                value={editingCell.value}
                onChange={(e) =>
                  setEditingCell({ ...editingCell, value: e.target.value })
                }
                placeholder="cth: BM - 4AF atau biarkan kosong untuk padam"
                className="h-9 w-full rounded-lg border border-slate-300 px-3 text-sm font-semibold text-slate-900 focus:border-[#0F2547] focus:outline-none"
              />
            </div>

            <div className="mt-4 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={handleDeleteCell}
                className="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
              >
                Kosongkan Slot
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditingCell(null)}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 rounded-lg bg-[#0F2547] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#163464]"
                >
                  <Check className="h-3.5 w-3.5 text-[#E5C158]" />
                  <span>Simpan</span>
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Official PDF Preview Modal */}
      {pdfPreview && (
        <div className="no-print fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={() => setPdfPreview(null)}
            aria-hidden="true"
          />
          <div className="relative z-10 flex h-[86vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-[#0F2547] px-5 py-3.5 text-white">
              <div className="min-w-0">
                <div className="truncate font-display text-sm font-bold">
                  {pdfPreview.pdfFileName}
                </div>
                <div className="truncate text-xs text-slate-300">
                  Dokumen Rasmi Jadual Induk Guru · Hari {pdfPreview.label}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={pdfPreview.pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/20"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>Buka Tab Baharu</span>
                </a>
                <a
                  href={pdfPreview.pdfUrl}
                  download={pdfPreview.pdfFileName}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#C89B2B] px-3 py-1.5 text-xs font-bold text-[#0B1930] hover:bg-[#E5C158]"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Muat Turun PDF</span>
                </a>
                <button
                  type="button"
                  onClick={() => setPdfPreview(null)}
                  className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
                  aria-label="Tutup paparan PDF"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-200 bg-slate-50 px-5 py-2">
              <span className="mr-1 text-xs font-semibold text-slate-500">Hari lain:</span>
              {JADUAL_INDUK_DAYS.map((d) => (
                <button
                  key={d.key}
                  type="button"
                  onClick={() => setPdfPreview(d)}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                    pdfPreview.key === d.key
                      ? 'bg-[#0F2547] text-white'
                      : 'bg-white text-slate-700 hover:bg-slate-200/70'
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>

            <div className="flex-1 bg-slate-100">
              <iframe
                src={pdfPreview.pdfUrl}
                title={pdfPreview.pdfFileName}
                className="h-full w-full border-0"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
