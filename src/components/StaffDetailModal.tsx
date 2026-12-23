import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  Briefcase,
  Building2,
  CalendarClock,
  Check,
  GraduationCap,
  Home,
  List,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Printer,
  ShieldCheck,
  Table2,
  Trophy,
  X,
} from 'lucide-react';
import {
  INITIAL_JADUAL_INDUK_DATA,
  JADUAL_INDUK_DAYS,
  JADUAL_INDUK_PERIODS,
  JADUAL_SUBJECT_NAMES,
  JadualDayKey,
  JadualIndukDataByDay,
} from '../data/jadualIndukData';
import { AKP_LIST, GURU_LIST } from '../data/staffData';
import { StaffMember } from '../data/types';
import { useEditableSlice } from '../utils/editableDataStore';
import { printHtmlInHiddenIframe } from '../utils/filePreviewPrint';
import { findTeacherTimetableBil, getStaffPortfolio } from '../utils/staffLookup';

interface StaffDetailModalProps {
  staff: StaffMember | null;
  onClose: () => void;
}

function parseSlotValue(raw?: string): { subject: string; kelas: string } | null {
  if (!raw || !raw.trim()) return null;
  const parts = raw.split('-').map((s) => s.trim());
  if (parts.length >= 2) {
    return { subject: parts[0], kelas: parts.slice(1).join(' - ') };
  }
  return { subject: raw.trim(), kelas: '' };
}

