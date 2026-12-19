import React, { useMemo, useState } from 'react';
import {
  Check,
  ExternalLink,
  Link2,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { isSafeHttpUrl } from '../utils/examFileStore';
import {
  DEFAULT_PAUTAN_APPS,
  loadPautanApps,
  PautanAppItem,
  PautanCategory,
  savePautanApps,
} from '../utils/pautanStore';
import { AppLinkIcon } from './AppLinkIcon';

type FilterTab = 'semua' | PautanCategory;

interface PautanPentingSectionProps {
  activeSubTab: string;
  onChangeSubTab: (tab: string) => void;
}

const FILTER_TABS: { id: FilterTab; label: string }[] = [
  { id: 'semua', label: 'Semua Portal & Aplikasi' },
  { id: 'teras', label: 'Aplikasi Teras (idMe · HRMIS · SPADS)' },
  { id: 'kpm', label: 'Sistem KPM & Kerajaan' },
  { id: 'smach', label: 'Aplikasi SMACH & Menu SPADS' },
];

export const PautanPentingSection: React.FC<PautanPentingSectionProps> = ({
  activeSubTab,
  onChangeSubTab,
}) => {
  const currentTab: FilterTab = FILTER_TABS.some((t) => t.id === activeSubTab)
    ? (activeSubTab as FilterTab)
    : 'semua';

  const [apps, setApps] = useState<PautanAppItem[]>(() => loadPautanApps());
  const [query, setQuery] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editNameInput, setEditNameInput] = useState('');
  const [editDescInput, setEditDescInput] = useState('');
  const [editUrlInput, setEditUrlInput] = useState('');
  const [editError, setEditError] = useState('');

  // Add custom link form state
  const [addOpen, setAddOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newUrl, setNewUrl] = useState('');
  const [newCategory, setNewCategory] = useState<PautanCategory>('smach');
  const [addError, setAddError] = useState('');

  const primaryApps = useMemo(() => apps.filter((a) => a.isPrimary), [apps]);

  const filteredApps = useMemo(() => {
    const q = query.trim().toLowerCase();
    return apps.filter((app) => {
      if (currentTab !== 'semua' && app.category !== currentTab) return false;
      if (!q) return true;
      return (
        app.name.toLowerCase().includes(q) ||
        app.description.toLowerCase().includes(q) ||
        app.url.toLowerCase().includes(q)
      );
    });
  }, [apps, currentTab, query]);

  const startEditUrl = (app: PautanAppItem) => {
    setEditingId(app.id);
    setEditNameInput(app.name);
    setEditDescInput(app.description);
    setEditUrlInput(app.url || '');
    setEditError('');
  };

  const normalizeExternalUrl = (raw: string): string => {
    const trimmed = raw.trim();
    if (!trimmed) return '';
    if (/^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(trimmed)) return trimmed;
    return `https://${trimmed}`;
  };

  const isTelegramUrl = (raw: string): boolean => {
    try {
      const host = new URL(raw).hostname.toLowerCase();
      return host === 't.me' || host.endsWith('.t.me') || host === 'telegram.me' || host.endsWith('.telegram.me');
    } catch {
      return false;
    }
  };

  const handleSaveEditUrl = (appId: string) => {
    const cleanName = editNameInput.trim();
    if (!cleanName) {
      setEditError('Nama aplikasi tidak boleh kosong.');
      return;
    }
    const normalized = normalizeExternalUrl(editUrlInput);
    if (normalized && !isSafeHttpUrl(normalized)) {
      setEditError('Pautan URL mesti bermula dengan https:// atau http:// (cth: https://t.me/...).');
      return;
    }
    const updated = apps.map((item) =>
      item.id === appId
        ? {
            ...item,
            name: cleanName,
            description: editDescInput.trim() || item.description,
            url: normalized,
          }
        : item
    );
    setApps(updated);
    savePautanApps(updated);
    setEditingId(null);
    setEditError('');
  };

  const handleResetDefaultUrl = (app: PautanAppItem) => {
    const def = DEFAULT_PAUTAN_APPS.find((item) => item.id === app.id);
    const updated = apps.map((item) =>
      item.id === app.id
        ? {
            ...item,
            name: def?.name ?? item.name,
            description: def?.description ?? item.description,
            url: def?.defaultUrl ?? item.defaultUrl,
          }
        : item
    );
    setApps(updated);
    savePautanApps(updated);
    setEditingId(null);
    setEditError('');
  };

  const handleAddCustomApp = (e: React.FormEvent) => {
    e.preventDefault();
    setAddError('');
    const cleanName = newName.trim();
    const cleanDesc = newDesc.trim();
    const cleanUrl = normalizeExternalUrl(newUrl);

    if (!cleanName) {
      setAddError('Sila masukkan nama aplikasi atau portal.');
      return;
    }
    if (!isSafeHttpUrl(cleanUrl)) {
      setAddError('Sila masukkan pautan URL yang sah (cth: https://t.me/... atau https://...).');
      return;
    }

    const created: PautanAppItem = {
      id: `custom-${Date.now()}`,
      name: cleanName.toUpperCase(),
      description: cleanDesc || 'Pautan Aplikasi Rasmi Sekolah',
      category: newCategory,
      iconKey: 'custom',
      url: cleanUrl,
      defaultUrl: cleanUrl,
      isCustom: true,
    };

    const updated = [...apps, created];
    setApps(updated);
    savePautanApps(updated);
    setNewName('');
    setNewDesc('');
    setNewUrl('');
    setNewCategory('smach');
    setAddOpen(false);
  };

  const handleDeleteCustomApp = (id: string) => {
    const updated = apps.filter((item) => item.id !== id);
    setApps(updated);
    savePautanApps(updated);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <section className="rounded-xl border border-slate-200 bg-[#0F2547] p-5 text-white sm:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="text-xs font-semibold tracking-wider text-[#E5C158] uppercase">
              Komponen 05 · Portal Online SMSM & Menu SPADS
            </div>
            <h2 className="font-display mt-1 text-xl font-bold text-white sm:text-2xl">
              Pautan Penting & Aplikasi Rasmi Sekolah
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-300 sm:text-sm">
              Akses pantas ke sistem pengurusan utama KPM, JPA dan aplikasi dalaman SM Sains Machang (idMe, HRMIS, SPADS App serta Portal Online).
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setAddError('');
              setAddOpen((prev) => !prev);
            }}
            className="inline-flex h-10 shrink-0 items-center gap-2 self-start rounded-lg bg-[#C89B2B] px-4 text-xs font-bold text-[#0B1930] transition-colors hover:bg-[#E5C158] md:self-center"
          >
            <Plus className="h-4 w-4" />
            <span>Tambah Pautan Aplikasi</span>
          </button>
        </div>
      </section>

      {/* Add Custom App Form */}
      {addOpen && (
        <form
          onSubmit={handleAddCustomApp}
          className="rounded-xl border border-[#0F2547]/30 bg-white p-5"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900">
                Tambah Pautan Aplikasi Baharu
              </h3>
              <p className="text-xs text-slate-500">
                Masukkan nama aplikasi, penerangan ringkas dan pautan URL untuk akses terus
              </p>
            </div>
            <button
              type="button"
              onClick={() => setAddOpen(false)}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              aria-label="Tutup borang"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Nama Aplikasi
              </label>
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="cth: e-Kehadiran / APDM"
                className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-[#0F2547] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Kategori
              </label>
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as PautanCategory)}
                className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-900 focus:border-[#0F2547] focus:outline-none"
              >
                <option value="teras">Aplikasi Teras</option>
                <option value="kpm">Sistem KPM & Kerajaan</option>
                <option value="smach">Aplikasi SMACH & Menu SPADS</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700">
                Pautan URL Aplikasi
              </label>
              <input
                type="text"
                inputMode="url"
                value={newUrl}
                onChange={(e) => setNewUrl(e.target.value)}
                placeholder="https://t.me/... atau https://..."
                className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-3 font-mono text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-4">
              <label className="block text-xs font-semibold text-slate-700">
                Keterangan Ringkas
              </label>
              <input
                type="text"
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                placeholder="cth: Aplikasi Pengurusan Rekod & Pelaporan"
                className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-[#0F2547] focus:outline-none"
              />
            </div>
          </div>

          {addError && (
            <div className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
              {addError}
            </div>
          )}

          <div className="mt-4 flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
            <button
              type="button"
              onClick={() => setAddOpen(false)}
              className="rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Batal
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#0F2547] px-4 py-2 text-xs font-semibold text-white hover:bg-[#163464]"
            >
              Simpan Pautan
            </button>
          </div>
        </form>
      )}

      {/* Featured 3 Core Apps: IDME, HRMIS, SPADS App */}
      <div>
        <div className="mb-3 flex items-baseline justify-between">
          <h3 className="font-display text-base font-bold text-slate-900">
            Aplikasi Teras Utama
          </h3>
          <span className="text-xs font-medium text-slate-500">
            idMe · HRMIS · SPADS App
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {primaryApps.map((app) => {
            const isEditing = editingId === app.id;
            return (
              <div
                key={app.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-[#0F2547]"
              >
                <div className="flex items-start gap-3.5">
                  <AppLinkIcon
                    iconKey={app.iconKey}
                    url={app.url}
                    name={app.name}
                    className="h-14 w-14"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="font-display text-base font-bold text-slate-900">
                      {app.name}
                    </div>
                    <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                      {app.description}
                    </p>
                  </div>
                </div>

                {isEditing ? (
                  <div className="mt-4 space-y-2 border-t border-slate-100 pt-3">
                    <input
                      type="text"
                      value={editNameInput}
                      onChange={(e) => setEditNameInput(e.target.value)}
                      placeholder="Nama aplikasi"
                      className="h-8 w-full rounded-lg border border-slate-300 px-2.5 text-xs font-semibold text-slate-900 focus:border-[#0F2547] focus:outline-none"
                    />
                    <input
                      type="text"
                      value={editDescInput}
                      onChange={(e) => setEditDescInput(e.target.value)}
                      placeholder="Keterangan ringkas"
                      className="h-8 w-full rounded-lg border border-slate-300 px-2.5 text-xs text-slate-700 focus:border-[#0F2547] focus:outline-none"
                    />
                    <input
                      type="text"
                      inputMode="url"
                      value={editUrlInput}
                      onChange={(e) => setEditUrlInput(e.target.value)}
                      placeholder="https://t.me/... atau https://..."
                      className="h-8 w-full rounded-lg border border-slate-300 px-2.5 font-mono text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
                    />
                    {editError && (
                      <div className="text-[11px] font-medium text-red-600">{editError}</div>
                    )}
                    <div className="flex flex-wrap items-center justify-end gap-1.5">
                      {app.defaultUrl && (
                        <button
                          type="button"
                          onClick={() => handleResetDefaultUrl(app)}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-1 text-[11px] font-semibold text-slate-600 hover:bg-slate-50"
                        >
                          <RotateCcw className="h-3 w-3" />
                          <span>Asal</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="rounded-md border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:bg-slate-50"
                      >
                        Batal
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSaveEditUrl(app.id)}
                        className="inline-flex items-center gap-1 rounded-md bg-[#0F2547] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#163464]"
                      >
                        <Check className="h-3 w-3" />
                        <span>Simpan</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                    <button
                      type="button"
                      onClick={() => startEditUrl(app)}
                      className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                      title="Edit maklumat & pautan URL"
                    >
                      <Pencil className="h-3 w-3" />
                      <span>Edit</span>
                    </button>

                    {app.url ? (
                      <a
                        href={app.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F2547] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#163464]"
                      >
                        <span>Buka {app.name}</span>
                        <ExternalLink className="h-3.5 w-3.5 text-[#E5C158]" />
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={() => startEditUrl(app)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-[#C89B2B] bg-amber-50 px-3 py-1.5 text-xs font-semibold text-[#0F2547] hover:bg-amber-100"
                      >
                        <Link2 className="h-3.5 w-3.5 text-[#C89B2B]" />
                        <span>Tetapkan Pautan</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Category Filter + Search Bar */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-1.5 overflow-x-auto">
          {FILTER_TABS.map((tab) => {
            const active = currentTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onChangeSubTab(tab.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#0F2547] text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-64">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari aplikasi atau portal..."
            className="h-9 w-full rounded-lg border border-slate-200 bg-white pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F2547] focus:outline-none"
          />
        </div>
      </div>

      {/* Portal Online & Menu SPADS List (AppSheet-inspired clean rows) */}
      <div className="space-y-2.5">
        {filteredApps.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white px-6 py-10 text-center">
            <div className="text-sm font-semibold text-slate-900">
              Tiada aplikasi sepadan dengan carian anda
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Cuba kata kunci lain atau pilih tab kategori Semua Portal & Aplikasi.
            </p>
          </div>
        ) : (
          filteredApps.map((app) => {
            const isEditing = editingId === app.id;
            return (
              <div
                key={app.id}
                className="rounded-xl border border-slate-200 bg-white px-4 py-3.5 transition-colors hover:border-[#0F2547]/40"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex min-w-0 items-center gap-3.5">
                    <AppLinkIcon
                      iconKey={app.iconKey}
                      url={app.url}
                      name={app.name}
                      className="h-12 w-12"
                    />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display text-sm font-bold tracking-tight text-slate-900">
                          {app.name}
                        </span>
                        {app.isPrimary && (
                          <span className="rounded bg-[#0F2547]/8 px-2 py-0.5 text-[10px] font-bold text-[#0F2547] uppercase">
                            Teras
                          </span>
                        )}
                        {app.url && isTelegramUrl(app.url) && (
                          <span className="rounded bg-sky-50 px-2 py-0.5 text-[10px] font-bold text-sky-700 uppercase">
                            Telegram
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-slate-600">{app.description}</p>
                      {app.url && (
                        <div className="mt-0.5 truncate font-mono text-[11px] text-slate-400">
                          {app.url}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => startEditUrl(app)}
                      className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                      title="Edit maklumat & pautan URL"
                    >
                      <Pencil className="h-3 w-3" />
                      <span>Edit</span>
                    </button>

                    {app.isCustom && (
                      <button
                        type="button"
                        onClick={() => handleDeleteCustomApp(app.id)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-400 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                        title="Padam pautan"
                        aria-label={`Padam ${app.name}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}

                    {app.url ? (
                      <a
                        href={app.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#0F2547] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#163464]"
                      >
                        <span>Buka</span>
                        <ExternalLink className="h-3.5 w-3.5 text-[#E5C158]" />
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={() => startEditUrl(app)}
                        className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-dashed border-[#C89B2B] bg-amber-50 px-3 text-xs font-semibold text-[#0F2547] hover:bg-amber-100"
                      >
                        <Link2 className="h-3.5 w-3.5 text-[#C89B2B]" />
                        <span>Masukkan Pautan</span>
                      </button>
                    )}
                  </div>
                </div>

                {isEditing && (
                  <div className="mt-3 space-y-2 border-t border-slate-100 pt-3">
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                      <input
                        type="text"
                        value={editNameInput}
                        onChange={(e) => setEditNameInput(e.target.value)}
                        placeholder="Nama aplikasi"
                        className="h-8 rounded-lg border border-slate-300 px-3 text-xs font-semibold text-slate-900 focus:border-[#0F2547] focus:outline-none"
                      />
                      <input
                        type="text"
                        value={editDescInput}
                        onChange={(e) => setEditDescInput(e.target.value)}
                        placeholder="Keterangan ringkas"
                        className="h-8 rounded-lg border border-slate-300 px-3 text-xs text-slate-700 focus:border-[#0F2547] focus:outline-none"
                      />
                      <input
                        type="text"
                        inputMode="url"
                        value={editUrlInput}
                        onChange={(e) => setEditUrlInput(e.target.value)}
                        placeholder="https://t.me/... atau https://..."
                        className="h-8 rounded-lg border border-slate-300 px-3 font-mono text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
                      />
                    </div>
                    <div className="flex items-center justify-end gap-1.5">
                      {app.defaultUrl && (
                        <button
                          type="button"
                          onClick={() => handleResetDefaultUrl(app)}
                          className="inline-flex h-8 items-center gap-1 rounded-md border border-slate-200 px-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                        >
                          <RotateCcw className="h-3 w-3" />
                          <span>Asal</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="h-8 rounded-md border border-slate-200 px-3 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                      >
                        Batal
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSaveEditUrl(app.id)}
                        className="inline-flex h-8 items-center gap-1 rounded-md bg-[#0F2547] px-3 text-xs font-semibold text-white hover:bg-[#163464]"
                      >
                        <Check className="h-3.5 w-3.5" />
                        <span>Simpan</span>
                      </button>
                    </div>
                  </div>
                )}
                {isEditing && editError && (
                  <div className="mt-1.5 text-xs font-medium text-red-600">{editError}</div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
