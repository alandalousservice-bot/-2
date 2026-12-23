import React from 'react';
import { IMAGE_ASSETS } from '../defaults';
import { AcquisCriterion, AcquisEvaluationData, ThemeStyle } from '../types';
import { DotMatrixSVG, LaurelWreathSVG, VectorCornerRibbons } from './SportsIcons';

interface AcquisKeySheetProps {
  acquis: AcquisEvaluationData;
  seasonYear: string;
  themeStyle: ThemeStyle;
  isPrintClone?: boolean;
}

const CRITERION_CARD_STYLES: Record<
  AcquisCriterion['colorScheme'],
  {
    headerGrad: string;
    border: string;
    softBg: string;
    pillBg: string;
    ink: string;
    dot: string;
  }
> = {
  green: {
    headerGrad: 'linear-gradient(135deg, #16a34a 0%, #15803d 100%)',
    border: '#16a34a',
    softBg: 'linear-gradient(180deg, #f0fdf4 0%, #ffffff 100%)',
    pillBg: '#dcfce7',
    ink: '#14532d',
    dot: '#15803d',
  },
  orange: {
    headerGrad: 'var(--theme-s-grad)',
    border: 'var(--theme-s-end)',
    softBg: 'linear-gradient(180deg, var(--theme-s-soft) 0%, #ffffff 100%)',
    pillBg: 'var(--theme-s-badge)',
    ink: 'var(--theme-s-ink)',
    dot: 'var(--theme-s-end)',
  },
  blue: {
    headerGrad: 'var(--theme-p-grad-deep)',
    border: 'var(--theme-p-border)',
    softBg: 'linear-gradient(180deg, var(--theme-p-soft) 0%, #ffffff 100%)',
    pillBg: 'var(--theme-p-badge)',
    ink: 'var(--theme-p-ink)',
    dot: 'var(--theme-p-border)',
  },
  cyan: {
    headerGrad: 'linear-gradient(135deg, #0ea5e9 0%, #0369a1 100%)',
    border: '#0284c7',
    softBg: 'linear-gradient(180deg, #f0f9ff 0%, #ffffff 100%)',
    pillBg: '#e0f2fe',
    ink: '#0c4a6e',
    dot: '#0284c7',
  },
  rose: {
    headerGrad: 'linear-gradient(135deg, #f43f5e 0%, #be123c 100%)',
    border: '#e11d48',
    softBg: 'linear-gradient(180deg, #fff1f2 0%, #ffffff 100%)',
    pillBg: '#ffe4e6',
    ink: '#881337',
    dot: '#e11d48',
  },
};

function CriterionIcon({ num, color }: { num: number; color: string }) {
  if (num === 1) {
    // Running / posture
    return (
      <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="14.5" cy="5.5" r="2" fill={color} stroke="none" />
        <path d="M6.5 11.5 10 9l3.5 1.5 2.5 3 3-1M13.5 10.5 11.5 15l3.5 2 1 3.5M11.5 15l-4.5 3.5" />
      </svg>
    );
  }
  if (num === 2) {
    // Sprint / technique
    return (
      <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="15" cy="5" r="2" fill={color} stroke="none" />
        <path d="M5 13l4-2 3 2 3-2 4 2M12 13l-2 5-3 2M12 13l3 4 2 3" />
      </svg>
    );
  }
  if (num === 3) {
    // Team play / concepts
    return (
      <svg viewBox="0 0 24 24" className="w-5 h-5" fill={color}>
        <circle cx="8.5" cy="7.5" r="2.2" />
        <circle cx="15.5" cy="7.5" r="2.2" />
        <path d="M4.5 18.5c0-2.5 1.8-4.2 4-4.2s4 1.7 4 4.2v1h-8v-1zM11.5 18.5c0-2.5 1.8-4.2 4-4.2s4 1.7 4 4.2v1h-8v-1z" />
      </svg>
    );
  }
  if (num === 4) {
    // Sports equipment / ball
    return (
      <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke={color} strokeWidth="2">
        <circle cx="12" cy="12" r="8.5" />
        <path d="M3.5 12h17M12 3.5v17M6.3 6.3c3.8 3 3.8 8.4 0 11.4M17.7 6.3c-3.8 3-3.8 8.4 0 11.4" />
      </svg>
    );
  }
  // Criterion 5: Ethics / handshake-heart
  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 20s-7-4.5-8.5-9A4.7 4.7 0 0 1 12 7a4.7 4.7 0 0 1 8.5 4c-1.5 4.5-8.5 9-8.5 9z" />
      <path d="M9.5 12.2 11.2 14l3.5-3.5" />
    </svg>
  );
}

