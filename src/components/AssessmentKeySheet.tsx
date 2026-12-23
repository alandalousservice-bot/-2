import React from 'react';
import { getAnnualPlanByLevelIndex } from '../data/annualPlans';
import { IMAGE_ASSETS } from '../defaults';
import { AssessmentData, AssessmentDomain, ThemeStyle } from '../types';
import { DotMatrixSVG, LaurelWreathSVG, VectorCornerRibbons } from './SportsIcons';

interface AssessmentKeySheetProps {
  assessment: AssessmentData;
  seasonYear: string;
  levelIndex: number;
  levelLabel?: string;
  themeStyle: ThemeStyle;
  isPrintClone?: boolean;
  onUpdateLevelCriterion?: (
    levelIndex: number,
    domainId: string,
    critNum: number,
    patch: { name?: string; indicators?: string }
  ) => void;
}

const DOMAIN_STYLES: Record<
  AssessmentDomain['colorScheme'],
  {
    headerGrad: string;
    border: string;
    softBg: string;
    badgeGrad: string;
    titleText: string;
  }
> = {
  navy: {
    headerGrad: 'var(--theme-p-grad-h)',
    border: 'var(--theme-p-border)',
    softBg: 'var(--theme-p-soft)',
    badgeGrad: 'var(--theme-p-badge-grad)',
    titleText: 'var(--theme-p-ink)',
  },
  orange: {
    headerGrad: 'var(--theme-s-grad-h)',
    border: 'var(--theme-s-end)',
    softBg: 'var(--theme-s-soft)',
    badgeGrad: 'var(--theme-s-badge-grad)',
    titleText: 'var(--theme-s-ink)',
  },
  teal: {
    headerGrad: 'var(--theme-t-grad-h)',
    border: 'var(--theme-t-end)',
    softBg: 'var(--theme-t-soft)',
    badgeGrad: 'var(--theme-t-badge-grad)',
    titleText: 'var(--theme-t-deep)',
  },
};

function DomainIcon({ type }: { type: AssessmentDomain['iconType'] }) {
  if (type === 'ball') {
    return (
      <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="#ffffff" strokeWidth="1.9">
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18M12 3v18M5.8 5.8c4.2 3.2 4.2 9.2 0 12.4M18.2 5.8c-4.2 3.2-4.2 9.2 0 12.4" />
      </svg>
    );
  }
  if (type === 'cone') {
    return (
      <svg
        viewBox="0 0 24 24"
        className="w-5 h-5"
        fill="none"
        stroke="#ffffff"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M12 3 6.5 19h11L12 3z" />
        <path d="M8.7 13h6.6M10.1 8.5h3.8M4 19h16" />
      </svg>
    );
  }
  return (
    <svg
      viewBox="0 0 24 24"
      className="w-5 h-5"
      fill="none"
      stroke="#ffffff"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="14.5" cy="5.5" r="2" fill="#ffffff" stroke="none" />
      <path d="M6.5 11.5 10 9l3.5 1.5 2.5 3 3-1M13.5 10.5 11.5 15l3.5 2 1 3.5M11.5 15l-4.5 3.5" />
    </svg>
  );
}

