import React from 'react';
import {
  ACQUIS_LEVELS,
  resolveStudentAcquisFinalGrade,
} from '../data/acquis5ap';
import { IMAGE_ASSETS } from '../defaults';
import {
  AcquisCriterion,
  AcquisEvaluationData,
  AcquisRecord,
  AssessmentLevel,
  GroupData,
  ThemeStyle,
} from '../types';
import { DotMatrixSVG, LaurelWreathSVG, VectorCornerRibbons } from './SportsIcons';
import {
  GridLineSegment,
  SvgTableGridOverlay,
  computeRtlColumnBoundsMm,
} from './SvgTableGridOverlay';

interface AcquisGridSheetProps {
  layout?: 'landscape' | 'portrait';
  group: GroupData;
  acquis: AcquisEvaluationData;
  record: AcquisRecord;
  seasonYear: string;
  themeStyle: ThemeStyle;
  showMarks: boolean;
  boldBorders: boolean;
  isPrintClone?: boolean;
  onToggleCell?: (studentId: string, slotKey: string, level: AssessmentLevel) => void;
  onCycleFinalGrade?: (studentId: string, current: AssessmentLevel | null) => void;
}

const CRITERION_COL_THEME: Record<
  AcquisCriterion['colorScheme'],
  {
    headerBg: string;
    subBg: string;
    cellEvenBg: string;
    cellOddBg: string;
    pillBorder: string;
    pillInk: string;
  }
> = {
  green: {
    headerBg: '#dcfce7',
    subBg: '#f0fdf4',
    cellEvenBg: '#dcfce7',
    cellOddBg: '#f0fdf4',
    pillBorder: '#16a34a',
    pillInk: '#14532d',
  },
  orange: {
    headerBg: '#dbeafe',
    subBg: '#eff6ff',
    cellEvenBg: '#dbeafe',
    cellOddBg: '#f0f7ff',
    pillBorder: '#2563eb',
    pillInk: '#1e3a8a',
  },
  blue: {
    headerBg: '#e0f2fe',
    subBg: '#f0f9ff',
    cellEvenBg: '#e0f2fe',
    cellOddBg: '#f0f9ff',
    pillBorder: '#0284c7',
    pillInk: '#0c4a6e',
  },
  cyan: {
    headerBg: '#cffafe',
    subBg: '#ecfeff',
    cellEvenBg: '#cffafe',
    cellOddBg: '#ecfeff',
    pillBorder: '#0891b2',
    pillInk: '#164e63',
  },
  rose: {
    headerBg: '#ffedd5',
    subBg: '#fff7ed',
    cellEvenBg: '#ffedd5',
    cellOddBg: '#fff7ed',
    pillBorder: '#ea580c',
    pillInk: '#7c2d12',
  },
};

const LEVEL_MARK_CFG: Record<
  AssessmentLevel,
  { color: string; bg: string; label: string }
> = {
  أ: { color: '#15803d', bg: 'rgba(34, 197, 94, 0.22)', label: 'تملك أقصى' },
  ب: { color: '#0369a1', bg: 'rgba(14, 165, 233, 0.20)', label: 'تملك مقبول' },
  ج: { color: '#c2410c', bg: 'rgba(249, 115, 22, 0.20)', label: 'تملك جزئي' },
  د: { color: '#be123c', bg: 'rgba(244, 63, 94, 0.20)', label: 'تملك محدود' },
};

