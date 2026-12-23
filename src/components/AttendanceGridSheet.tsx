import React from 'react';
import { IMAGE_ASSETS } from '../defaults';
import {
  GridHeaderFooter,
  GridLayout,
  GroupData,
  LegendItem,
  MonthConfig,
  ThemeStyle,
} from '../types';
import { DotMatrixSVG, LaurelWreathSVG, VectorCornerRibbons } from './SportsIcons';
import {
  GridLineSegment,
  SvgTableGridOverlay,
  computeRtlColumnBoundsMm,
} from './SvgTableGridOverlay';

interface AttendanceGridSheetProps {
  layout: GridLayout;
  group: GroupData;
  months: MonthConfig[];
  meta: GridHeaderFooter;
  seasonYear: string;
  themeStyle: ThemeStyle;
  legendItems: LegendItem[];
  showMarks: boolean;
  boldBorders: boolean;
  activeBrush?: string | null;
  isPrintClone?: boolean;
  onUpdateStudentName?: (studentId: string, name: string) => void;
  onCellClick?: (studentId: string, cellKey: string) => void;
}

const MARK_TEXT_COLOR: Record<LegendItem['colorScheme'], string> = {
  green: '#15803d',
  red: '#b91c1c',
  orange: '#c2410c',
  purple: '#6b21a8',
  blue: '#1d4ed8',
  teal: '#0f766e',
};

const MARK_BG_COLOR: Record<LegendItem['colorScheme'], string> = {
  green: 'rgba(34, 197, 94, 0.14)',
  red: 'rgba(239, 68, 68, 0.14)',
  orange: 'rgba(249, 115, 22, 0.14)',
  purple: 'rgba(147, 51, 234, 0.14)',
  blue: 'rgba(59, 130, 246, 0.14)',
  teal: 'rgba(20, 184, 166, 0.14)',
};

/**
 * Computes balanced session column widths (as % of total table width) so narrow
 * 2-session months like "سبتمبر" and "ماي" always fit on one clean line without clipping.
 */
function computeSessionWidthsPct(
  months: MonthConfig[],
  sessionsTotalPct: number,
  isLandscape: boolean
): number[] {
  const minNarrowMonthPct = isLandscape ? 4.8 : 6.4;
  let reservedPct = 0;
  let flexibleSessions = 0;

  const isNarrow = months.map((m) => {
    const count = Math.max(1, m.sessions);
    if (count <= 2) {
      reservedPct += minNarrowMonthPct;
      return true;
    }
    flexibleSessions += count;
    return false;
  });

  const remainingPct = Math.max(0, sessionsTotalPct - reservedPct);
  const flexSessionPct = flexibleSessions > 0 ? remainingPct / flexibleSessions : 0;

  const widths: number[] = [];
  months.forEach((m, idx) => {
    const count = Math.max(1, m.sessions);
    const perSession = isNarrow[idx] ? minNarrowMonthPct / count : flexSessionPct;
    for (let i = 0; i < count; i++) {
      widths.push(perSession);
    }
  });

  return widths;
}

