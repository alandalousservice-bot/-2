import React from 'react';
import { PEDAGOGICAL_IMAGE_ASSETS } from '../data/pedagogicalDefaults';
import { IMAGE_ASSETS } from '../defaults';
import { CoverInfo, PedagogicalData, ThemeStyle } from '../types';
import { SchoolIllustrationSVG } from './PedagogicalEquipmentIcons';
import { CoverSportsIconsRow, VectorCornerRibbons } from './SportsIcons';

export type PedagogicalCoverVariant = 'main' | 'basmala' | 'municipality';

interface PedagogicalCoverSheetProps {
  variant: PedagogicalCoverVariant;
  cover: CoverInfo;
  pedagogical: PedagogicalData;
  themeStyle: ThemeStyle;
  isPrintClone?: boolean;
}

export function PedagogicalCoverSheet({
  variant,
  cover,
  pedagogical,
  themeStyle,
  isPrintClone = false,
}: PedagogicalCoverSheetProps) {
  const isHybrid = themeStyle === 'photo-hybrid';
  const schoolDisplay = cover.leaveInfoBlank ? '' : cover.schoolName;
  const teacherDisplay = cover.leaveInfoBlank ? '' : cover.teacherName;
  const uid = `ped-${variant}-${isPrintClone ? 'p' : 'v'}`;

  if (variant === 'basmala') {
    return (
      <div
        className={`sheet-portrait select-none ${isPrintClone ? 'print-page-portrait' : 'shadow-[0_16px_48px_rgba(15,23,42,0.18)] rounded-[2px]'}`}
        dir="rtl"
      >
        {isHybrid ? (
          <>
            <img
              src={PEDAGOGICAL_IMAGE_ASSETS.basmalaBg}
              alt="صفحة البسملة والآية الكريمة"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover pointer-events-none"
            />
            {/* Mask only the central arch interior so typography stays razor sharp */}
            <svg
              viewBox="0 0 1000 1414"
              className="absolute inset-0 w-full h-full pointer-events-none"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                d="M 225,285 Q 500,85 775,285 L 775,855 L 225,855 Z"
                fill="#fdfaf3"
                stroke="#d97706"
                strokeWidth="3"
                opacity="0.98"
              />
              <path
                d="M 243,298 Q 500,115 757,298 L 757,840 L 243,840 Z"
                fill="#fffdf8"
                stroke="#1d4ed8"
                strokeWidth="2"
              />
            </svg>
          </>
        ) : (
          <VectorCornerRibbons variant="cover" />
        )}

        <div className="relative z-10 flex flex-col items-center justify-center h-full px-[18mm] pb-[34mm]">
          {/* Framed Arch Content */}
          <div
            className={`w-[126mm] flex flex-col items-center text-center px-[8mm] py-[14mm] ${
              isHybrid
                ? ''
                : 'bg-[#fffdf8] border-[3px] rounded-t-[62mm] rounded-b-[12px] shadow-md'
            }`}
            style={!isHybrid ? { borderColor: 'var(--theme-p-border)' } : undefined}
          >
            {/* Ornamental Top Bismillah */}
            <p
              className="font-display font-black text-[34pt] leading-[1.35] tracking-tight"
              style={{ color: 'var(--theme-p-end)' }}
            >
              {pedagogical.basmalaLine}
            </p>

            {/* Decorative Divider */}
            <div className="flex items-center justify-center gap-3 w-[68mm] my-[6mm]" aria-hidden="true">
              <div className="h-[2px] flex-1 rounded-full" style={{ backgroundColor: 'var(--theme-s-end)' }} />
              <svg viewBox="0 0 36 24" className="w-8 h-5 shrink-0">
                <polygon
                  points="18,2 24,12 18,22 12,12"
                  fill="none"
                  stroke="#0b4da2"
                  strokeWidth="2"
                />
                <circle cx="18" cy="12" r="3" fill="#ea580c" />
              </svg>
              <div className="h-[2px] flex-1 rounded-full" style={{ backgroundColor: 'var(--theme-s-end)' }} />
            </div>

            {/* Quranic Verse */}
            <p className="font-display font-extrabold text-[22pt] leading-[1.7] text-[#112240]">
              {pedagogical.basmalaVerse}
            </p>
            <p
              className="font-display font-bold text-[15pt] mt-[3mm]"
              style={{ color: 'var(--theme-s-deep)' }}
            >
              {pedagogical.basmalaSurah}
            </p>

            {/* Bottom Ornamental Divider */}
            <div className="flex items-center justify-center gap-3 w-[56mm] mt-[7mm]" aria-hidden="true">
              <div className="h-[1.8px] flex-1 rounded-full bg-amber-600/70" />
              <span className="w-2.5 h-2.5 rotate-45 border border-amber-700 bg-amber-500/80" />
              <div className="h-[1.8px] flex-1 rounded-full bg-amber-600/70" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'municipality') {
    return (
      <div
        className={`sheet-portrait select-none ${isPrintClone ? 'print-page-portrait' : 'shadow-[0_16px_48px_rgba(15,23,42,0.18)] rounded-[2px]'}`}
        dir="rtl"
      >
        {isHybrid ? (
          <>
            <img
              src={PEDAGOGICAL_IMAGE_ASSETS.municipalityCoverBg}
              alt="غلاف البلديات التربوية"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover pointer-events-none"
            />
            <svg
              viewBox="0 0 1000 1414"
              className="absolute inset-0 w-full h-full pointer-events-none"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id={`munVeil-${uid}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f8fbff" />
                  <stop offset="50%" stopColor="#ffffff" />
                  <stop offset="100%" stopColor="#f4f9ff" />
                </linearGradient>
                <filter id={`munBlur-${uid}`} x="-12%" y="-12%" width="124%" height="124%">
                  <feGaussianBlur stdDeviation="16" />
                </filter>
              </defs>
              {/* Soft veil masking top header + top-left baked emblem + center title + footer bar */}
              <rect x="20" y="10" width="175" height="175" rx="22" fill="#f7fbff" filter={`url(#munBlur-${uid})`} />
              <rect x="25" y="15" width="160" height="165" rx="18" fill="#f8fbff" />
              <rect x="205" y="10" width="590" height="155" rx="22" fill="#f7fbff" filter={`url(#munBlur-${uid})`} />
              <rect x="225" y="14" width="550" height="138" rx="16" fill="#f8fbff" />
              <path
                d="M 195,480 L 805,480 L 790,940 L 210,940 Z"
                fill={`url(#munVeil-${uid})`}
                filter={`url(#munBlur-${uid})`}
              />
              <rect x="215" y="495" width="570" height="425" rx="28" fill="#ffffff" opacity="0.98" />
              <rect x="240" y="1215" width="520" height="115" rx="20" fill="#f7fbff" />
            </svg>
          </>
        ) : (
          <VectorCornerRibbons variant="cover" />
        )}

        <div className="relative z-10 flex flex-col items-center h-full px-[14mm] pt-[7mm] pb-[15mm]">
          {/* Ministry Header & Emblem */}
          <div className="w-full flex items-center justify-between px-[4mm]">
            <div className="w-[26mm] h-[26mm] flex items-center justify-center shrink-0">
              {cover.customLogoUrl ? (
                <img
                  src={cover.customLogoUrl}
                  alt="شعار المؤسسة"
                  className="w-[24mm] h-[24mm] object-contain rounded-full bg-white p-1 border shadow-sm"
                  style={{ borderColor: 'var(--theme-p-border-soft)' }}
                />
              ) : (
                <img
                  src={IMAGE_ASSETS.ministryEmblem}
                  alt="شعار وزارة التربية الوطنية"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain pointer-events-none"
                />
              )}
            </div>
            <div className="flex-1 text-center leading-[1.4]">
              <p className="font-display font-black text-[15.5pt] text-[#0b1933]">
                {cover.republic}
              </p>
              <div className="w-[44mm] h-[3px] mx-auto my-1 rounded-full flex overflow-hidden">
                <span className="flex-1 bg-emerald-600" />
                <span className="flex-1 bg-red-600" />
                <span className="flex-1 bg-slate-900" />
              </div>
              <p className="font-display font-extrabold text-[14.5pt] text-[#0b1933]">
                {cover.ministry}
              </p>
            </div>
            <div className="w-[26mm] shrink-0" />
          </div>

          {/* Vector School Illustration visible cleanly in vector-clean mode */}
          {!isHybrid && (
            <div className="mt-[6mm] flex flex-col items-center">
              <SchoolIllustrationSVG className="w-[96mm] h-[44mm]" />
            </div>
          )}

          {/* Center Hero Title */}
          <div className="flex-1 flex flex-col items-center justify-center w-full mt-[14mm]">
            {/* Open-book / graduation top motif */}
            <svg viewBox="0 0 240 74" className="w-[74mm] h-[23mm] mb-[2mm]" aria-hidden="true">
              <path
                d="M 18 60 Q 68 38 118 62 Q 168 38 222 60"
                fill="none"
                stroke="#1d4ed8"
                strokeWidth="7"
                strokeLinecap="round"
              />
              <path
                d="M 32 68 Q 76 52 118 70 Q 160 52 208 68"
                fill="none"
                stroke="#ea580c"
                strokeWidth="4.5"
                strokeLinecap="round"
              />
              <circle cx="118" cy="14" r="6" fill="#0b3c85" />
              <path d="M 94 26 L 118 17 L 142 26 L 118 34 Z" fill="#0b3c85" />
              <circle cx="70" cy="30" r="6" fill="#ea580c" />
              <circle cx="166" cy="30" r="6" fill="#16a34a" />
            </svg>

            <h1 className="cover-title-navy text-[64pt] leading-[0.98] text-center">
              {pedagogical.municipalityCoverTitle1}
            </h1>
            <h2 className="cover-title-orange text-[60pt] leading-[1.06] -mt-[2mm] text-center">
              {pedagogical.municipalityCoverTitle2}
            </h2>

            <div className="flex items-center justify-center gap-2 mt-[3mm] mb-[3mm]" aria-hidden="true">
              <span className="h-[2.8mm] w-[26mm] -skew-x-[28deg] rounded-[1px]" style={{ background: 'var(--theme-p-grad)' }} />
              <span className="h-[2.8mm] w-[26mm] -skew-x-[28deg] rounded-[1px]" style={{ background: 'var(--theme-s-grad)' }} />
              <span className="h-[2.8mm] w-[26mm] -skew-x-[28deg] rounded-[1px]" style={{ background: '#16a34a' }} />
            </div>

            <p
              className="font-display font-black text-[22pt] text-center mt-[1mm]"
              style={{ color: 'var(--theme-p-ink)' }}
            >
              {pedagogical.municipalityCoverSubtitle}
            </p>
          </div>

          {/* Sports Icons Bar */}
          <div className="mt-auto pt-[4mm] pb-[2mm] w-full flex justify-center">
            <CoverSportsIconsRow />
          </div>
        </div>
      </div>
    );
  }

  // ==================== MAIN PEDAGOGICAL COVER ('الدفتر البيداغوجي') ====================
  return (
    <div
      className={`sheet-portrait select-none ${isPrintClone ? 'print-page-portrait' : 'shadow-[0_16px_48px_rgba(15,23,42,0.18)] rounded-[2px]'}`}
      dir="rtl"
    >
      {isHybrid ? (
        <>
          <img
            src={PEDAGOGICAL_IMAGE_ASSETS.mainCoverBg}
            alt="خلفية الدفتر البيداغوجي"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover pointer-events-none"
          />
          <svg
            viewBox="0 0 1000 1414"
            className="absolute inset-0 w-full h-full pointer-events-none"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id={`pCloud-${uid}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f5fbff" />
                <stop offset="22%" stopColor="#f8fcff" />
                <stop offset="48%" stopColor="#f4faff" />
                <stop offset="76%" stopColor="#f9fdff" />
                <stop offset="100%" stopColor="#eef7ff" />
              </linearGradient>
              <filter id={`pBlur-${uid}`} x="-12%" y="-12%" width="124%" height="124%">
                <feGaussianBlur stdDeviation="20" />
              </filter>
            </defs>
            <path
              d="M 190,0 L 810,0 L 810,200 C 825,275 848,325 858,410 C 872,535 868,690 822,795 C 790,870 792,1075 790,1195 L 708,1212 L 705,1330 L 295,1330 L 292,1212 L 210,1195 C 208,1075 210,870 178,795 C 132,690 128,535 142,410 C 152,325 175,275 190,200 Z"
              fill={`url(#pCloud-${uid})`}
              filter={`url(#pBlur-${uid})`}
            />
            <path
              d="M 218,0 L 782,0 L 782,205 C 790,285 832,330 842,425 C 855,545 846,685 796,790 C 770,848 776,1055 776,1195 L 688,1208 L 688,1318 L 312,1318 L 312,1208 L 224,1195 C 224,1055 230,848 204,790 C 154,685 145,545 158,425 C 168,330 210,285 218,205 Z"
              fill={`url(#pCloud-${uid})`}
            />
            <rect x="190" y="0" width="620" height="190" fill="#f7fbff" />
            <rect x="302" y="1196" width="396" height="128" rx="40" fill="#f4faff" />
          </svg>
        </>
      ) : (
        <VectorCornerRibbons variant="cover" />
      )}

      <div className="relative z-10 flex flex-col items-center h-full px-[14mm] pt-[6mm] pb-[15mm]">
        {/* Top Ministry Emblem flanked by clean rules */}
        <div className="w-full flex items-center justify-center gap-3 mt-[1mm]">
          <div className="flex flex-col items-end gap-1.5 flex-1 max-w-[44mm]">
            <div className="w-[34mm] h-[2.5px] rounded-full" style={{ backgroundColor: 'var(--theme-p-border)' }} />
            <div className="w-[42mm] h-[2.5px] rounded-full" style={{ backgroundColor: 'var(--theme-s-end)' }} />
          </div>
          <div className="flex items-center justify-center shrink-0 w-[39mm] h-[33mm]">
            {cover.customLogoUrl ? (
              <img
                src={cover.customLogoUrl}
                alt="شعار المؤسسة"
                className="w-[30mm] h-[30mm] object-contain rounded-full bg-white p-1 border-2 shadow-sm"
                style={{ borderColor: 'var(--theme-p-border-soft)' }}
              />
            ) : (
              <img
                src={IMAGE_ASSETS.ministryEmblem}
                alt="شعار وزارة التربية الوطنية"
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain pointer-events-none"
              />
            )}
          </div>
          <div className="flex flex-col items-start gap-1.5 flex-1 max-w-[44mm]">
            <div className="w-[34mm] h-[2.5px] rounded-full" style={{ backgroundColor: 'var(--theme-p-border)' }} />
            <div className="w-[42mm] h-[2.5px] rounded-full" style={{ backgroundColor: 'var(--theme-s-end)' }} />
          </div>
        </div>

        {/* Official Algerian Ministry Lines */}
        <div className="text-center mt-[2mm] leading-[1.45]">
          <p className="font-display font-extrabold text-[17.5pt] text-[#0b1933] tracking-tight">
            {cover.republic}
          </p>
          <p className="font-display font-extrabold text-[16.5pt] text-[#0b1933]">
            {cover.ministry}
          </p>
          <p className="font-display font-extrabold text-[15.5pt] mt-0.5" style={{ color: 'var(--theme-p-ink)' }}>
            {cover.directorate}
          </p>
        </div>

        {/* Hero Main Title */}
        <div className="flex-1 flex flex-col items-center justify-center w-full -mt-[2mm]">
          <div className="text-center w-full">
            <h1 className="cover-title-navy text-[80pt] leading-[0.98] pb-1">
              {pedagogical.coverTitleLine1}
            </h1>
            <h2 className="cover-title-orange text-[58pt] leading-[1.1] -mt-[3mm]">
              {pedagogical.coverTitleLine2}
            </h2>
          </div>

          {/* Tri-color dynamic skewed accent bar */}
          <div className="flex items-center justify-center gap-2 mt-[3.5mm] mb-[4mm]" aria-hidden="true">
            <span className="h-[3.2mm] w-[28mm] -skew-x-[28deg] rounded-[1px]" style={{ background: 'var(--theme-p-grad)' }} />
            <span className="h-[3.2mm] w-[28mm] -skew-x-[28deg] rounded-[1px]" style={{ background: 'var(--theme-s-grad)' }} />
            <span className="h-[3.2mm] w-[28mm] -skew-x-[28deg] rounded-[1px]" style={{ background: 'var(--theme-p-grad-deep)' }} />
          </div>

          {/* Subject & Primary Stage */}
          <div className="text-center">
            <p className="font-display font-black text-[25pt] leading-tight" style={{ color: 'var(--theme-p-ink)' }}>
              {cover.subject}
            </p>
            <div className="flex items-center justify-center gap-3 mt-[2mm]">
              <span className="h-[2.8px] w-[14mm] rounded-full" style={{ backgroundColor: 'var(--theme-s-end)' }} />
              <p className="font-display font-extrabold text-[19pt]" style={{ color: 'var(--theme-p-ink)' }}>
                {cover.stage}
              </p>
              <span className="h-[2.8px] w-[14mm] rounded-full" style={{ backgroundColor: 'var(--theme-s-end)' }} />
            </div>
          </div>

          {/* School & Teacher Capsules */}
          <div className="w-full max-w-[126mm] flex flex-col gap-[4.5mm] mt-[9mm]">
            <div
              className="flex items-center bg-white/95 border-[2.5px] rounded-full px-[3.5mm] py-[2.2mm] min-h-[16.5mm]"
              style={{
                borderColor: 'var(--theme-p-border)',
                boxShadow: '0 4px 12px var(--theme-p-shadow-soft)',
              }}
            >
              <div
                className="w-[11mm] h-[11mm] rounded-full flex items-center justify-center shrink-0 shadow-sm"
                style={{ background: 'var(--theme-p-badge-grad)' }}
              >
                <svg viewBox="0 0 24 24" className="w-[6.2mm] h-[6.2mm]" fill="none" stroke="white" strokeWidth="2">
                  <path d="M3 21h18" />
                  <path d="M5 21V9l7-4 7 4v12" />
                  <path d="M9 21v-6h6v6" />
                </svg>
              </div>
              <div className="flex-1 flex items-center justify-center gap-2 px-3 text-[16.5pt] font-display font-extrabold text-[#0b1933]">
                <span style={{ color: 'var(--theme-p-ink)' }}>{cover.schoolLabel}</span>
                {schoolDisplay ? (
                  <span className="text-[#0f172a]">{schoolDisplay}</span>
                ) : (
                  <span className="flex-1 border-b-2 border-dotted border-slate-400 h-5 max-w-[68mm]" />
                )}
              </div>
            </div>

            <div
              className="flex items-center bg-white/95 border-[2.5px] rounded-full px-[3.5mm] py-[2.2mm] min-h-[16.5mm]"
              style={{
                borderColor: 'var(--theme-p-border)',
                boxShadow: '0 4px 12px var(--theme-p-shadow-soft)',
              }}
            >
              <div
                className="w-[11mm] h-[11mm] rounded-full flex items-center justify-center shrink-0 shadow-sm"
                style={{ background: 'var(--theme-p-badge-grad)' }}
              >
                <svg viewBox="0 0 24 24" className="w-[6.2mm] h-[6.2mm]" fill="white">
                  <circle cx="12" cy="8" r="4" />
                  <path d="M4 20c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5" />
                </svg>
              </div>
              <div className="flex-1 flex items-center justify-center gap-2 px-3 text-[16.5pt] font-display font-extrabold text-[#0b1933]">
                <span style={{ color: 'var(--theme-p-ink)' }}>{cover.teacherLabel}</span>
                {teacherDisplay ? (
                  <span className="text-[#0f172a]">{teacherDisplay}</span>
                ) : (
                  <span className="flex-1 border-b-2 border-dotted border-slate-400 h-5 max-w-[68mm]" />
                )}
              </div>
            </div>
          </div>

          <div className="mt-[6.5mm] w-full flex justify-center">
            <CoverSportsIconsRow />
          </div>
        </div>

        {/* Bottom Season Pill */}
        <div className="w-full flex items-center justify-center gap-3 mt-[1mm]">
          <div className="w-[18mm] h-[2.5px] rounded-full" style={{ backgroundColor: 'var(--theme-p-border)' }} />
          <div
            className="season-pill-3d rounded-full px-[9mm] py-[2.6mm] flex items-center gap-3 text-white border"
            style={{ borderColor: 'var(--theme-p-rim)' }}
          >
            <svg viewBox="0 0 24 24" className="w-[7mm] h-[7mm]" fill="none" stroke="white" strokeWidth="2">
              <path d="M22 10l-10-5-10 5 10 5 10-5z" fill="white" fillOpacity="0.22" />
              <path d="M6 12v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5" />
            </svg>
            <div className="text-center leading-tight">
              <div className="font-display font-bold text-[12pt] text-sky-100">
                {cover.seasonLabel}
              </div>
              <div className="font-display font-black text-[18pt] tracking-wide tabular-nums">
                {cover.seasonYear}
              </div>
            </div>
          </div>
          <div className="w-[18mm] h-[2.5px] rounded-full" style={{ backgroundColor: 'var(--theme-p-border)' }} />
        </div>
      </div>
    </div>
  );
}
