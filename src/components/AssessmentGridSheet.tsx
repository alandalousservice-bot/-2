import React, { useState } from 'react';
import { getAnnualPlanDomain } from '../data/annualPlans';
import {
  ASSESSMENT_LEVELS,
  IMAGE_ASSETS,
  inferLevelFromGroupName,
  inferLevelIndexFromGroupName,
} from '../defaults';
import {
  AssessmentData,
  AssessmentDomain,
  AssessmentGridKind,
  AssessmentGridRecord,
  AssessmentLevel,
  GridHeaderFooter,
  GroupData,
  ThemeStyle,
} from '../types';
import { DotMatrixSVG, LaurelWreathSVG, VectorCornerRibbons } from './SportsIcons';
import {
  GridLineSegment,
  SvgTableGridOverlay,
  computeRtlColumnBoundsMm,
} from './SvgTableGridOverlay';

interface AssessmentGridSheetProps {
  kind: AssessmentGridKind;
  group: GroupData;
  domain: AssessmentDomain;
  assessment: AssessmentData;
  record: AssessmentGridRecord;
  meta: GridHeaderFooter;
  seasonYear: string;
  themeStyle: ThemeStyle;
  showMarks: boolean;
  boldBorders: boolean;
  isPrintClone?: boolean;
  onToggleCell?: (studentId: string, slotKey: string, level: AssessmentLevel) => void;
  onUpdateNote?: (studentId: string, note: string) => void;
  onUpdateLevelFinalCompetency?: (
    levelIndex: number,
    domainId: string,
    value: string
  ) => void;
  onUpdateLevelCriterion?: (
    levelIndex: number,
    domainId: string,
    critNum: number,
    patch: { name?: string; indicators?: string }
  ) => void;
}

const LEVEL_COLORS: Record<AssessmentLevel, { color: string; bg: string }> = {
  أ: { color: '#15803d', bg: 'rgba(34, 197, 94, 0.16)' },
  ب: { color: '#0369a1', bg: 'rgba(14, 165, 233, 0.16)' },
  ج: { color: '#c2410c', bg: 'rgba(249, 115, 22, 0.16)' },
  د: { color: '#b91c1c', bg: 'rgba(239, 68, 68, 0.16)' },
};