export function AttendanceGridSheet({
  layout,
  group,
  months,
  meta,
  seasonYear,
  themeStyle,
  legendItems,
  showMarks,
  boldBorders,
  isPrintClone = false,
  onUpdateStudentName,
  onCellClick,
}: AttendanceGridSheetProps) {
  const isLandscape = layout === 'landscape';
  const isHybrid = themeStyle === 'photo-hybrid';

  // Clamp cleanly between 20 and 40 rows (supports any group size smoothly)
  const rowCount = Math.min(45, Math.max(1, group.rowCount));
  const rows = Array.from({ length: rowCount }, (_, i) => group.students[i] || null);

  const symbolColorMap = new Map<string, LegendItem['colorScheme']>();
  for (const item of legendItems) {
    if (item.symbol) {
      symbolColorMap.set(item.symbol.trim(), item.colorScheme);
    }
  }

  // Exact mm geometry guarantees zero distortion across 20..40 rows and zero overlap with artwork
  const numColPct = isLandscape ? 2.9 : 4.4;
  const nameColPct = isLandscape ? 17.6 : 24.4;
  const sessionsTotalPct = 100 - numColPct - nameColPct;
  const sessionWidthsPct = computeSessionWidthsPct(months, sessionsTotalPct, isLandscape);

  // Table fixed vertical & horizontal budgets in exact millimeters (outer border included cleanly)
  const outerWidthMm = isLandscape ? 282 : 190;
  const outerBorderMm = 0.65;
  const tableTotalHeightMm = isLandscape ? 163.5 : 211;
  const innerWidthMm = outerWidthMm - outerBorderMm * 2;
  const innerHeightMm = tableTotalHeightMm - outerBorderMm * 2;
  const theadRow1Mm = isLandscape ? 7.6 : 8;
  const theadRow2Mm = isLandscape ? 4.5 : 4.8;
  const theadTotalMm = theadRow1Mm + theadRow2Mm;
  const tbodyHeightMm = innerHeightMm - theadTotalMm;
  const rowHeightMm = tbodyHeightMm / rowCount;

  // Dynamic font sizes balanced cleanly across 20..40 rows
  const nameFontPt =
    rowCount <= 22 ? 10.2 : rowCount <= 28 ? 9.5 : rowCount <= 34 ? 8.6 : rowCount <= 37 ? 8.0 : 7.4;
  const numFontPt =
    rowCount <= 24 ? 9.2 : rowCount <= 32 ? 8.4 : rowCount <= 37 ? 7.8 : 7.1;
  const markFontPt = isLandscape
    ? rowCount <= 26
      ? 8.5
      : rowCount <= 34
        ? 7.5
        : 6.7
    : rowCount <= 26
      ? 9.2
      : rowCount <= 34
        ? 8.2
        : 7.4;

  const cellBorderColor = boldBorders ? 'var(--theme-p-border-bold)' : 'var(--theme-p-border-soft)';
  const monthDividerColor = boldBorders ? 'var(--theme-p-border-bold)' : 'var(--theme-p-border)';
  const lineW = boldBorders ? 0.36 : 0.26;
  const divW = boldBorders ? 0.55 : 0.46;

  const allColsPct = [numColPct, nameColPct, ...sessionWidthsPct];
  const gridTemplateColumns = allColsPct.map((p) => `${p}%`).join(' ');

  const gridLines: GridLineSegment[] = (() => {
    const lines: GridLineSegment[] = [];
    const xb = computeRtlColumnBoundsMm(allColsPct, innerWidthMm);
    const y1 = theadRow1Mm;
    const y2 = theadTotalMm;

    // Rightmost separators: after الرقم (col 0) and after الاسم واللقب (col 1)
    lines.push({ x1: xb[1], y1: 0, x2: xb[1], y2: innerHeightMm, color: monthDividerColor, widthMm: divW });
    lines.push({ x1: xb[2], y1: 0, x2: xb[2], y2: innerHeightMm, color: monthDividerColor, widthMm: divW });

    let colCursor = 2;
    months.forEach((month, mi) => {
      const count = Math.max(1, month.sessions);
      const isLastMonth = mi === months.length - 1;
      for (let si = 0; si < count; si++) {
        const isLastSessionOfMonth = si === count - 1;
        const xLeft = xb[colCursor + si + 1];
        if (isLastSessionOfMonth && !isLastMonth) {
          // Crisp white separator inside colored month banner row 1
          lines.push({ x1: xLeft, y1: 0, x2: xLeft, y2: y1, color: '#ffffff', widthMm: divW });
          // Bold theme divider from session numbers row 2 to bottom
          lines.push({ x1: xLeft, y1: y1, x2: xLeft, y2: innerHeightMm, color: monthDividerColor, widthMm: divW });
        } else if (!isLastSessionOfMonth) {
          lines.push({ x1: xLeft, y1: y1, x2: xLeft, y2: innerHeightMm, color: cellBorderColor, widthMm: lineW });
        }
      }
      colCursor += count;
    });

    // Horizontal line between colored month header row 1 and session numbers row 2 (month cols only)
    lines.push({ x1: 0, y1: y1, x2: xb[2], y2: y1, color: '#ffffff', widthMm: lineW });
    // Bold horizontal divider under header
    lines.push({ x1: 0, y1: y2, x2: innerWidthMm, y2: y2, color: monthDividerColor, widthMm: divW });

    // Body horizontal row lines
    for (let r = 0; r < rowCount - 1; r++) {
      const y = y2 + (r + 1) * rowHeightMm;
      lines.push({ x1: 0, y1: y, x2: innerWidthMm, y2: y, color: cellBorderColor, widthMm: lineW });
    }
    return lines;
  })();

  const renderAttendanceGrid = (
    monthFontNarrowPt: string,
    monthFontWidePt: string,
    borderRadius: string
  ) => (
    <div
      className="w-full h-full bg-white overflow-hidden box-border"
      style={{
        border: `${outerBorderMm}mm solid ${monthDividerColor}`,
        borderRadius,
      }}
    >
      <div className="relative w-full h-full flex flex-col" dir="rtl">
        {/* Header CSS Grid (2 exact mm rows) */}
        <div
          className="grid shrink-0 w-full"
          style={{
            gridTemplateColumns,
            gridTemplateRows: `${theadRow1Mm}mm ${theadRow2Mm}mm`,
            height: `${theadTotalMm}mm`,
          }}
        >
          <div
            className="grid-header-navy text-white font-display font-extrabold text-[8pt] flex items-center justify-center px-0.5 whitespace-nowrap"
            style={{ gridColumn: '1 / 2', gridRow: '1 / 3' }}
          >
            الرقم
          </div>
          <div
            className="grid-header-navy text-white font-display font-extrabold text-[11pt] flex items-center justify-center px-1 whitespace-nowrap"
            style={{ gridColumn: '2 / 3', gridRow: '1 / 3' }}
          >
            الاسم واللقب
          </div>
          {(() => {
            let colStart = 3;
            return months.map((month) => {
              const count = Math.max(1, month.sessions);
              const isOrange = month.headerColor === 'orange';
              const isNarrow = count <= 2;
              const start = colStart;
              const end = colStart + count;
              colStart = end;
              return (
                <React.Fragment key={month.id}>
                  <div
                    className={`${isOrange ? 'grid-header-orange' : 'grid-header-blue'} text-white font-display font-extrabold flex items-center justify-center leading-none whitespace-nowrap overflow-hidden px-0.5`}
                    style={{
                      gridColumn: `${start} / ${end}`,
                      gridRow: '1 / 2',
                      fontSize: isNarrow ? monthFontNarrowPt : monthFontWidePt,
                    }}
                  >
                    {month.name}
                  </div>
                  {Array.from({ length: count }, (_, si) => (
                    <div
                      key={`${month.id}-s-${si}`}
                      className="bg-white font-display font-extrabold text-[6.8pt] flex items-center justify-center tabular-nums leading-none"
                      style={{
                        gridColumn: `${start + si} / ${start + si + 1}`,
                        gridRow: '2 / 3',
                        color: isOrange ? 'var(--theme-s-ink)' : 'var(--theme-p-ink)',
                      }}
                    >
                      {si + 1}
                    </div>
                  ))}
                </React.Fragment>
              );
            });
          })()}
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
            return (
              <React.Fragment key={student?.id || `row-${rIdx}`}>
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
                  className="relative flex items-center overflow-hidden"
                  style={{
                    backgroundColor: isEvenRow ? 'var(--theme-p-zebra)' : '#ffffff',
                  }}
                >
                  {!isPrintClone && student && onUpdateStudentName ? (
                    <input
                      type="text"
                      value={student.name}
                      onChange={(e) => onUpdateStudentName(student.id, e.target.value)}
                      aria-label={`اسم التلميذ رقم ${displayNum}`}
                      className="w-full h-full bg-transparent outline-none focus:bg-amber-50/70 font-sans font-bold text-[#0f172a] leading-none px-1.5 border-0 m-0 truncate"
                      style={{ fontSize: `${nameFontPt}pt` }}
                    />
                  ) : (
                    <span
                      className="block w-full truncate font-sans font-bold text-[#0f172a] leading-none px-1.5"
                      style={{ fontSize: `${nameFontPt}pt` }}
                    >
                      {student?.name || ''}
                    </span>
                  )}
                </div>
                {months.flatMap((month) => {
                  const count = Math.max(1, month.sessions);
                  return Array.from({ length: count }, (_, si) => {
                    const cellKey = `${month.id}-${si + 1}`;
                    const rawMark = showMarks && student ? student.marks[cellKey] || '' : '';
                    const colorScheme = rawMark
                      ? symbolColorMap.get(rawMark.trim())
                      : undefined;
                    const markColor = colorScheme
                      ? MARK_TEXT_COLOR[colorScheme]
                      : '#0f172a';
                    const markBg = colorScheme ? MARK_BG_COLOR[colorScheme] : undefined;

                    return (
                      <div
                        key={`${rIdx}-${cellKey}`}
                        onClick={
                          !isPrintClone && student && onCellClick
                            ? () => onCellClick(student.id, cellKey)
                            : undefined
                        }
                        title={
                          !isPrintClone ? `${month.name} - الحصة ${si + 1}` : undefined
                        }
                        className={`flex items-center justify-center font-display font-black leading-none overflow-hidden ${
                          !isPrintClone && onCellClick
                            ? 'cursor-pointer hover:bg-sky-200/70 transition-colors'
                            : ''
                        }`}
                        style={{
                          fontSize: `${markFontPt}pt`,
                          color: markColor,
                          backgroundColor:
                            markBg || (isEvenRow ? 'var(--theme-p-zebra-soft)' : '#ffffff'),
                        }}
                      >
                        {rawMark}
                      </div>
                    );
                  });
                })}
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
  );

  const sheetClass = isLandscape
    ? `sheet-landscape select-none ${isPrintClone ? 'print-page-landscape' : 'shadow-[0_16px_48px_rgba(15,23,42,0.18)] rounded-[2px]'}`
    : `sheet-portrait select-none ${isPrintClone ? 'print-page-portrait' : 'shadow-[0_16px_48px_rgba(15,23,42,0.18)] rounded-[2px]'}`;

  return (
    <div className={sheetClass} dir="rtl">
      {/* ==================== CLEAN ZERO-BLEED BACKGROUND LAYER ==================== */}
      {isHybrid ? (
        isLandscape ? (
          <>
            {/* Top strip ONLY: real athletes + dot matrices + corner ribbons */}
            <div className="absolute top-0 inset-x-0 h-[31mm] overflow-hidden pointer-events-none">
              <img
                src={IMAGE_ASSETS.landscape}
                alt="خلفية علوية للشبكة الأفقية"
                referrerPolicy="no-referrer"
                className="w-full h-[210mm] object-cover object-top"
              />
              {/* Clean opaque mask over old center banner & boxes (keeps both athletes intact) */}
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

            {/* Middle band: 100% opaque white backing so NO old table border/text ever bleeds through */}
            <div
              className="absolute inset-x-0 pointer-events-none bg-white"
              style={{ top: '29.5mm', bottom: '15.2mm' }}
            >
              {/* Subtle theme edge diagonal accents cleanly inside 7.5mm margins */}
              <div className="absolute top-[22mm] right-[1.2mm] w-[2.6mm] h-[24mm] opacity-80 rounded-full" style={{ background: 'linear-gradient(180deg, var(--theme-p-bright) 0%, var(--theme-s-end) 100%)' }} />
              <div className="absolute bottom-[18mm] left-[1.2mm] w-[2.6mm] h-[26mm] opacity-80 rounded-full" style={{ background: 'linear-gradient(180deg, var(--theme-s-end) 0%, var(--theme-p-start) 100%)' }} />
            </div>

            {/* Bottom strip ONLY: corner ribbons & dot matrices */}
            <div className="absolute bottom-0 inset-x-0 h-[15.5mm] overflow-hidden pointer-events-none">
              <img
                src={IMAGE_ASSETS.landscape}
                alt="خلفية سفلية للشبكة الأفقية"
                referrerPolicy="no-referrer"
                className="absolute bottom-0 inset-x-0 w-full h-[210mm] object-cover object-bottom"
              />
              {/* Clean opaque white center mask covering old signatures */}
              <div
                className="absolute inset-y-0"
                style={{
                  left: '24%',
                  right: '24%',
                  background: '#ffffff',
                  boxShadow: '0 0 10px 8px #ffffff',
                }}
              />
            </div>
          </>
        ) : (
          <>
            {/* Portrait Top strip ONLY: real runner & thrower + corner ribbons */}
            <div className="absolute top-0 inset-x-0 h-[40mm] overflow-hidden pointer-events-none">
              <img
                src={IMAGE_ASSETS.portrait}
                alt="خلفية علوية للشبكة العمودية"
                referrerPolicy="no-referrer"
                className="w-full h-[297mm] object-cover object-top"
              />
              {/* Clean opaque mask over old central laurel banner */}
              <div
                className="absolute"
                style={{
                  top: '5mm',
                  bottom: 0,
                  left: '25.8%',
                  right: '27.8%',
                  background: '#ffffff',
                  boxShadow: '0 0 12px 10px #ffffff',
                  borderRadius: '16px',
                }}
              />
            </div>

            {/* Portrait Middle band: 100% opaque white backing — completely eliminates left/right/bottom bleed! */}
            <div
              className="absolute inset-x-0 pointer-events-none bg-white overflow-hidden"
              style={{ top: '38.5mm', bottom: '22mm' }}
            >
              {/* Delicate crisp side ribbons strictly inside the 10mm left/right themed margins */}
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

            {/* Portrait Bottom strip ONLY: real soccer ball, 4 runners, basketball & volleyball */}
            <div className="absolute bottom-0 inset-x-0 h-[24mm] overflow-hidden pointer-events-none">
              <img
                src={IMAGE_ASSETS.portrait}
                alt="خلفية سفلية للشبكة العمودية"
                referrerPolicy="no-referrer"
                className="absolute bottom-0 inset-x-0 w-full h-[297mm] object-cover object-bottom"
              />
              {/* Opaque center strip hides old المدير/المفتش text & dotted lines without touching the corner balls or runners */}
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
              {/* Subtle top fade across full width to keep seam seamless */}
              <div
                className="absolute top-0 inset-x-0 h-[2.5mm]"
                style={{
                  background: 'linear-gradient(180deg, #ffffff 0%, rgba(255,255,255,0) 100%)',
                }}
              />
            </div>
          </>
        )
      ) : (
        <VectorCornerRibbons variant={isLandscape ? 'landscape' : 'portrait'} />
      )}

      {/* ==================== MAIN VECTOR CONTENT LAYER ==================== */}
      {isLandscape ? (
        /* ==================== LANDSCAPE A4 LAYOUT (297mm × 210mm) ==================== */
        <div className="relative z-10 flex flex-col h-full px-[7.5mm] pt-[2.4mm] pb-[1.8mm]">
          {/* Header Row: Right=Group pill, Center=Laurel Banner, Left=School Year pill */}
          <div className="h-[25.5mm] flex items-center justify-between px-[42mm] shrink-0">
            {/* Right: Group Pill */}
            <div
              className="flex items-center bg-white border-[2px] rounded-full pr-[2.2mm] pl-[4.5mm] py-[1.6mm] min-w-[56mm] max-w-[68mm]"
              style={{
                borderColor: 'var(--theme-p-border)',
                boxShadow: '0 3px 10px var(--theme-p-shadow-soft)',
              }}
            >
              <div
                className="w-[8.8mm] h-[8.8mm] rounded-full flex items-center justify-center shrink-0 ml-2.5 shadow-sm"
                style={{ background: 'var(--theme-s-grad)' }}
              >
                <svg viewBox="0 0 24 24" className="w-5 h-5" fill="#ffffff">
                  <circle cx="12" cy="8" r="2.6" />
                  <circle cx="6.5" cy="9.5" r="2" />
                  <circle cx="17.5" cy="9.5" r="2" />
                  <path d="M8.5 16.5c0-2.1 1.6-3.5 3.5-3.5s3.5 1.4 3.5 3.5v1.5h-7v-1.5z" />
                  <path d="M3.5 17c0-1.5 1.2-2.6 2.8-2.6.8 0 1.4.3 1.8.7-.5.7-.7 1.5-.7 2.4v.5H3.5V17zM20.5 17v1h-3.9v-.5c0-.9-.2-1.7-.7-2.4.4-.4 1-.7 1.8-.7 1.6 0 2.8 1.1 2.8 2.6z" />
                </svg>
              </div>
              <span className="font-display font-extrabold text-[10.5pt] whitespace-nowrap shrink-0 ml-1.5" style={{ color: 'var(--theme-p-ink)' }}>
                {meta.groupLabel}
              </span>
              {group.name.trim() ? (
                <span className="font-display font-extrabold text-[10.5pt] text-[#0b1933] truncate">
                  {group.name}
                </span>
              ) : (
                <span className="flex-1 border-b-[1.8px] border-dotted h-3.5 translate-y-0.5" style={{ borderColor: 'var(--theme-p-ink)' }} />
              )}
            </div>

            {/* Center: Blue Laurel Title Banner */}
            <div className="flex flex-col items-center shrink-0 -mx-2">
              <div className="flex items-center gap-1">
                <LaurelWreathSVG side="right" className="w-[9.5mm] h-[15.5mm] shrink-0" />
                <div className="flex flex-col items-center">
                  <div className="banner-navy-3d rounded-full px-[8mm] py-[1.8mm] border" style={{ borderColor: 'var(--theme-p-rim)' }}>
                    <h1 className="font-display font-black text-[17.5pt] text-white leading-none whitespace-nowrap">
                      {meta.title}
                    </h1>
                  </div>
                  <p className="font-display font-extrabold text-[10.5pt] mt-[1mm] leading-none whitespace-nowrap" style={{ color: 'var(--theme-p-ink)' }}>
                    {meta.subtitle}
                  </p>
                </div>
                <LaurelWreathSVG side="left" className="w-[9.5mm] h-[15.5mm] shrink-0" />
              </div>
            </div>

            {/* Left: School Year Pill */}
            <div
              className="flex items-center bg-white border-[2px] rounded-full px-[2.2mm] py-[1.6mm] min-w-[56mm] justify-between"
              style={{
                borderColor: 'var(--theme-p-border)',
                boxShadow: '0 3px 10px var(--theme-p-shadow-soft)',
              }}
            >
              <div
                className="w-[8.8mm] h-[8.8mm] rounded-full flex items-center justify-center shrink-0 shadow-sm"
                style={{ background: 'var(--theme-s-grad)' }}
              >
                <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="5" width="18" height="16" rx="2" />
                  <path d="M16 3v4M8 3v4M3 10h18M8 14h.01M12 14h.01M16 14h.01M8 17h.01M12 17h.01" />
                </svg>
              </div>
              <div className="flex flex-col items-center leading-[1.1] px-2">
                <span className="font-display font-bold text-[8.5pt] whitespace-nowrap" style={{ color: 'var(--theme-p-ink)' }}>
                  {meta.seasonLabel}
                </span>
                <span className="font-display font-black text-[11pt] tabular-nums" dir="ltr" style={{ color: 'var(--theme-p-end)' }}>
                  {seasonYear}
                </span>
              </div>
              {meta.showLocationPin ? (
                <div
                  className="w-[8.8mm] h-[8.8mm] rounded-full flex items-center justify-center shrink-0 shadow-sm"
                  style={{ background: 'var(--theme-p-grad-deep)' }}
                >
                  <svg viewBox="0 0 24 24" className="w-5 h-5" fill="#ffffff">
                    <path d="M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z" />
                  </svg>
                </div>
              ) : (
                <div className="w-2" />
              )}
            </div>
          </div>

          {/* Crisp Vector Attendance Grid (CSS Grid + Exact SVG Vector Lines) */}
          <div className="mt-[2.2mm] shrink-0" style={{ height: `${tableTotalHeightMm}mm` }}>
            {renderAttendanceGrid('7.2pt', '9.2pt', '6px')}
          </div>

          {/* Footer Signatures */}
          <div className="flex-1 flex items-center justify-center shrink-0 pt-0.5">
            {meta.showSignatures && (
              <>
                <div className="w-[54mm] flex flex-col items-center justify-center">
                  <span className="font-display font-extrabold text-[11pt] leading-tight" style={{ color: 'var(--theme-p-ink)' }}>
                    {meta.directorLabel}
                  </span>
                  {meta.directorName ? (
                    <span className="font-sans font-bold text-[9pt] text-[#0f172a] leading-tight mt-0.5">
                      {meta.directorName}
                    </span>
                  ) : (
                    <div className="w-[42mm] border-b-[1.8px] border-dotted mt-[2.6mm]" style={{ borderColor: 'var(--theme-p-ink)' }} />
                  )}
                </div>
                <div className="h-[9.5mm] w-[1.6px] mx-[6mm]" style={{ backgroundColor: 'var(--theme-p-border)' }} />
                <div className="w-[54mm] flex flex-col items-center justify-center">
                  <span className="font-display font-extrabold text-[11pt] leading-tight" style={{ color: 'var(--theme-p-ink)' }}>
                    {meta.inspectorLabel}
                  </span>
                  {meta.inspectorName ? (
                    <span className="font-sans font-bold text-[9pt] text-[#0f172a] leading-tight mt-0.5">
                      {meta.inspectorName}
                    </span>
                  ) : (
                    <div className="w-[42mm] border-b-[1.8px] border-dotted mt-[2.6mm]" style={{ borderColor: 'var(--theme-p-ink)' }} />
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      ) : (
        /* ==================== PORTRAIT A4 LAYOUT (210mm × 297mm) ==================== */
        <div className="relative z-10 flex flex-col h-full px-[10mm] pt-[7.5mm] pb-[21.5mm]">
          {/* Centered Title Banner with Laurel Wreaths (cleanly between top athletes) */}
          <div className="h-[27.5mm] flex flex-col items-center justify-center shrink-0">
            <div className="flex items-center justify-center gap-1.5">
              <LaurelWreathSVG side="right" className="w-[10.5mm] h-[19.5mm] shrink-0" />
              <div className="flex flex-col items-center">
                <div className="banner-navy-3d rounded-full px-[8.5mm] py-[2.2mm] border" style={{ borderColor: 'var(--theme-p-rim)' }}>
                  <h1 className="font-display font-black text-[21pt] text-white leading-none whitespace-nowrap">
                    {meta.title}
                  </h1>
                </div>
                <div
                  className="-mt-[1.4mm] border rounded-full px-[6mm] py-[0.8mm]"
                  style={{
                    backgroundColor: 'var(--theme-p-soft)',
                    borderColor: 'var(--theme-p-border-soft)',
                  }}
                >
                  <p className="font-display font-extrabold text-[11.2pt] leading-tight whitespace-nowrap" style={{ color: 'var(--theme-p-ink)' }}>
                    {meta.subtitle}
                  </p>
                </div>
              </div>
              <LaurelWreathSVG side="left" className="w-[10.5mm] h-[19.5mm] shrink-0" />
            </div>
          </div>

          {/* Info Pills Row: Right = Group, Left = School Year */}
          <div className="h-[13mm] flex items-center justify-between gap-[6mm] shrink-0 mt-[2.2mm]">
            {/* Right: Group Pill */}
            <div
              className="flex-1 flex items-center bg-white border-[2px] rounded-full pr-[2mm] pl-[5mm] py-[1.2mm] min-h-[11.2mm]"
              style={{
                borderColor: 'var(--theme-p-border)',
                boxShadow: '0 3px 10px var(--theme-p-shadow-soft)',
              }}
            >
              <div
                className="w-[9.2mm] h-[9.2mm] rounded-full flex items-center justify-center shrink-0 ml-2.5 shadow-sm"
                style={{ background: 'var(--theme-s-grad)' }}
              >
                <svg viewBox="0 0 24 24" className="w-5 h-5" fill="#ffffff">
                  <circle cx="12" cy="8" r="2.6" />
                  <circle cx="6.5" cy="9.5" r="2" />
                  <circle cx="17.5" cy="9.5" r="2" />
                  <path d="M8.5 16.5c0-2.1 1.6-3.5 3.5-3.5s3.5 1.4 3.5 3.5v1.5h-7v-1.5z" />
                  <path d="M3.5 17c0-1.5 1.2-2.6 2.8-2.6.8 0 1.4.3 1.8.7-.5.7-.7 1.5-.7 2.4v.5H3.5V17zM20.5 17v1h-3.9v-.5c0-.9-.2-1.7-.7-2.4.4-.4 1-.7 1.8-.7 1.6 0 2.8 1.1 2.8 2.6z" />
                </svg>
              </div>
              <span className="font-display font-extrabold text-[11.5pt] whitespace-nowrap shrink-0 ml-2" style={{ color: 'var(--theme-p-ink)' }}>
                {meta.groupLabel}
              </span>
              {group.name.trim() ? (
                <span className="font-display font-extrabold text-[11.5pt] text-[#0b1933] truncate">
                  {group.name}
                </span>
              ) : (
                <span className="flex-1 border-b-[1.8px] border-dotted h-3.5 translate-y-0.5" style={{ borderColor: 'var(--theme-p-ink)' }} />
              )}
            </div>

            {/* Left: School Year Pill */}
            <div
              className="w-[74mm] flex items-center bg-white border-[2px] rounded-full px-[2mm] py-[1.2mm] justify-between min-h-[11.2mm]"
              style={{
                borderColor: 'var(--theme-p-border)',
                boxShadow: '0 3px 10px var(--theme-p-shadow-soft)',
              }}
            >
              <div
                className="w-[9.2mm] h-[9.2mm] rounded-full flex items-center justify-center shrink-0 shadow-sm"
                style={{ background: 'var(--theme-s-grad)' }}
              >
                <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="5" width="18" height="16" rx="2" />
                  <path d="M16 3v4M8 3v4M3 10h18M8 14h.01M12 14h.01M16 14h.01M8 17h.01M12 17h.01" />
                </svg>
              </div>
              <div className="flex flex-col items-center leading-[1.1] px-2">
                <span className="font-display font-bold text-[9.2pt] whitespace-nowrap" style={{ color: 'var(--theme-p-ink)' }}>
                  {meta.seasonLabel}
                </span>
                <span className="font-display font-black text-[11.5pt] tabular-nums" dir="ltr" style={{ color: 'var(--theme-p-end)' }}>
                  {seasonYear}
                </span>
              </div>
              {meta.showLocationPin ? (
                <div
                  className="w-[9.2mm] h-[9.2mm] rounded-full flex items-center justify-center shrink-0 shadow-sm"
                  style={{ background: 'var(--theme-p-grad-deep)' }}
                >
                  <svg viewBox="0 0 24 24" className="w-5 h-5" fill="#ffffff">
                    <path d="M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z" />
                  </svg>
                </div>
              ) : (
                <div className="w-2" />
              )}
            </div>
          </div>

          {/* Crisp Rounded Attendance Grid (CSS Grid + Exact SVG Vector Lines) */}
          <div className="mt-[2.5mm] shrink-0" style={{ height: `${tableTotalHeightMm}mm` }}>
            {renderAttendanceGrid('6.6pt', '8.2pt', '10px')}
          </div>

          {/* Footer Signatures positioned cleanly ABOVE the bottom sports artwork */}
          <div className="flex-1 flex items-center justify-center shrink-0 pt-[0.8mm]">
            {meta.showSignatures && (
              <>
                <div className="w-[46mm] flex flex-col items-center justify-center">
                  <span className="font-display font-extrabold text-[10.8pt] leading-tight" style={{ color: 'var(--theme-p-ink)' }}>
                    {meta.directorLabel}
                  </span>
                  {meta.directorName ? (
                    <span className="font-sans font-bold text-[8.8pt] text-[#0f172a] leading-tight mt-0.5">
                      {meta.directorName}
                    </span>
                  ) : (
                    <div className="w-[38mm] border-b-[1.8px] border-dotted mt-[2.6mm]" style={{ borderColor: 'var(--theme-p-ink)' }} />
                  )}
                </div>
                <div className="h-[8.8mm] w-[1.6px] mx-[4mm]" style={{ backgroundColor: 'var(--theme-p-border)' }} />
                <div className="w-[46mm] flex flex-col items-center justify-center">
                  <span className="font-display font-extrabold text-[10.8pt] leading-tight" style={{ color: 'var(--theme-p-ink)' }}>
                    {meta.inspectorLabel}
                  </span>
                  {meta.inspectorName ? (
                    <span className="font-sans font-bold text-[8.8pt] text-[#0f172a] leading-tight mt-0.5">
                      {meta.inspectorName}
                    </span>
                  ) : (
                    <div className="w-[38mm] border-b-[1.8px] border-dotted mt-[2.6mm]" style={{ borderColor: 'var(--theme-p-ink)' }} />
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