export function AcquisGridSheet({
  layout,
  group,
  acquis,
  record,
  seasonYear,
  themeStyle,
  showMarks,
  boldBorders,
  isPrintClone = false,
  onToggleCell,
  onCycleFinalGrade,
}: AcquisGridSheetProps) {
  const isHybrid = themeStyle === 'photo-hybrid';
  const effectiveLayout = layout || acquis.gridLayout || 'landscape';
  const isLandscape = effectiveLayout === 'landscape';

  const rowCount = Math.min(45, Math.max(1, group.rowCount));
  const rows = Array.from({ length: rowCount }, (_, i) => group.students[i] || null);

  // ==================== EXACT MM GEOMETRY ====================
  // Landscape A4 (297mm × 210mm):
  //   pt(5.5) + header(15.0) + gap(1.5) + globalComp(7.0) + gap(1.5) + criteriaStrip(8.8)
  //   + gap(1.5) + table(154.0) + gap(2.0) + legend(7.7) + pb(5.5) = 210.0mm
  //   Horizontal: px(7.5mm) -> outerWidth = 282mm (centered horizontally)
  //
  // Portrait A4 (210mm × 297mm):
  //   pt(6.0) + banner(13.5) + gap(1.2) + pills(9.0) + gap(1.2) + globalComp(7.5)
  //   + gap(1.2) + criteriaStrip(10.5) + gap(1.4) + table(229.5) + gap(2.0) + legend(8.0) + pb(6.0) = 297.0mm
  //   Horizontal: px(6.0mm) -> outerWidth = 198mm (centered horizontally)
  const outerWidthMm = isLandscape ? 282 : 198;
  const outerBorderMm = 0.65;
  const tableTotalHeightMm = isLandscape ? 154 : 229.5;
  const innerWidthMm = outerWidthMm - outerBorderMm * 2;
  const innerHeightMm = tableTotalHeightMm - outerBorderMm * 2;

  const theadRow1Mm = isLandscape ? 5.0 : 4.8; // "المؤشرات"
  const theadRow2Mm = isLandscape ? 15.5 : 20.5; // Indicator descriptions
  const theadRow3Mm = isLandscape ? 4.6 : 4.8; // أ | ب | ج | د
  const theadTotalMm = theadRow1Mm + theadRow2Mm + theadRow3Mm;
  const tbodyHeightMm = innerHeightMm - theadTotalMm;
  const rowHeightMm = tbodyHeightMm / rowCount;

  const nameFontPt = isLandscape
    ? rowCount <= 22
      ? 9.6
      : rowCount <= 26
        ? 8.9
        : rowCount <= 32
          ? 8.1
          : rowCount <= 37
            ? 7.4
            : 6.8
    : rowCount <= 24
      ? 8.4
      : rowCount <= 30
        ? 7.7
        : rowCount <= 36
          ? 7.0
          : 6.3;

  const numFontPt = isLandscape
    ? rowCount <= 26
      ? 8.4
      : rowCount <= 34
        ? 7.6
        : 6.8
    : rowCount <= 28
      ? 7.6
      : rowCount <= 36
        ? 6.9
        : 6.2;

  const markFontPt = isLandscape
    ? rowCount <= 26
      ? 8.2
      : rowCount <= 34
        ? 7.4
        : 6.6
    : rowCount <= 28
      ? 7.4
      : rowCount <= 36
        ? 6.7
        : 6.0;

  const cellBorderColor = boldBorders ? 'var(--theme-p-border-bold)' : 'var(--theme-p-border-soft)';
  const groupDividerColor = boldBorders ? 'var(--theme-p-border-bold)' : 'var(--theme-p-border)';
  const lineW = boldBorders ? 0.36 : 0.26;
  const divW = boldBorders ? 0.55 : 0.46;

  // 23 columns summing to exact 100%:
  // Landscape: 2.6 + 15.4 + 5*(3.7*4=14.8) + 8.0 = 100.0%
  // Portrait:  3.2 + 20.8 + 5*(3.4*4=13.6) + 8.0 = 100.0%
  const numColPct = isLandscape ? 2.6 : 3.2;
  const nameColPct = isLandscape ? 15.4 : 20.8;
  const levelColPct = isLandscape ? 3.7 : 3.4;
  const critGroupPct = levelColPct * 4;
  const finalColPct = 8.0;

  const allColsPct: number[] = [
    numColPct,
    nameColPct,
    ...acquis.criteria.flatMap(() => [levelColPct, levelColPct, levelColPct, levelColPct]),
    finalColPct,
  ];
  const gridTemplateColumns = allColsPct.map((p) => `${p}%`).join(' ');

  // Zero-gap overflow: exact percentages aligned over innerWidthMm
  const criteriaStripCols = `${numColPct + nameColPct}% ${acquis.criteria
    .map(() => `${critGroupPct}%`)
    .join(' ')} ${finalColPct}%`;

  const gridLines: GridLineSegment[] = (() => {
    const lines: GridLineSegment[] = [];
    const xb = computeRtlColumnBoundsMm(allColsPct, innerWidthMm);
    const y1 = theadRow1Mm;
    const y2 = theadRow1Mm + theadRow2Mm;
    const y3 = theadTotalMm;

    // Separators after الرقم and الإسم واللقب
    lines.push({ x1: xb[1], y1: 0, x2: xb[1], y2: innerHeightMm, color: groupDividerColor, widthMm: divW });
    lines.push({ x1: xb[2], y1: 0, x2: xb[2], y2: innerHeightMm, color: groupDividerColor, widthMm: divW });

    let colCursor = 2;
    acquis.criteria.forEach(() => {
      // 3 inner sub-lines between أ | ب | ج | د (from y2 down to bottom)
      for (let sub = 1; sub <= 3; sub++) {
        const xSub = xb[colCursor + sub];
        lines.push({ x1: xSub, y1: y2, x2: xSub, y2: innerHeightMm, color: cellBorderColor, widthMm: lineW });
      }
      // Group divider after criterion block (full height)
      const xEnd = xb[colCursor + 4];
      lines.push({ x1: xEnd, y1: 0, x2: xEnd, y2: innerHeightMm, color: groupDividerColor, widthMm: divW });

      // Line between Row 1 (المؤشرات) and Row 2 (indicator text) for this criterion block
      lines.push({ x1: xEnd, y1: y1, x2: xb[colCursor], y2: y1, color: cellBorderColor, widthMm: lineW });
      colCursor += 4;
    });

    // Horizontal line between Row 2 (indicators) and Row 3 (أ ب ج د) — criteria cols only
    const finalColRightEdge = xb[colCursor];
    lines.push({ x1: finalColRightEdge, y1: y2, x2: xb[2], y2: y2, color: groupDividerColor, widthMm: divW });

    // Full bold horizontal line under header
    lines.push({ x1: 0, y1: y3, x2: innerWidthMm, y2: y3, color: groupDividerColor, widthMm: divW });

    // Body horizontal lines between all student rows
    for (let r = 0; r < rowCount - 1; r++) {
      const y = y3 + (r + 1) * rowHeightMm;
      lines.push({ x1: 0, y1: y, x2: innerWidthMm, y2: y, color: cellBorderColor, widthMm: lineW });
    }
    return lines;
  })();

  const levelDisplay = group.name.trim()
    ? `${acquis.levelLabel} (${group.name})`
    : acquis.levelLabel;

  const renderCriteriaStripAndTable = (
    criteriaHeightMm: number,
    criteriaFontPt: string,
    criteriaTitleFontPt: string,
    gapAboveTableMm: number
  ) => (
    <>
      {/* Criteria Strip Directly & Exactly Aligned Above Main Table Columns (zero overflow) */}
      <div
        className="w-full shrink-0 grid items-stretch"
        style={{
          height: `${criteriaHeightMm}mm`,
          marginTop: '1.2mm',
          paddingInline: `${outerBorderMm}mm`,
          gridTemplateColumns: criteriaStripCols,
        }}
        dir="rtl"
      >
        <div className="pl-[0.55mm] flex">
          <div
            className="w-full h-full rounded-lg border-[1.5px] flex items-center justify-center gap-1 px-1.5 shadow-xs"
            style={{
              backgroundColor: 'var(--theme-p-soft)',
              borderColor: 'var(--theme-p-border)',
              color: 'var(--theme-p-ink)',
            }}
          >
            <svg
              viewBox="0 0 24 24"
              className={`${isLandscape ? 'w-4 h-4' : 'w-3.5 h-3.5'} shrink-0`}
              fill="none"
              stroke="currentColor"
              strokeWidth="2.1"
            >
              <rect x="4" y="3" width="16" height="18" rx="2" />
              <path d="M8 8h8M8 12h8M8 16h5" />
            </svg>
            <span
              className="font-display font-black whitespace-nowrap"
              style={{ fontSize: criteriaTitleFontPt }}
            >
              المعايير
            </span>
          </div>
        </div>

        {acquis.criteria.map((crit) => {
          const st = CRITERION_COL_THEME[crit.colorScheme];
          return (
            <div key={`pill-${crit.id}`} className="px-[0.45mm] flex">
              <div
                className="w-full h-full rounded-lg border-[1.4px] flex items-center justify-center text-center px-1 py-0.5 overflow-hidden shadow-xs"
                style={{
                  backgroundColor: st.subBg,
                  borderColor: st.pillBorder,
                  color: st.pillInk,
                }}
              >
                <span
                  className="font-display font-extrabold leading-[1.18]"
                  style={{ fontSize: criteriaFontPt }}
                >
                  {crit.num} - {crit.name}
                </span>
              </div>
            </div>
          );
        })}

        <div aria-hidden="true" />
      </div>

      {/* ==================== MAIN 5AP ACQUIS GRID (CSS Grid + Exact SVG Vector Lines) ==================== */}
      <div
        className="w-full shrink-0 mx-auto"
        style={{
          marginTop: `${gapAboveTableMm}mm`,
          height: `${tableTotalHeightMm}mm`,
        }}
      >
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
              {/* الرقم */}
              <div
                className={`font-display font-black flex items-center justify-center ${
                  isLandscape ? 'text-[8pt]' : 'text-[6.8pt]'
                }`}
                style={{
                  gridColumn: '1 / 2',
                  gridRow: '1 / 4',
                  backgroundColor: 'var(--theme-p-soft)',
                  color: 'var(--theme-p-ink)',
                }}
              >
                الرقم
              </div>

              {/* الإسم واللقب */}
              <div
                className={`font-display font-black flex items-center justify-center px-1 ${
                  isLandscape ? 'text-[9.5pt]' : 'text-[8.2pt]'
                }`}
                style={{
                  gridColumn: '2 / 3',
                  gridRow: '1 / 4',
                  backgroundColor: 'var(--theme-p-soft)',
                  color: 'var(--theme-p-ink)',
                }}
              >
                الإسم واللقب
              </div>

              {/* 5 Criteria Columns (Indicators header + text + أ ب ج د) */}
              {acquis.criteria.map((crit, cIdx) => {
                const st = CRITERION_COL_THEME[crit.colorScheme];
                const startCol = 3 + cIdx * 4;
                const endCol = startCol + 4;
                return (
                  <React.Fragment key={`hdr-${crit.id}`}>
                    {/* Row 1: المؤشرات */}
                    <div
                      className={`font-display font-black flex items-center justify-center leading-none ${
                        isLandscape ? 'text-[7pt]' : 'text-[6.3pt]'
                      }`}
                      style={{
                        gridColumn: `${startCol} / ${endCol}`,
                        gridRow: '1 / 2',
                        backgroundColor: st.headerBg,
                        color: st.pillInk,
                      }}
                    >
                      المؤشرات
                    </div>

                    {/* Row 2: Indicator details */}
                    <div
                      className={`font-sans font-bold text-[#0f172a] flex items-center justify-center text-center overflow-hidden ${
                        isLandscape
                          ? 'text-[6.3pt] px-1.5 py-0.5 leading-[1.28]'
                          : 'text-[5.5pt] px-1 py-0.5 leading-[1.22]'
                      }`}
                      style={{
                        gridColumn: `${startCol} / ${endCol}`,
                        gridRow: '2 / 3',
                        backgroundColor: st.subBg,
                      }}
                    >
                      {crit.indicators.join(' ')}
                    </div>

                    {/* Row 3: أ | ب | ج | د */}
                    {ACQUIS_LEVELS.map((lv, lIdx) => (
                      <div
                        key={`${crit.id}-lv-${lv.code}`}
                        className={`font-display font-black flex items-center justify-center leading-none ${
                          isLandscape ? 'text-[7pt]' : 'text-[6.4pt]'
                        }`}
                        style={{
                          gridColumn: `${startCol + lIdx} / ${startCol + lIdx + 1}`,
                          gridRow: '3 / 4',
                          backgroundColor: st.headerBg,
                          color: lv.color,
                        }}
                      >
                        {lv.code}
                      </div>
                    ))}
                  </React.Fragment>
                );
              })}

              {/* علامة تملك الكفاءة الشاملة */}
              <div
                className={`font-display font-black flex items-center justify-center text-center px-0.5 ${
                  isLandscape ? 'text-[7.6pt] leading-[1.28]' : 'text-[6.3pt] leading-[1.22]'
                }`}
                style={{
                  gridColumn: '23 / 24',
                  gridRow: '1 / 4',
                  backgroundColor: '#fce7f3',
                  color: '#831843',
                }}
              >
                علامة تملك الكفاءة الشاملة
              </div>
            </div>

            {/* Body CSS Grid */}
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
                const finalGrade =
                  showMarks && student
                    ? resolveStudentAcquisFinalGrade(record.marks, student.id)
                    : null;
                const finalCfg = finalGrade ? LEVEL_MARK_CFG[finalGrade] : null;
                const isManualFinal = Boolean(student && record.marks[`${student.id}__final`]);

                return (
                  <React.Fragment key={student?.id || `acq-row-${rIdx}`}>
                    {/* رقم */}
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

                    {/* الإسم واللقب */}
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

                    {/* 5 Criteria × 4 Levels */}
                    {acquis.criteria.flatMap((crit) => {
                      const st = CRITERION_COL_THEME[crit.colorScheme];
                      const slotKey = student ? `${student.id}__c${crit.num}` : '';
                      const selected =
                        showMarks && student ? record.marks[slotKey] || null : null;

                      return ACQUIS_LEVELS.map((lv) => {
                        const isChecked = selected === lv.code;
                        const markCfg = LEVEL_MARK_CFG[lv.code];
                        const defaultBg = isEvenRow ? st.cellEvenBg : st.cellOddBg;

                        return (
                          <div
                            key={`${rIdx}-${crit.id}-${lv.code}`}
                            onClick={
                              !isPrintClone && student && onToggleCell
                                ? () => onToggleCell(student.id, slotKey, lv.code)
                                : undefined
                            }
                            title={
                              !isPrintClone && student
                                ? `${student.name} — المعيار ${crit.num}: ${lv.code} (${lv.label})`
                                : undefined
                            }
                            className={`flex items-center justify-center font-display font-black leading-none overflow-hidden ${
                              !isPrintClone && student && onToggleCell
                                ? 'cursor-pointer hover:brightness-95 transition-all'
                                : ''
                            }`}
                            style={{
                              fontSize: `${markFontPt}pt`,
                              color: isChecked ? markCfg.color : undefined,
                              backgroundColor: isChecked ? markCfg.bg : defaultBg,
                            }}
                          >
                            {isChecked ? '✓' : ''}
                          </div>
                        );
                      });
                    })}

                    {/* علامة تملك الكفاءة الشاملة */}
                    <div
                      onClick={
                        !isPrintClone && student && onCycleFinalGrade
                          ? () => onCycleFinalGrade(student.id, finalGrade)
                          : undefined
                      }
                      title={
                        !isPrintClone && student
                          ? `${student.name} — انقر لتغيير علامة تملك الكفاءة الشاملة (${isManualFinal ? 'يدوي' : 'محسوب تلقائياً'})`
                          : undefined
                      }
                      className={`flex items-center justify-center font-display font-black leading-none overflow-hidden ${
                        !isPrintClone && student && onCycleFinalGrade
                          ? 'cursor-pointer hover:brightness-95 transition-all'
                          : ''
                      }`}
                      style={{
                        fontSize: `${markFontPt + 0.5}pt`,
                        color: finalCfg ? finalCfg.color : '#831843',
                        backgroundColor: finalCfg
                          ? finalCfg.bg
                          : isEvenRow
                            ? '#fbcfe8'
                            : '#fdf2f8',
                      }}
                    >
                      {finalGrade || ''}
                    </div>
                  </React.Fragment>
                );
              })}
            </div>

            {/* Exact Vector Grid Overlay */}
            <SvgTableGridOverlay
              widthMm={innerWidthMm}
              heightMm={innerHeightMm}
              lines={gridLines}
            />
          </div>
        </div>
      </div>
    </>
  );

  const renderBottomLegend = (heightMm: number, sidePadMm: number, fontSizePt: string) => (
    <div
      className="mt-[2mm] flex items-center justify-center gap-[2.5mm] shrink-0"
      style={{ height: `${heightMm}mm`, paddingInline: `${sidePadMm}mm` }}
    >
      <div className="h-full px-[4.2mm] banner-navy-3d rounded-full flex items-center gap-1.5 shrink-0 shadow-xs">
        <svg
          viewBox="0 0 24 24"
          className="w-3.5 h-3.5 text-white shrink-0"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <span
          className="font-display font-black text-white whitespace-nowrap"
          style={{ fontSize: fontSizePt }}
        >
          المفتاح :
        </span>
      </div>

      {ACQUIS_LEVELS.map((lv) => (
        <div
          key={`key-${lv.code}`}
          className="flex-1 h-full rounded-full border-[1.6px] flex items-center justify-center px-2 shadow-xs"
          style={{
            backgroundColor: lv.bg,
            borderColor: lv.borderColor,
          }}
        >
          <span
            className="font-display font-black whitespace-nowrap"
            style={{ color: lv.color, fontSize: fontSizePt }}
          >
            {lv.code} : {lv.label}
          </span>
        </div>
      ))}
    </div>
  );

  return (
    <div
      className={`${
        isLandscape
          ? `sheet-landscape ${isPrintClone ? 'print-page-landscape' : 'shadow-[0_16px_48px_rgba(15,23,42,0.18)] rounded-[2px]'}`
          : `sheet-portrait ${isPrintClone ? 'print-page-portrait' : 'shadow-[0_16px_48px_rgba(15,23,42,0.18)] rounded-[2px]'}`
      } select-none`}
      dir="rtl"
    >
      {/* ==================== BACKGROUND LAYER ==================== */}
      {isHybrid ? (
        isLandscape ? (
          <>
            <div className="absolute top-0 inset-x-0 h-[31mm] overflow-hidden pointer-events-none">
              <img
                src={IMAGE_ASSETS.landscape}
                alt="خلفية علوية لشبكة تقويم الكفاءة الشاملة"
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
              style={{ top: '29.5mm', bottom: '10.5mm' }}
            >
              <DotMatrixSVG
                color="var(--theme-p-start)"
                cols={3}
                rows={5}
                className="absolute top-[16mm] right-[1.2mm] w-[4.5mm] opacity-35"
              />
              <DotMatrixSVG
                color="var(--theme-p-start)"
                cols={3}
                rows={5}
                className="absolute top-[16mm] left-[1.2mm] w-[4.5mm] opacity-35"
              />
            </div>

            <div className="absolute bottom-0 inset-x-0 h-[11mm] overflow-hidden pointer-events-none">
              <img
                src={IMAGE_ASSETS.landscape}
                alt="خلفية سفلية لشبكة تقويم الكفاءة الشاملة"
                referrerPolicy="no-referrer"
                className="absolute bottom-0 inset-x-0 w-full h-[210mm] object-cover object-bottom"
              />
              <div
                className="absolute inset-y-0"
                style={{
                  left: '14%',
                  right: '14%',
                  background: '#ffffff',
                  boxShadow: '0 0 10px 8px #ffffff',
                }}
              />
            </div>
          </>
        ) : (
          <>
            {/* Portrait Top Athletes Strip */}
            <div className="absolute top-0 inset-x-0 h-[31mm] overflow-hidden pointer-events-none">
              <img
                src={IMAGE_ASSETS.portrait}
                alt="خلفية علوية لشبكة تقويم الكفاءة الشاملة العمودية"
                referrerPolicy="no-referrer"
                className="w-full h-[297mm] object-cover object-top"
              />
              <div
                className="absolute"
                style={{
                  top: '2mm',
                  bottom: 0,
                  left: '23%',
                  right: '23%',
                  background: '#ffffff',
                  boxShadow: '0 0 12px 10px #ffffff',
                  borderRadius: '14px',
                }}
              />
            </div>

            {/* Portrait Clean Middle Backing */}
            <div
              className="absolute inset-x-0 pointer-events-none bg-white"
              style={{ top: '29.5mm', bottom: '10.5mm' }}
            >
              <DotMatrixSVG
                color="var(--theme-p-start)"
                cols={2}
                rows={6}
                className="absolute top-[22mm] right-[1mm] w-[3.4mm] opacity-35"
              />
              <DotMatrixSVG
                color="var(--theme-p-start)"
                cols={2}
                rows={6}
                className="absolute top-[22mm] left-[1mm] w-[3.4mm] opacity-35"
              />
            </div>

            {/* Portrait Bottom Corner Ribbons Matching Top Margin Balance */}
            <div className="absolute bottom-0 inset-x-0 h-[10.5mm] overflow-hidden pointer-events-none">
              <img
                src={IMAGE_ASSETS.landscape}
                alt="خلفية سفلية لشبكة تقويم الكفاءة الشاملة العمودية"
                referrerPolicy="no-referrer"
                className="absolute bottom-0 inset-x-0 w-full h-[210mm] object-cover object-bottom"
              />
              <div
                className="absolute inset-y-0"
                style={{
                  left: '11%',
                  right: '11%',
                  background: '#ffffff',
                  boxShadow: '0 0 10px 8px #ffffff',
                }}
              />
            </div>
          </>
        )
      ) : (
        <VectorCornerRibbons variant={isLandscape ? 'landscape' : 'portrait'} />
      )}

      {/* ==================== FOREGROUND LAYOUT ==================== */}
      {isLandscape ? (
        /* ==================== A4 LANDSCAPE (297mm × 210mm) — Symmetric 5.5mm top/bottom & 7.5mm left/right ==================== */
        <div className="relative z-10 flex flex-col h-full px-[7.5mm] pt-[5.5mm] pb-[5.5mm]">
          {/* Header Row: Level Pill | Banner | Season Pill */}
          <div className="h-[15mm] flex items-center justify-between px-[28mm] gap-3 shrink-0">
            {/* Right: Level & Group Pill */}
            <div
              className="flex items-center bg-white border-[1.8px] rounded-full pr-[1.8mm] pl-[3.5mm] py-[1mm] min-w-[64mm] max-w-[78mm] shadow-xs"
              style={{ borderColor: 'var(--theme-p-border)' }}
            >
              <div
                className="w-[7mm] h-[7mm] rounded-full flex items-center justify-center shrink-0 ml-2"
                style={{ background: 'var(--theme-p-grad-deep)' }}
              >
                <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="#ffffff" strokeWidth="2">
                  <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                  <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                </svg>
              </div>
              <span
                className="font-display font-extrabold text-[8.8pt] whitespace-nowrap shrink-0 ml-1"
                style={{ color: 'var(--theme-p-ink)' }}
              >
                المستوى :
              </span>
              <span className="font-display font-black text-[8.6pt] text-[#0b1933] truncate">
                {levelDisplay}
              </span>
            </div>

            {/* Center: Title Banner */}
            <div className="flex items-center gap-1 shrink-0">
              <LaurelWreathSVG side="right" className="w-[8mm] h-[13mm] shrink-0" />
              <div
                className="banner-navy-3d rounded-full px-[8.5mm] py-[1.7mm] border shadow-sm"
                style={{ borderColor: 'var(--theme-p-rim)' }}
              >
                <h1 className="font-display font-black text-[15.2pt] text-white leading-none whitespace-nowrap">
                  {acquis.gridTitle}
                </h1>
              </div>
              <LaurelWreathSVG side="left" className="w-[8mm] h-[13mm] shrink-0" />
            </div>

            {/* Left: Season Year Pill */}
            <div
              className="flex items-center bg-white border-[1.8px] rounded-full px-[2mm] py-[1mm] min-w-[50mm] justify-center gap-2 shadow-xs"
              style={{ borderColor: 'var(--theme-p-border)' }}
            >
              <div
                className="w-[7mm] h-[7mm] rounded-full flex items-center justify-center shrink-0"
                style={{ background: 'var(--theme-s-grad)' }}
              >
                <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="#ffffff" strokeWidth="2">
                  <rect x="3" y="5" width="18" height="16" rx="2" />
                  <path d="M16 3v4M8 3v4M3 10h18" />
                </svg>
              </div>
              <div className="flex flex-col items-center leading-[1.1] px-1">
                <span
                  className="font-display font-bold text-[7.6pt] whitespace-nowrap"
                  style={{ color: 'var(--theme-p-ink)' }}
                >
                  السنة الدراسية :
                </span>
                <span
                  className="font-display font-black text-[9.4pt] tabular-nums"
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
            className="h-[7mm] mt-[1.5mm] shrink-0 flex items-center justify-center rounded-full border-[1.6px] px-[6mm] shadow-xs"
            style={{
              background: 'linear-gradient(90deg, var(--theme-p-soft) 0%, #ffffff 50%, var(--theme-p-soft) 100%)',
              borderColor: 'var(--theme-p-border)',
            }}
          >
            <p
              className="font-display font-black text-[9.4pt] leading-none truncate"
              style={{ color: 'var(--theme-p-ink)' }}
            >
              الكفاءة الشاملة : {acquis.globalCompetency}
            </p>
          </div>

          {renderCriteriaStripAndTable(8.8, '6.7pt', '10pt', 1.5)}

          {renderBottomLegend(7.7, 14, '9.5pt')}
        </div>
      ) : (
        /* ==================== A4 PORTRAIT (210mm × 297mm) — Symmetric 6.0mm top/bottom & 6.0mm left/right ==================== */
        <div className="relative z-10 flex flex-col h-full px-[6mm] pt-[6mm] pb-[6mm]">
          {/* Center Title Banner */}
          <div className="h-[13.5mm] flex items-center justify-center shrink-0">
            <div className="flex items-center justify-center gap-1">
              <LaurelWreathSVG side="right" className="w-[7mm] h-[12mm] shrink-0" />
              <div
                className="banner-navy-3d rounded-full px-[7.5mm] py-[1.6mm] border shadow-sm"
                style={{ borderColor: 'var(--theme-p-rim)' }}
              >
                <h1 className="font-display font-black text-[14.8pt] text-white leading-none whitespace-nowrap">
                  {acquis.gridTitle}
                </h1>
              </div>
              <LaurelWreathSVG side="left" className="w-[7mm] h-[12mm] shrink-0" />
            </div>
          </div>

          {/* Info Pills Row (Level/Group & Season) */}
          <div className="h-[9mm] mt-[1.2mm] flex items-center justify-between gap-[4mm] shrink-0">
            <div
              className="flex-1 min-w-0 h-full flex items-center bg-white border-[1.7px] rounded-full pr-[1.5mm] pl-[3.5mm] shadow-xs"
              style={{ borderColor: 'var(--theme-p-border)' }}
            >
              <div
                className="w-[6.4mm] h-[6.4mm] rounded-full flex items-center justify-center shrink-0 ml-2"
                style={{ background: 'var(--theme-p-grad-deep)' }}
              >
                <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="#ffffff" strokeWidth="2">
                  <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                  <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                </svg>
              </div>
              <span
                className="font-display font-extrabold text-[8.4pt] whitespace-nowrap shrink-0 ml-1"
                style={{ color: 'var(--theme-p-ink)' }}
              >
                المستوى :
              </span>
              <span className="font-display font-black text-[8.4pt] text-[#0b1933] truncate">
                {levelDisplay}
              </span>
            </div>

            <div
              className="w-[56mm] h-full shrink-0 flex items-center justify-center gap-2 bg-white border-[1.7px] rounded-full px-[2.5mm] shadow-xs"
              style={{ borderColor: 'var(--theme-p-border)' }}
            >
              <div
                className="w-[6.4mm] h-[6.4mm] rounded-full flex items-center justify-center shrink-0"
                style={{ background: 'var(--theme-s-grad)' }}
              >
                <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="#ffffff" strokeWidth="2">
                  <rect x="3" y="5" width="18" height="16" rx="2" />
                  <path d="M16 3v4M8 3v4M3 10h18" />
                </svg>
              </div>
              <span
                className="font-display font-bold text-[8pt] whitespace-nowrap"
                style={{ color: 'var(--theme-p-ink)' }}
              >
                السنة الدراسية :
              </span>
              <span
                className="font-display font-black text-[9pt] tabular-nums"
                dir="ltr"
                style={{ color: 'var(--theme-p-end)' }}
              >
                {seasonYear}
              </span>
            </div>
          </div>

          {/* Global Competency Strip */}
          <div
            className="h-[7.5mm] mt-[1.2mm] shrink-0 flex items-center justify-center rounded-full border-[1.6px] px-[4mm] shadow-xs"
            style={{
              background: 'linear-gradient(90deg, var(--theme-p-soft) 0%, #ffffff 50%, var(--theme-p-soft) 100%)',
              borderColor: 'var(--theme-p-border)',
            }}
          >
            <p
              className="font-display font-black text-[8.5pt] leading-none truncate"
              style={{ color: 'var(--theme-p-ink)' }}
            >
              الكفاءة الشاملة : {acquis.globalCompetency}
            </p>
          </div>

          {renderCriteriaStripAndTable(10.5, '5.6pt', '8.2pt', 1.4)}

          {renderBottomLegend(8, 8, '8.3pt')}
        </div>
      )}
    </div>
  );
}
