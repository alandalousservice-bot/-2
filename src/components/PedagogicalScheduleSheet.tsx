import React from 'react';
import {
  PedagogicalAssignedClassRow,
  PedagogicalScheduleRow,
  ThemeStyle,
} from '../types';
import { SchoolIllustrationSVG } from './PedagogicalEquipmentIcons';
import { PedagogicalPageBackdrop } from './PedagogicalPageBackdrop';
import { DotMatrixSVG } from './SportsIcons';
import {
  GridLineSegment,
  SvgTableGridOverlay,
  computeRtlColumnBoundsMm,
} from './SvgTableGridOverlay';

interface PedagogicalScheduleSheetProps {
  scheduleRows: PedagogicalScheduleRow[];
  assignedClasses: PedagogicalAssignedClassRow[];
  themeStyle: ThemeStyle;
  boldBorders: boolean;
  isPrintClone?: boolean;
  onUpdateScheduleCell?: (
    rowIdx: number,
    field: keyof PedagogicalScheduleRow,
    value: string
  ) => void;
  onUpdateAssignedCell?: (
    rowIdx: number,
    field: keyof PedagogicalAssignedClassRow,
    value: string
  ) => void;
}

export function PedagogicalScheduleSheet({
  scheduleRows,
  assignedClasses,
  themeStyle,
  boldBorders,
  isPrintClone = false,
  onUpdateScheduleCell,
  onUpdateAssignedCell,
}: PedagogicalScheduleSheetProps) {
  const isHybrid = themeStyle === 'photo-hybrid';

  const lineColor = boldBorders ? 'var(--theme-p-border-bold)' : 'var(--theme-p-rim)';
  const headLineColor = boldBorders ? 'var(--theme-p-border-bold)' : 'var(--theme-p-border-soft)';
  const lineW = boldBorders ? 0.36 : 0.28;
  const divW = boldBorders ? 0.48 : 0.36;

  // Table 1 (التوقيت الأسبوعي) geometry in exact mm
  const t1W = 178;
  const t1H = 82;
  const t1HeadH = 10;
  const t1Rows = 7;
  const t1RowH = (t1H - t1HeadH) / t1Rows;
  const t1ColsPct = [15, 17, 17, 17, 17, 17]; // الفترة | الأحد | الإثنين | الثلاثاء | الأربعاء | الخميس

  const t1Lines: GridLineSegment[] = (() => {
    const lines: GridLineSegment[] = [];
    const xb = computeRtlColumnBoundsMm(t1ColsPct, t1W);
    for (let i = 1; i < xb.length - 1; i++) {
      lines.push({ x1: xb[i], y1: 0, x2: xb[i], y2: t1H, color: i === 1 ? headLineColor : lineColor, widthMm: i === 1 ? divW : lineW });
    }
    lines.push({ x1: 0, y1: t1HeadH, x2: t1W, y2: t1HeadH, color: headLineColor, widthMm: divW });
    for (let r = 1; r < t1Rows; r++) {
      const y = t1HeadH + r * t1RowH;
      lines.push({ x1: 0, y1: y, x2: t1W, y2: y, color: lineColor, widthMm: lineW });
    }
    return lines;
  })();

  // Table 2 (الأقسام المسندة للأستاذ) geometry in exact mm
  const t2W = 178;
  const t2H = 90;
  const t2HeadH = 10;
  const t2Rows = 8;
  const t2RowH = (t2H - t2HeadH) / t2Rows;
  const t2ColsPct = [9, 20, 14, 15, 15, 27]; // الرقم | المستوى | القسم | الفوج | عدد التلاميذ | ملاحظات

  const t2Lines: GridLineSegment[] = (() => {
    const lines: GridLineSegment[] = [];
    const xb = computeRtlColumnBoundsMm(t2ColsPct, t2W);
    for (let i = 1; i < xb.length - 1; i++) {
      lines.push({ x1: xb[i], y1: 0, x2: xb[i], y2: t2H, color: lineColor, widthMm: lineW });
    }
    lines.push({ x1: 0, y1: t2HeadH, x2: t2W, y2: t2HeadH, color: headLineColor, widthMm: divW });
    for (let r = 1; r < t2Rows; r++) {
      const y = t2HeadH + r * t2RowH;
      lines.push({ x1: 0, y1: y, x2: t2W, y2: y, color: lineColor, widthMm: lineW });
    }
    return lines;
  })();

  const scheduleCols: { key: keyof PedagogicalScheduleRow; label: string }[] = [
    { key: 'period', label: 'الفترة' },
    { key: 'sun', label: 'الأحد' },
    { key: 'mon', label: 'الإثنين' },
    { key: 'tue', label: 'الثلاثاء' },
    { key: 'wed', label: 'الأربعاء' },
    { key: 'thu', label: 'الخميس' },
  ];

  const assignedCols: { key: keyof PedagogicalAssignedClassRow; label: string }[] = [
    { key: 'num', label: 'الرقم' },
    { key: 'level', label: 'المستوى' },
    { key: 'section', label: 'القسم' },
    { key: 'group', label: 'الفوج' },
    { key: 'studentsCount', label: 'عدد التلاميذ' },
    { key: 'notes', label: 'ملاحظات' },
  ];

  return (
    <div
      className={`sheet-portrait select-none ${isPrintClone ? 'print-page-portrait' : 'shadow-[0_16px_48px_rgba(15,23,42,0.18)] rounded-[2px]'}`}
      dir="rtl"
    >
      <PedagogicalPageBackdrop variant="schedule" isHybrid={isHybrid} />

      <DotMatrixSVG className="absolute bottom-[10mm] right-[26mm] w-[14mm] h-[8mm] opacity-55" />

      <div className="relative z-10 flex flex-col h-full px-[12mm] pt-[7mm] pb-[12mm]">
        {/* Header Title & School Building */}
        <div className="relative flex items-center justify-center h-[30mm] mb-[3mm]">
          <SchoolIllustrationSVG className="absolute left-0 top-0 w-[58mm] h-[30mm] opacity-90" />
          <div className="text-center flex flex-col items-center">
            <h1
              className="font-display font-black text-[24pt] leading-[1.12]"
              style={{ color: 'var(--theme-p-end)' }}
            >
              التوقيت الأسبوعي
            </h1>
            <h2
              className="font-display font-black text-[20pt] leading-[1.12]"
              style={{ color: 'var(--theme-s-end)' }}
            >
              والأقسام المسندة للأستاذ
            </h2>
            <div
              className="w-[54mm] h-[1.1mm] rounded-full mt-[1.5mm]"
              style={{ background: 'var(--theme-s-grad-h)' }}
            />
          </div>
        </div>

        {/* Section 1: التوقيت الأسبوعي */}
        <section
          className="rounded-[12px] border-[1.4px] bg-white overflow-hidden mb-[5mm] shadow-sm"
          style={{ borderColor: 'var(--theme-p-rim)' }}
        >
          <div
            className="h-[9.5mm] flex items-center justify-between px-3 text-white"
            style={{ background: 'var(--theme-p-grad-h)' }}
          >
            <div
              className="w-[8mm] h-[8mm] rounded-full flex items-center justify-center font-display font-black text-[13pt] text-white border-2 border-white shadow-sm tabular-nums"
              style={{ background: 'var(--theme-s-grad)' }}
            >
              1
            </div>
            <h3 className="font-display font-black text-[14pt]">التوقيت الأسبوعي</h3>
            <div
              className="w-[8mm] h-[8mm] rounded-full bg-white flex items-center justify-center shadow-sm"
              style={{ color: 'var(--theme-p-end)' }}
            >
              <svg viewBox="0 0 24 24" className="w-[4.6mm] h-[4.6mm]" fill="none" stroke="currentColor" strokeWidth="2.1">
                <rect x="3" y="5" width="18" height="16" rx="2" />
                <line x1="3" y1="10" x2="21" y2="10" />
                <line x1="8" y1="3" x2="8" y2="7" />
                <line x1="16" y1="3" x2="16" y2="7" />
              </svg>
            </div>
          </div>

          <div className="p-[3.5mm] flex justify-center">
            <div
              className="relative rounded-[8px] overflow-hidden border-[1.3px] bg-white"
              style={{
                width: `${t1W}mm`,
                height: `${t1H}mm`,
                borderColor: headLineColor,
              }}
            >
              <div
                className="w-full h-full grid"
                style={{
                  gridTemplateColumns: t1ColsPct.map((p) => `${p}%`).join(' '),
                  gridTemplateRows: `${t1HeadH}mm repeat(${t1Rows}, ${t1RowH}mm)`,
                }}
              >
                {scheduleCols.map((col) => (
                  <div
                    key={col.key}
                    className="flex items-center justify-center font-display font-black text-[10.5pt]"
                    style={{
                      backgroundColor: 'var(--theme-p-soft)',
                      color: 'var(--theme-p-end)',
                    }}
                  >
                    {col.label}
                  </div>
                ))}

                {Array.from({ length: t1Rows }, (_, rIdx) => {
                  const row = scheduleRows[rIdx] || {
                    period: '',
                    sun: '',
                    mon: '',
                    tue: '',
                    wed: '',
                    thu: '',
                  };
                  const rowBg = rIdx % 2 === 1 ? '#f8fbff' : '#ffffff';
                  return scheduleCols.map((col) => (
                    <div
                      key={`${rIdx}-${col.key}`}
                      className="flex items-center justify-center px-1"
                      style={{ backgroundColor: col.key === 'period' ? '#f1f7fd' : rowBg }}
                    >
                      {isPrintClone ? (
                        <span
                          className={`text-center truncate w-full ${
                            col.key === 'period'
                              ? 'font-display font-bold text-[8.5pt] tabular-nums text-slate-800'
                              : 'font-bold text-[9pt] text-slate-900'
                          }`}
                        >
                          {row[col.key]}
                        </span>
                      ) : (
                        <input
                          type="text"
                          value={row[col.key]}
                          onChange={(e) =>
                            onUpdateScheduleCell?.(rIdx, col.key, e.target.value)
                          }
                          className={`w-full h-full bg-transparent text-center focus:outline-none focus:bg-sky-50/70 ${
                            col.key === 'period'
                              ? 'font-display font-bold text-[8.5pt] tabular-nums text-slate-800'
                              : 'font-bold text-[9pt] text-slate-900'
                          }`}
                        />
                      )}
                    </div>
                  ));
                })}
              </div>
              <SvgTableGridOverlay widthMm={t1W} heightMm={t1H} lines={t1Lines} />
            </div>
          </div>
        </section>

        {/* Section 2: الأقسام المسندة للأستاذ */}
        <section
          className="flex-1 rounded-[12px] border-[1.4px] bg-white overflow-hidden flex flex-col shadow-sm"
          style={{ borderColor: 'var(--theme-p-rim)' }}
        >
          <div
            className="h-[9.5mm] flex items-center justify-between px-3 text-white shrink-0"
            style={{ background: 'var(--theme-p-grad-h)' }}
          >
            <div
              className="w-[8mm] h-[8mm] rounded-full flex items-center justify-center font-display font-black text-[13pt] text-white border-2 border-white shadow-sm tabular-nums"
              style={{ background: 'var(--theme-s-grad)' }}
            >
              2
            </div>
            <h3 className="font-display font-black text-[14pt]">الأقسام المسندة للأستاذ</h3>
            <div
              className="w-[8mm] h-[8mm] rounded-full bg-white flex items-center justify-center shadow-sm"
              style={{ color: 'var(--theme-p-end)' }}
            >
              <svg viewBox="0 0 24 24" className="w-[4.8mm] h-[4.8mm]" fill="currentColor">
                <circle cx="9" cy="8" r="3.2" />
                <circle cx="16.5" cy="9" r="2.6" />
                <path d="M3 19c0-3 2.7-5 6-5s6 2 6 5M14.5 14.5c2.5 0 5.5 1.4 5.5 4.5" />
              </svg>
            </div>
          </div>

          <div className="flex-1 p-[3.5mm] flex items-center justify-center">
            <div
              className="relative rounded-[8px] overflow-hidden border-[1.3px] bg-white"
              style={{
                width: `${t2W}mm`,
                height: `${t2H}mm`,
                borderColor: headLineColor,
              }}
            >
              <div
                className="w-full h-full grid"
                style={{
                  gridTemplateColumns: t2ColsPct.map((p) => `${p}%`).join(' '),
                  gridTemplateRows: `${t2HeadH}mm repeat(${t2Rows}, ${t2RowH}mm)`,
                }}
              >
                {assignedCols.map((col) => (
                  <div
                    key={col.key}
                    className="flex items-center justify-center font-display font-black text-[10pt]"
                    style={{
                      backgroundColor: 'var(--theme-p-soft)',
                      color: 'var(--theme-p-end)',
                    }}
                  >
                    {col.label}
                  </div>
                ))}

                {Array.from({ length: t2Rows }, (_, rIdx) => {
                  const row = assignedClasses[rIdx] || {
                    num: String(rIdx + 1).padStart(2, '0'),
                    level: '',
                    section: '',
                    group: '',
                    studentsCount: '',
                    notes: '',
                  };
                  const rowBg = rIdx % 2 === 1 ? '#f8fbff' : '#ffffff';
                  return assignedCols.map((col) => (
                    <div
                      key={`${rIdx}-${col.key}`}
                      className="flex items-center justify-center px-1"
                      style={{ backgroundColor: rowBg }}
                    >
                      {isPrintClone ? (
                        <span
                          className={`text-center truncate w-full ${
                            col.key === 'num' || col.key === 'studentsCount'
                              ? 'font-display font-bold text-[9pt] tabular-nums text-slate-800'
                              : 'font-bold text-[9pt] text-slate-900'
                          }`}
                        >
                          {row[col.key]}
                        </span>
                      ) : (
                        <input
                          type="text"
                          value={row[col.key]}
                          onChange={(e) =>
                            onUpdateAssignedCell?.(rIdx, col.key, e.target.value)
                          }
                          className={`w-full h-full bg-transparent text-center focus:outline-none focus:bg-sky-50/70 ${
                            col.key === 'num' || col.key === 'studentsCount'
                              ? 'font-display font-bold text-[9pt] tabular-nums text-slate-800'
                              : 'font-bold text-[9pt] text-slate-900'
                          }`}
                        />
                      )}
                    </div>
                  ));
                })}
              </div>
              <SvgTableGridOverlay widthMm={t2W} heightMm={t2H} lines={t2Lines} />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
