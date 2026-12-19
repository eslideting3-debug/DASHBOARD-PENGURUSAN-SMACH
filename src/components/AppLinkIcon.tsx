import React, { useState } from 'react';
import { SCHOOL_INFO } from '../data/schoolInfo';
import { PautanIconKey } from '../utils/pautanStore';

interface AppLinkIconProps {
  iconKey: PautanIconKey;
  url?: string;
  name?: string;
  className?: string;
}

const OfficialImg: React.FC<{
  src: string;
  alt: string;
  wrapperClass: string;
  imgClass?: string;
  fallback: React.ReactNode;
}> = ({ src, alt, wrapperClass, imgClass = 'h-full w-full object-contain', fallback }) => {
  const [failed, setFailed] = useState(false);
  if (failed) return <>{fallback}</>;
  return (
    <div className={wrapperClass}>
      <img
        src={src}
        alt={alt}
        onError={() => setFailed(true)}
        className={imgClass}
      />
    </div>
  );
};

function resolveCustomDomainIcon(url?: string): { src: string; alt: string; roundedFull?: boolean; darkBg?: boolean } | null {
  if (!url) return null;
  try {
    const host = new URL(url).hostname.toLowerCase();
    if (host === 't.me' || host.endsWith('.t.me') || host.includes('telegram')) {
      return { src: '/assets/app-icons/telegram.png', alt: 'Telegram', roundedFull: true };
    }
    if (host.includes('youtube.com') || host === 'youtu.be') {
      return { src: '/assets/app-icons/youtube.png', alt: 'YouTube' };
    }
    if (host.includes('tiktok.com')) {
      return { src: '/assets/app-icons/tiktok.png', alt: 'TikTok', darkBg: true };
    }
    if (host.includes('appsheet.com')) {
      return { src: '/assets/app-icons/appsheet.png', alt: 'AppSheet' };
    }
    if (host.includes('delima.')) {
      return { src: '/assets/app-icons/delima.png', alt: 'DELIMa KPM' };
    }
    if (host.includes('eghrmis.gov.my')) {
      return { src: '/assets/app-icons/hrmis-app.png', alt: 'HRMIS' };
    }
    if (host.includes('didikdigital.my')) {
      return { src: '/assets/app-icons/didik.png', alt: 'Didik Digital' };
    }
    if (host.includes('anm.gov.my')) {
      return { src: '/assets/app-icons/epenyata-banner.webp', alt: 'ePenyata Gaji ANM', roundedFull: true };
    }
    if (host.includes('moe.gov.my')) {
      return { src: '/assets/app-icons/kpm-favicon.png', alt: 'Portal Rasmi KPM' };
    }
  } catch {
    return null;
  }
  return null;
}