function subjectBadgeClass(code: string): string {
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
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export const StaffDetailModal: React.FC<StaffDetailModalProps> = ({ staff, onClose }) => {
  const [guruList, setGuruList] = useEditableSlice('staff_guru', GURU_LIST);
  const [akpList, setAkpList] = useEditableSlice('staff_akp', AKP_LIST);
  const [timetableData, setTimetableData] = useEditableSlice<JadualIndukDataByDay>(
    'jadual_induk_guru_v1',
    INITIAL_JADUAL_INDUK_DATA
  );

  const liveStaff = useMemo(() => {
    if (!staff) return null;
    const pool = staff.category === 'guru' ? guruList : akpList;
    return pool.find((s) => s.id === staff.id) ?? staff;
  }, [staff, guruList, akpList]);

  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<StaffMember | null>(null);
  const [scheduleLayout, setScheduleLayout] = useState<'grid' | 'list'>('grid');
  const [editingSchedule, setEditingSchedule] = useState(false);
  const [editingSlot, setEditingSlot] = useState<{
    day: JadualDayKey;
    dayLabel: string;
    period: number;
    value: string;
  } | null>(null);

  useEffect(() => {
    setEditing(false);
    setEditingSchedule(false);
    setEditingSlot(null);
    setDraft(liveStaff);
  }, [liveStaff]);

  useEffect(() => {
    if (!staff) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (editingSlot) {
          setEditingSlot(null);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [staff, editingSlot, onClose]);

  const portfolio = useMemo(
    () => (liveStaff ? getStaffPortfolio(liveStaff) : null),
    [liveStaff]
  );

  const teacherTimetable = useMemo(() => {
    if (!liveStaff || liveStaff.category !== 'guru') return null;
    const bil = findTeacherTimetableBil(liveStaff.nama, timetableData);
    if (bil === null) return { matched: false as const };

    let totalWeekly = 0;
    const combinations = new Set<string>();
    const days = JADUAL_INDUK_DAYS.map((dayMeta) => {
      const row = (timetableData[dayMeta.key] ?? []).find((r) => r.bil === bil);
      const slots = row?.slots ?? {};
      let dayTotal = 0;
      const orderedBlocks: {
        startPeriod: number;
        endPeriod: number;
        startTime: string;
        endTime: string;
        subject: string;
        kelas: string;
        raw: string;
      }[] = [];

      for (const p of JADUAL_INDUK_PERIODS) {
        const rawVal = slots[p.period];
        const parsed = parseSlotValue(rawVal);
        if (!parsed) continue;
        dayTotal += 1;
        totalWeekly += 1;
        const normalizedRaw = parsed.kelas
          ? `${parsed.subject} - ${parsed.kelas}`
          : parsed.subject;
        combinations.add(normalizedRaw);

        const prevBlock = orderedBlocks[orderedBlocks.length - 1];
        if (
          prevBlock &&
          prevBlock.raw === normalizedRaw &&
          prevBlock.endPeriod === p.period - 1
        ) {
          prevBlock.endPeriod = p.period;
          prevBlock.endTime = p.endTime;
        } else {
          orderedBlocks.push({
            startPeriod: p.period,
            endPeriod: p.period,
            startTime: p.time,
            endTime: p.endTime,
            subject: parsed.subject,
            kelas: parsed.kelas,
            raw: normalizedRaw,
          });
        }
      }

      return {
        dayMeta,
        slots,
        dayTotal,
        orderedBlocks,
      };
    });

    return {
      matched: true as const,
      bil,
      totalWeekly,
      combinations: Array.from(combinations).sort(),
      days,
    };
  }, [liveStaff, timetableData]);

  if (!liveStaff || !portfolio) return null;

  const totalCommittees =
    portfolio.pentadbiran.length +
    portfolio.kurikulum.length +
    portfolio.hem.length +
    portfolio.kokurikulum.length;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft) return;
    if (liveStaff.category === 'guru') {
      setGuruList((prev) => prev.map((s) => (s.id === liveStaff.id ? draft : s)));
    } else {
      setAkpList((prev) => prev.map((s) => (s.id === liveStaff.id ? draft : s)));
    }
    setEditing(false);
  };

  const handleSaveSlot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSlot || !teacherTimetable?.matched) return;
    const clean = editingSlot.value.trim();
    const targetBil = teacherTimetable.bil;
    setTimetableData((prev) => ({
      ...prev,
      [editingSlot.day]: (prev[editingSlot.day] ?? []).map((row) => {
        if (row.bil !== targetBil) return row;
        const nextSlots = { ...row.slots };
        if (clean) {
          nextSlots[editingSlot.period] = clean;
        } else {
          delete nextSlots[editingSlot.period];
        }
        return { ...row, slots: nextSlots };
      }),
    }));
    setEditingSlot(null);
  };

  const handlePrintTimetable = () => {
    if (!teacherTimetable?.matched) return;

    const headerCols = JADUAL_INDUK_PERIODS.map(
      (p) => `<th><div>${p.period}</div><div class="time">${p.time}</div></th>`
    ).join('');

    const bodyRows = teacherTimetable.days
      .map((d) => {
        const cells = JADUAL_INDUK_PERIODS.map((p) => {
          const val = d.slots[p.period];
          const isPH = d.dayMeta.key === 'ahad' && (p.period === 1 || p.period === 2);
          if (val && val.trim()) {
            return `<td class="filled">${escapeHtml(val)}</td>`;
          }
          if (isPH) {
            return `<td class="ph">PH</td>`;
          }
          return `<td class="empty">—</td>`;
        }).join('');
        return `<tr><td class="day">${escapeHtml(d.dayMeta.label)}</td>${cells}<td class="tot">${d.dayTotal}</td></tr>`;
      })
      .join('');

    const html = `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<title>Jadual Waktu Individu - ${escapeHtml(liveStaff.nama)}</title>
<style>
  @page { size: A4 landscape; margin: 14mm; }
  body { font-family: system-ui, -apple-system, sans-serif; color: #0f172a; margin: 0; }
  .head { border-bottom: 2px solid #0F2547; padding-bottom: 10px; margin-bottom: 14px; display: flex; justify-content: space-between; align-items: flex-end; }
  .school { font-size: 11px; font-weight: 700; color: #C89B2B; text-transform: uppercase; letter-spacing: 0.05em; }
  h1 { font-size: 16px; margin: 3px 0 2px; color: #0F2547; }
  .meta { font-size: 11px; color: #475569; }
  table { width: 100%; border-collapse: collapse; font-size: 11px; }
  th, td { border: 1px solid #cbd5e1; padding: 6px 4px; text-align: center; }
  th { background: #0F2547; color: #ffffff; font-weight: 700; }
  th .time { font-size: 9px; font-weight: 400; color: #cbd5e1; }
  td.day { background: #f8fafc; font-weight: 700; color: #0F2547; text-align: left; padding-left: 8px; width: 72px; }
  td.filled { background: #eff6ff; font-weight: 700; color: #0F2547; white-space: nowrap; }
  td.ph { background: #fffbeb; color: #92400e; font-size: 10px; }
  td.empty { color: #cbd5e1; }
  td.tot { font-weight: 700; background: #f8fafc; color: #0F2547; width: 38px; }
  .foot { margin-top: 12px; font-size: 10px; color: #64748b; display: flex; justify-content: space-between; }
</style>
</head>
<body>
  <div class="head">
    <div>
      <div class="school">SM Sains Machang · Jadual Waktu Individu Guru</div>
      <h1>${escapeHtml(liveStaff.nama)}</h1>
      <div class="meta">${escapeHtml(liveStaff.jawatan)} · Bil. Jadual Induk: ${teacherTimetable.bil}</div>
    </div>
    <div style="text-align:right">
      <div style="font-size:14px;font-weight:700;color:#0F2547">${teacherTimetable.totalWeekly} Waktu / Minggu</div>
      <div class="meta">${escapeHtml(teacherTimetable.combinations.join(' · ') || 'Tiada slot PdP')}</div>
    </div>
  </div>
  <table>
    <thead>
      <tr>
        <th style="text-align:left;padding-left:8px;">Hari</th>
        ${headerCols}
        <th>Jum</th>
      </tr>
    </thead>
    <tbody>${bodyRows}</tbody>
  </table>
  <div class="foot">
    <span>PH = Perhimpunan Rasmi Mingguan (Ahad Waktu 1–2, 7:40–8:40)</span>
    <span>Dicetak daripada Portal Buku Pengurusan SM Sains Machang 2027</span>
  </div>
</body>
</html>`;

    printHtmlInHiddenIframe(html);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        className="relative z-10 flex h-full w-full max-w-2xl flex-col bg-white shadow-2xl"
        role="dialog"
        aria-modal="true"
        aria-label={`Profil ${liveStaff.nama}`}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 bg-[#0F2547] px-6 py-5 text-white">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#E5C158] uppercase">
              <span>
                {liveStaff.category === 'guru'
                  ? 'Pegawai Perkhidmatan Pendidikan'
                  : 'Anggota Kumpulan Pelaksana (AKP)'}
              </span>
              <span>·</span>
              <span className="font-mono tabular-nums">{liveStaff.gred}</span>
            </div>
            <h2 className="font-display mt-1.5 text-lg font-bold leading-snug text-white">
              {liveStaff.nama}
            </h2>
            <p className="mt-1 text-xs text-slate-300">{liveStaff.jawatan}</p>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setDraft(liveStaff);
                setEditing((p) => !p);
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-white/20 bg-white/10 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-white/20"
            >
              <Pencil className="h-3.5 w-3.5 text-[#E5C158]" />
              <span>{editing ? 'Batal' : 'Edit'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
              aria-label="Tutup profil"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-6 overflow-y-auto p-6">
          {editing && draft ? (
            <form
              onSubmit={handleSave}
              className="space-y-3 rounded-xl border border-[#0F2547]/30 bg-slate-50 p-4"
            >
              <div className="text-xs font-bold text-[#0F2547] uppercase">
                Kemaskini Maklumat Staf
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-semibold text-slate-600 uppercase">
                    Nama Penuh
                  </label>
                  <input
                    type="text"
                    value={draft.nama}
                    onChange={(e) => setDraft({ ...draft, nama: e.target.value })}
                    className="mt-1 h-8 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-semibold text-slate-900 focus:border-[#0F2547] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 uppercase">
                    Jawatan
                  </label>
                  <input
                    type="text"
                    value={draft.jawatan}
                    onChange={(e) => setDraft({ ...draft, jawatan: e.target.value })}
                    className="mt-1 h-8 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 uppercase">
                    Gred
                  </label>
                  <input
                    type="text"
                    value={draft.gred}
                    onChange={(e) => setDraft({ ...draft, gred: e.target.value })}
                    className="mt-1 h-8 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 uppercase">
                    Angka Pejabat
                  </label>
                  <input
                    type="text"
                    value={draft.angkaPejabat}
                    onChange={(e) => setDraft({ ...draft, angkaPejabat: e.target.value })}
                    className="mt-1 h-8 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 uppercase">
                    No. Telefon
                  </label>
                  <input
                    type="text"
                    value={draft.telefon}
                    onChange={(e) => setDraft({ ...draft, telefon: e.target.value })}
                    className="mt-1 h-8 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-semibold text-slate-600 uppercase">
                    E-mel Rasmi / Peribadi
                  </label>
                  <input
                    type="email"
                    value={draft.emel ?? ''}
                    onChange={(e) => setDraft({ ...draft, emel: e.target.value })}
                    placeholder="cth: nama@moe-dl.edu.my"
                    className="mt-1 h-8 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-semibold text-slate-600 uppercase">
                    Kelulusan Akademik &amp; Ikhtisas
                  </label>
                  <input
                    type="text"
                    value={draft.kelulusan ?? ''}
                    onChange={(e) => setDraft({ ...draft, kelulusan: e.target.value })}
                    className="mt-1 h-8 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-semibold text-slate-600 uppercase">
                    Alamat
                  </label>
                  <input
                    type="text"
                    value={draft.alamat}
                    onChange={(e) => setDraft({ ...draft, alamat: e.target.value })}
                    className="mt-1 h-8 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700"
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
            </form>
          ) : null}

          {/* Basic metadata */}
          <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-2">
            <div className="flex items-start gap-2.5">
              <Briefcase className="mt-0.5 h-4 w-4 shrink-0 text-[#0F2547]" />
              <div>
                <div className="text-[11px] font-semibold text-slate-500 uppercase">
                  Angka Pejabat
                </div>
                <div className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                  {liveStaff.angkaPejabat}
                </div>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#0F2547]" />
              <div>
                <div className="text-[11px] font-semibold text-slate-500 uppercase">No. Telefon</div>
                <div className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                  {liveStaff.telefon}
                </div>
              </div>
            </div>

            {liveStaff.emel && (
              <div className="flex items-start gap-2.5 sm:col-span-2">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#0F2547]" />
                <div className="min-w-0">
                  <div className="text-[11px] font-semibold text-slate-500 uppercase">E-mel</div>
                  <a
                    href={`mailto:${liveStaff.emel}`}
                    className="break-all font-mono text-xs font-semibold text-[#0F2547] hover:underline"
                  >
                    {liveStaff.emel}
                  </a>
                </div>
              </div>
            )}

            {liveStaff.kelulusan && (
              <div className="flex items-start gap-2.5 sm:col-span-2">
                <GraduationCap className="mt-0.5 h-4 w-4 shrink-0 text-[#0F2547]" />
                <div>
                  <div className="text-[11px] font-semibold text-slate-500 uppercase">
                    Kelulusan Akademik &amp; Ikhtisas
                  </div>
                  <div className="text-sm text-slate-800">{liveStaff.kelulusan}</div>
                </div>
              </div>
            )}

            <div className="flex items-start gap-2.5 sm:col-span-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#0F2547]" />
              <div>
                <div className="text-[11px] font-semibold text-slate-500 uppercase">Alamat</div>
                <div className="text-xs leading-relaxed text-slate-700">{liveStaff.alamat}</div>
              </div>
            </div>
          </div>

          {/* Jadual Waktu Individu (for Guru) */}
          {liveStaff.category === 'guru' && teacherTimetable && (
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <CalendarClock className="h-4 w-4 shrink-0 text-[#C89B2B]" />
                    <h3 className="font-display text-sm font-bold text-[#0F2547]">
                      Jadual Waktu Individu (Ahad – Khamis)
                    </h3>
                  </div>
                  {teacherTimetable.matched ? (
                    <div className="mt-0.5 text-xs text-slate-600 tabular-nums">
                      <strong className="text-[#0F2547]">
                        {teacherTimetable.totalWeekly} waktu / minggu
                      </strong>
                      {teacherTimetable.combinations.length > 0 && (
                        <span> · {teacherTimetable.combinations.join(' · ')}</span>
                      )}
                    </div>
                  ) : (
                    <div className="mt-0.5 text-xs text-slate-500">
                      Tiada rekod slot dalam Jadual Waktu Induk semasa.
                    </div>
                  )}
                </div>

                {teacherTimetable.matched && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <div className="flex items-center rounded-lg border border-slate-200 bg-white p-0.5">
                      <button
                        type="button"
                        onClick={() => setScheduleLayout('grid')}
                        className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold transition-colors ${
                          scheduleLayout === 'grid'
                            ? 'bg-[#0F2547] text-white'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        <Table2 className="h-3 w-3" />
                        <span>Grid</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setScheduleLayout('list')}
                        className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold transition-colors ${
                          scheduleLayout === 'list'
                            ? 'bg-[#0F2547] text-white'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        <List className="h-3 w-3" />
                        <span>Senarai</span>
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingSchedule((v) => !v);
                        setEditingSlot(null);
                      }}
                      className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                        editingSchedule
                          ? 'border-[#C89B2B] bg-[#C89B2B]/15 text-[#0F2547]'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-[#0F2547]'
                      }`}
                    >
                      <Pencil className="h-3 w-3 text-[#C89B2B]" />
                      <span>{editingSchedule ? 'Selesai' : 'Edit'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handlePrintTimetable}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:border-[#0F2547]"
                      title="Cetak Jadual Waktu Individu"
                    >
                      <Printer className="h-3 w-3 text-[#0F2547]" />
                      <span>Cetak</span>
                    </button>
                  </div>
                )}
              </div>

              {teacherTimetable.matched && (
                <div>
                  {editingSchedule && (
                    <div className="border-b border-amber-200/70 bg-amber-50/70 px-4 py-2 text-[11px] text-[#0F2547]">
                      <strong>Mod Edit Aktif:</strong> Klik mana-mana petak waktu (W1–W13) dalam paparan Grid untuk kemaskini atau padam slot.
                    </div>
                  )}

                  {editingSlot && (
                    <form
                      onSubmit={handleSaveSlot}
                      className="flex flex-wrap items-center gap-2 border-b border-slate-200 bg-slate-50 px-4 py-2.5"
                    >
                      <span className="text-[11px] font-bold text-[#0F2547] whitespace-nowrap">
                        {editingSlot.dayLabel} W{editingSlot.period}:
                      </span>
                      <input
                        type="text"
                        autoFocus
                        value={editingSlot.value}
                        onChange={(e) =>
                          setEditingSlot({ ...editingSlot, value: e.target.value })
                        }
                        placeholder="cth: BM - 4AF (kosong untuk padam)"
                        className="h-7 min-w-[160px] flex-1 rounded-md border border-slate-300 bg-white px-2 text-xs font-semibold text-slate-900 focus:border-[#0F2547] focus:outline-none"
                      />
                      <button
                        type="submit"
                        className="rounded-md bg-[#0F2547] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#163464]"
                      >
                        Simpan
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingSlot(null)}
                        className="rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-600"
                      >
                        Batal
                      </button>
                    </form>
                  )}

                  {teacherTimetable.totalWeekly === 0 && !editingSchedule ? (
                    <div className="px-4 py-5 text-center text-xs text-slate-500">
                      Tiada slot waktu PdP dijadualkan dalam Jadual Induk (Guru Bimbingan &amp; Kaunseling / Pentadbiran).
                    </div>
                  ) : scheduleLayout === 'grid' ? (
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse text-center text-[11px]">
                        <thead>
                          <tr className="border-b border-slate-200 bg-[#0F2547] text-white">
                            <th className="sticky left-0 z-10 w-16 border-r border-white/15 bg-[#0F2547] px-2.5 py-2 text-left font-semibold">
                              Hari
                            </th>
                            {JADUAL_INDUK_PERIODS.map((p) => (
                              <th
                                key={p.period}
                                className="min-w-[64px] border-r border-white/10 px-1 py-1.5 font-semibold"
                              >
                                <div className="text-[#E5C158] tabular-nums">{p.period}</div>
                                <div className="font-mono text-[9px] font-normal text-slate-300 tabular-nums">
                                  {p.time}
                                </div>
                              </th>
                            ))}
                            <th className="w-10 px-1.5 py-1.5 font-semibold tabular-nums">Jum</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {teacherTimetable.days.map((d) => (
                            <tr key={d.dayMeta.key} className="hover:bg-slate-50/70">
                              <td className="sticky left-0 z-10 border-r border-slate-200 bg-white px-2.5 py-2 text-left font-bold text-[#0F2547]">
                                {d.dayMeta.label}
                              </td>
                              {JADUAL_INDUK_PERIODS.map((p) => {
                                const rawVal = d.slots[p.period];
                                const parsed = parseSlotValue(rawVal);
                                const isPH =
                                  d.dayMeta.key === 'ahad' &&
                                  (p.period === 1 || p.period === 2);

                                return (
                                  <td
                                    key={p.period}
                                    className={`border-r border-slate-100 p-1 align-middle ${
                                      isPH && !parsed ? 'bg-amber-50/40' : ''
                                    }`}
                                  >
                                    {editingSchedule ? (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          setEditingSlot({
                                            day: d.dayMeta.key,
                                            dayLabel: d.dayMeta.label,
                                            period: p.period,
                                            value: rawVal ?? '',
                                          })
                                        }
                                        className={`w-full rounded border px-1 py-1 text-[10px] font-bold whitespace-nowrap ${
                                          parsed
                                            ? `${subjectBadgeClass(parsed.subject)} hover:ring-1 hover:ring-[#0F2547]`
                                            : 'border-dashed border-slate-200 text-slate-300 hover:border-[#0F2547] hover:text-slate-600'
                                        }`}
                                      >
                                        {parsed ? `${parsed.subject}-${parsed.kelas}` : '+'}
                                      </button>
                                    ) : parsed ? (
                                      <div
                                        className={`rounded border px-1 py-1 text-[10px] font-bold leading-tight whitespace-nowrap tabular-nums ${subjectBadgeClass(parsed.subject)}`}
                                        title={`${JADUAL_SUBJECT_NAMES[parsed.subject] ?? parsed.subject} · Kelas ${parsed.kelas} · Waktu ${p.period} (${p.time}–${p.endTime})`}
                                      >
                                        {parsed.subject} - {parsed.kelas}
                                      </div>
                                    ) : isPH ? (
                                      <span className="text-[10px] text-amber-700/70">PH</span>
                                    ) : (
                                      <span className="text-slate-300">—</span>
                                    )}
                                  </td>
                                );
                              })}
                              <td className="px-1.5 py-2 font-mono text-[11px] font-bold text-[#0F2547] tabular-nums">
                                {d.dayTotal}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {teacherTimetable.days.map((d) => (
                        <div key={d.dayMeta.key} className="px-4 py-3">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-bold text-[#0F2547]">{d.dayMeta.label}</span>
                            <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                              {d.dayTotal} waktu
                            </span>
                          </div>
                          {d.orderedBlocks.length === 0 ? (
                            <div className="mt-1 text-xs text-slate-400">
                              Tiada waktu PdP dijadualkan
                            </div>
                          ) : (
                            <div className="mt-2 flex flex-wrap gap-1.5">
                              {d.orderedBlocks.map((b, bIdx) => (
                                <div
                                  key={`${b.startPeriod}-${bIdx}`}
                                  className={`rounded-md border px-2.5 py-1.5 text-xs ${subjectBadgeClass(b.subject)}`}
                                >
                                  <div className="font-bold tabular-nums">
                                    {b.raw}
                                    <span className="ml-1.5 font-normal opacity-80">
                                      ({JADUAL_SUBJECT_NAMES[b.subject] ?? b.subject})
                                    </span>
                                  </div>
                                  <div className="mt-0.5 font-mono text-[10px] opacity-80 tabular-nums">
                                    W{b.startPeriod}
                                    {b.endPeriod !== b.startPeriod ? `–W${b.endPeriod}` : ''} ·{' '}
                                    {b.startTime} – {b.endTime}
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Quick Portfolio Assignments */}
          <div>
            <h3 className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
              Penugasan Khas 2027
            </h3>
            <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div className="rounded-lg border border-slate-200 bg-white p-3">
                <div className="text-[11px] font-semibold text-slate-500 uppercase">Guru Kelas</div>
                <div className="mt-1 text-sm font-semibold text-slate-900">
                  {portfolio.guruKelas ?? 'Tiada'}
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 bg-white p-3">
                <div className="text-[11px] font-semibold text-slate-500 uppercase">
                  Sistem Rumah
                </div>
                <div className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                  <Home className="h-3.5 w-3.5 text-slate-500" />
                  <span>
                    {portfolio.sistemRumah
                      ? `${portfolio.sistemRumah.nama} (${portfolio.sistemRumah.jawatan})`
                      : 'Tiada'}
                  </span>
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 bg-white p-3">
                <div className="text-[11px] font-semibold text-slate-500 uppercase">
                  Tugas Warden
                </div>
                <div className="mt-1 text-sm font-semibold text-slate-900">
                  {portfolio.wardenGroup ?? 'Bukan Warden'}
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 bg-white p-3">
                <div className="text-[11px] font-semibold text-slate-500 uppercase">
                  Minggu Bertugas (GBM)
                </div>
                <div className="mt-1 font-mono text-xs font-semibold text-slate-900 tabular-nums">
                  {portfolio.mingguBertugas.length > 0
                    ? `Minggu ${portfolio.mingguBertugas.join(', ')}`
                    : 'Tiada'}
                </div>
              </div>
            </div>
          </div>

          {/* Panitia & Unit Kokurikulum */}
          {(portfolio.panitia.length > 0 || portfolio.unitKokurikulum.length > 0) && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {portfolio.panitia.length > 0 && (
                <div>
                  <h4 className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                    Panitia Mata Pelajaran
                  </h4>
                  <ul className="mt-2 space-y-1.5">
                    {portfolio.panitia.map((p, i) => (
                      <li
                        key={i}
                        className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                      >
                        <div className="font-semibold text-slate-900">{p.nama}</div>
                        <div className="text-slate-600">{p.jawatan}</div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {portfolio.unitKokurikulum.length > 0 && (
                <div>
                  <h4 className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                    Penasihat Unit Kokurikulum
                  </h4>
                  <ul className="mt-2 space-y-1.5">
                    {portfolio.unitKokurikulum.map((u, i) => (
                      <li
                        key={i}
                        className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                      >
                        <div className="font-semibold text-slate-900">{u.nama}</div>
                        <div className="text-slate-600">
                          {u.kategori} · {u.peranan}
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Committee Memberships by Pillar */}
          <div>
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                Senarai Jawatankuasa ({totalCommittees})
              </h3>
              <Award className="h-4 w-4 text-[#C89B2B]" />
            </div>

            <div className="mt-3 space-y-4">
              {[
                {
                  label: '1. Pengurusan & Pentadbiran',
                  items: portfolio.pentadbiran,
                  icon: Building2,
                },
                { label: '2. Kurikulum', items: portfolio.kurikulum, icon: BookOpen },
                { label: '3. Hal Ehwal Murid', items: portfolio.hem, icon: ShieldCheck },
                { label: '4. Kokurikulum', items: portfolio.kokurikulum, icon: Trophy },
              ]
                .filter((group) => group.items.length > 0)
                .map((group) => {
                  const Icon = group.icon;
                  return (
                    <div key={group.label} className="rounded-xl border border-slate-200 bg-white">
                      <div className="flex items-center gap-2 border-b border-slate-100 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-[#0F2547]">
                        <Icon className="h-3.5 w-3.5 text-[#C89B2B]" />
                        <span>
                          {group.label} ({group.items.length})
                        </span>
                      </div>
                      <ul className="divide-y divide-slate-100">
                        {group.items.map((item, idx) => (
                          <li key={idx} className="px-4 py-2.5 text-xs">
                            <div className="font-semibold text-slate-900">{item.committee}</div>
                            <div className="mt-0.5 text-slate-600">Jawatan: {item.role}</div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
