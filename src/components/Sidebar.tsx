import React, { useState } from 'react';
import {
  BookOpen,
  Building2,
  Compass,
  Database,
  FileText,
  Layers,
  Link2,
  Menu,
  ShieldCheck,
  Trophy,
  X,
} from 'lucide-react';
import { SCHOOL_INFO } from '../data/schoolInfo';
import { MainPillar } from '../data/types';

export interface NavItem {
  id: MainPillar;
  label: string;
  shortDesc: string;
  icon: React.ComponentType<{ className?: string }>;
  number?: string;
}

export const PILLAR_NAV: NavItem[] = [
  {
    id: 'utama',
    label: 'Menu Utama',
    shortDesc: 'Paparan Kampus & Pintasan',
    icon: Compass,
  },
  {
    id: 'data-hub',
    label: 'SMACH Data Hub',
    shortDesc: 'Pangkalan Data Utama & Analitik',
    icon: Database,
  },
  {
    id: 'pentadbiran',
    number: '01',
    label: 'Pengurusan & Pentadbiran',
    shortDesc: 'Jawatankuasa, EMIS & Takwim Sistem',
    icon: Building2,
  },
  {
    id: 'kurikulum',
    number: '02',
    label: 'Kurikulum',
    shortDesc: 'Panitia, PCG, PBS & Jadual Waktu',
    icon: BookOpen,
  },
  {
    id: 'hem',
    number: '03',
    label: 'Hal Ehwal Murid',
    shortDesc: 'Enrolmen, Sistem Rumah & Warden',
    icon: ShieldCheck,
  },
  {
    id: 'kokurikulum',
    number: '04',
    label: 'Kokurikulum',
    shortDesc: '41 Unit, Perjumpaan & PAJSK',
    icon: Trophy,
  },
  {
    id: 'pautan',
    number: '05',
    label: 'Pautan Penting',
    shortDesc: 'idMe, HRMIS, SPADS & Portal',
    icon: Link2,
  },
];

interface SidebarProps {
  activePillar: MainPillar;
  onSelectPillar: (pillar: MainPillar) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onOpenBook: () => void;
  onOpenCanva: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activePillar,
  onSelectPillar,
  mobileOpen,
  onCloseMobile,
  onOpenBook,
  onOpenCanva,
}) => {
  const [imgError, setImgError] = useState(false);

  const navContent = (
    <div className="flex h-full flex-col bg-[#0F2547] text-slate-100">
      {/* Brand header */}
      <div className="flex items-center gap-3 border-b border-white/10 px-5 py-5">
        <button
          type="button"
          onClick={() => {
            onSelectPillar('utama');
            onCloseMobile();
          }}
          className="flex min-w-0 flex-1 items-center gap-3 text-left transition-opacity hover:opacity-90"
        >
          <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white p-1">
            {!imgError ? (
              <img
                src={SCHOOL_INFO.logoPath}
                alt="Lencana SM Sains Machang"
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="h-full w-full object-contain"
              />
            ) : (
              <span className="font-display text-xs font-bold text-[#0F2547]">SMSM</span>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="font-display truncate text-sm font-bold tracking-tight text-white">
              SM Sains Machang
            </div>
            <div className="text-xs font-medium text-[#E5C158] tabular-nums">
              Portal Pengurusan {SCHOOL_INFO.year}
            </div>
          </div>
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white lg:hidden"
          aria-label="Tutup menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1.5 overflow-y-auto px-3 py-5" aria-label="Komponen Pengurusan">
        <div className="px-3 pb-1.5 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
          Komponen Pengurusan
        </div>
        {PILLAR_NAV.map((item) => {
          const Icon = item.icon;
          const isActive = activePillar === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectPillar(item.id);
                onCloseMobile();
              }}
              className={`group flex w-full items-start gap-3 rounded-lg px-3 py-2.5 text-left transition-colors ${
                isActive
                  ? 'bg-[#C89B2B] text-[#0B1930] shadow-xs'
                  : 'text-slate-200 hover:bg-white/8 hover:text-white'
              }`}
            >
              <Icon
                className={`mt-0.5 h-4 w-4 shrink-0 ${
                  isActive ? 'text-[#0B1930]' : 'text-[#E5C158] group-hover:text-white'
                }`}
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 text-sm font-semibold leading-snug">
                  {item.number && (
                    <span
                      className={`font-mono text-[11px] tabular-nums ${
                        isActive ? 'text-[#0B1930]/80' : 'text-slate-400'
                      }`}
                    >
                      {item.number}
                    </span>
                  )}
                  <span className="truncate">{item.label}</span>
                </div>
                <div
                  className={`mt-0.5 truncate text-xs ${
                    isActive ? 'text-[#0B1930]/80 font-medium' : 'text-slate-400'
                  }`}
                >
                  {item.shortDesc}
                </div>
              </div>
            </button>
          );
        })}
      </nav>

      {/* Footer Reference */}
      <div className="border-t border-white/10 p-4 space-y-2">
        <button
          type="button"
          onClick={() => {
            onOpenBook();
            onCloseMobile();
          }}
          className="flex w-full items-center justify-between rounded-lg border border-white/15 bg-white/5 px-3 py-2.5 text-left text-xs font-medium text-slate-200 transition-colors hover:bg-white/10 hover:text-white"
        >
          <span className="flex items-center gap-2 whitespace-nowrap">
            <FileText className="h-4 w-4 text-[#E5C158]" />
            <span>Buku Pengurusan {SCHOOL_INFO.year}</span>
          </span>
          <span className="font-mono text-[10px] text-[#E5C158] uppercase">PDF</span>
        </button>
        <button
          type="button"
          onClick={() => {
            onOpenCanva();
            onCloseMobile();
          }}
          className="flex w-full items-center justify-between rounded-lg border border-white/15 bg-white/5 px-3 py-2.5 text-left text-xs font-medium text-slate-200 transition-colors hover:bg-white/10 hover:text-white"
        >
          <span className="flex items-center gap-2 whitespace-nowrap">
            <Layers className="h-4 w-4 text-[#E5C158]" />
            <span>Rujukan Canva {SCHOOL_INFO.year}</span>
          </span>
          <span className="font-mono text-[10px] text-emerald-300 uppercase">Live</span>
        </button>
        <div className="pt-1 px-1 text-[11px] leading-relaxed text-slate-400">
          {SCHOOL_INFO.motto} · {SCHOOL_INFO.hashtag}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop fixed sidebar */}
      <aside className="hidden w-[272px] shrink-0 border-r border-slate-200 lg:block">
        <div className="sticky top-0 h-screen">{navContent}</div>
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-[280px] max-w-[85vw] shadow-2xl">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
};

export const MobileMenuButton: React.FC<{ onClick: () => void }> = ({ onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 lg:hidden"
    aria-label="Buka menu navigasi"
  >
    <Menu className="h-4 w-4" />
  </button>
);