export function AssessmentKeySheet({
  assessment,
  seasonYear,
  levelIndex,
  levelLabel,
  themeStyle,
  isPrintClone = false,
  onUpdateLevelCriterion,
}: AssessmentKeySheetProps) {
  const isHybrid = themeStyle === 'photo-hybrid';
  const plan = getAnnualPlanByLevelIndex(levelIndex);
  const displayLevel = levelLabel?.trim() || plan.name;

  return (
    <div
      className={`sheet-portrait select-none ${isPrintClone ? 'print-page-portrait' : 'shadow-[0_16px_48px_rgba(15,23,42,0.18)] rounded-[2px]'}`}
      dir="rtl"
    >
      {/* Zero-Bleed Unified Athletic Background */}
      {isHybrid ? (
        <>
          <div className="absolute top-0 inset-x-0 h-[36mm] overflow-hidden pointer-events-none">
            <img
              src={IMAGE_ASSETS.portrait}
              alt="خلفية علوية لمفتاح الشبكة التحليلية"
              referrerPolicy="no-referrer"
              className="w-full h-[297mm] object-cover object-top"
            />
            <div
              className="absolute"
              style={{
                top: '4mm',
                bottom: 0,
                left: '24%',
                right: '24%',
                background: '#ffffff',
                boxShadow: '0 0 12px 10px #ffffff',
                borderRadius: '16px',
              }}
            />
          </div>

          <div
            className="absolute inset-x-0 pointer-events-none bg-white overflow-hidden"
            style={{ top: '34.5mm', bottom: '22mm' }}
          >
            <svg
              viewBox="0 0 794 900"
              className="absolute inset-0 w-full h-full"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <polygon points="0,95 25,65 25,95 0,125" style={{ fill: 'var(--theme-p-bright)' }} opacity="0.88" />
              <polygon points="0,140 22,115 22,135 0,160" style={{ fill: 'var(--theme-s-start)' }} opacity="0.92" />
              <polygon points="0,660 25,700 25,730 0,690" style={{ fill: 'var(--theme-s-end)' }} opacity="0.88" />
              <polygon points="0,720 22,750 22,780 0,750" style={{ fill: 'var(--theme-p-start)' }} opacity="0.8" />
              <polygon points="794,95 769,65 769,95 794,125" style={{ fill: 'var(--theme-s-start)' }} opacity="0.92" />
              <polygon points="794,140 772,115 772,135 794,160" style={{ fill: 'var(--theme-p-bright)' }} opacity="0.88" />
              <polygon points="794,660 769,700 769,730 794,690" style={{ fill: 'var(--theme-p-start)' }} opacity="0.8" />
              <polygon points="794,720 772,750 772,780 794,750" style={{ fill: 'var(--theme-s-end)' }} opacity="0.88" />
            </svg>
            <DotMatrixSVG
              color="var(--theme-p-start)"
              cols={3}
              rows={8}
              className="absolute top-[74mm] left-[1.6mm] w-[5mm] opacity-40"
            />
            <DotMatrixSVG
              color="var(--theme-p-start)"
              cols={3}
              rows={8}
              className="absolute top-[74mm] right-[1.6mm] w-[5mm] opacity-40"
            />
          </div>

          <div className="absolute bottom-0 inset-x-0 h-[24mm] overflow-hidden pointer-events-none">
            <img
              src={IMAGE_ASSETS.portrait}
              alt="خلفية سفلية لمفتاح الشبكة التحليلية"
              referrerPolicy="no-referrer"
              className="absolute bottom-0 inset-x-0 w-full h-[297mm] object-cover object-bottom"
            />
            <div
              className="absolute top-0"
              style={{
                left: '23%',
                right: '23%',
                height: '9.5mm',
                background:
                  'linear-gradient(180deg, #ffffff 0%, #ffffff 68%, rgba(255,255,255,0) 100%)',
              }}
            />
            <div
              className="absolute top-0 inset-x-0 h-[3mm]"
              style={{
                background: 'linear-gradient(180deg, #ffffff 0%, rgba(255,255,255,0) 100%)',
              }}
            />
          </div>
        </>
      ) : (
        <VectorCornerRibbons variant="portrait" />
      )}

      {/* Content Layer — symmetric 10mm margins, balanced full-page height */}
      <div className="relative z-10 flex flex-col h-full px-[10mm] pt-[6mm] pb-[23.5mm]">
        {/* Header Title Banner */}
        <div className="h-[22.5mm] flex flex-col items-center justify-center shrink-0">
          <div className="flex items-center justify-center gap-1.5">
            <LaurelWreathSVG side="right" className="w-[9.5mm] h-[16.5mm] shrink-0" />
            <div className="flex flex-col items-center">
              <div className="banner-navy-3d rounded-full px-[7.5mm] py-[1.8mm] border" style={{ borderColor: 'var(--theme-p-rim)' }}>
                <h1 className="font-display font-black text-[18.5pt] text-white leading-none whitespace-nowrap">
                  {assessment.keyTitle}
                </h1>
              </div>
              <div
                className="-mt-[1.2mm] border rounded-full px-[5.5mm] py-[0.6mm]"
                style={{
                  backgroundColor: 'var(--theme-p-soft)',
                  borderColor: 'var(--theme-p-border-soft)',
                }}
              >
                <p className="font-display font-extrabold text-[10pt] leading-tight whitespace-nowrap" style={{ color: 'var(--theme-p-ink)' }}>
                  {assessment.keySubtitle}
                </p>
              </div>
            </div>
            <LaurelWreathSVG side="left" className="w-[9.5mm] h-[16.5mm] shrink-0" />
          </div>
        </div>

        {/* Info Pills Row: Level | Season */}
        <div className="h-[11.2mm] flex items-center justify-between gap-[4.5mm] shrink-0 mt-[1mm]">
          <div
            className="flex-1 flex items-center bg-white border-[2px] rounded-full pr-[1.8mm] pl-[4mm] py-[1mm] shadow-xs h-full"
            style={{ borderColor: 'var(--theme-p-border)' }}
          >
            <div
              className="w-[8.2mm] h-[8.2mm] rounded-full flex items-center justify-center shrink-0 ml-2 shadow-sm"
              style={{ background: 'var(--theme-s-grad)' }}
            >
              <svg
                viewBox="0 0 24 24"
                className="w-4 h-4"
                fill="none"
                stroke="#ffffff"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
              </svg>
            </div>
            <span className="font-display font-extrabold text-[10.2pt] whitespace-nowrap shrink-0 ml-1.5" style={{ color: 'var(--theme-p-ink)' }}>
              المستوى :
            </span>
            <span className="font-display font-black text-[10.5pt] text-[#0b1933] truncate">
              {displayLevel}
            </span>
          </div>

          <div
            className="w-[58mm] shrink-0 flex items-center bg-white border-[2px] rounded-full px-[1.8mm] py-[1mm] shadow-xs h-full justify-between"
            style={{ borderColor: 'var(--theme-p-border)' }}
          >
            <div
              className="w-[8.2mm] h-[8.2mm] rounded-full flex items-center justify-center shrink-0 shadow-sm"
              style={{ background: 'var(--theme-s-grad)' }}
            >
              <svg
                viewBox="0 0 24 24"
                className="w-4 h-4"
                fill="none"
                stroke="#ffffff"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="3" y="5" width="18" height="16" rx="2" />
                <path d="M16 3v4M8 3v4M3 10h18" />
              </svg>
            </div>
            <div className="flex flex-col items-center leading-[1.08] px-2 flex-1">
              <span className="font-display font-bold text-[7.8pt] whitespace-nowrap" style={{ color: 'var(--theme-p-ink)' }}>
                السنة الدراسية :
              </span>
              <span
                className="font-display font-black text-[10pt] tabular-nums"
                dir="ltr"
                style={{ color: 'var(--theme-p-end)' }}
              >
                {seasonYear}
              </span>
            </div>
          </div>
        </div>

        {/* Global Competency Strip (الكفاءة الشاملة from official Annual Plan) */}
        <div
          className="flex items-stretch border-[1.6px] rounded-[10px] overflow-hidden shrink-0 mt-[2mm] min-h-[10.5mm]"
          style={{
            backgroundColor: 'var(--theme-p-soft-alt)',
            borderColor: 'var(--theme-p-border)',
          }}
        >
          <div
            className="text-white font-display font-extrabold text-[8.4pt] px-[3.2mm] flex items-center justify-center whitespace-nowrap shrink-0"
            style={{ background: 'var(--theme-p-banner)' }}
          >
            الكفاءة الشاملة
          </div>
          <p className="flex-1 px-[3mm] py-[1.4mm] font-sans font-bold text-[8.2pt] text-[#0f294d] leading-[1.35] flex items-center">
            {plan.globalCompetency}
          </p>
        </div>

        {/* 3 Equal-Height Domain Analytic Key Tables filling the entire A4 sheet harmoniously */}
        <div className="flex-1 min-h-0 flex flex-col gap-[3.5mm] mt-[3mm]">
          {plan.domains.map((pDomain, dIdx) => {
            const st = DOMAIN_STYLES[pDomain.colorScheme];
            const stateDomainId = `domain-${dIdx + 1}`;
            const overrideKey = `${levelIndex}__${stateDomainId}`;
            const override = assessment.levelDomainOverrides?.[overrideKey];

            return (
              <div key={pDomain.domainId} className="flex-1 min-h-0 flex flex-col">
                {/* Domain Ribbon Header with Hours */}
                <div className="flex items-center justify-between gap-2 relative mb-[1.4mm] shrink-0">
                  <div className="flex items-center min-w-0">
                    <div
                      className="w-[8.8mm] h-[8.8mm] rounded-full flex items-center justify-center shadow-sm border-2 border-white shrink-0 -ml-2.5 z-10"
                      style={{ background: st.badgeGrad }}
                    >
                      <DomainIcon type={pDomain.iconType} />
                    </div>
                    <div
                      className="rounded-full px-[6mm] py-[1mm] shadow-xs"
                      style={{ background: st.headerGrad }}
                    >
                      <h2 className="font-display font-black text-[11pt] text-white leading-tight whitespace-nowrap">
                        {pDomain.title}
                      </h2>
                    </div>
                  </div>
                  <div
                    className="rounded-full px-[3.5mm] py-[0.8mm] text-[7.8pt] font-display font-black border shrink-0 tabular-nums"
                    style={{
                      backgroundColor: st.softBg,
                      borderColor: st.border,
                      color: st.titleText,
                    }}
                  >
                    الحجم الساعي: {pDomain.hours}
                  </div>
                </div>

                {/* Final Competency Sub-strip + Balanced 4-row Table */}
                <div
                  className="flex-1 min-h-0 flex flex-col bg-white rounded-[10px] overflow-hidden box-border shadow-[0_2px_8px_rgba(15,23,42,0.06)]"
                  style={{ border: `var(--grid-outer-w) solid ${st.border}` }}
                >
                  {/* Final Competency Bar */}
                  <div
                    className="px-[2.8mm] py-[1.2mm] shrink-0 flex items-center gap-1.5"
                    style={{
                      backgroundColor: st.softBg,
                      borderBottom: `var(--grid-div-w) solid ${st.border}`,
                    }}
                  >
                    <span
                      className="font-display font-black text-[7.8pt] whitespace-nowrap shrink-0"
                      style={{ color: st.titleText }}
                    >
                      الكفاءة الختامية:
                    </span>
                    <span className="font-sans font-bold text-[7.9pt] text-[#0f172a] leading-[1.25]">
                      {override?.finalCompetency?.trim() || pDomain.finalCompetency}
                    </span>
                  </div>

                  {/* Criteria & Indicators CSS Grid with solid crisp dividers */}
                  <div
                    className="flex-1 min-h-0 grid w-full"
                    dir="rtl"
                    style={{
                      gridTemplateColumns: '9mm 64mm minmax(0, 1fr)',
                      gridTemplateRows: '6.5mm repeat(4, minmax(0, 1fr))',
                      gap: '0.35mm',
                      backgroundColor: st.border,
                    }}
                  >
                    <div
                      className="flex items-center justify-center font-display font-black text-[8.4pt]"
                      style={{ backgroundColor: st.softBg, color: st.titleText }}
                    >
                      #
                    </div>
                    <div
                      className="flex items-center justify-center font-display font-black text-[8.8pt]"
                      style={{ backgroundColor: st.softBg, color: st.titleText }}
                    >
                      المعيار
                    </div>
                    <div
                      className="flex items-center justify-center font-display font-black text-[8.8pt]"
                      style={{ backgroundColor: st.softBg, color: st.titleText }}
                    >
                      مؤشرات التقويم
                    </div>

                    {pDomain.criteria.map((crit, cIdx) => {
                      const critOverride = override?.criteria?.[crit.num];
                      const nameVal =
                        critOverride?.name !== undefined ? critOverride.name : crit.name;
                      const indVal =
                        critOverride?.indicators !== undefined
                          ? critOverride.indicators
                          : crit.indicator;
                      const rowBg = cIdx % 2 === 1 ? st.softBg : '#ffffff';

                      return (
                        <React.Fragment key={crit.num}>
                          <div
                            className="flex items-center justify-center p-0"
                            style={{ backgroundColor: rowBg }}
                          >
                            <span
                              className="inline-flex w-[6mm] h-[6mm] rounded-full items-center justify-center font-display font-black text-[9pt] text-white tabular-nums shadow-xs"
                              style={{ background: st.badgeGrad }}
                            >
                              {crit.num}
                            </span>
                          </div>
                          <div
                            className="relative px-2 py-0.5 flex items-center justify-center"
                            style={{ backgroundColor: rowBg }}
                          >
                            {!isPrintClone && onUpdateLevelCriterion ? (
                              <textarea
                                rows={2}
                                value={nameVal}
                                onChange={(e) =>
                                  onUpdateLevelCriterion(levelIndex, stateDomainId, crit.num, {
                                    name: e.target.value,
                                  })
                                }
                                placeholder="اسم المعيار"
                                className="w-full h-full bg-transparent outline-none focus:bg-amber-50/70 font-display font-bold text-[8.3pt] text-[#0f172a] leading-[1.28] text-center resize-none overflow-hidden"
                              />
                            ) : (
                              <span className="block font-display font-bold text-[8.3pt] text-[#0f172a] text-center leading-[1.28]">
                                {nameVal}
                              </span>
                            )}
                          </div>
                          <div
                            className="relative px-2.5 py-0.5 flex items-center"
                            style={{ backgroundColor: rowBg }}
                          >
                            {!isPrintClone && onUpdateLevelCriterion ? (
                              <textarea
                                rows={2}
                                value={indVal}
                                onChange={(e) =>
                                  onUpdateLevelCriterion(levelIndex, stateDomainId, crit.num, {
                                    indicators: e.target.value,
                                  })
                                }
                                placeholder="مؤشرات المعيار"
                                className="w-full h-full bg-transparent outline-none focus:bg-amber-50/70 font-sans font-semibold text-[8.1pt] text-[#0f172a] leading-[1.32] resize-none overflow-hidden"
                              />
                            ) : (
                              <span className="block font-sans font-semibold text-[8.1pt] text-[#0f172a] leading-[1.32]">
                                {indVal}
                              </span>
                            )}
                          </div>
                        </React.Fragment>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