export const AppLinkIcon: React.FC<AppLinkIconProps> = ({
  iconKey,
  url,
  name,
  className = 'h-12 w-12',
}) => {
  switch (iconKey) {
    case 'idme':
      return (
        <div
          className={`flex shrink-0 flex-col items-center justify-center overflow-hidden rounded-full bg-[#111827] p-1 text-white shadow-xs ring-1 ring-slate-700 ${className}`}
        >
          <img
            src="/assets/app-icons/kpm-favicon.png"
            alt="KPM idMe"
            className="h-5 w-5 object-contain"
          />
          <span className="mt-0.5 text-[9px] leading-none font-extrabold tracking-tight text-white">
            id<span className="text-[#E5C158]">Me</span>
          </span>
        </div>
      );

    case 'hrmis':
      return (
        <OfficialImg
          src="/assets/app-icons/hrmis-app.png"
          alt="Logo Rasmi HRMIS"
          wrapperClass={`flex shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white p-1.5 shadow-xs ${className}`}
          fallback={
            <div
              className={`flex shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white shadow-xs ${className}`}
            >
              <span className="text-[10px] font-extrabold text-teal-700">HRMIS</span>
            </div>
          }
        />
      );

    case 'spads':
      return (
        <OfficialImg
          src="/assets/app-icons/appsheet.png"
          alt="Logo Rasmi AppSheet (SPADS App)"
          wrapperClass={`flex shrink-0 items-center justify-center overflow-hidden rounded-xl border border-blue-200 bg-white p-1.5 shadow-xs ${className}`}
          fallback={
            <div
              className={`flex shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#00838F] to-[#0F2547] text-white shadow-xs ${className}`}
            >
              <span className="text-[10px] font-extrabold">SPADS</span>
            </div>
          }
        />
      );

    case 'delima':
      return (
        <OfficialImg
          src="/assets/app-icons/delima.png"
          alt="Logo Rasmi DELIMa KPM"
          wrapperClass={`flex shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white p-1.5 shadow-xs ${className}`}
          fallback={
            <div
              className={`flex shrink-0 items-center justify-center rounded-xl border border-purple-200 bg-purple-50 ${className}`}
            >
              <span className="text-[10px] font-extrabold text-purple-800">DELIMa</span>
            </div>
          }
        />
      );

    case 'infomurid':
      return (
        <div
          className={`flex shrink-0 items-center justify-center rounded-xl border border-blue-200 bg-blue-50 ${className}`}
        >
          <svg viewBox="0 0 48 48" className="h-9 w-9" aria-hidden="true">
            <rect x="12" y="10" width="24" height="28" rx="3" fill="#2563EB" />
            <circle cx="24" cy="20" r="4.5" fill="#DBEAFE" />
            <path d="M16 32c1.5-4 4.5-5.5 8-5.5s6.5 1.5 8 5.5" fill="#DBEAFE" />
            <circle cx="33" cy="13" r="4" fill="#F59E0B" />
          </svg>
        </div>
      );

    case 'winjaws':
      return (
        <div
          className={`flex shrink-0 items-center justify-center rounded-full border border-teal-200 bg-teal-50 ${className}`}
        >
          <svg viewBox="0 0 48 48" className="h-9 w-9" aria-hidden="true">
            <circle cx="24" cy="24" r="18" fill="#0D9488" />
            <rect x="14" y="14" width="16" height="14" rx="2" fill="#FFFFFF" />
            <path d="M14 18h16" stroke="#1D4ED8" strokeWidth="2.5" />
            <circle cx="30" cy="30" r="7" fill="#10B981" stroke="#FFFFFF" strokeWidth="2" />
            <path d="M30 27v3.5l2.5 1.5" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </div>
      );

    case 'didik':
      return (
        <OfficialImg
          src="/assets/app-icons/didik.png"
          alt="Logo Rasmi Didik Digital"
          wrapperClass={`flex shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white p-1 shadow-xs ${className}`}
          fallback={
            <div
              className={`flex shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white ${className}`}
            >
              <span className="text-xs font-extrabold text-slate-900">DD</span>
            </div>
          }
        />
      );

    case 'eoperasi':
      return (
        <div
          className={`flex shrink-0 flex-col items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white p-1 shadow-xs ${className}`}
        >
          <img
            src="/assets/app-icons/kpm-favicon.png"
            alt="KPM eOperasi"
            className="h-5 w-5 object-contain"
          />
          <span className="mt-0.5 text-[7px] leading-none font-extrabold tracking-tight text-slate-900">
            eOPERASI
          </span>
        </div>
      );

    case 'epangkat':
      return (
        <div
          className={`flex shrink-0 flex-col items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-fuchsia-700 to-indigo-700 p-1 text-white shadow-xs ${className}`}
        >
          <img
            src="/assets/app-icons/kpm-favicon.png"
            alt="KPM ePangkat"
            className="h-5 w-5 object-contain drop-shadow-xs"
          />
          <span className="mt-0.5 text-[6.5px] leading-none font-extrabold tracking-tight text-white">
            ePANGKAT
          </span>
        </div>
      );

    case 'ssdm':
      return (
        <div
          className={`flex shrink-0 flex-col items-center justify-center overflow-hidden rounded-full border border-slate-300 bg-white p-1 shadow-xs ${className}`}
        >
          <img
            src="/assets/app-icons/kpm-favicon.png"
            alt="KPM SSDM"
            className="h-5 w-5 object-contain"
          />
          <span className="mt-0.5 text-[8.5px] leading-none font-extrabold tracking-tight text-[#0F2547]">
            SSDM
          </span>
        </div>
      );

    case 'epenyata':
      return (
        <OfficialImg
          src="/assets/app-icons/epenyata-banner.webp"
          alt="Logo Rasmi ePayslip JANM"
          wrapperClass={`flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-slate-200 bg-white shadow-xs ${className}`}
          imgClass="h-full w-full object-cover"
          fallback={
            <div
              className={`flex shrink-0 items-center justify-center rounded-full bg-sky-100 text-sky-900 ${className}`}
            >
              <span className="text-[9px] font-extrabold">JANM</span>
            </div>
          }
        />
      );

    case 'smach-rasmi':
      return (
        <div
          className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-slate-200 bg-white p-1 shadow-xs ${className}`}
        >
          <img
            src={SCHOOL_INFO.logoPath}
            alt="SMACH Rasmi"
            className="h-full w-full object-contain"
          />
        </div>
      );

    case 'smach-youtube':
      return (
        <OfficialImg
          src="/assets/app-icons/youtube.png"
          alt="Logo Rasmi YouTube"
          wrapperClass={`flex shrink-0 items-center justify-center overflow-hidden rounded-xl border border-red-200 bg-white p-1.5 shadow-xs ${className}`}
          fallback={
            <div
              className={`flex shrink-0 items-center justify-center rounded-full border-2 border-red-600 bg-white ${className}`}
            >
              <span className="text-[9px] font-bold text-red-600">YT</span>
            </div>
          }
        />
      );

    case 'smart-hem':
      return (
        <div
          className={`flex shrink-0 items-center justify-center rounded-xl border border-amber-200 bg-amber-50 ${className}`}
        >
          <svg viewBox="0 0 48 48" className="h-9 w-9" aria-hidden="true">
            <path d="M11 16h11l3 4h12v14H11V16z" fill="#F59E0B" stroke="#0F172A" strokeWidth="1.5" />
            <path d="M14 29h20l-3 7H17l-3-7z" fill="#FDE68A" stroke="#0F172A" strokeWidth="1.5" />
          </svg>
        </div>
      );

    case 'opr-kosbp':
      return (
        <div
          className={`flex shrink-0 items-center justify-center rounded-xl border border-sky-200 bg-sky-50 ${className}`}
        >
          <svg viewBox="0 0 48 48" className="h-9 w-9" aria-hidden="true">
            <rect x="10" y="12" width="28" height="19" rx="2.5" fill="#1E293B" />
            <rect x="15" y="21" width="4" height="6" fill="#38BDF8" />
            <rect x="22" y="17" width="4" height="10" fill="#22C55E" />
            <rect x="29" y="19" width="4" height="8" fill="#FBBF24" />
            <path d="M19 35h10M24 31v4" stroke="#334155" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
        </div>
      );

    case 'smach-tv':
      return (
        <OfficialImg
          src="/assets/app-icons/tiktok.png"
          alt="Logo Rasmi TikTok"
          wrapperClass={`flex shrink-0 items-center justify-center overflow-hidden rounded-xl bg-black p-1.5 shadow-xs ${className}`}
          fallback={
            <div
              className={`flex shrink-0 items-center justify-center rounded-full border border-rose-200 bg-white ${className}`}
            >
              <span className="text-[9px] font-bold text-slate-900">TT</span>
            </div>
          }
        />
      );

    case 'info-media-2025':
      return (
        <div
          className={`flex shrink-0 items-center justify-center rounded-xl border border-indigo-200 bg-indigo-50 ${className}`}
        >
          <svg viewBox="0 0 48 48" className="h-9 w-9" aria-hidden="true">
            <circle cx="24" cy="22" r="5" fill="#4F46E5" />
            <circle cx="14" cy="16" r="3.5" fill="#EF4444" />
            <circle cx="34" cy="16" r="3.5" fill="#10B981" />
            <circle cx="16" cy="31" r="3.5" fill="#F59E0B" />
            <circle cx="32" cy="31" r="3.5" fill="#06B6D4" />
            <path d="M17 18l4 2M31 18l-4 2M18 29l4-4M30 29l-4-4" stroke="#6366F1" strokeWidth="1.5" />
          </svg>
        </div>
      );

    case 'info-media-2026':
      return (
        <div
          className={`flex shrink-0 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 ${className}`}
        >
          <svg viewBox="0 0 48 48" className="h-9 w-9" aria-hidden="true">
            <rect x="15" y="10" width="18" height="28" rx="3" fill="#0F766E" />
            <rect x="18" y="15" width="12" height="16" rx="1.5" fill="#CCFBF1" />
            <circle cx="24" cy="23" r="3.5" fill="#F59E0B" />
            <rect x="9" y="16" width="9" height="5" rx="1.5" fill="#38BDF8" />
            <rect x="30" y="21" width="9" height="5" rx="1.5" fill="#4ADE80" />
          </svg>
        </div>
      );

    case 'ekoko':
      return (
        <div
          className={`flex shrink-0 items-center justify-center rounded-full bg-red-600 text-white ${className}`}
        >
          <svg viewBox="0 0 48 48" className="h-9 w-9" aria-hidden="true">
            <text
              x="24"
              y="27"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="8.5"
              fontWeight="800"
              fontFamily="system-ui, sans-serif"
            >
              eKOKO
            </text>
          </svg>
        </div>
      );

    case 'telegram':
      return (
        <OfficialImg
          src="/assets/app-icons/telegram.png"
          alt="Logo Rasmi Telegram"
          wrapperClass={`flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-white shadow-xs ${className}`}
          imgClass="h-full w-full object-cover"
          fallback={
            <div
              className={`flex shrink-0 items-center justify-center rounded-full bg-[#229ED9] text-white shadow-xs ${className}`}
            >
              <span className="text-[9px] font-bold">TG</span>
            </div>
          }
        />
      );

    case 'canva-ref':
      return (
        <div
          className={`flex shrink-0 flex-col items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-[#00C4CC] via-[#3D6AF2] to-[#7D2AE8] text-white shadow-xs ${className}`}
        >
          <span className="font-display text-sm leading-none font-extrabold tracking-tight">
            Canva
          </span>
          <span className="mt-0.5 text-[7px] font-bold tracking-wider text-white/90 uppercase">
            SMACH
          </span>
        </div>
      );

    default: {
      const domainMatch = resolveCustomDomainIcon(url);
      if (domainMatch) {
        return (
          <OfficialImg
            src={domainMatch.src}
            alt={name ? `Logo ${name}` : domainMatch.alt}
            wrapperClass={`flex shrink-0 items-center justify-center overflow-hidden shadow-xs ${
              domainMatch.roundedFull
                ? 'rounded-full bg-white'
                : domainMatch.darkBg
                  ? 'rounded-xl bg-black p-1.5'
                  : 'rounded-xl border border-slate-200 bg-white p-1.5'
            } ${className}`}
            imgClass={domainMatch.roundedFull ? 'h-full w-full object-cover' : 'h-full w-full object-contain'}
            fallback={
              <div
                className={`flex shrink-0 items-center justify-center rounded-xl bg-[#0F2547] text-[#E5C158] ${className}`}
              >
                <span className="text-xs font-bold">{(name || 'APP').slice(0, 3)}</span>
              </div>
            }
          />
        );
      }

      return (
        <div
          className={`flex shrink-0 items-center justify-center rounded-xl bg-[#0F2547] text-[#E5C158] ${className}`}
        >
          <svg viewBox="0 0 48 48" className="h-7 w-7" aria-hidden="true">
            <path
              d="M20 28a5 5 0 0 0 7.07 0l5-5a5 5 0 0 0-7.07-7.07l-1.5 1.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <path
              d="M28 20a5 5 0 0 0-7.07 0l-5 5a5 5 0 0 0 7.07 7.07l1.5-1.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </svg>
        </div>
      );
    }
  }
};