export function AssessmentGridSheet({
  kind,
  group,
  domain,
  assessment,
  record,
  meta,
  seasonYear,
  themeStyle,
  showMarks,
  boldBorders,
  isPrintClone = false,
  onToggleCell,
  onUpdateNote,
  onUpdateLevelFinalCompetency,
  onUpdateLevelCriterion,
}: AssessmentGridSheetProps) {
  const [editingHeaderKey, setEditingHeaderKey] = useState<string | null>(null);
  const isHybrid = themeStyle === 'photo-hybrid';
  const showMasteryCol = kind === 'summative' || assessment.showMasteryInDiagnostic;

  // Always show exact title matching the grid kind (Diagnostic vs Summative)
  const sheetTitle =
    kind === 'diagnostic' ? assessment.diagnosticTitle : assessment.summativeTitle;

  const levelIdx = inferLevelIndexFromGroupName(group.name);
  const officialDomain = getAnnualPlanDomain(levelIdx, domain.id);
  const overrideKey = `${levelIdx}__${domain.id}`;
  const override = assessment.levelDomainOverrides?.[overrideKey];

  const finalCompetencyText =
    override?.finalCompetency !== undefined
      ? override.finalCompetency
      : officialDomain.finalCompetency;

  const resolvedCriteria = officialDomain.criteria.map((c) => ({
    num: c.num,
    name:
      override?.criteria?.[c.num]?.name !== undefined
        ? override.criteria[c.num]!.name!
        : c.name,
    indicator:
      override?.criteria?.[c.num]?.indicators !== undefined
        ? override.criteria[c.num]!.indicators!
        : c.indicator,
  }));

  const levelDisplay =
    assessment.keyLevelLabel.trim() || inferLevelFromGroupName(group.name) || group.name;

  // Exact sequential student rows (01..rowCount) matching the group's exact count — zero blanks or duplicates!
  const rowCount = Math.min(45, Math.max(1, group.rowCount));
  const rows = Array.from({ length: rowCount }, (_, i) => group.students[i] || null);

  // Balanced column widths summing to exactly 100% on a 190mm wide centered table
  const numColPct = 3.8;
  const nameColPct = showMasteryCol ? 20.6 : 23.0;
  const noteColPct = showMasteryCol ? 10.6 : 12.4;
  const critGroupPct = showMasteryCol ? 13.0 : 15.2; // each criterion col (4 criteria)
  const masteryGroupPct = showMasteryCol ? 13.0 : 0; // optional mastery col
  const levelColPct = critGroupPct / 4;

  // Exact balanced vertical mm budget inside 297mm A4 portrait (5.5 + 17.5 + 11.0 + 11.2 + 207.8 + 9.4 + 12.8 + 21.8 = 297.0mm exact)
  const outerWidthMm = 190;
  const outerBorderMm = 0.65;
  const tableTotalHeightMm = 206;
  const innerWidthMm = outerWidthMm - outerBorderMm * 2;
  const innerHeightMm = tableTotalHeightMm - outerBorderMm * 2;
  const theadRow1Mm = 14.5; // Criterion number + full title centered cleanly without clipping
  const theadRow2Mm = 17.5; // Official indicator centered cleanly
  const theadRow3Mm = 5; // أ | ب | ج | د sub-columns
  const theadTotalMm = theadRow1Mm + theadRow2Mm + theadRow3Mm;
  const tbodyHeightMm = innerHeightMm - theadTotalMm;
  const rowHeightMm = tbodyHeightMm / rowCount;

  const nameFontPt =
    rowCount <= 22 ? 9.5 : rowCount <= 28 ? 8.8 : rowCount <= 34 ? 7.9 : rowCount <= 37 ? 7.3 : 6.8;
  const numFontPt = rowCount <= 24 ? 8.6 : rowCount <= 32 ? 7.9 : rowCount <= 37 ? 7.2 : 6.7;
  const markFontPt = rowCount <= 26 ? 8.5 : rowCount <= 34 ? 7.6 : 6.8;

  const cellBorderColor = boldBorders ? 'var(--theme-p-border-bold)' : 'var(--theme-p-border-soft)';
  const groupDividerColor = boldBorders ? 'var(--theme-p-border-bold)' : 'var(--theme-p-border)';
  const lineW = boldBorders ? 0.36 : 0.26;
  const divW = boldBorders ? 0.55 : 0.46;

  const criteriaHeaders: {
    key: string;
    num?: number;
    label: string;
    indicator?: string;
    headBg: string;
    headText: string;
    accentColor: string;
    badgeBg: string;
    softBg: string;
    isMastery?: boolean;
  }[] = resolvedCriteria.map((c, idx) => ({
    key: `c${c.num}`,
    num: c.num,
    label: c.name,
    indicator: c.indicator,
    headBg: idx % 2 === 0 ? 'var(--theme-p-soft)' : 'var(--theme-s-soft)',
    headText: idx % 2 === 0 ? 'var(--theme-p-ink)' : 'var(--theme-s-ink)',
    accentColor: idx % 2 === 0 ? 'var(--theme-p-border)' : 'var(--theme-s-end)',
    badgeBg: idx % 2 === 0 ? 'var(--theme-p-badge)' : 'var(--theme-s-badge)',
    softBg: idx % 2 === 0 ? 'var(--theme-p-soft-alt)' : 'var(--theme-s-soft-alt)',
  }));
  if (showMasteryCol) {
    criteriaHeaders.push({
      key: 'final',
      label: kind === 'summative' ? 'تملك الكفاءة' : 'الكفاءة الختامية',
      headBg: 'var(--theme-p-soft)',
      headText: 'var(--theme-p-ink)',
      accentColor: 'var(--theme-p-end)',
      badgeBg: 'var(--theme-p-badge)',
      softBg: 'var(--theme-p-soft-alt)',
      isMastery: true,
    });
  }

  const allColsPct = [
    numColPct,
    nameColPct,
    ...criteriaHeaders.flatMap((ch) =>
      ASSESSMENT_LEVELS.map(() => (ch.isMastery ? masteryGroupPct / 4 : levelColPct))
    ),
    noteColPct,
  ];
  const gridTemplateColumns = allColsPct.map((p) => `${p}%`).join(' ');

  const gridLines: GridLineSegment[] = (() => {
    const lines: GridLineSegment[] = [];
    const xb = computeRtlColumnBoundsMm(allColsPct, innerWidthMm);
    const y1 = theadRow1Mm;
    const y2 = theadRow1Mm + theadRow2Mm;
    const y3 = theadTotalMm;

    // Rightmost separators: after الرقم (col 0) and after اللقب والاسم (col 1)
    lines.push({ x1: xb[1], y1: 0, x2: xb[1], y2: innerHeightMm, color: groupDividerColor, widthMm: divW });
    lines.push({ x1: xb[2], y1: 0, x2: xb[2], y2: innerHeightMm, color: groupDividerColor, widthMm: divW });

    let colCursor = 2;
    criteriaHeaders.forEach((ch) => {
      // 3 inner sub-lines between أ | ب | ج | د (start from y2 down to bottom)
      for (let sub = 1; sub <= 3; sub++) {
        const xSub = xb[colCursor + sub];
        lines.push({ x1: xSub, y1: y2, x2: xSub, y2: innerHeightMm, color: cellBorderColor, widthMm: lineW });
      }
      // Group divider after the 4 sub-columns (full height)
      const xEnd = xb[colCursor + 4];
      lines.push({ x1: xEnd, y1: 0, x2: xEnd, y2: innerHeightMm, color: groupDividerColor, widthMm: divW });

      // Row 1->2 separator line ONLY under non-mastery criterion title
      if (!ch.isMastery) {
        lines.push({ x1: xEnd, y1: y1, x2: xb[colCursor], y2: y1, color: cellBorderColor, widthMm: lineW });
      }
      colCursor += 4;
    });

    // Horizontal lines under Row 2 (indicators/mastery) and Row 3 (أ ب ج د)
    const noteRightEdge = xb[colCursor];
    lines.push({ x1: noteRightEdge, y1: y2, x2: xb[2], y2: y2, color: groupDividerColor, widthMm: divW });
    lines.push({ x1: 0, y1: y3, x2: innerWidthMm, y2: y3, color: groupDividerColor, widthMm: divW });

    // Body horizontal row lines
    for (let r = 0; r < rowCount - 1; r++) {
      const y = y3 + (r + 1) * rowHeightMm;
      lines.push({ x1: 0, y1: y, x2: innerWidthMm, y2: y, color: cellBorderColor, widthMm: lineW });
    }
    return lines;
  })();

  return (
    <div
      className={`sheet-portrait select-none ${isPrintClone ? 'print-page-portrait' : 'shadow-[0_16px_48px_rgba(15,23,42,0.18)] rounded-[2px]'}`}
      dir="rtl"
    >
      {/* ==================== ZERO-BLEED UNIFIED ATHLETIC BACKGROUND ==================== */}
      {isHybrid ? (
        <>
          <div className="absolute top-0 inset-x-0 h-[36mm] overflow-hidden pointer-events-none">
            <img
              src={IMAGE_ASSETS.portrait}
              alt="خلفية علوية لشبكة التقويم"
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
            <svg viewBox="0 0 794 900" className="absolute inset-0 w-full h-full" preserveAspectRatio="none" aria-hidden="true">
              <polygon points="0,95 25,65 25,95 0,125" style={{ fill: 'var(--theme-p-bright)' }} opacity="0.88" />
              <polygon points="0,140 22,115 22,135 0,160" style={{ fill: 'var(--theme-s-start)' }} opacity="0.92" />
              <polygon points="0,660 25,700 25,730 0,690" style={{ fill: 'var(--theme-s-end)' }} opacity="0.88" />
              <polygon points="0,720 22,750 22,780 0,750" style={{ fill: 'var(--theme-p-start)' }} opacity="0.8" />
              <polygon points="794,95 769,65 769,95 794,125" style={{ fill: 'var(--theme-s-start)' }} opacity="0.92" />
              <polygon points="794,140 772,115 772,135 794,160" style={{ fill: 'var(--theme-p-bright)' }} opacity="0.88" />
              <polygon points="794,660 769,700 769,730 794,690" style={{ fill: 'var(--theme-p-start)' }} opacity="0.8" />
              <polygon points="794,720 772,750 772,780 794,750" style={{ fill: 'var(--theme-s-end)' }} opacity="0.88" />
            </svg>
            <DotMatrixSVG color="var(--theme-p-start)" cols={3} rows={8} className="absolute top-[82mm] left-[1.6mm] w-[5mm] opacity-40" />
            <DotMatrixSVG color="var(--theme-p-start)" cols={3} rows={8} className="absolute top-[82mm] right-[1.6mm] w-[5mm] opacity-40" />
          </div>

          <div className="absolute bottom-0 inset-x-0 h-[24mm] overflow-hidden pointer-events-none">
            <img
              src={IMAGE_ASSETS.portrait}
              alt="خلفية سفلية لشبكة التقويم"
              referrerPolicy="no-referrer"
              className="absolute bottom-0 inset-x-0 w-full h-[297mm] object-cover object-bottom"
            />
            <div
              className="absolute top-0"
              style={{
                left: '23%',
                right: '23%',
                height: '9.5mm',
                background: 'linear-gradient(180deg, #ffffff 0%, #ffffff 68%, rgba(255,255,255,0) 100%)',
              }}
            />
            <div
              className="absolute top-0 inset-x-0 h-[2.5mm]"
              style={{ background: 'linear-gradient(180deg, #ffffff 0%, rgba(255,255,255,0) 100%)' }}
            />
          </div>
        </>
      ) : (
        <VectorCornerRibbons variant="portrait" />
      )}

      {/* ==================== MAIN CONTENT (symmetric 10mm left/right margins) ==================== */}
      <div className="relative z-10 flex flex-col h-full px-[10mm] pt-[5.5mm] pb-[21.8mm]">
        {/* Header Title Banner + Page Counter */}
        <div className="h-[17.5mm] flex items-center justify-center relative shrink-0">
          <div className="flex items-center justify-center gap-1.5">
            <LaurelWreathSVG side="right" className="w-[8.2mm] h-[14mm] shrink-0" />
            <div className="banner-navy-3d rounded-full px-[8.5mm] py-[1.8mm] border" style={{ borderColor: 'var(--theme-p-rim)' }}>
              <h1 className="font-display font-black text-[17.5pt] text-white leading-none whitespace-nowrap">
                {sheetTitle}
              </h1>
            </div>
            <LaurelWreathSVG side="left" className="w-[8.2mm] h-[14mm] shrink-0" />
          </div>
          <div
            className="absolute left-0 top-[0.8mm] font-display font-black text-[8.4pt] rounded-full px-[2.8mm] py-[0.6mm] border-[1.5px] tabular-nums shadow-xs"
            dir="ltr"
            style={{
              backgroundColor: 'var(--theme-p-soft)',
              color: 'var(--theme-p-ink)',
              borderColor: 'var(--theme-p-border)',
            }}
          >
            {record.pageCounter || '1 / 1'}
          </div>
        </div>

        {/* Info Pills Row: Domain | Level/Group | Season */}
        <div className="h-[10mm] flex items-center justify-between gap-[2.8mm] shrink-0 mt-[1mm]">
          {/* Domain Pill */}
          <div
            className="flex-[1.35] min-w-0 flex items-center bg-white border-[1.8px] rounded-full pr-[1.5mm] pl-[3mm] py-[1mm] shadow-xs h-full"
            style={{ borderColor: 'var(--theme-p-border)' }}
          >
            <div
              className="w-[7.8mm] h-[7.8mm] rounded-full flex items-center justify-center shrink-0 ml-1.5"
              style={{ background: 'var(--theme-p-grad-deep)' }}
            >
              <svg viewBox="0 0 24 24" className="w-4 h-4" fill="#ffffff">
                <path d="M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z" />
              </svg>
            </div>
            <span className="font-display font-extrabold text-[8.8pt] whitespace-nowrap shrink-0 ml-1" style={{ color: 'var(--theme-p-ink)' }}>
              الميدان:
            </span>
            <span className="font-display font-bold text-[8.3pt] text-[#0b1933] truncate">
              {domain.title.replace(/^الميدان\s+[^:]+:\s*/, '')}
            </span>
          </div>

          {/* Level & Group Pill */}
          <div
            className="flex-[1.25] min-w-0 flex items-center bg-white border-[1.8px] rounded-full pr-[1.5mm] pl-[3mm] py-[1mm] shadow-xs h-full"
            style={{ borderColor: 'var(--theme-p-border)' }}
          >
            <div
              className="w-[7.8mm] h-[7.8mm] rounded-full flex items-center justify-center shrink-0 ml-1.5"
              style={{ background: 'var(--theme-p-grad-deep)' }}
            >
              <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="#ffffff" strokeWidth="2">
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
              </svg>
            </div>
            <span className="font-display font-extrabold text-[8.8pt] whitespace-nowrap shrink-0 ml-1" style={{ color: 'var(--theme-p-ink)' }}>
              الفوج:
            </span>
            <span className="font-display font-bold text-[8.3pt] text-[#0b1933] truncate">
              {group.name || levelDisplay}
            </span>
          </div>

          {/* Season Year Pill */}
          <div
            className="w-[46mm] shrink-0 flex items-center bg-white border-[1.8px] rounded-full px-[1.5mm] py-[1mm] shadow-xs h-full"
            style={{ borderColor: 'var(--theme-p-border)' }}
          >
            <div
              className="w-[7.8mm] h-[7.8mm] rounded-full flex items-center justify-center shrink-0 ml-1.5"
              style={{ background: 'var(--theme-s-grad)' }}
            >
              <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="#ffffff" strokeWidth="2">
                <rect x="3" y="5" width="18" height="16" rx="2" />
                <path d="M16 3v4M8 3v4M3 10h18" />
              </svg>
            </div>
            <div className="flex flex-col items-center justify-center leading-[1.22] flex-1">
              <span className="font-display font-bold text-[7pt] whitespace-nowrap" style={{ color: 'var(--theme-p-ink)' }}>
                السنة الدراسية:
              </span>
              <span className="font-display font-black text-[8.8pt] tabular-nums" dir="ltr" style={{ color: 'var(--theme-p-end)' }}>
                {seasonYear}
              </span>
            </div>
          </div>
        </div>

        {/* Final Competency Row (الكفاءة الختامية الرسمية للمستوى والميدان) */}
        <div className="h-[9.8mm] flex items-center gap-2 shrink-0 mt-[1.4mm]">
          <div className="h-full px-[3.6mm] rounded-full banner-navy-3d flex items-center gap-1.5 shrink-0">
            <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 text-white shrink-0" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="9" />
              <circle cx="12" cy="12" r="5" />
              <circle cx="12" cy="12" r="1.5" fill="currentColor" />
            </svg>
            <span className="font-display font-extrabold text-[8.4pt] text-white whitespace-nowrap">
              الكفاءة الختامية
            </span>
          </div>
          <div
            className="flex-1 h-full bg-white border-[1.6px] rounded-full px-3 flex items-center overflow-hidden"
            style={{ borderColor: 'var(--theme-p-border)' }}
          >
            {!isPrintClone && onUpdateLevelFinalCompetency ? (
              <input
                type="text"
                value={finalCompetencyText}
                onChange={(e) =>
                  onUpdateLevelFinalCompetency(levelIdx, domain.id, e.target.value)
                }
                placeholder="الكفاءة الختامية الخاصة بهذا المستوى وهذا الميدان"
                className="w-full bg-transparent outline-none font-sans font-bold text-[8.1pt] text-[#0f172a] placeholder:text-slate-400"
              />
            ) : (
              <span className="font-sans font-bold text-[8.1pt] text-[#0f172a] leading-tight line-clamp-2">
                {finalCompetencyText}
              </span>
            )}
          </div>
        </div>

        {/* Crisp Exact-mm Assessment Grid (CSS Grid + Exact SVG Vector Lines) */}
        <div className="mt-[1.8mm] shrink-0" style={{ height: `${tableTotalHeightMm}mm` }}>
          <div
            className="w-full h-full bg-white overflow-hidden box-border"
            style={{
              border: `${outerBorderMm}mm solid ${groupDividerColor}`,
              borderRadius: '8px',
            }}
          >
            <div className="relative w-full h-full flex flex-col" dir="rtl">
              {/* Header CSS Grid (3 exact mm rows) */}
              <div
                className="grid shrink-0 w-full"
                style={{
                  gridTemplateColumns,
                  gridTemplateRows: `${theadRow1Mm}mm ${theadRow2Mm}mm ${theadRow3Mm}mm`,
                  height: `${theadTotalMm}mm`,
                }}
              >
                {/* الرقم (col 1, rows 1..3) */}
                <div
                  className="font-display font-extrabold text-[7.2pt] flex items-center justify-center overflow-hidden"
                  style={{
                    gridColumn: '1 / 2',
                    gridRow: '1 / 4',
                    backgroundColor: 'var(--theme-p-soft)',
                    color: 'var(--theme-p-ink)',
                  }}
                >
                  <span
                    style={{
                      writingMode: 'vertical-rl',
                      transform: 'rotate(180deg)',
                      display: 'inline-block',
                      lineHeight: 1.1,
                      textAlign: 'center',
                    }}
                  >
                    الرقم
                  </span>
                </div>

                {/* اللقب والاسم (col 2, rows 1..3) */}
                <div
                  className="font-display font-black text-[10pt] flex items-center justify-center px-1 whitespace-nowrap"
                  style={{
                    gridColumn: '2 / 3',
                    gridRow: '1 / 4',
                    backgroundColor: 'var(--theme-p-soft)',
                    color: 'var(--theme-p-ink)',
                  }}
                >
                  اللقب والاسم
                </div>

                {/* Criteria & optional Mastery Headers */}
                {criteriaHeaders.map((ch, hIdx) => {
                  const startCol = 3 + hIdx * 4;
                  const endCol = startCol + 4;
                  return ch.isMastery ? (
                    <div
                      key={ch.key}
                      className="font-display font-black text-[7.6pt] flex flex-col items-center justify-center gap-1 px-1 leading-[1.3] text-center"
                      style={{
                        gridColumn: `${startCol} / ${endCol}`,
                        gridRow: '1 / 3',
                        backgroundColor: ch.headBg,
                        color: ch.headText,
                      }}
                    >
                      <span
                        className="inline-flex px-2 py-0.5 rounded-full text-[5.8pt] font-extrabold leading-none"
                        style={{ backgroundColor: ch.badgeBg, color: ch.headText }}
                      >
                        الحكم النهائي
                      </span>
                      <span>{ch.label}</span>
                    </div>
                  ) : (
                    <React.Fragment key={ch.key}>
                      {/* Criterion Title (row 1) */}
                      <div
                        className="flex flex-col items-center justify-center gap-[0.6mm] px-1 py-0.5 overflow-hidden relative"
                        style={{
                          gridColumn: `${startCol} / ${endCol}`,
                          gridRow: '1 / 2',
                          backgroundColor: ch.headBg,
                          color: ch.headText,
                        }}
                        onClick={() => {
                          if (!isPrintClone && onUpdateLevelCriterion && ch.num) {
                            setEditingHeaderKey(`name-${ch.num}`);
                          }
                        }}
                      >
                        <span
                          className="inline-flex items-center rounded-full px-1.5 py-[0.25mm] text-[5.7pt] font-black leading-none whitespace-nowrap"
                          style={{ backgroundColor: ch.badgeBg, color: ch.headText }}
                        >
                          المعيار {ch.num}
                        </span>
                        {!isPrintClone &&
                        onUpdateLevelCriterion &&
                        ch.num &&
                        editingHeaderKey === `name-${ch.num}` ? (
                          <textarea
                            autoFocus
                            rows={3}
                            value={ch.label}
                            onBlur={() => setEditingHeaderKey(null)}
                            onChange={(e) =>
                              onUpdateLevelCriterion(levelIdx, domain.id, ch.num!, {
                                name: e.target.value,
                              })
                            }
                            aria-label={`اسم المعيار ${ch.num}`}
                            className="w-full bg-white/90 outline-none ring-1 ring-[#0f72e0]/50 rounded font-display font-extrabold text-[5.9pt] leading-[1.18] text-[#0f172a] text-center resize-none overflow-hidden px-0.5"
                          />
                        ) : (
                          <div className="font-display font-extrabold text-[6pt] leading-[1.18] text-center flex items-center justify-center cursor-text px-0.5">
                            {ch.label}
                          </div>
                        )}
                      </div>

                      {/* Criterion Indicator (row 2) */}
                      <div
                        className="font-sans font-bold text-[#1e293b] flex items-center justify-center px-1.5 py-0.5 overflow-hidden relative"
                        style={{
                          gridColumn: `${startCol} / ${endCol}`,
                          gridRow: '2 / 3',
                          backgroundColor: ch.softBg,
                        }}
                        onClick={() => {
                          if (!isPrintClone && onUpdateLevelCriterion && ch.num) {
                            setEditingHeaderKey(`ind-${ch.num}`);
                          }
                        }}
                      >
                        {!isPrintClone &&
                        onUpdateLevelCriterion &&
                        ch.num &&
                        editingHeaderKey === `ind-${ch.num}` ? (
                          <textarea
                            autoFocus
                            rows={4}
                            value={ch.indicator || ''}
                            onBlur={() => setEditingHeaderKey(null)}
                            onChange={(e) =>
                              onUpdateLevelCriterion(levelIdx, domain.id, ch.num!, {
                                indicators: e.target.value,
                              })
                            }
                            placeholder={`مؤشر المعيار ${ch.num}`}
                            aria-label={`مؤشر المعيار ${ch.num}`}
                            className="w-full h-full bg-white outline-none ring-1 ring-[#0f72e0]/50 rounded font-sans font-bold text-[5.9pt] leading-[1.24] text-[#0f172a] text-center resize-none overflow-hidden px-0.5"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center font-sans font-semibold text-[6pt] leading-[1.26] text-center cursor-text text-[#1e293b]">
                            {ch.indicator}
                          </div>
                        )}
                      </div>
                    </React.Fragment>
                  );
                })}

                {/* الملاحظات (last col, rows 1..3) */}
                <div
                  className="font-display font-black text-[8.4pt] flex items-center justify-center px-0.5 whitespace-nowrap"
                  style={{
                    gridColumn: `${3 + criteriaHeaders.length * 4} / ${4 + criteriaHeaders.length * 4}`,
                    gridRow: '1 / 4',
                    backgroundColor: 'var(--theme-p-soft)',
                    color: 'var(--theme-p-ink)',
                  }}
                >
                  الملاحظات
                </div>

                {/* Row 3: أ | ب | ج | د sub-columns */}
                {criteriaHeaders.flatMap((ch, hIdx) =>
                  ASSESSMENT_LEVELS.map((lv, lIdx) => {
                    const colIdx = 3 + hIdx * 4 + lIdx;
                    return (
                      <div
                        key={`${ch.key}-${lv.code}`}
                        className="bg-white font-display font-black text-[7.4pt] flex items-center justify-center leading-none"
                        style={{
                          gridColumn: `${colIdx} / ${colIdx + 1}`,
                          gridRow: '3 / 4',
                          color: lv.color,
                        }}
                      >
                        {lv.code}
                      </div>
                    );
                  })
                )}
              </div>

              {/* Body CSS Grid (exact rowCount equal rows) */}
              <div
                className="grid w-full flex-1 min-h-0"
                style={{
                  gridTemplateColumns,
                  gridTemplateRows: `repeat(${rowCount}, 1fr)`,
                  height: `${tbodyHeightMm}mm`,
                }}
              >
                {rows.map((student, rIdx) => {
                  const displayNum = String(rIdx + 1).padStart(2, '0');
                  const isEvenRow = rIdx % 2 === 1;
                  const noteVal = student ? record.notes[student.id] || '' : '';

                  return (
                    <React.Fragment key={student?.id || `arow-${rIdx}`}>
                      <div
                        className="font-display font-extrabold flex items-center justify-center tabular-nums leading-none overflow-hidden"
                        style={{
                          fontSize: `${numFontPt}pt`,
                          color: 'var(--theme-p-ink)',
                          backgroundColor: isEvenRow ? 'var(--theme-p-zebra)' : '#ffffff',
                        }}
                      >
                        {displayNum}
                      </div>
                      <div
                        className="flex items-center px-1.5 overflow-hidden"
                        style={{
                          backgroundColor: isEvenRow ? 'var(--theme-p-zebra)' : '#ffffff',
                        }}
                      >
                        <span
                          className="block w-full truncate font-sans font-bold text-[#0f172a] leading-none"
                          style={{ fontSize: `${nameFontPt}pt` }}
                        >
                          {student?.name || ''}
                        </span>
                      </div>

                      {criteriaHeaders.flatMap((ch) => {
                        const slotKey = student ? `${student.id}__${ch.key}` : '';
                        const selectedLevel =
                          showMarks && student ? record.marks[slotKey] || null : null;

                        return ASSESSMENT_LEVELS.map((lv) => {
                          const isChecked = selectedLevel === lv.code;
                          const styleCfg = LEVEL_COLORS[lv.code];

                          return (
                            <div
                              key={`${rIdx}-${ch.key}-${lv.code}`}
                              onClick={
                                !isPrintClone && student && onToggleCell
                                  ? () => onToggleCell(student.id, slotKey, lv.code)
                                  : undefined
                              }
                              title={
                                !isPrintClone && student
                                  ? `${student.name} — ${ch.label}: ${lv.code} (${lv.label})`
                                  : undefined
                              }
                              className={`flex items-center justify-center font-display font-black leading-none overflow-hidden ${
                                !isPrintClone && student && onToggleCell
                                  ? 'cursor-pointer hover:bg-sky-200/60 transition-colors'
                                  : ''
                              }`}
                              style={{
                                fontSize: `${markFontPt}pt`,
                                color: isChecked ? styleCfg.color : undefined,
                                backgroundColor: isChecked
                                  ? styleCfg.bg
                                  : isEvenRow
                                    ? 'var(--theme-p-zebra-soft)'
                                    : '#ffffff',
                              }}
                            >
                              {isChecked ? '✓' : ''}
                            </div>
                          );
                        });
                      })}

                      <div
                        className="relative flex items-center overflow-hidden"
                        style={{
                          backgroundColor: isEvenRow ? 'var(--theme-p-zebra-soft)' : '#ffffff',
                        }}
                      >
                        {!isPrintClone && student && onUpdateNote ? (
                          <input
                            type="text"
                            value={noteVal}
                            onChange={(e) => onUpdateNote(student.id, e.target.value)}
                            placeholder="ملاحظة"
                            aria-label={`ملاحظة التلميذ رقم ${displayNum}`}
                            className="w-full h-full bg-transparent outline-none focus:bg-amber-50/70 font-sans font-semibold text-[#0f172a] placeholder:text-slate-300 leading-none px-1 border-0 m-0 truncate"
                            style={{ fontSize: `${Math.max(6.2, nameFontPt - 0.8)}pt` }}
                          />
                        ) : (
                          <span
                            className="block w-full truncate font-sans font-semibold text-[#0f172a] leading-none px-1"
                            style={{ fontSize: `${Math.max(6.2, nameFontPt - 0.8)}pt` }}
                          >
                            {showMarks ? noteVal : ''}
                          </span>
                        )}
                      </div>
                    </React.Fragment>
                  );
                })}
              </div>

              {/* True PDF Vector Grid Overlay — zero missing lines at any zoom or DPI */}
              <SvgTableGridOverlay
                widthMm={innerWidthMm}
                heightMm={innerHeightMm}
                lines={gridLines}
              />
            </div>
          </div>
        </div>

        {/* Grading Key Bar (مفتاح التقدير) */}
        <div
          className="h-[7.6mm] mt-[1.8mm] flex items-center bg-white border-[1.8px] rounded-full overflow-hidden shrink-0 shadow-xs"
          style={{ borderColor: 'var(--theme-p-border)' }}
        >
          <div className="h-full px-[3.6mm] banner-navy-3d flex items-center gap-1.5 shrink-0">
            <span className="font-display font-black text-[8.4pt] text-white whitespace-nowrap">
              مفتاح التقدير:
            </span>
          </div>
          <div className="flex-1 flex items-center justify-around px-2">
            {ASSESSMENT_LEVELS.map((lv, idx) => (
              <React.Fragment key={lv.code}>
                <span className="font-display font-extrabold text-[8pt] whitespace-nowrap" style={{ color: lv.color }}>
                  {lv.code} = {lv.label}
                </span>
                {idx < ASSESSMENT_LEVELS.length - 1 && (
                  <span className="h-3.5 w-[1.2px] bg-slate-300" aria-hidden="true" />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Footer Signatures cleanly anchored right above bottom sports artwork */}
        <div className="h-[11.4mm] flex items-center justify-center shrink-0 mt-[1.4mm]">
          {meta.showSignatures && (
            <>
              <div className="w-[46mm] flex flex-col items-center justify-center">
                <span className="font-display font-extrabold text-[10pt] leading-tight" style={{ color: 'var(--theme-p-ink)' }}>
                  {meta.directorLabel}
                </span>
                {meta.directorName ? (
                  <span className="font-sans font-bold text-[8.4pt] text-[#0f172a] leading-tight mt-0.5">
                    {meta.directorName}
                  </span>
                ) : (
                  <div className="w-[38mm] border-b-[1.8px] border-dotted mt-[2mm]" style={{ borderColor: 'var(--theme-p-ink)' }} />
                )}
              </div>
              <div className="h-[7.5mm] w-[1.6px] mx-[4mm]" style={{ backgroundColor: 'var(--theme-p-border)' }} />
              <div className="w-[46mm] flex flex-col items-center justify-center">
                <span className="font-display font-extrabold text-[10pt] leading-tight" style={{ color: 'var(--theme-p-ink)' }}>
                  {meta.inspectorLabel}
                </span>
                {meta.inspectorName ? (
                  <span className="font-sans font-bold text-[8.4pt] text-[#0f172a] leading-tight mt-0.5">
                    {meta.inspectorName}
                  </span>
                ) : (
                  <div className="w-[38mm] border-b-[1.8px] border-dotted mt-[2mm]" style={{ borderColor: 'var(--theme-p-ink)' }} />
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
