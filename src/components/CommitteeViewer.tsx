import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  CheckCircle2,
  ExternalLink,
  FileSpreadsheet,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Settings2,
  Trash2,
  Upload,
  UserCheck,
  Users,
} from 'lucide-react';
import { Committee, CommitteeRoleRow, StaffMember } from '../data/types';
import {
  DEFAULT_COMMITTEE_SOURCE_LABEL,
  DEFAULT_COMMITTEE_SOURCE_PATH,
  importCommitteeTextFile,
  normalizeCommitteeSourceUrl,
  saveCommitteeSyncConfig,
  syncCommitteesFromLinkedFile,
  useCommitteeFileSync,
} from '../utils/committeeFileSync';
import { useEditableSlice } from '../utils/editableDataStore';
import { findStaffByText } from '../utils/staffLookup';

interface CommitteeViewerProps {
  committees: Committee[];
  onSelectStaff: (staff: StaffMember) => void;
  title?: string;
  subtitle?: string;
  renderDetailHeaderAction?: (committee: Committee) => React.ReactNode;
}

export const CommitteeViewer: React.FC<CommitteeViewerProps> = ({
  committees,
  onSelectStaff,
  title,
  subtitle,
  renderDetailHeaderAction,
}) => {
  const storageKey = `committees_${committees[0]?.pillar ?? 'default'}`;
  const [liveCommittees, setLiveCommittees, resetCommittees, isCustomized] =
    useEditableSlice<Committee[]>(storageKey, committees);
  const { config: syncConfig, state: syncState } = useCommitteeFileSync();

  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string>(committees[0]?.id ?? '');

  // Linked file sync UI state
  const [showLinkSettings, setShowLinkSettings] = useState(false);
  const [urlDraft, setUrlDraft] = useState(syncConfig.sourceUrl);
  const [labelDraft, setLabelDraft] = useState(syncConfig.sourceLabel);
  const [intervalDraft, setIntervalDraft] = useState(syncConfig.syncIntervalMinutes);
  const [autoSyncDraft, setAutoSyncDraft] = useState(syncConfig.autoSyncEnabled);
  const [syncNotice, setSyncNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const fileUploadRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setUrlDraft(syncConfig.sourceUrl);
    setLabelDraft(syncConfig.sourceLabel);
    setIntervalDraft(syncConfig.syncIntervalMinutes);
    setAutoSyncDraft(syncConfig.autoSyncEnabled);
  }, [syncConfig]);

  // Editing state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftTitle, setDraftTitle] = useState('');
  const [draftRoles, setDraftRoles] = useState<{ role: string; membersText: string }[]>([]);
  const [draftTugasText, setDraftTugasText] = useState('');

  const handleSyncLinkedFile = async () => {
    setSyncNotice(null);
    const res = await syncCommitteesFromLinkedFile({ forceApply: true });
    if (res.ok) {
      setSyncNotice({
        type: 'ok',
        text: `Berjaya menyegerak ${res.state.totalCommittees} jawatankuasa & ${res.state.unitsCount} unit kokurikulum daripada fail yang dipautkan.`,
      });
    } else {
      setSyncNotice({
        type: 'err',
        text: res.state.errorMessage || 'Gagal menyegerak fail rujukan.',
      });
    }
  };

  const handleSaveLinkSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSyncNotice(null);
    const check = normalizeCommitteeSourceUrl(urlDraft);
    if (!check.valid) {
      setSyncNotice({ type: 'err', text: check.error || 'Pautan fail tidak sah.' });
      return;
    }
    saveCommitteeSyncConfig({
      sourceUrl: check.normalized,
      sourceLabel: labelDraft.trim() || DEFAULT_COMMITTEE_SOURCE_LABEL,
      autoSyncEnabled: autoSyncDraft,
      syncIntervalMinutes: intervalDraft,
    });
    const res = await syncCommitteesFromLinkedFile({
      forceApply: true,
      customUrl: check.normalized,
    });
    if (res.ok) {
      setSyncNotice({
        type: 'ok',
        text: `Fail dipautkan & disegerak (${res.state.totalCommittees} jawatankuasa dikemas kini secara automatik).`,
      });
    } else {
      setSyncNotice({
        type: 'err',
        text: res.state.errorMessage || 'Pautan disimpan tetapi gagal dimuat turun.',
      });
    }
  };

  const handleResetDefaultSource = async () => {
    saveCommitteeSyncConfig({
      sourceUrl: DEFAULT_COMMITTEE_SOURCE_PATH,
      sourceLabel: DEFAULT_COMMITTEE_SOURCE_LABEL,
      autoSyncEnabled: true,
      syncIntervalMinutes: 2,
    });
    const res = await syncCommitteesFromLinkedFile({
      forceApply: true,
      customUrl: DEFAULT_COMMITTEE_SOURCE_PATH,
    });
    setSyncNotice({
      type: res.ok ? 'ok' : 'err',
      text: res.ok
        ? `Dipulihkan ke fail rasmi (${res.state.totalCommittees} jawatankuasa disegerak).`
        : res.state.errorMessage || 'Gagal memulihkan fail asal.',
    });
  };

  const handleUploadCommitteeFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSyncNotice(null);
    const res = await importCommitteeTextFile(file);
    if (res.ok) {
      setSyncNotice({
        type: 'ok',
        text: `Fail "${file.name}" berjaya diproses — ${res.state.totalCommittees} jawatankuasa dikemas kini serta-merta.`,
      });
    } else {
      setSyncNotice({
        type: 'err',
        text: res.state.errorMessage || 'Fail tidak mengandungi struktur jawatankuasa yang sah.',
      });
    }
    if (fileUploadRef.current) fileUploadRef.current.value = '';
  };

  const formattedLastSync = useMemo(() => {
    if (!syncState.lastSyncedAt) return 'Sedia disegerak';
    try {
      const d = new Date(syncState.lastSyncedAt);
      if (Number.isNaN(d.getTime())) return syncState.lastSyncedAt;
      return d.toLocaleTimeString('ms-MY', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });
    } catch {
      return syncState.lastSyncedAt;
    }
  }, [syncState.lastSyncedAt]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return liveCommittees;
    return liveCommittees.filter((c) => {
      if (c.title.toLowerCase().includes(q) || c.number.toLowerCase().includes(q)) return true;
      if (c.bidangTugas.some((b) => b.toLowerCase().includes(q))) return true;
      return c.roles.some(
        (r) =>
          r.role.toLowerCase().includes(q) ||
          r.members.some((m) => m.toLowerCase().includes(q))
      );
    });
  }, [liveCommittees, query]);

  const activeCommittee =
    filtered.find((c) => c.id === selectedId) ?? filtered[0] ?? null;

  const startEditing = (c: Committee) => {
    setEditingId(c.id);
    setDraftTitle(c.title);
    setDraftRoles(
      c.roles.map((r) => ({
        role: r.role,
        membersText: r.members.join('\n'),
      }))
    );
    setDraftTugasText(c.bidangTugas.join('\n'));
  };

  const handleSaveCommittee = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingId) return;

    const cleanRoles: CommitteeRoleRow[] = draftRoles
      .map((row) => ({
        role: row.role.trim(),
        members: row.membersText
          .split(/\n|;/)
          .map((m) => m.trim())
          .filter(Boolean),
      }))
      .filter((r) => r.role || r.members.length > 0);

    const cleanTugas = draftTugasText
      .split('\n')
      .map((t) => t.trim())
      .filter(Boolean);

    setLiveCommittees((prev) =>
      prev.map((c) =>
        c.id === editingId
          ? {
              ...c,
              title: draftTitle.trim() || c.title,
              roles: cleanRoles,
              bidangTugas: cleanTugas,
            }
          : c
      )
    );
    setEditingId(null);
  };

  const handleResetSingle = (committeeId: string) => {
    const original = committees.find((c) => c.id === committeeId);
    if (!original) return;
    setLiveCommittees((prev) => prev.map((c) => (c.id === committeeId ? original : c)));
    setEditingId(null);
  };

  const isEditingActive = activeCommittee && editingId === activeCommittee.id;

  return (
    <div className="space-y-4">
      {(title || subtitle) && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            {title && <h2 className="font-display text-lg font-bold text-slate-900">{title}</h2>}
            {subtitle && <p className="mt-0.5 text-sm text-slate-600">{subtitle}</p>}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {isCustomized && (
              <button
                type="button"
                onClick={resetCommittees}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                title="Set semula semua jawatankuasa ke data asal"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Set Semula Semua</span>
              </button>
            )}
            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari jawatankuasa atau nama ahli..."
                className="h-9 w-full rounded-lg border border-slate-200 bg-white pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F2547] focus:outline-none"
              />
            </div>
          </div>
        </div>
      )}

      {!title && !subtitle && (
        <div className="flex items-center justify-between gap-3">
          <div className="relative w-full sm:w-80">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari jawatankuasa, peranan atau nama guru..."
              className="h-9 w-full rounded-lg border border-slate-200 bg-white pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F2547] focus:outline-none"
            />
          </div>
          <span className="text-xs font-medium text-slate-500 tabular-nums whitespace-nowrap">
            {filtered.length} daripada {liveCommittees.length} jawatankuasa
          </span>
        </div>
      )}

      {/* Linked Committee Source Auto-Sync Strip */}
      <div className="no-print rounded-xl border border-slate-200 bg-white px-4 py-3">
        <input
          ref={fileUploadRef}
          type="file"
          accept=".txt,.tsv,.text"
          onChange={handleUploadCommitteeFile}
          className="hidden"
        />
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#0F2547] text-[#E5C158]">
              <FileSpreadsheet className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                <span className="font-bold text-slate-900 truncate">{syncConfig.sourceLabel}</span>
                <span className="font-semibold text-emerald-700">
                  {syncConfig.autoSyncEnabled && syncConfig.syncIntervalMinutes > 0
                    ? `Auto-Segerak setiap ${syncConfig.syncIntervalMinutes} minit`
                    : 'Segerakan Manual'}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 tabular-nums">
                Kemaskini fail jawatankuasa: {formattedLastSync}
                {syncState.totalCommittees > 0
                  ? ` · ${syncState.totalCommittees} jawatankuasa (BAB 4–BAB 7)`
                  : ''}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleSyncLinkedFile}
              disabled={syncState.status === 'syncing'}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#0F2547] px-3 text-xs font-semibold text-white transition-colors hover:bg-[#163464] disabled:opacity-60 whitespace-nowrap"
            >
              {syncState.status === 'syncing' ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin text-[#E5C158]" />
              ) : (
                <RefreshCw className="h-3.5 w-3.5 text-[#E5C158]" />
              )}
              <span>Segerak Fail</span>
            </button>

            <button
              type="button"
              onClick={() => setShowLinkSettings((prev) => !prev)}
              className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                showLinkSettings
                  ? 'border-[#0F2547] bg-[#0F2547]/5 text-[#0F2547]'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
              }`}
            >
              <Settings2 className="h-3.5 w-3.5" />
              <span>Pautan Fail</span>
            </button>

            <a
              href={syncConfig.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 transition-colors hover:border-[#0F2547] hover:text-[#0F2547] whitespace-nowrap"
            >
              <span>Buka Fail</span>
              <ExternalLink className="h-3 w-3 text-[#C89B2B]" />
            </a>
          </div>
        </div>

        {syncNotice && (
          <div
            className={`mt-2.5 rounded-lg border px-3 py-2 text-xs font-medium ${
              syncNotice.type === 'ok'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                : 'border-rose-200 bg-rose-50 text-rose-900'
            }`}
          >
            {syncNotice.text}
          </div>
        )}

        {showLinkSettings && (
          <form
            onSubmit={handleSaveLinkSettings}
            className="mt-3 space-y-3 border-t border-slate-100 pt-3"
          >
            <div className="grid grid-cols-1 gap-2.5 md:grid-cols-3">
              <div className="md:col-span-2">
                <label className="block text-[11px] font-bold text-slate-700">
                  Pautan Fail Sumber (Fail Rasmi / Google Docs / URL HTTPS)
                </label>
                <input
                  type="text"
                  value={urlDraft}
                  onChange={(e) => setUrlDraft(e.target.value)}
                  placeholder="/assets/aistudio/MAIN_OF_Copy_of_BUKU_PENGURUSAN_2027_cdec3ee7 atau pautan Google Docs"
                  className="mt-1 h-8 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 font-mono text-xs text-slate-800 focus:border-[#0F2547] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700">
                  Nama Paparan Fail
                </label>
                <input
                  type="text"
                  value={labelDraft}
                  onChange={(e) => setLabelDraft(e.target.value)}
                  className="mt-1 h-8 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs text-slate-800 focus:border-[#0F2547] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-3">
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={autoSyncDraft}
                    onChange={(e) => setAutoSyncDraft(e.target.checked)}
                    className="h-3.5 w-3.5 rounded border-slate-300 text-[#0F2547]"
                  />
                  <span>Auto-Segerak</span>
                </label>
                <select
                  value={intervalDraft}
                  onChange={(e) => setIntervalDraft(Number(e.target.value))}
                  className="h-8 rounded-lg border border-slate-200 bg-white px-2 text-xs font-semibold text-slate-700"
                >
                  <option value={1}>Setiap 1 minit</option>
                  <option value={2}>Setiap 2 minit</option>
                  <option value={5}>Setiap 5 minit</option>
                  <option value={10}>Setiap 10 minit</option>
                  <option value={0}>Manual sahaja</option>
                </select>
                <button
                  type="button"
                  onClick={() => fileUploadRef.current?.click()}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Upload className="h-3.5 w-3.5 text-[#C89B2B]" />
                  <span>Muat Naik Fail Kemaskini (.txt)</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleResetDefaultSource}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Fail Asal 2027</span>
                </button>
                <button
                  type="submit"
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#0F2547] px-3 text-xs font-semibold text-white hover:bg-[#163464]"
                >
                  <Check className="h-3.5 w-3.5 text-[#E5C158]" />
                  <span>Simpan & Segerak</span>
                </button>
              </div>
            </div>
          </form>
        )}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left List */}
        <div className="lg:col-span-5 xl:col-span-4">
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="border-b border-slate-200 bg-slate-50/70 px-4 py-2.5 text-xs font-semibold tracking-wider text-slate-500 uppercase">
              Senarai Jawatankuasa ({filtered.length})
            </div>
            <div className="max-h-[600px] divide-y divide-slate-100 overflow-y-auto">
              {filtered.length === 0 ? (
                <div className="p-6 text-center text-sm text-slate-500">
                  Tiada jawatankuasa sepadan dengan carian anda.
                </div>
              ) : (
                filtered.map((c) => {
                  const isActive = activeCommittee?.id === c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        setSelectedId(c.id);
                        setEditingId(null);
                      }}
                      className={`flex w-full items-start gap-3 px-4 py-3 text-left transition-colors ${
                        isActive
                          ? 'bg-[#0F2547] text-white'
                          : 'bg-white text-slate-800 hover:bg-slate-50'
                      }`}
                    >
                      <span
                        className={`mt-0.5 inline-flex h-6 min-w-6 shrink-0 items-center justify-center rounded-md px-1.5 font-mono text-xs font-semibold tabular-nums ${
                          isActive
                            ? 'bg-[#C89B2B] text-[#0B1930]'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {c.number}
                      </span>
                      <span className="text-sm font-medium leading-snug">{c.title}</span>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Right Detail Panel */}
        <div className="lg:col-span-7 xl:col-span-8">
          {activeCommittee ? (
            <div className="rounded-xl border border-slate-200 bg-white">
              <div className="flex flex-col gap-3 border-b border-slate-200 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs font-semibold tracking-wider text-[#0F2547] uppercase">
                    <span>Jawatankuasa #{activeCommittee.number}</span>
                    <span className="text-slate-300">·</span>
                    <span className="text-slate-500">Klik nama staf untuk profil & tugas penuh</span>
                  </div>
                  <h3 className="font-display mt-1.5 text-xl font-bold text-slate-900">
                    {activeCommittee.title}
                  </h3>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {renderDetailHeaderAction && renderDetailHeaderAction(activeCommittee)}
                  <button
                    type="button"
                    onClick={() =>
                      isEditingActive ? setEditingId(null) : startEditing(activeCommittee)
                    }
                    className="no-print inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:border-[#0F2547] hover:text-[#0F2547]"
                  >
                    <Pencil className="h-3.5 w-3.5 text-[#C89B2B]" />
                    <span>{isEditingActive ? 'Batal Edit' : 'Edit'}</span>
                  </button>
                </div>
              </div>

              {isEditingActive ? (
                <form onSubmit={handleSaveCommittee} className="space-y-5 p-6">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Nama Jawatankuasa
                    </label>
                    <input
                      type="text"
                      value={draftTitle}
                      onChange={(e) => setDraftTitle(e.target.value)}
                      className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3 text-sm font-semibold text-slate-900 focus:border-[#0F2547] focus:outline-none"
                    />
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-semibold text-slate-700">
                        Peranan & Senarai Ahli (satu nama setiap baris)
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          setDraftRoles((prev) => [...prev, { role: '', membersText: '' }])
                        }
                        className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-semibold text-[#0F2547] hover:bg-slate-50"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Tambah Peranan</span>
                      </button>
                    </div>

                    {draftRoles.map((row, rIdx) => (
                      <div
                        key={rIdx}
                        className="grid grid-cols-1 gap-2 rounded-lg border border-slate-200 bg-slate-50/70 p-3 sm:grid-cols-12"
                      >
                        <div className="sm:col-span-4">
                          <input
                            type="text"
                            value={row.role}
                            onChange={(e) => {
                              const val = e.target.value;
                              setDraftRoles((prev) =>
                                prev.map((it, i) => (i === rIdx ? { ...it, role: val } : it))
                              );
                            }}
                            placeholder="Jawatan (cth: Setiausaha)"
                            className="h-8 w-full rounded-md border border-slate-300 bg-white px-2.5 text-xs font-semibold text-slate-900 focus:border-[#0F2547] focus:outline-none"
                          />
                        </div>
                        <div className="flex gap-2 sm:col-span-8">
                          <textarea
                            rows={Math.max(2, Math.min(5, row.membersText.split('\n').length))}
                            value={row.membersText}
                            onChange={(e) => {
                              const val = e.target.value;
                              setDraftRoles((prev) =>
                                prev.map((it, i) =>
                                  i === rIdx ? { ...it, membersText: val } : it
                                )
                              );
                            }}
                            placeholder="Satu nama ahli setiap baris"
                            className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setDraftRoles((prev) => prev.filter((_, i) => i !== rIdx))
                            }
                            className="self-start rounded-md border border-slate-200 bg-white p-1.5 text-slate-400 hover:border-red-200 hover:text-red-600"
                            title="Buang baris"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Bidang Tugas & Tanggungjawab (satu perkara setiap baris)
                    </label>
                    <textarea
                      rows={5}
                      value={draftTugasText}
                      onChange={(e) => setDraftTugasText(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs leading-relaxed text-slate-900 focus:border-[#0F2547] focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4">
                    <button
                      type="button"
                      onClick={() => handleResetSingle(activeCommittee.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Set Semula Asal</span>
                    </button>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="rounded-lg border border-slate-200 px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        Batal
                      </button>
                      <button
                        type="submit"
                        className="inline-flex items-center gap-1 rounded-lg bg-[#0F2547] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#163464]"
                      >
                        <Check className="h-3.5 w-3.5 text-[#E5C158]" />
                        <span>Simpan Perubahan</span>
                      </button>
                    </div>
                  </div>
                </form>
              ) : (
                <>
                  {/* Roles table */}
                  <div className="divide-y divide-slate-100 px-6 py-2">
                    {activeCommittee.roles.map((roleRow, idx) => (
                      <div
                        key={`${roleRow.role}-${idx}`}
                        className="grid grid-cols-1 gap-2 py-3.5 sm:grid-cols-12 sm:gap-4"
                      >
                        <div className="sm:col-span-4">
                          <span className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                            {roleRow.role}
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-1.5 sm:col-span-8">
                          {roleRow.members.map((memberText, mIdx) => {
                            const staff = findStaffByText(memberText);
                            if (staff) {
                              return (
                                <button
                                  key={`${memberText}-${mIdx}`}
                                  type="button"
                                  onClick={() => onSelectStaff(staff)}
                                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-left text-xs font-medium text-slate-800 transition-colors hover:border-[#0F2547] hover:bg-[#0F2547]/5 hover:text-[#0F2547]"
                                  title={`Lihat profil & portfolio ${staff.nama}`}
                                >
                                  <UserCheck className="h-3.5 w-3.5 shrink-0 text-[#C89B2B]" />
                                  <span>{memberText}</span>
                                </button>
                              );
                            }
                            return (
                              <span
                                key={`${memberText}-${mIdx}`}
                                className="inline-flex items-center gap-1.5 rounded-md bg-slate-100/80 px-2.5 py-1 text-xs font-medium text-slate-700"
                              >
                                <Users className="h-3 w-3 shrink-0 text-slate-400" />
                                <span>{memberText}</span>
                              </span>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Bidang Tugas */}
                  {activeCommittee.bidangTugas.length > 0 && (
                    <div className="border-t border-slate-200 bg-slate-50/50 px-6 py-5">
                      <h4 className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                        Bidang Tugas & Tanggungjawab
                      </h4>
                      <ul className="mt-3 space-y-2.5">
                        {activeCommittee.bidangTugas.map((tugas, tIdx) => (
                          <li
                            key={tIdx}
                            className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-700"
                          >
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0F2547]" />
                            <span>{tugas}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </>
              )}
            </div>
          ) : (
            <div className="flex h-64 items-center justify-center rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
              Pilih jawatankuasa dari senarai di sebelah kiri untuk melihat ahli dan bidang tugas.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
