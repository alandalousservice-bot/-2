import React from 'react';
import { IMAGE_ASSETS } from '../defaults';
import { CoverInfo, ThemeStyle } from '../types';
import { CoverSportsIconsRow, VectorCornerRibbons } from './SportsIcons';

interface CoverSheetProps {
  cover: CoverInfo;
  themeStyle: ThemeStyle;
  isPrintClone?: boolean;
}

export function CoverSheet({ cover, themeStyle, isPrintClone = false }: CoverSheetProps) {
  const isHybrid = themeStyle === 'photo-hybrid';
  const schoolDisplay = cover.leaveInfoBlank ? '' : cover.schoolName;
  const teacherDisplay = cover.leaveInfoBlank ? '' : cover.teacherName;

  return (
    <div
      className={`sheet-portrait select-none ${isPrintClone ? 'print-page-portrait' : 'shadow-[0_16px_48px_rgba(15,23,42,0.18)] rounded-[2px]'}`}
      dir="rtl"
    >
      {/* Background Layer */}
      {isHybrid ? (
        <>
          <img
            src={IMAGE_ASSETS.cover}
            alt="خلفية دفتر متابعة الغياب"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover pointer-events-none"
          />
          {/* Seamless soft bright sky-cloud veil that masks only the original center text region
              while keeping the athletes, soccer ball, whistle, cones, grass, schoolyard, and dot matrices untouched */}
          <svg
            viewBox="0 0 1000 1414"
            className="absolute inset-0 w-full h-full pointer-events-none"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id={`coverCloudGrad-${isPrintClone ? 'p' : 'v'}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f5fbff" />
                <stop offset="22%" stopColor="#f8fcff" />
                <stop offset="48%" stopColor="#f4faff" />
                <stop offset="76%" stopColor="#f9fdff" />
                <stop offset="100%" stopColor="#eef7ff" />
              </linearGradient>
              <filter id={`coverCloudBlur-${isPrintClone ? 'p' : 'v'}`} x="-12%" y="-12%" width="124%" height="124%">
                <feGaussianBlur stdDeviation="20" />
              </filter>
            </defs>
            {/* Outer soft feathered edge */}
            <path
              d="M 190,0 L 810,0 L 810,200 C 825,275 848,325 858,410 C 872,535 868,690 822,795 C 790,870 792,1075 790,1195 L 708,1212 L 705,1330 L 295,1330 L 292,1212 L 210,1195 C 208,1075 210,870 178,795 C 132,690 128,535 142,410 C 152,325 175,275 190,200 Z"
              fill={`url(#coverCloudGrad-${isPrintClone ? 'p' : 'v'})`}
              filter={`url(#coverCloudBlur-${isPrintClone ? 'p' : 'v'})`}
            />
            {/* Crisp core mask to ensure 0% ghosting of baked-in typography */}
            <path
              d="M 218,0 L 782,0 L 782,205 C 790,285 832,330 842,425 C 855,545 846,685 796,790 C 770,848 776,1055 776,1195 L 688,1208 L 688,1318 L 312,1318 L 312,1208 L 224,1195 C 224,1055 230,848 204,790 C 154,685 145,545 158,425 C 168,330 210,285 218,205 Z"
              fill={`url(#coverCloudGrad-${isPrintClone ? 'p' : 'v'})`}
            />
            {/* Clean bright patch over top emblem & side divider lines */}
            <rect x="190" y="0" width="620" height="190" fill="#f7fbff" />
            {/* Bottom season pill clean patch */}
            <rect x="302" y="1196" width="396" height="128" rx="40" fill="#f4faff" />
          </svg>
        </>
      ) : (
        <VectorCornerRibbons variant="cover" />
      )}

      {/* Subtle top-left and top-right decorative lines matching the original cover */}
      <div className="relative z-10 flex flex-col items-center h-full px-[14mm] pt-[6mm] pb-[15mm]">
        {/* Top Ministry Emblem flanked by clean blue & orange rules */}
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
            <h1
              className="cover-title-navy text-[84pt] leading-[0.98] pb-1"
              style={{ letterSpacing: '-0.01em' }}
            >
              {cover.titleLine1}
            </h1>
            <h2
              className="cover-title-orange text-[54pt] leading-[1.12] -mt-[3mm]"
              style={{ letterSpacing: '-0.01em' }}
            >
              {cover.titleLine2}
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

          {/* Editable Rounded Info Boxes (School & Teacher) */}
          <div className="w-full max-w-[126mm] flex flex-col gap-[4.5mm] mt-[9mm]">
            {/* School Box */}
            <div
              className="flex items-center bg-white/95 border-[2.5px] rounded-full px-[3.5mm] py-[2.2mm] min-h-[16.5mm]"
              style={{
                borderColor: 'var(--theme-p-border)',
                boxShadow: '0 6px 18px var(--theme-p-shadow-soft)',
              }}
            >
              <div
                className="w-[12.5mm] h-[12.5mm] rounded-full flex items-center justify-center shrink-0 ml-[3.5mm] shadow-inner"
                style={{ background: 'var(--theme-p-grad-deep)' }}
              >
                <svg viewBox="0 0 24 24" className="w-7 h-7" fill="none" stroke="#ffffff" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 21h18M5 21V9l7-4 7 4v12M9 21v-4h6v4M9 11h1M14 11h1M9 14h1M14 14h1" />
                  <path d="M12 5V2l3 1.2-3 1.2" fill="#ffffff" strokeWidth="1.2" />
                </svg>
              </div>
              <div className="flex items-baseline gap-2.5 flex-1 min-w-0">
                <span className="font-display font-extrabold text-[16pt] whitespace-nowrap shrink-0" style={{ color: 'var(--theme-p-border)' }}>
                  {cover.schoolLabel}
                </span>
                {schoolDisplay ? (
                  <span
                    className="font-display font-extrabold text-[#0b1933] truncate"
                    style={{
                      fontSize:
                        schoolDisplay.length > 26
                          ? '13.5pt'
                          : schoolDisplay.length > 20
                            ? '15pt'
                            : '17pt',
                    }}
                  >
                    {schoolDisplay}
                  </span>
                ) : (
                  <span className="flex-1 border-b-2 border-dotted h-5 translate-y-0.5" style={{ borderColor: 'var(--theme-p-border)' }} />
                )}
              </div>
            </div>

            {/* Teacher Box */}
            <div
              className="flex items-center bg-white/95 border-[2.5px] rounded-full px-[3.5mm] py-[2.2mm] min-h-[16.5mm]"
              style={{
                borderColor: 'var(--theme-p-border)',
                boxShadow: '0 6px 18px var(--theme-p-shadow-soft)',
              }}
            >
              <div
                className="w-[12.5mm] h-[12.5mm] rounded-full flex items-center justify-center shrink-0 ml-[3.5mm] shadow-inner"
                style={{ background: 'var(--theme-p-grad-deep)' }}
              >
                <svg viewBox="0 0 24 24" className="w-7 h-7" fill="#ffffff">
                  <circle cx="12" cy="8" r="4" />
                  <path d="M4.5 19.5c0-3.6 3.4-6 7.5-6s7.5 2.4 7.5 6v.5h-15v-.5z" />
                </svg>
              </div>
              <div className="flex items-baseline gap-2.5 flex-1 min-w-0">
                <span className="font-display font-extrabold text-[17pt] whitespace-nowrap shrink-0" style={{ color: 'var(--theme-p-border)' }}>
                  {cover.teacherLabel}
                </span>
                {teacherDisplay ? (
                  <span className="font-display font-extrabold text-[17pt] text-[#0b1933] truncate">
                    {teacherDisplay}
                  </span>
                ) : (
                  <span className="flex-1 border-b-2 border-dotted h-5 translate-y-0.5" style={{ borderColor: 'var(--theme-p-border)' }} />
                )}
              </div>
            </div>
          </div>

          {/* 6 Sports Icons Row */}
          <div className="mt-[6.5mm] w-full max-w-[116mm]">
            <CoverSportsIconsRow />
          </div>
        </div>

        {/* Bottom School Season Pill Badge */}
        <div className="flex items-center justify-center gap-3 w-full mb-[5.5mm]">
          <span className="h-[2.2px] w-[14mm] rounded-full" style={{ backgroundColor: 'var(--theme-p-border)' }} />
          <div className="season-pill-3d flex items-center justify-center gap-3.5 rounded-full px-[8mm] py-[2.8mm] text-white min-w-[66mm]">
            <svg viewBox="0 0 24 24" className="w-9 h-9 shrink-0" fill="#ffffff">
              <path d="M12 3 1 9l11 6 9-4.91V17h2V9L12 3z" />
              <path d="M5 13.18v4L12 21l7-3.82v-4L12 17l-7-3.82z" />
            </svg>
            <div className="flex flex-col items-center leading-[1.15]">
              <span className="font-display font-bold text-[12pt] text-white/85">
                {cover.seasonLabel}
              </span>
              <span className="font-display font-black text-[15.5pt] tabular-nums tracking-wide" dir="ltr">
                {cover.seasonYear}
              </span>
            </div>
          </div>
          <span className="h-[2.2px] w-[14mm] rounded-full" style={{ backgroundColor: 'var(--theme-p-border)' }} />
        </div>
      </div>
    </div>
  );
}
