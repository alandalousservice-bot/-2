import React from 'react';
import { getAnnualPlanDomain } from '../data/annualPlans';
import { BASE_BEHAVIORS, CURRICULUM_FIELDS } from '../data/continuousCurriculum';
import {
  ASSESSMENT_LEVELS,
  formatContinuousScore,
  IMAGE_ASSETS,
  inferLevelIndexFromGroupName,
  isFirstYearGroup,
  parseContinuousScore,
} from '../defaults';
import {
  AssessmentLevel,
  ContinuousEvaluationSettings,
  ContinuousSheetRecord,
  ContinuousStudentScores,
  CoverInfo,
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

interface ContinuousEvaluationSheetProps {
  group: GroupData;
  cover: CoverInfo;
  meta: GridHeaderFooter;
  settings: ContinuousEvaluationSettings;
  record: ContinuousSheetRecord;
  themeStyle: ThemeStyle;
  showMarks: boolean;
  boldBorders: boolean;
  isPrintClone?: boolean;
  onUpdateScore?: (
    studentId: string,
    section: 'behaviors' | 'skills',
    index: number,
    value: string
  ) => void;
  onQuickFillColumn?: (
    section: 'behaviors' | 'skills',
    index: number,
    value: string
  ) => void;
  onUpdateNote?: (studentId: string, note: string) => void;
}

const DEFAULT_BEH_MAX: [number, number, number, number] = [1, 1, 1, 1];
const DEFAULT_GRP_MAX: [number, number, number, number] = [1.5, 1.5, 1.5, 1.5];

const OBS_CYCLE: string[] = ['', 'أ', 'ب', 'ج', 'د'];
const OBS_STYLE: Record<AssessmentLevel, { color: string; bg: string }> = {
  أ: { color: '#15803d', bg: 'rgba(34, 197, 94, 0.16)' },
  ب: { color: '#0369a1', bg: 'rgba(14, 165, 233, 0.16)' },
  ج: { color: '#c2410c', bg: 'rgba(249, 115, 22, 0.16)' },
  د: { color: '#b91c1c', bg: 'rgba(239, 68, 68, 0.16)' },
};

function stripPointsFromLabel(text: string): string {
  return text.replace(/\s*\([^)]*ن(?:قطة|قاط)?\s*\)\s*/g, ' ').replace(/\s+/g, ' ').trim();
}

function nextObservationValue(current: string): string {
  const clean = current.trim();
  const idx = OBS_CYCLE.indexOf(clean);
  if (idx === -1) return 'أ';
  return OBS_CYCLE[(idx + 1) % OBS_CYCLE.length];
}