export function AcquisKeySheet({
  acquis,
  seasonYear,
  themeStyle,
  isPrintClone = false,
}: AcquisKeySheetProps) {
  const isHybrid = themeStyle === 'photo-hybrid';

  return (
    <div
      className={`sheet-landscape select-none ${isPrintClone ? 'print-page-landscape' : 'shadow-[0_16px_48px_rgba(15,23,42,0.18)] rounded-[2px]'}`}
      dir="rtl"
    >
      {/* Background Layer */}
      {isHybrid ? (
        <>
          <div className="absolute top-0 inset-x-0 h-[32mm] overflow-hidden pointer-events-none">
            <img
              src={IMAGE_ASSETS.landscape}
              alt="خلفية علوية لمفتاح تقويم المكتسبات"
              referrerPolicy="no-referrer"
              className="w-full h-[210mm] object-cover object-top"
            />
            <div
              className="absolute"
              style={{
                top: '1mm',
                bottom: 0,
                left: '16.5%',
                right: '14.8%',
                background: '#ffffff',
                boxShadow: '0 0 12px 10px #ffffff',
                borderRadius: '14px',
              }}
            />
          </div>

          <div
            className="absolute inset-x-0 pointer-events-none bg-white"
            style={{ top: '30.5mm', bottom: '15.2mm' }}
          >
            <DotMatrixSVG
              color="var(--theme-p-start)"
              cols={4}
              rows={4}
              className="absolute top-[2mm] right-[2mm] w-[7mm] opacity-40"
            />
            <DotMatrixSVG
              color="var(--theme-p-start)"
              cols={4}
              rows={4}
              className="absolute top-[2mm] left-[2mm] w-[7mm] opacity-40"
            />
          </div>

          <div className="absolute bottom-0 inset-x-0 h-[11mm] overflow-hidden pointer-events-none">
            <img
              src={IMAGE_ASSETS.landscape}
              alt="خلفية سفلية لمفتاح تقويم المكتسبات"
              referrerPolicy="no-referrer"
              className="absolute bottom-0 inset-x-0 w-full h-[210mm] object-cover object-bottom"
            />
            <div
              className="absolute inset-y-0"
              style={{
                left: '16%',
                right: '16%',
                background: '#ffffff',
                boxShadow: '0 0 10px 8px #ffffff',
              }}
            />
          </div>
        </>
      ) : (
        <VectorCornerRibbons variant="landscape" />
      )}

      {/* Main Content Layer */}
      <div className="relative z-10 flex flex-col h-full px-[9mm] pt-[7mm] pb-[7.5mm]">
        {/* Header Title Banner + Level Badge */}
        <div className="flex flex-col items-center shrink-0">
          <div className="flex items-center justify-center gap-1.5">
            <LaurelWreathSVG side="right" className="w-[10.5mm] h-[18mm] shrink-0" />
            <div
              className="banner-navy-3d rounded-full px-[12mm] py-[2.8mm] border shadow-md"
              style={{ borderColor: 'var(--theme-p-rim)' }}
            >
              <h1 className="font-display font-black text-[20pt] text-white leading-tight whitespace-nowrap text-center">
                {acquis.keyTitle}
              </h1>
            </div>
            <LaurelWreathSVG side="left" className="w-[10.5mm] h-[18mm] shrink-0" />
          </div>

          {/* Level & Season Strip */}
          <div className="flex items-center justify-center gap-3 mt-[2.2mm]">
            <div
              className="flex items-center gap-2 bg-white border-[2px] rounded-full px-[5mm] py-[1.1mm] shadow-xs"
              style={{ borderColor: 'var(--theme-p-border)' }}
            >
              <span
                className="w-[6.2mm] h-[6.2mm] rounded-full flex items-center justify-center shrink-0"
                style={{ background: 'var(--theme-s-grad)' }}
              >
                <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="#ffffff" strokeWidth="2.2">
                  <rect x="3" y="5" width="18" height="16" rx="2" />
                  <path d="M16 3v4M8 3v4M3 10h18" />
                </svg>
              </span>
              <span
                className="font-display font-black text-[12pt] whitespace-nowrap"
                style={{ color: 'var(--theme-p-ink)' }}
              >
                {acquis.levelLabel}
              </span>
              <span className="text-slate-300 font-bold" aria-hidden="true">|</span>
              <span
                className="font-display font-extrabold text-[10.5pt] tabular-nums"
                dir="ltr"
                style={{ color: 'var(--theme-p-end)' }}
              >
                {seasonYear}
              </span>
            </div>
          </div>
        </div>

        {/* Global Competency Strip */}
        <div
          className="mt-[3.2mm] shrink-0 flex items-center justify-center rounded-full border-[2px] px-[8mm] py-[2mm] shadow-xs"
          style={{
            background: 'linear-gradient(90deg, var(--theme-p-soft) 0%, #ffffff 50%, var(--theme-p-soft) 100%)',
            borderColor: 'var(--theme-p-border)',
          }}
        >
          <p
            className="font-display font-black text-[12.5pt] leading-tight text-center"
            style={{ color: 'var(--theme-p-ink)' }}
          >
            الكفاءة الشاملة : {acquis.globalCompetency}
          </p>
        </div>

        {/* 5 Criterion Cards (RTL 1 to 5) */}
        <div className="flex-1 min-h-0 grid grid-cols-5 gap-[3mm] mt-[4.2mm]" dir="rtl">
          {acquis.criteria.map((crit) => {
            const st = CRITERION_CARD_STYLES[crit.colorScheme] || CRITERION_CARD_STYLES.blue;
            return (
              <div
                key={crit.id}
                className="flex flex-col rounded-[14px] border-[1.8px] p-[2.6mm] shadow-[0_3px_10px_rgba(15,23,42,0.06)] overflow-hidden"
                style={{
                  borderColor: st.border,
                  background: st.softBg,
                }}
              >
                {/* Top Pill Header */}
                <div
                  className="flex items-center justify-between rounded-[10px] px-[2.4mm] py-[1.6mm] text-white shrink-0 shadow-xs"
                  style={{ background: st.headerGrad }}
                >
                  <div className="w-[8.2mm] h-[8.2mm] rounded-full bg-white flex items-center justify-center shrink-0 shadow-xs">
                    <CriterionIcon num={crit.num} color={st.dot} />
                  </div>
                  <span className="font-display font-black text-[13pt] leading-none flex-1 text-center pl-1">
                    المعيار {crit.num}
                  </span>
                </div>

                {/* Criterion Statement */}
                <div className="h-[22mm] flex items-center justify-center text-center px-1 mt-[2.2mm] shrink-0">
                  <h2
                    className="font-display font-extrabold text-[10.8pt] leading-[1.35]"
                    style={{ color: '#0b1933' }}
                  >
                    {crit.name}
                  </h2>
                </div>

                {/* Indicators Label Pill */}
                <div
                  className="rounded-lg py-[1.3mm] px-2 text-center font-display font-black text-[10pt] shrink-0"
                  style={{
                    backgroundColor: st.pillBg,
                    color: st.ink,
                  }}
                >
                  المؤشرات :
                </div>

                {/* Bullet Indicators List */}
                <ul className="flex-1 flex flex-col justify-center gap-[2.8mm] mt-[3mm] pr-1">
                  {crit.indicators.map((ind, iIdx) => (
                    <li
                      key={`${crit.id}-ind-${iIdx}`}
                      className="flex items-start gap-2 font-sans font-bold text-[10.5pt] text-[#0f172a] leading-[1.35]"
                    >
                      <span
                        className="w-[2.4mm] h-[2.4mm] rounded-full shrink-0 mt-[1.8mm]"
                        style={{ backgroundColor: st.dot }}
                        aria-hidden="true"
                      />
                      <span>{ind}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
