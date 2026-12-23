import React from 'react';
import { IMAGE_ASSETS } from '../defaults';
import { AssessmentData, CoverInfo, ThemeStyle } from '../types';
import { CoverSportsIconsRow, VectorCornerRibbons } from './SportsIcons';

export type AssessmentCoverVariant = 'main' | 'analytic' | 'continuous';

interface AssessmentCoverSheetProps {
  variant: AssessmentCoverVariant;
  cover: CoverInfo;
  assessment: AssessmentData;
  themeStyle: ThemeStyle;
  isPrintClone?: boolean;
}

export function AssessmentCoverSheet({
  variant,
  cover,
  assessment,
  themeStyle,
  isPrintClone = false,
}: AssessmentCoverSheetProps) {
  const isHybrid = themeStyle === 'photo-hybrid';
  const schoolDisplay = cover.leaveInfoBlank ? '' : cover.schoolName;
  const teacherDisplay = cover.leaveInfoBlank ? '' : cover.teacherName;
  const uid = `${variant}-${isPrintClone ? 'p' : 'v'}`;

  return (
    <div
      className={`sheet-portrait select-none ${isPrintClone ? 'print-page-portrait' : 'shadow-[0_16px_48px_rgba(15,23,42,0.18)] rounded-[2px]'}`}
      dir="rtl"
    >
      {/* Unified Athletic Background Layer */}
      {isHybrid ? (
        <>
          <img
            src={IMAGE_ASSETS.cover}
            alt="خلفية دفتر التقويم والتقييم المستمر"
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
              <linearGradient id={`aCloud-${uid}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f5fbff" />
                <stop offset="22%" stopColor="#f8fcff" />
                <stop offset="48%" stopColor="#f4faff" />
                <stop offset="76%" stopColor="#f9fdff" />
                <stop offset="100%" stopColor="#eef7ff" />
              </linearGradient>
              <filter id={`aBlur-${uid}`} x="-12%" y="-12%" width="124%" height="124%">
                <feGaussianBlur stdDeviation="20" />
              </filter>
            </defs>
            <path
              d="M 190,0 L 810,0 L 810,200 C 825,275 848,325 858,410 C 872,535 868,690 822,795 C 790,870 792,1075 790,1195 L 708,1212 L 705,1330 L 295,1330 L 292,1212 L 210,1195 C 208,1075 210,870 178,795 C 132,690 128,535 142,410 C 152,325 175,275 190,200 Z"
              fill={`url(#aCloud-${uid})`}
              filter={`url(#aBlur-${uid})`}
            />
            <path
              d="M 218,0 L 782,0 L 782,205 C 790,285 832,330 842,425 C 855,545 846,685 796,790 C 770,848 776,1055 776,1195 L 688,1208 L 688,1318 L 312,1318 L 312,1208 L 224,1195 C 224,1055 230,848 204,790 C 154,685 145,545 158,425 C 168,330 210,285 218,205 Z"
              fill={`url(#aCloud-${uid})`}
            />
            <rect x="190" y="0" width="620" height="190" fill="#f7fbff" />
            <rect x="302" y="1196" width="396" height="128" rx="40" fill="#f4faff" />
          </svg>
        </>
      ) : (
        <VectorCornerRibbons variant="cover" />
      )}

      {/* Main Content */}
      <div className="relative z-10 flex flex-col items-center h-full px-[14mm] pt-[6mm] pb-[15mm]">
        {/* Official Ministry Emblem */}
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

        {/* Variant Center Hero */}
        <div className="flex-1 flex flex-col items-center justify-center w-full -mt-[2mm]">
          {variant === 'main' && (
            <>
              <div className="text-center w-full">
                <h1 className="cover-title-navy text-[64pt] leading-[0.98] pb-0.5">
                  {assessment.coverTitleLine1}
                </h1>
                <h2 className="cover-title-orange text-[43pt] leading-[1.12] -mt-[2mm]">
                  {assessment.coverTitleLine2}
                </h2>
                <h2 className="cover-title-navy text-[48pt] leading-[1.06] -mt-[1.5mm]">
                  {assessment.coverTitleLine3}
                </h2>
              </div>

              <div className="flex items-center justify-center gap-2 mt-[3.5mm] mb-[3.5mm]" aria-hidden="true">
                <span className="h-[3.2mm] w-[28mm] -skew-x-[28deg] rounded-[1px]" style={{ background: 'var(--theme-p-grad)' }} />
                <span className="h-[3.2mm] w-[28mm] -skew-x-[28deg] rounded-[1px]" style={{ background: 'var(--theme-s-grad)' }} />
                <span className="h-[3.2mm] w-[28mm] -skew-x-[28deg] rounded-[1px]" style={{ background: 'var(--theme-p-grad-deep)' }} />
              </div>

              <div className="text-center">
                <p className="font-display font-black text-[24pt] leading-tight" style={{ color: 'var(--theme-p-ink)' }}>
                  {cover.subject}
                </p>
                <div className="flex items-center justify-center gap-3 mt-[1.8mm]">
                  <span className="h-[2.8px] w-[14mm] rounded-full" style={{ backgroundColor: 'var(--theme-s-end)' }} />
                  <p className="font-display font-extrabold text-[18pt]" style={{ color: 'var(--theme-p-ink)' }}>
                    {cover.stage}
                  </p>
                  <span className="h-[2.8px] w-[14mm] rounded-full" style={{ backgroundColor: 'var(--theme-s-end)' }} />
                </div>
              </div>
            </>
          )}

          {variant === 'analytic' && (
            <>
              <div className="w-full max-w-[144mm] flex flex-col items-center">
                <div
                  className="w-full bg-white/95 border-[3px] rounded-[28px] px-[8mm] py-[5.5mm] text-center relative"
                  style={{
                    borderColor: 'var(--theme-p-border)',
                    boxShadow: '0 10px 28px var(--theme-p-shadow-soft)',
                  }}
                >
                  <div className="absolute -top-[3.5mm] right-[14mm] w-[36mm] h-[3.2mm] rounded-full" style={{ background: 'var(--theme-s-grad-h)' }} />
                  <div className="absolute -bottom-[3.5mm] left-[14mm] w-[36mm] h-[3.2mm] rounded-full" style={{ background: 'var(--theme-p-grad-h)' }} />
                  <h1 className="font-display font-black text-[44pt] leading-[1.08] whitespace-nowrap" style={{ color: 'var(--theme-p-end)' }}>
                    {assessment.analyticCoverTitle}
                  </h1>
                </div>

                <div
                  className="banner-navy-3d rounded-full px-[14mm] py-[2.5mm] -mt-[1.5mm] border"
                  style={{ borderColor: 'var(--theme-p-rim)' }}
                >
                  <span className="font-display font-black text-[26pt] text-white leading-none">
                    {assessment.analyticCoverSub1}
                  </span>
                </div>

                <div
                  className="rounded-full px-[11mm] py-[2.8mm] mt-[3mm] border border-white/50"
                  style={{
                    background: 'var(--theme-s-title)',
                    boxShadow: '0 8px 18px var(--theme-s-shadow)',
                  }}
                >
                  <span className="font-display font-black text-[24pt] text-white leading-none whitespace-nowrap">
                    {assessment.analyticCoverSub2}
                  </span>
                </div>
              </div>

              <div className="text-center mt-[6mm]">
                <p className="font-display font-black text-[22pt] leading-tight" style={{ color: 'var(--theme-p-ink)' }}>
                  {cover.subject}
                </p>
                <div className="flex items-center justify-center gap-3 mt-[1.5mm]">
                  <span className="h-[2.8px] w-[14mm] rounded-full" style={{ backgroundColor: 'var(--theme-s-end)' }} />
                  <p className="font-display font-extrabold text-[17pt]" style={{ color: 'var(--theme-p-ink)' }}>
                    {cover.stage}
                  </p>
                  <span className="h-[2.8px] w-[14mm] rounded-full" style={{ backgroundColor: 'var(--theme-s-end)' }} />
                </div>
              </div>
            </>
          )}

          {variant === 'continuous' && (
            <>
              <div className="w-full max-w-[148mm] flex flex-col items-center my-[8mm]">
                <div className="flex items-center justify-center gap-2 mb-[3.5mm]" aria-hidden="true">
                  <span className="h-[3.5mm] w-[30mm] -skew-x-[28deg] rounded-[1px]" style={{ background: 'var(--theme-s-grad-h)' }} />
                  <span className="h-[3.5mm] w-[30mm] -skew-x-[28deg] rounded-[1px]" style={{ background: 'var(--theme-p-grad-h)' }} />
                </div>

                <div
                  className="w-full bg-white/95 border-[3.5px] rounded-full px-[10mm] py-[7mm] text-center"
                  style={{
                    borderColor: 'var(--theme-p-border)',
                    boxShadow: '0 12px 30px var(--theme-p-shadow-soft), 0 0 0 5px var(--theme-s-badge)',
                  }}
                >
                  <h1 className="font-display font-black text-[38pt] leading-[1.15]" style={{ color: 'var(--theme-p-end)' }}>
                    {assessment.continuousCoverTitle}
                  </h1>
                </div>

                <div className="flex items-center justify-center gap-2 mt-[3.5mm]" aria-hidden="true">
                  <span className="h-[3.5mm] w-[30mm] -skew-x-[28deg] rounded-[1px]" style={{ background: 'var(--theme-p-grad-deep)' }} />
                  <span className="h-[3.5mm] w-[30mm] -skew-x-[28deg] rounded-[1px]" style={{ background: 'var(--theme-s-grad)' }} />
                </div>

                <p className="font-display font-extrabold text-[17.5pt] mt-[5mm] text-center" style={{ color: 'var(--theme-p-ink)' }}>
                  {assessment.continuousCoverSubtitle}
                </p>
              </div>
            </>
          )}

          {/* School & Teacher Info Boxes (shared with Attendance Notebook) */}
          <div className="w-full max-w-[126mm] flex flex-col gap-[4.2mm] mt-[7mm]">
            <div
              className="flex items-center bg-white/95 border-[2.5px] rounded-full px-[3.5mm] py-[2mm] min-h-[15.5mm]"
              style={{
                borderColor: 'var(--theme-p-border)',
                boxShadow: '0 6px 18px var(--theme-p-shadow-soft)',
              }}
            >
              <div
                className="w-[11.5mm] h-[11.5mm] rounded-full flex items-center justify-center shrink-0 ml-[3.5mm] shadow-inner"
                style={{ background: 'var(--theme-p-grad-deep)' }}
              >
                <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="#ffffff" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 21h18M5 21V9l7-4 7 4v12M9 21v-4h6v4M9 11h1M14 11h1M9 14h1M14 14h1" />
                  <path d="M12 5V2l3 1.2-3 1.2" fill="#ffffff" strokeWidth="1.2" />
                </svg>
              </div>
              <div className="flex items-baseline gap-2.5 flex-1 min-w-0">
                <span className="font-display font-extrabold text-[15.5pt] whitespace-nowrap shrink-0" style={{ color: 'var(--theme-p-border)' }}>
                  {cover.schoolLabel}
                </span>
                {schoolDisplay ? (
                  <span
                    className="font-display font-extrabold text-[#0b1933] truncate"
                    style={{
                      fontSize:
                        schoolDisplay.length > 26
                          ? '13pt'
                          : schoolDisplay.length > 20
                            ? '14.5pt'
                            : '16.5pt',
                    }}
                  >
                    {schoolDisplay}
                  </span>
                ) : (
                  <span className="flex-1 border-b-2 border-dotted h-5 translate-y-0.5" style={{ borderColor: 'var(--theme-p-border)' }} />
                )}
              </div>
            </div>

            <div
              className="flex items-center bg-white/95 border-[2.5px] rounded-full px-[3.5mm] py-[2mm] min-h-[15.5mm]"
              style={{
                borderColor: 'var(--theme-p-border)',
                boxShadow: '0 6px 18px var(--theme-p-shadow-soft)',
              }}
            >
              <div
                className="w-[11.5mm] h-[11.5mm] rounded-full flex items-center justify-center shrink-0 ml-[3.5mm] shadow-inner"
                style={{ background: 'var(--theme-p-grad-deep)' }}
              >
                <svg viewBox="0 0 24 24" className="w-6 h-6" fill="#ffffff">
                  <circle cx="12" cy="8" r="4" />
                  <path d="M4.5 19.5c0-3.6 3.4-6 7.5-6s7.5 2.4 7.5 6v.5h-15v-.5z" />
                </svg>
              </div>
              <div className="flex items-baseline gap-2.5 flex-1 min-w-0">
                <span className="font-display font-extrabold text-[16pt] whitespace-nowrap shrink-0" style={{ color: 'var(--theme-p-border)' }}>
                  {cover.teacherLabel}
                </span>
                {teacherDisplay ? (
                  <span className="font-display font-extrabold text-[16.5pt] text-[#0b1933] truncate">
                    {teacherDisplay}
                  </span>
                ) : (
                  <span className="flex-1 border-b-2 border-dotted h-5 translate-y-0.5" style={{ borderColor: 'var(--theme-p-border)' }} />
                )}
              </div>
            </div>
          </div>

          <div className="mt-[6mm] w-full max-w-[116mm]">
            <CoverSportsIconsRow />
          </div>
        </div>

        {/* Bottom Season Pill */}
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
