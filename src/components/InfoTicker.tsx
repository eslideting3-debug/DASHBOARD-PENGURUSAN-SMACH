import React, { useMemo, useState } from 'react';
import { Check, Pencil, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { ENROLMEN_MURID } from '../data/hemData';
import { DEFAULT_SCHOOL_IDENTITY, SchoolIdentityData } from '../data/schoolInfo';
import { AKP_LIST, GURU_LIST } from '../data/staffData';
import { useEditableSlice } from '../utils/editableDataStore';

export interface TickerItem {
  label: string;
  text: string;
}

const DEFAULT_CUSTOM_TICKER: TickerItem[] | null = null;

export const InfoTicker: React.FC = () => {
  const [identity] = useEditableSlice<SchoolIdentityData>(
    'school_identity',
    DEFAULT_SCHOOL_IDENTITY
  );
  const [enrolmen] = useEditableSlice('enrolmen_murid', ENROLMEN_MURID);
  const [guruList] = useEditableSlice('staff_guru', GURU_LIST);
  const [akpList] = useEditableSlice('staff_akp', AKP_LIST);
  const [customItems, setCustomItems, resetCustomItems, isCustom] = useEditableSlice<
    TickerItem[] | null
  >('ticker_custom_items', DEFAULT_CUSTOM_TICKER);

  const totalMurid = useMemo(
    () => enrolmen.reduce((sum, item) => sum + item.jumlah, 0),
    [enrolmen]
  );

  const autoItems: TickerItem[] = useMemo(
    () => [
      {
        label: 'VISI',
        text: identity.visiSekolah.toUpperCase(),
      },
      {
        label: 'MISI',
        text: identity.misiSekolah.toUpperCase(),
      },
      {
        label: 'MOTO',
        text: `${identity.motto.toUpperCase()} · ${identity.tagline.toUpperCase()} · ${identity.hashtag}`,
      },
      {
        label: `BUKU PENGURUSAN ${identity.year}`,
        text: `${identity.name.toUpperCase()} (${identity.shortName}) · ${totalMurid} MURID · ${guruList.length} GURU · ${akpList.length} AKP`,
      },
    ],
    [identity, totalMurid, guruList.length, akpList.length]
  );

  const activeItems = customItems && customItems.length > 0 ? customItems : autoItems;

  const [editing, setEditing] = useState(false);
  const [draftItems, setDraftItems] = useState<TickerItem[]>(activeItems);

  const openEditor = () => {
    setDraftItems(activeItems.map((it) => ({ ...it })));
    setEditing((prev) => !prev);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = draftItems
      .map((it) => ({ label: it.label.trim(), text: it.text.trim() }))
      .filter((it) => it.label || it.text);
    if (cleaned.length === 0) {
      resetCustomItems();
    } else {
      setCustomItems(cleaned);
    }
    setEditing(false);
  };

  const renderItems = (keyPrefix: string, ariaHidden?: boolean) => (
    <div className="flex shrink-0 items-center" aria-hidden={ariaHidden}>
      {activeItems.map((item, idx) => (
        <div key={`${keyPrefix}-${idx}`} className="flex shrink-0 items-center">
          <span className="whitespace-nowrap px-5 text-[11px] font-semibold tracking-wider text-white sm:text-xs">
            <span className="text-[#E5C158]">{item.label} : </span>
            <span>{item.text}</span>
          </span>
          <span className="text-xs font-bold text-[#C89B2B] select-none" aria-hidden="true">
            |
          </span>
        </div>
      ))}
    </div>
  );

  return (
    <div className="no-print space-y-2">
      <div
        className="smach-ticker-wrapper relative flex w-full items-center overflow-hidden rounded-xl border border-[#1E3A68] bg-[#0F2547] py-2.5 pr-11 text-white"
        role="region"
        aria-label="Informasi Bergerak SM Sains Machang"
      >
        <div className="smach-ticker-track items-center">
          {renderItems('primary')}
          {renderItems('clone', true)}
        </div>

        <button
          type="button"
          onClick={openEditor}
          className="absolute right-2 z-10 inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/20 bg-[#0F2547]/95 text-[#E5C158] transition-colors hover:bg-white/15"
          title="Edit Jalur Informasi Bergerak"
          aria-label="Edit Jalur Informasi Bergerak"
        >
          <Pencil className="h-3.5 w-3.5" />
        </button>
      </div>

      {editing && (
        <form
          onSubmit={handleSave}
          className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <div className="text-xs font-bold text-[#0F2547] uppercase">
                Edit Jalur Informasi Bergerak
              </div>
              <p className="text-[11px] text-slate-500">
                Secara automatik disegerakkan daripada Visi, Misi, Enrolmen dan Staf, atau ubah suai teks khas di bawah.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                setDraftItems((prev) => [...prev, { label: 'MAKLUMAN', text: '' }])
              }
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-[#0F2547] hover:bg-slate-50"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Tambah Item</span>
            </button>
          </div>

          <div className="mt-3 space-y-2">
            {draftItems.map((it, idx) => (
              <div key={idx} className="grid grid-cols-1 gap-2 sm:grid-cols-12">
                <input
                  type="text"
                  value={it.label}
                  onChange={(e) => {
                    const val = e.target.value;
                    setDraftItems((prev) =>
                      prev.map((row, i) => (i === idx ? { ...row, label: val } : row))
                    );
                  }}
                  placeholder="Label (cth: VISI)"
                  className="h-8 rounded-lg border border-slate-300 px-2.5 text-xs font-bold text-slate-900 focus:border-[#0F2547] focus:outline-none sm:col-span-3"
                />
                <div className="flex gap-2 sm:col-span-9">
                  <input
                    type="text"
                    value={it.text}
                    onChange={(e) => {
                      const val = e.target.value;
                      setDraftItems((prev) =>
                        prev.map((row, i) => (i === idx ? { ...row, text: val } : row))
                      );
                    }}
                    placeholder="Kandungan makluman..."
                    className="h-8 flex-1 rounded-lg border border-slate-300 px-2.5 text-xs text-slate-900 focus:border-[#0F2547] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setDraftItems((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="rounded-lg border border-slate-200 p-1.5 text-slate-400 hover:border-red-200 hover:text-red-600"
                    title="Padam item"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
            {isCustom ? (
              <button
                type="button"
                onClick={() => {
                  resetCustomItems();
                  setEditing(false);
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Segerak Automatik Asal</span>
              </button>
            ) : (
              <span />
            )}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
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
      )}
    </div>
  );
};