export function ContinuousEvaluationSheet({
  group,
  cover,
  meta,
  settings,
  record,
  themeStyle,
  showMarks,
  boldBorders,
  isPrintClone = false,
  onUpdateScore,
  onQuickFillColumn,
  onUpdateNote,
}: ContinuousEvaluationSheetProps) {
  const isHybrid = themeStyle === 'photo-hybrid';
  const isObservationMode = isFirstYearGroup(group.name);

  // Auto-select official Algerian PE annual plan criteria & indicators matching the group's grade level & active field
  const field = CURRICULUM_FIELDS[settings.activeFieldId] || CURRICULUM_FIELDS[0];
  const levelIdx = inferLevelIndexFromGroupName(group.name);
  const levelDef = field.levels[levelIdx] || field.levels[0];
  const officialDomain = getAnnualPlanDomain(levelIdx, settings.activeFieldId);

  const behaviorHeaders: [string, string, string, string] = [
    BASE_BEHAVIORS[0],
    levelDef.secondBehavior,
    BASE_BEHAVIORS[2],
    BASE_BEHAVIORS[3],
  ];

  const obsBehaviorHeaders: [string, string, string, string] = [
    stripPointsFromLabel(behaviorHeaders[0]),
    stripPointsFromLabel(behaviorHeaders[1]),
    stripPointsFromLabel(behaviorHeaders[2]),
    stripPointsFromLabel(behaviorHeaders[3]),
  ];

  const sheetTitle = isObservationMode
    ? 'شبكة الملاحظة والتقويم المستمر'
    : settings.title;

  const behSectionTitle = isObservationMode
    ? stripPointsFromLabel(settings.behaviorSectionTitle)
    : settings.behaviorSectionTitle;
  const skillsSectionTitle = isObservationMode
    ? stripPointsFromLabel(settings.skillsSectionTitle)
    : settings.skillsSectionTitle;

  const behMax = record.behaviorMaxPoints || DEFAULT_BEH_MAX;
  const grpMax = record.groupMaxPoints || DEFAULT_GRP_MAX;
  const behMaxSum = behMax.reduce((s, v) => s + v, 0);
  const grpMaxSum = grpMax.reduce((s, v) => s + v, 0);
  const grandMax = behMaxSum + grpMaxSum;

  // Exact sequential student rows (01..rowCount) matching the group's exact count
  const rowCount = Math.min(45, Math.max(1, group.rowCount));
  const rows = Array.from({ length: rowCount }, (_, i) => group.students[i] || null);

  // Exact balanced mm geometry for 297mm A4 Portrait:
  // - Numeric (2AP–5AP): 5.5 + 18.5 + 11.4 + (1.8 + 225) + 13.0 + 21.8 = 297.0mm
  // - Observation (1AP): 5.5 + 18.5 + 11.4 + (1.8 + 216) + (1.8 + 7.2) + 13.0 + 21.8 = 297.0mm
  const outerWidthMm = 190;
  const outerBorderMm = 0.65;
  const tableTotalHeightMm = isObservationMode ? 216 : 225;
  const innerWidthMm = outerWidthMm - outerBorderMm * 2;
  const innerHeightMm = tableTotalHeightMm - outerBorderMm * 2;
  const h1Mm = 7.8;
  const h2Mm = 15;
  const h3Mm = 28;
  const h4Mm = 5;
  const theadTotalMm = h1Mm + h2Mm + h3Mm + h4Mm;
  const tbodyHeightMm = innerHeightMm - theadTotalMm;
  const rowHeightMm = tbodyHeightMm / rowCount;

  const nameFontPt =
    rowCount <= 22 ? 9.6 : rowCount <= 28 ? 8.9 : rowCount <= 34 ? 8.1 : rowCount <= 37 ? 7.4 : 6.9;
  const numFontPt = rowCount <= 24 ? 8.9 : rowCount <= 32 ? 8.1 : rowCount <= 37 ? 7.4 : 6.9;
  const scoreFontPt = rowCount <= 26 ? 8.7 : rowCount <= 34 ? 7.9 : 7.1;

  const cellBorderColor = boldBorders ? 'var(--theme-p-border-bold)' : 'var(--theme-p-border-soft)';
  const groupDividerColor = boldBorders ? 'var(--theme-p-border-bold)' : 'var(--theme-p-border)';
  const lineW = boldBorders ? 0.36 : 0.26;
  const divW = boldBorders ? 0.55 : 0.46;

  const obsColsPct = [3.8, 21.2, 4.6, 4.6, 4.6, 4.6, 9.4, 9.4, 9.4, 9.4, 19.0];
  const numColsPct = [4.2, 21.6, 4.9, 4.9, 4.9, 4.9, 5.4, 9.3, 9.3, 9.3, 9.3, 5.4, 6.6];
  const activeColsPct = isObservationMode ? obsColsPct : numColsPct;
  const gridTemplateColumns = activeColsPct.map((p) => `${p}%`).join(' ');

  const gridLines: GridLineSegment[] = (() => {
    const lines: GridLineSegment[] = [];
    const xb = computeRtlColumnBoundsMm(activeColsPct, innerWidthMm);
    const y1 = h1Mm;
    const y2 = h1Mm + h2Mm;
    const y3 = h1Mm + h2Mm + h3Mm;
    const y4 = theadTotalMm;

    if (isObservationMode) {
      // Vertical lines (11 cols: xb[0]=right edge .. xb[11]=left edge)
      lines.push({ x1: xb[1], y1: 0, x2: xb[1], y2: innerHeightMm, color: groupDividerColor, widthMm: divW });
      lines.push({ x1: xb[2], y1: 0, x2: xb[2], y2: innerHeightMm, color: groupDividerColor, widthMm: divW });
      for (const idx of [3, 4, 5]) {
        lines.push({ x1: xb[idx], y1: y1, x2: xb[idx], y2: innerHeightMm, color: cellBorderColor, widthMm: lineW });
      }
      lines.push({ x1: xb[6], y1: 0, x2: xb[6], y2: innerHeightMm, color: groupDividerColor, widthMm: divW });
      for (const idx of [7, 8, 9]) {
        lines.push({ x1: xb[idx], y1: y1, x2: xb[idx], y2: innerHeightMm, color: cellBorderColor, widthMm: lineW });
      }
      lines.push({ x1: xb[10], y1: 0, x2: xb[10], y2: innerHeightMm, color: groupDividerColor, widthMm: divW });

      // Horizontal lines
      lines.push({ x1: xb[10], y1: y1, x2: xb[2], y2: y1, color: cellBorderColor, widthMm: lineW });
      lines.push({ x1: xb[10], y1: y2, x2: xb[6], y2: y2, color: cellBorderColor, widthMm: lineW });
      lines.push({ x1: 0, y1: y3, x2: innerWidthMm, y2: y3, color: groupDividerColor, widthMm: divW });
      lines.push({ x1: 0, y1: y4, x2: innerWidthMm, y2: y4, color: groupDividerColor, widthMm: divW });
    } else {
      // Vertical lines (13 cols: xb[0]=right edge .. xb[13]=left edge)
      lines.push({ x1: xb[1], y1: 0, x2: xb[1], y2: innerHeightMm, color: groupDividerColor, widthMm: divW });
      lines.push({ x1: xb[2], y1: 0, x2: xb[2], y2: innerHeightMm, color: groupDividerColor, widthMm: divW });
      for (const idx of [3, 4, 5, 6]) {
        lines.push({ x1: xb[idx], y1: y1, x2: xb[idx], y2: innerHeightMm, color: cellBorderColor, widthMm: lineW });
      }
      lines.push({ x1: xb[7], y1: 0, x2: xb[7], y2: innerHeightMm, color: groupDividerColor, widthMm: divW });
      for (const idx of [8, 9, 10, 11]) {
        lines.push({ x1: xb[idx], y1: y1, x2: xb[idx], y2: innerHeightMm, color: cellBorderColor, widthMm: lineW });
      }
      lines.push({ x1: xb[12], y1: 0, x2: xb[12], y2: innerHeightMm, color: groupDividerColor, widthMm: divW });

      // Horizontal lines
      lines.push({ x1: xb[12], y1: y1, x2: xb[2], y2: y1, color: cellBorderColor, widthMm: lineW });
      lines.push({ x1: xb[11], y1: y2, x2: xb[7], y2: y2, color: cellBorderColor, widthMm: lineW });
      lines.push({ x1: 0, y1: y3, x2: innerWidthMm, y2: y3, color: groupDividerColor, widthMm: divW });
      lines.push({ x1: 0, y1: y4, x2: innerWidthMm, y2: y4, color: groupDividerColor, widthMm: divW });
    }

    for (let r = 0; r < rowCount - 1; r++) {
      const y = y4 + (r + 1) * rowHeightMm;
      lines.push({ x1: 0, y1: y, x2: innerWidthMm, y2: y, color: cellBorderColor, widthMm: lineW });
    }
    return lines;
  })();

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    rIdx: number,
    cIdx: number
  ) => {
    let nr = rIdx;
    let nc = cIdx;
    if (e.key === 'ArrowDown' || e.key === 'Enter') nr = rIdx + 1;
    else if (e.key === 'ArrowUp') nr = rIdx - 1;
    else if (e.key === 'ArrowLeft') nc = cIdx + 1;
    else if (e.key === 'ArrowRight') nc = cIdx - 1;
    else return;

    const target = document.querySelector<HTMLInputElement>(
      `input[data-ce="${group.id}-${nr}-${nc}"]`
    );
    if (target) {
      e.preventDefault();
      target.focus();
      target.select();
    }
  };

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
              alt="خلفية علوية لشبكة التقويم المستمر"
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
              alt="خلفية سفلية لشبكة التقويم المستمر"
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
        {/* Header Title Banner */}
        <div className="h-[18.5mm] flex flex-col items-center justify-center shrink-0">
          <div className="flex items-center justify-center gap-1.5">
            <LaurelWreathSVG side="right" className="w-[8.4mm] h-[14.2mm] shrink-0" />
            <div className="flex flex-col items-center">
              <div className="banner-navy-3d rounded-full px-[8.5mm] py-[1.8mm] border" style={{ borderColor: 'var(--theme-p-rim)' }}>
                <h1 className="font-display font-black text-[17.5pt] text-white leading-none whitespace-nowrap">
                  {sheetTitle}
                </h1>
              </div>
              <p className="font-display font-extrabold text-[8.4pt] mt-[0.6mm] leading-none whitespace-nowrap" style={{ color: 'var(--theme-p-ink)' }}>
                {cover.schoolName} {cover.teacherName ? `· الأستاذ: ${cover.teacherName}` : ''}
              </p>
            </div>
            <LaurelWreathSVG side="left" className="w-[8.4mm] h-[14.2mm] shrink-0" />
          </div>
        </div>

        {/* Info Pills Row: Field | Group/Level | Season */}
        <div className="h-[10.4mm] flex items-center justify-between gap-[2.8mm] shrink-0 mt-[1mm]">
          {/* Field Pill */}
          <div
            className="flex-[1.2] min-w-0 flex items-center bg-white border-[1.8px] rounded-full pr-[1.5mm] pl-[3mm] py-[1mm] shadow-xs h-full"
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
            <span className="font-display font-bold text-[8.5pt] text-[#0b1933] truncate">
              {field.name}
            </span>
          </div>

          {/* Group & Level Pill */}
          <div
            className="flex-[1.15] min-w-0 flex items-center bg-white border-[1.8px] rounded-full pr-[1.5mm] pl-[3mm] py-[1mm] shadow-xs h-full"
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
            <span className="font-display font-bold text-[8.5pt] text-[#0b1933] truncate">
              {group.name || levelDef.name}
            </span>
          </div>

          {/* Season Pill */}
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
            <div className="flex flex-col items-center leading-[1.08] flex-1">
              <span className="font-display font-bold text-[7.4pt] whitespace-nowrap" style={{ color: 'var(--theme-p-ink)' }}>
                السنة الدراسية:
              </span>
              <span className="font-display font-black text-[9.2pt] tabular-nums" dir="ltr" style={{ color: 'var(--theme-p-end)' }}>
                {cover.seasonYear}
              </span>
            </div>
          </div>
        </div>

        {/* ==================== CONTINUOUS EVALUATION GRID (CSS Grid + Exact SVG Vector Lines) ==================== */}
        <div className="mt-[1.8mm] shrink-0" style={{ height: `${tableTotalHeightMm}mm` }}>
          <div
            className="w-full h-full bg-white overflow-hidden box-border"
            style={{
              border: `${outerBorderMm}mm solid ${groupDividerColor}`,
              borderRadius: '8px',
            }}
          >
            <div className="relative w-full h-full flex flex-col" dir="rtl">
              {isObservationMode ? (
                <>
                  {/* 1AP Header CSS Grid (4 exact mm rows) */}
                  <div
                    className="grid shrink-0 w-full"
                    style={{
                      gridTemplateColumns,
                      gridTemplateRows: `${h1Mm}mm ${h2Mm}mm ${h3Mm}mm ${h4Mm}mm`,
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

                    {/* الاسم واللقب (col 2, rows 1..3) */}
                    <div
                      className="font-display font-black text-[9.5pt] flex items-center justify-center px-1"
                      style={{
                        gridColumn: '2 / 3',
                        gridRow: '1 / 4',
                        backgroundColor: 'var(--theme-p-soft)',
                        color: 'var(--theme-p-ink)',
                      }}
                    >
                      الاسم واللقب
                    </div>

                    {/* Section 1 Title (cols 3..6, row 1) */}
                    <div
                      className="font-display font-extrabold text-[6.7pt] flex items-center justify-center text-center px-1 leading-tight"
                      style={{
                        gridColumn: '3 / 7',
                        gridRow: '1 / 2',
                        backgroundColor: 'var(--theme-p-soft)',
                        color: 'var(--theme-p-ink)',
                      }}
                    >
                      {behSectionTitle}
                    </div>

                    {/* Section 2 Title (cols 7..10, row 1) */}
                    <div
                      className="font-display font-extrabold text-[7.2pt] flex items-center justify-center text-center px-1 leading-tight"
                      style={{
                        gridColumn: '7 / 11',
                        gridRow: '1 / 2',
                        backgroundColor: 'var(--theme-s-soft)',
                        color: 'var(--theme-s-ink)',
                      }}
                    >
                      {skillsSectionTitle}
                    </div>

                    {/* الملاحظة التربوية (col 11, rows 1..3) */}
                    <div
                      className="font-display font-black text-[8.8pt] flex flex-col items-center justify-center gap-1 px-1.5"
                      style={{
                        gridColumn: '11 / 12',
                        gridRow: '1 / 4',
                        backgroundColor: 'var(--theme-p-soft)',
                        color: 'var(--theme-p-ink)',
                      }}
                    >
                      <span>الملاحظة التربوية</span>
                      <span
                        className="inline-flex px-2 py-[0.35mm] rounded-full text-[5.9pt] font-bold leading-none whitespace-nowrap"
                        style={{
                          backgroundColor: 'var(--theme-p-badge)',
                          color: 'var(--theme-p-ink)',
                        }}
                      >
                        تقدير وصفي
                      </span>
                    </div>

                    {/* 4 Behavior Vertical Headers (cols 3..6, rows 2..3) */}
                    {obsBehaviorHeaders.map((label, bIdx) => (
                      <div
                        key={`obs-beh-${bIdx}`}
                        className="relative group font-display font-bold text-[5.9pt] flex items-center justify-center px-[0.3mm] py-[1.2mm] overflow-hidden"
                        style={{
                          gridColumn: `${3 + bIdx} / ${4 + bIdx}`,
                          gridRow: '2 / 4',
                          backgroundColor: 'var(--theme-p-soft-alt)',
                          color: 'var(--theme-p-ink)',
                        }}
                      >
                        <span
                          style={{
                            writingMode: 'vertical-rl',
                            transform: 'rotate(180deg)',
                            display: 'inline-block',
                            lineHeight: 1.15,
                            maxHeight: `${h2Mm + h3Mm - 3.2}mm`,
                            textAlign: 'center',
                          }}
                        >
                          {label}
                        </span>
                        {!isPrintClone && onQuickFillColumn && (
                          <button
                            type="button"
                            onClick={() => onQuickFillColumn('behaviors', bIdx, 'أ')}
                            className="no-print absolute bottom-0.5 inset-x-0.5 opacity-0 group-hover:opacity-100 text-white text-[5.8pt] py-0.5 rounded font-bold cursor-pointer z-30"
                            style={{ backgroundColor: 'var(--theme-p-border)' }}
                            title="تعبئة العمود بالتقدير (أ)"
                          >
                            أ
                          </button>
                        )}
                      </div>
                    ))}

                    {/* 4 Official 1AP Criterion Titles (cols 7..10, row 2) */}
                    {officialDomain.criteria.map((crit, gIdx) => (
                      <div
                        key={`obs-sk-t-${gIdx}`}
                        className="font-display font-extrabold text-[5.9pt] flex items-center justify-center text-center px-0.5 leading-[1.18] overflow-hidden"
                        style={{
                          gridColumn: `${7 + gIdx} / ${8 + gIdx}`,
                          gridRow: '2 / 3',
                          backgroundColor:
                            gIdx % 2 === 0 ? 'var(--theme-s-soft)' : 'var(--theme-s-soft-alt)',
                          color: 'var(--theme-s-ink)',
                        }}
                      >
                        {crit.name}
                      </div>
                    ))}

                    {/* 4 Official 1AP Indicators (cols 7..10, row 3) */}
                    {officialDomain.criteria.map((crit, gIdx) => (
                      <div
                        key={`obs-sk-i-${gIdx}`}
                        className="relative group font-sans font-semibold text-[5.9pt] text-[#1e293b] flex items-center justify-center text-center px-1 py-0.5 leading-[1.28] overflow-hidden"
                        style={{
                          gridColumn: `${7 + gIdx} / ${8 + gIdx}`,
                          gridRow: '3 / 4',
                          backgroundColor: gIdx % 2 === 0 ? '#fffcf8' : '#fafcff',
                        }}
                      >
                        {crit.indicator}
                        {!isPrintClone && onQuickFillColumn && (
                          <button
                            type="button"
                            onClick={() => onQuickFillColumn('skills', gIdx, 'أ')}
                            className="no-print absolute bottom-0.5 inset-x-1 opacity-0 group-hover:opacity-100 bg-[#ea580c] text-white text-[5.8pt] py-0.5 rounded font-bold cursor-pointer z-30"
                            title="تعبئة المعيار بالتقدير (أ)"
                          >
                            تعبئة (أ)
                          </button>
                        )}
                      </div>
                    ))}

                    {/* Row 4: Observation Scale Bar */}
                    <div
                      style={{
                        gridColumn: '1 / 2',
                        gridRow: '4 / 5',
                        backgroundColor: 'var(--theme-p-badge)',
                      }}
                    />
                    <div
                      className="font-display font-black text-[6.5pt] flex items-center justify-center leading-none"
                      style={{
                        gridColumn: '2 / 3',
                        gridRow: '4 / 5',
                        backgroundColor: 'var(--theme-p-badge)',
                        color: 'var(--theme-p-ink)',
                      }}
                    >
                      طبيعة التقييم
                    </div>
                    {[0, 1, 2, 3].map((bIdx) => (
                      <div
                        key={`obs-bm-${bIdx}`}
                        className="font-display font-bold text-[5.8pt] flex items-center justify-center leading-none whitespace-nowrap"
                        style={{
                          gridColumn: `${3 + bIdx} / ${4 + bIdx}`,
                          gridRow: '4 / 5',
                          backgroundColor: 'var(--theme-p-badge)',
                          color: 'var(--theme-p-ink)',
                        }}
                      >
                        أ-د
                      </div>
                    ))}
                    {[0, 1, 2, 3].map((gIdx) => (
                      <div
                        key={`obs-gm-${gIdx}`}
                        className="font-display font-bold text-[5.9pt] flex items-center justify-center leading-none whitespace-nowrap"
                        style={{
                          gridColumn: `${7 + gIdx} / ${8 + gIdx}`,
                          gridRow: '4 / 5',
                          backgroundColor: 'var(--theme-s-badge)',
                          color: 'var(--theme-s-ink)',
                        }}
                      >
                        أ · ب · ج · د
                      </div>
                    ))}
                    <div
                      className="font-display font-black text-[6pt] flex items-center justify-center leading-none whitespace-nowrap"
                      style={{
                        gridColumn: '11 / 12',
                        gridRow: '4 / 5',
                        backgroundColor: 'var(--theme-p-badge)',
                        color: 'var(--theme-p-end)',
                      }}
                    >
                      ملاحظة وصفية (دون نقطة)
                    </div>
                  </div>

                  {/* 1AP Body CSS Grid (exact rowCount equal rows) */}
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
                      const entry: ContinuousStudentScores =
                        student && record.scores[student.id]
                          ? record.scores[student.id]
                          : { behaviors: ['', '', '', ''], skills: ['', '', '', ''] };
                      const noteVal = student ? record.notes?.[student.id] || '' : '';

                      return (
                        <React.Fragment key={student?.id || `obsrow-${rIdx}`}>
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

                          {entry.behaviors.map((val, bIdx) => {
                            const clean = showMarks ? val.trim() : '';
                            const obsStyle =
                              clean === 'أ' || clean === 'ب' || clean === 'ج' || clean === 'د'
                                ? OBS_STYLE[clean]
                                : null;

                            return (
                              <div
                                key={`ob-${rIdx}-${bIdx}`}
                                onClick={
                                  !isPrintClone && student && onUpdateScore
                                    ? () =>
                                        onUpdateScore(
                                          student.id,
                                          'behaviors',
                                          bIdx,
                                          nextObservationValue(val)
                                        )
                                    : undefined
                                }
                                title={
                                  !isPrintClone && student
                                    ? `${student.name} — انقر لتغيير الملاحظة (أ/ب/ج/د)`
                                    : undefined
                                }
                                className={`flex items-center justify-center font-display font-black leading-none overflow-hidden ${
                                  !isPrintClone && student && onUpdateScore
                                    ? 'cursor-pointer hover:bg-sky-100/70 transition-colors'
                                    : ''
                                }`}
                                style={{
                                  fontSize: `${scoreFontPt}pt`,
                                  color: obsStyle?.color,
                                  backgroundColor:
                                    obsStyle?.bg ||
                                    (isEvenRow ? 'var(--theme-p-zebra-soft)' : '#ffffff'),
                                }}
                              >
                                {clean}
                              </div>
                            );
                          })}

                          {entry.skills.map((val, gIdx) => {
                            const clean = showMarks ? val.trim() : '';
                            const obsStyle =
                              clean === 'أ' || clean === 'ب' || clean === 'ج' || clean === 'د'
                                ? OBS_STYLE[clean]
                                : null;

                            return (
                              <div
                                key={`os-${rIdx}-${gIdx}`}
                                onClick={
                                  !isPrintClone && student && onUpdateScore
                                    ? () =>
                                        onUpdateScore(
                                          student.id,
                                          'skills',
                                          gIdx,
                                          nextObservationValue(val)
                                        )
                                    : undefined
                                }
                                title={
                                  !isPrintClone && student
                                    ? `${student.name} — انقر لتغيير الملاحظة (أ/ب/ج/د)`
                                    : undefined
                                }
                                className={`flex items-center justify-center font-display font-black leading-none overflow-hidden ${
                                  !isPrintClone && student && onUpdateScore
                                    ? 'cursor-pointer hover:bg-orange-100/70 transition-colors'
                                    : ''
                                }`}
                                style={{
                                  fontSize: `${scoreFontPt}pt`,
                                  color: obsStyle?.color,
                                  backgroundColor:
                                    obsStyle?.bg ||
                                    (isEvenRow ? 'var(--theme-p-zebra-soft)' : '#ffffff'),
                                }}
                              >
                                {clean}
                              </div>
                            );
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
                                value={showMarks ? noteVal : ''}
                                onChange={(e) => onUpdateNote(student.id, e.target.value)}
                                placeholder="اكتب ملاحظة وصفية..."
                                aria-label={`ملاحظة التلميذ ${displayNum}`}
                                className="w-full h-full bg-transparent outline-none focus:bg-amber-50/70 font-sans font-semibold text-[#0f172a] placeholder:text-slate-300 leading-none px-1.5 border-0 m-0 truncate"
                                style={{ fontSize: `${Math.max(6.2, nameFontPt - 0.9)}pt` }}
                              />
                            ) : (
                              <span
                                className="block w-full truncate font-sans font-semibold text-[#0f172a] leading-none px-1.5"
                                style={{ fontSize: `${Math.max(6.2, nameFontPt - 0.9)}pt` }}
                              >
                                {showMarks ? noteVal : ''}
                              </span>
                            )}
                          </div>
                        </React.Fragment>
                      );
                    })}
                  </div>
                </>
              ) : (
                <>
                  {/* 2AP–5AP Numeric Header CSS Grid (4 exact mm rows) */}
                  <div
                    className="grid shrink-0 w-full"
                    style={{
                      gridTemplateColumns,
                      gridTemplateRows: `${h1Mm}mm ${h2Mm}mm ${h3Mm}mm ${h4Mm}mm`,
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

                    {/* الاسم واللقب (col 2, rows 1..3) */}
                    <div
                      className="font-display font-black text-[9.5pt] flex items-center justify-center px-1"
                      style={{
                        gridColumn: '2 / 3',
                        gridRow: '1 / 4',
                        backgroundColor: 'var(--theme-p-soft)',
                        color: 'var(--theme-p-ink)',
                      }}
                    >
                      الاسم واللقب
                    </div>

                    {/* Section 1 Title (cols 3..7, row 1) */}
                    <div
                      className="font-display font-extrabold text-[7.1pt] flex items-center justify-center text-center px-1 leading-tight"
                      style={{
                        gridColumn: '3 / 8',
                        gridRow: '1 / 2',
                        backgroundColor: 'var(--theme-p-soft)',
                        color: 'var(--theme-p-ink)',
                      }}
                    >
                      {settings.behaviorSectionTitle}
                    </div>

                    {/* Section 2 Title (cols 8..12, row 1) */}
                    <div
                      className="font-display font-extrabold text-[7.5pt] flex items-center justify-center text-center px-1 leading-tight"
                      style={{
                        gridColumn: '8 / 13',
                        gridRow: '1 / 2',
                        backgroundColor: 'var(--theme-s-soft)',
                        color: 'var(--theme-s-ink)',
                      }}
                    >
                      {settings.skillsSectionTitle}
                    </div>

                    {/* معدل التقويم المستمر (col 13, rows 1..3) */}
                    <div
                      className="font-display font-extrabold text-[7pt] flex items-center justify-center py-[1mm] overflow-hidden"
                      style={{
                        gridColumn: '13 / 14',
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
                          lineHeight: 1.15,
                          maxHeight: `${h1Mm + h2Mm + h3Mm - 3}mm`,
                          textAlign: 'center',
                        }}
                      >
                        {settings.finalAvgLabel}
                      </span>
                    </div>

                    {/* 4 Behavior Vertical Headers (cols 3..6, rows 2..3) */}
                    {behaviorHeaders.map((label, bIdx) => (
                      <div
                        key={`beh-h-${bIdx}`}
                        className="relative group font-display font-bold text-[5.8pt] flex items-center justify-center px-[0.3mm] py-[1.2mm] overflow-hidden"
                        style={{
                          gridColumn: `${3 + bIdx} / ${4 + bIdx}`,
                          gridRow: '2 / 4',
                          backgroundColor: 'var(--theme-p-soft-alt)',
                          color: 'var(--theme-p-ink)',
                        }}
                      >
                        <span
                          style={{
                            writingMode: 'vertical-rl',
                            transform: 'rotate(180deg)',
                            display: 'inline-block',
                            lineHeight: 1.15,
                            maxHeight: `${h2Mm + h3Mm - 3.2}mm`,
                            textAlign: 'center',
                          }}
                        >
                          {label}
                        </span>
                        {!isPrintClone && onQuickFillColumn && (
                          <button
                            type="button"
                            onClick={() =>
                              onQuickFillColumn('behaviors', bIdx, formatContinuousScore(behMax[bIdx]))
                            }
                            className="no-print absolute bottom-0.5 inset-x-0.5 opacity-0 group-hover:opacity-100 text-white text-[5.8pt] py-0.5 rounded font-bold cursor-pointer z-30"
                            style={{ backgroundColor: 'var(--theme-p-border)' }}
                            title="تعبئة العمود بالعلامة الكاملة"
                          >
                            ملء
                          </button>
                        )}
                      </div>
                    ))}

                    {/* Behavior Sum / 04 (col 7, rows 2..3) */}
                    <div
                      className="bg-[#fef3c7] text-[#92400e] font-display font-black text-[6.4pt] flex items-center justify-center py-[1mm] overflow-hidden"
                      style={{
                        gridColumn: '7 / 8',
                        gridRow: '2 / 4',
                      }}
                    >
                      <span
                        style={{
                          writingMode: 'vertical-rl',
                          transform: 'rotate(180deg)',
                          display: 'inline-block',
                          lineHeight: 1.15,
                          maxHeight: `${h2Mm + h3Mm - 3}mm`,
                          textAlign: 'center',
                        }}
                      >
                        {settings.behaviorSumLabel}
                      </span>
                    </div>

                    {/* 4 Official Criterion Titles (cols 8..11, row 2) */}
                    {officialDomain.criteria.map((crit, gIdx) => (
                      <div
                        key={`sk-t-${gIdx}`}
                        className="font-display font-extrabold text-[5.9pt] flex items-center justify-center text-center px-0.5 leading-[1.18] overflow-hidden"
                        style={{
                          gridColumn: `${8 + gIdx} / ${9 + gIdx}`,
                          gridRow: '2 / 3',
                          backgroundColor:
                            gIdx % 2 === 0 ? 'var(--theme-s-soft)' : 'var(--theme-s-soft-alt)',
                          color: 'var(--theme-s-ink)',
                        }}
                      >
                        {crit.name}
                      </div>
                    ))}

                    {/* Skills Sum / 06 (col 12, rows 2..3) */}
                    <div
                      className="bg-[#fef7e0] text-[#92400e] font-display font-black text-[6.4pt] flex items-center justify-center py-[1mm] overflow-hidden"
                      style={{
                        gridColumn: '12 / 13',
                        gridRow: '2 / 4',
                      }}
                    >
                      <span
                        style={{
                          writingMode: 'vertical-rl',
                          transform: 'rotate(180deg)',
                          display: 'inline-block',
                          lineHeight: 1.15,
                          maxHeight: `${h2Mm + h3Mm - 3}mm`,
                          textAlign: 'center',
                        }}
                      >
                        {settings.skillsSumLabel}
                      </span>
                    </div>

                    {/* 4 Official Indicators (cols 8..11, row 3) */}
                    {officialDomain.criteria.map((crit, gIdx) => (
                      <div
                        key={`sk-i-${gIdx}`}
                        className="relative group font-sans font-semibold text-[5.9pt] text-[#1e293b] flex items-center justify-center text-center px-1 py-0.5 leading-[1.28] overflow-hidden"
                        style={{
                          gridColumn: `${8 + gIdx} / ${9 + gIdx}`,
                          gridRow: '3 / 4',
                          backgroundColor: gIdx % 2 === 0 ? '#fffcf8' : '#fafcff',
                        }}
                      >
                        {crit.indicator}
                        {!isPrintClone && onQuickFillColumn && (
                          <button
                            type="button"
                            onClick={() =>
                              onQuickFillColumn('skills', gIdx, formatContinuousScore(grpMax[gIdx]))
                            }
                            className="no-print absolute bottom-0.5 inset-x-1 opacity-0 group-hover:opacity-100 bg-[#ea580c] text-white text-[5.8pt] py-0.5 rounded font-bold cursor-pointer z-30"
                            title="تعبئة المعيار بالعلامة الكاملة"
                          >
                            تعبئة
                          </button>
                        )}
                      </div>
                    ))}

                    {/* Row 4: Max Points Bar */}
                    <div
                      style={{
                        gridColumn: '1 / 2',
                        gridRow: '4 / 5',
                        backgroundColor: 'var(--theme-p-badge)',
                      }}
                    />
                    <div
                      className="font-display font-black text-[6.5pt] flex items-center justify-center leading-none"
                      style={{
                        gridColumn: '2 / 3',
                        gridRow: '4 / 5',
                        backgroundColor: 'var(--theme-p-badge)',
                        color: 'var(--theme-p-ink)',
                      }}
                    >
                      سلم التنقيط
                    </div>
                    {behMax.map((pt, bIdx) => (
                      <div
                        key={`bmax-${bIdx}`}
                        className="font-display font-black text-[7pt] flex items-center justify-center tabular-nums leading-none"
                        style={{
                          gridColumn: `${3 + bIdx} / ${4 + bIdx}`,
                          gridRow: '4 / 5',
                          backgroundColor: 'var(--theme-p-badge)',
                          color: 'var(--theme-p-ink)',
                        }}
                      >
                        {formatContinuousScore(pt)}
                      </div>
                    ))}
                    <div
                      className="bg-[#fde68a] text-[#92400e] font-display font-black text-[7.2pt] flex items-center justify-center tabular-nums leading-none"
                      style={{ gridColumn: '7 / 8', gridRow: '4 / 5' }}
                    >
                      {formatContinuousScore(behMaxSum)}
                    </div>
                    {grpMax.map((pt, gIdx) => (
                      <div
                        key={`gmax-${gIdx}`}
                        className="font-display font-black text-[7pt] flex items-center justify-center tabular-nums leading-none"
                        style={{
                          gridColumn: `${8 + gIdx} / ${9 + gIdx}`,
                          gridRow: '4 / 5',
                          backgroundColor: 'var(--theme-s-badge)',
                          color: 'var(--theme-s-ink)',
                        }}
                      >
                        {formatContinuousScore(pt)}
                      </div>
                    ))}
                    <div
                      className="bg-[#fde68a] text-[#92400e] font-display font-black text-[7.2pt] flex items-center justify-center tabular-nums leading-none"
                      style={{ gridColumn: '12 / 13', gridRow: '4 / 5' }}
                    >
                      {formatContinuousScore(grpMaxSum)}
                    </div>
                    <div
                      className="font-display font-black text-[7.2pt] flex items-center justify-center tabular-nums leading-none"
                      style={{
                        gridColumn: '13 / 14',
                        gridRow: '4 / 5',
                        backgroundColor: 'var(--theme-p-badge)',
                        color: 'var(--theme-p-end)',
                      }}
                    >
                      {formatContinuousScore(grandMax)}
                    </div>
                  </div>

                  {/* 2AP–5AP Body CSS Grid (exact rowCount equal rows) */}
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
                      const entry: ContinuousStudentScores =
                        student && record.scores[student.id]
                          ? record.scores[student.id]
                          : { behaviors: ['', '', '', ''], skills: ['', '', '', ''] };

                      let bSum = 0;
                      let sSum = 0;
                      let hasAny = false;
                      if (showMarks) {
                        entry.behaviors.forEach((v) => {
                          if (v && v.trim() !== '') {
                            hasAny = true;
                            bSum += parseContinuousScore(v);
                          }
                        });
                        entry.skills.forEach((v) => {
                          if (v && v.trim() !== '') {
                            hasAny = true;
                            sSum += parseContinuousScore(v);
                          }
                        });
                      }
                      const total = Math.round((bSum + sSum) * 100) / 100;

                      return (
                        <React.Fragment key={student?.id || `cerow-${rIdx}`}>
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

                          {entry.behaviors.map((val, bIdx) => (
                            <div
                              key={`b-${rIdx}-${bIdx}`}
                              className="relative flex items-center justify-center overflow-hidden"
                              style={{
                                backgroundColor: isEvenRow ? 'var(--theme-p-zebra-soft)' : '#ffffff',
                              }}
                            >
                              {!isPrintClone && student && onUpdateScore ? (
                                <input
                                  type="text"
                                  inputMode="decimal"
                                  data-ce={`${group.id}-${rIdx}-${bIdx}`}
                                  value={showMarks ? val : ''}
                                  onChange={(e) =>
                                    onUpdateScore(student.id, 'behaviors', bIdx, e.target.value)
                                  }
                                  onKeyDown={(e) => handleKeyDown(e, rIdx, bIdx)}
                                  aria-label={`سلوك ${bIdx + 1} للتلميذ ${displayNum}`}
                                  className="w-full h-full bg-transparent outline-none focus:bg-amber-50/80 text-center font-sans font-bold text-[#0f172a] tabular-nums border-0 p-0 m-0"
                                  style={{ fontSize: `${scoreFontPt}pt` }}
                                />
                              ) : (
                                <span
                                  className="font-sans font-bold text-[#0f172a] tabular-nums leading-none"
                                  style={{ fontSize: `${scoreFontPt}pt` }}
                                >
                                  {showMarks ? val : ''}
                                </span>
                              )}
                            </div>
                          ))}

                          <div
                            className="flex items-center justify-center font-display font-black tabular-nums leading-none overflow-hidden"
                            style={{
                              fontSize: `${scoreFontPt}pt`,
                              backgroundColor: '#fef9c3',
                              color: '#92400e',
                            }}
                          >
                            {hasAny ? formatContinuousScore(bSum) : ''}
                          </div>

                          {entry.skills.map((val, gIdx) => (
                            <div
                              key={`s-${rIdx}-${gIdx}`}
                              className="relative flex items-center justify-center overflow-hidden"
                              style={{
                                backgroundColor: isEvenRow ? 'var(--theme-p-zebra-soft)' : '#ffffff',
                              }}
                            >
                              {!isPrintClone && student && onUpdateScore ? (
                                <input
                                  type="text"
                                  inputMode="decimal"
                                  data-ce={`${group.id}-${rIdx}-${4 + gIdx}`}
                                  value={showMarks ? val : ''}
                                  onChange={(e) =>
                                    onUpdateScore(student.id, 'skills', gIdx, e.target.value)
                                  }
                                  onKeyDown={(e) => handleKeyDown(e, rIdx, 4 + gIdx)}
                                  aria-label={`معيار ${gIdx + 1} للتلميذ ${displayNum}`}
                                  className="w-full h-full bg-transparent outline-none focus:bg-amber-50/80 text-center font-sans font-bold text-[#0f172a] tabular-nums border-0 p-0 m-0"
                                  style={{ fontSize: `${scoreFontPt}pt` }}
                                />
                              ) : (
                                <span
                                  className="font-sans font-bold text-[#0f172a] tabular-nums leading-none"
                                  style={{ fontSize: `${scoreFontPt}pt` }}
                                >
                                  {showMarks ? val : ''}
                                </span>
                              )}
                            </div>
                          ))}

                          <div
                            className="flex items-center justify-center font-display font-black tabular-nums leading-none overflow-hidden"
                            style={{
                              fontSize: `${scoreFontPt}pt`,
                              backgroundColor: '#fef9c3',
                              color: '#92400e',
                            }}
                          >
                            {hasAny ? formatContinuousScore(sSum) : ''}
                          </div>

                          <div
                            className="flex items-center justify-center font-display font-black tabular-nums leading-none overflow-hidden"
                            style={{
                              fontSize: `${scoreFontPt + 0.3}pt`,
                              backgroundColor: 'var(--theme-p-badge)',
                              color: 'var(--theme-p-end)',
                            }}
                          >
                            {hasAny ? formatContinuousScore(total) : ''}
                          </div>
                        </React.Fragment>
                      );
                    })}
                  </div>
                </>
              )}

              {/* True PDF Vector Grid Overlay — zero missing lines at any zoom or DPI */}
              <SvgTableGridOverlay
                widthMm={innerWidthMm}
                heightMm={innerHeightMm}
                lines={gridLines}
              />
            </div>
          </div>
        </div>

        {/* Observation Key Bar (1st-year primary ONLY — qualitative scale, no numeric points) */}
        {isObservationMode && (
          <div
            className="h-[7.2mm] mt-[1.8mm] flex items-center bg-white border-[1.8px] rounded-full overflow-hidden shrink-0 shadow-xs"
            style={{ borderColor: 'var(--theme-p-border)' }}
          >
            <div className="h-full px-[3.6mm] banner-navy-3d flex items-center gap-1.5 shrink-0">
              <span className="font-display font-black text-[8pt] text-white whitespace-nowrap">
                مفتاح الملاحظة:
              </span>
            </div>
            <div className="flex-1 flex items-center justify-around px-2">
              {ASSESSMENT_LEVELS.map((lv, idx) => (
                <React.Fragment key={lv.code}>
                  <span
                    className="font-display font-extrabold text-[7.6pt] whitespace-nowrap"
                    style={{ color: lv.color }}
                  >
                    {lv.code} = {lv.code === 'أ' ? 'متمكن (ممتاز)' : lv.code === 'ب' ? 'تحكم مقبول (حسن)' : lv.code === 'ج' ? 'تحكم جزئي' : 'يحتاج مرافقة'}
                  </span>
                  {idx < ASSESSMENT_LEVELS.length - 1 && (
                    <span className="h-3.5 w-[1.2px] bg-slate-300" aria-hidden="true" />
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>
        )}

        {/* Footer Signatures cleanly anchored right above bottom sports artwork */}
        <div className="h-[11.5mm] flex items-center justify-center shrink-0 mt-[1.5mm]">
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
