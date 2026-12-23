import React from 'react';
import { CoverInfo, PedagogicalExemptRow, ThemeStyle } from '../types';
import { PedagogicalPageBackdrop } from './PedagogicalPageBackdrop';
import { DotMatrixSVG } from './SportsIcons';
import {
  GridLineSegment,
  SvgTableGridOverlay,
  computeRtlColumnBoundsMm,
} from './SvgTableGridOverlay';

interface PedagogicalExemptSheetProps {
  rows: PedagogicalExemptRow[];
  articleText: string;
  cover: CoverInfo;
  themeStyle: ThemeStyle;
  boldBorders: boolean;
  isPrintClone?: boolean;
  onUpdateRow?: (
    rowIdx: number,
    patch: Partial<PedagogicalExemptRow>
  ) => void;
}

export function PedagogicalExemptSheet({
  rows,
  articleText,
  cover,
  themeStyle,
  boldBorders,
  isPrintClone = false,
  onUpdateRow,
}: PedagogicalExemptSheetProps) {
  const isHybrid = themeStyle === 'photo-hybrid';

  const tableW = 180;
  const tableH = 166;
  const headH = 11.5;
  const rowCount = 18;
  const rowH = (tableH - headH) / rowCount;
  // الاسم واللقب | القسم | الملاحظات
  const colsPct = [42, 24, 34];

  const lineColor = boldBorders ? 'var(--theme-p-border-bold)' : 'var(--theme-p-border-soft)';
  const lineW = boldBorders ? 0.36 : 0.27;
  const headDivW = boldBorders ? 0.5 : 0.38;

  const gridLines: GridLineSegment[] = (() => {
    const lines: GridLineSegment[] = [];
    const xb = computeRtlColumnBoundsMm(colsPct, tableW);
    for (let i = 1; i < xb.length - 1; i++) {
      lines.push({ x1: xb[i], y1: 0, x2: xb[i], y2: tableH, color: lineColor, widthMm: lineW });
    }
    lines.push({ x1: 0, y1: headH, x2: tableW, y2: headH, color: lineColor, widthMm: headDivW });
    for (let r = 1; r < rowCount; r++) {
      const y = headH + r * rowH;
      lines.push({ x1: 0, y1: y, x2: tableW, y2: y, color: lineColor, widthMm: lineW });
    }
    return lines;
  })();

  const schoolDisplay = cover.leaveInfoBlank ? '' : cover.schoolName;
  const teacherDisplay = cover.leaveInfoBlank ? '' : cover.teacherName;

  return (
    <div
      className={`sheet-portrait select-none ${isPrintClone ? 'print-page-portrait' : 'shadow-[0_16px_48px_rgba(15,23,42,0.18)] rounded-[2px]'}`}
      dir="rtl"
    >
      <PedagogicalPageBackdrop variant="exempt" isHybrid={isHybrid} />

      <DotMatrixSVG className="absolute top-[14mm] left-[38mm] w-[12mm] h-[8mm] opacity-55" />

      <div className="relative z-10 flex flex-col items-center h-full px-[14mm] pt-[8mm] pb-[15mm]">
        {/* Header with Athletes silhouette, Center Title Capsule, and Sports Icons */}
        <div className="w-full flex items-center justify-between gap-2 mb-[3.5mm]">
          {/* Runners silhouette */}
          <svg viewBox="0 0 84 44" className="w-[28mm] h-[14mm] shrink-0" aria-hidden="true">
            <g fill="#0b3c85">
              <circle cx="64" cy="9" r="3.6" />
              <path d="M 62 14 L 56 26 L 63 32 L 59 42 M 63 18 L 72 22 M 58 26 L 50 37" stroke="#0b3c85" strokeWidth="3.2" strokeLinecap="round" fill="none" />
            </g>
            <g fill="#ea580c">
              <circle cx="40" cy="8" r="3.8" />
              <path d="M 38 13 L 32 25 L 40 31 L 36 42 M 39 17 L 49 20 M 34 25 L 24 38" stroke="#ea580c" strokeWidth="3.4" strokeLinecap="round" fill="none" />
            </g>
            <g fill="#0b4da2">
              <circle cx="17" cy="11" r="3.2" />
              <path d="M 16 15 L 12 26 L 19 31 L 16 40 M 17 19 L 25 22 M 13 26 L 6 35" stroke="#0b4da2" strokeWidth="2.8" strokeLinecap="round" fill="none" />
            </g>
          </svg>

          {/* Skewed Title Frame */}
          <div
            className="flex-1 max-w-[94mm] bg-white border-[2px] rounded-[12px] px-4 py-[2mm] text-center shadow-sm relative"
            style={{ borderColor: 'var(--theme-p-end)' }}
          >
            <div
              className="absolute -right-[2.2mm] top-[2mm] bottom-[2mm] w-[2mm] -skew-x-[14deg] rounded-sm"
              style={{ background: 'var(--theme-s-grad)' }}
            />
            <div
              className="absolute -left-[2.2mm] top-[2mm] bottom-[2mm] w-[2mm] -skew-x-[14deg] rounded-sm"
              style={{ background: 'var(--theme-s-grad)' }}
            />
            <h1 className="font-display font-black text-[20pt]" style={{ color: 'var(--theme-p-end)' }}>
              قائمة التلاميذ المعفيين
            </h1>
          </div>

          {/* Balls & Whistle cluster */}
          <svg viewBox="0 0 84 44" className="w-[28mm] h-[14mm] shrink-0" aria-hidden="true">
            <circle cx="64" cy="17" r="11" fill="#ffffff" stroke="#0f172a" strokeWidth="1.6" />
            <polygon points="64,12 68,16 66.5,21 61.5,21 60,16" fill="#0f172a" />
            <circle cx="38" cy="18" r="12" fill="#f97316" stroke="#9a3412" strokeWidth="1.5" />
            <path d="M 27 18 H 49 M 38 6 V 30" stroke="#7c2d12" strokeWidth="1.3" />
            <path d="M 10 26 H 25 A 6.5 6.5 0 1 1 18 35 L 10 30 Z" fill="#0b4da2" stroke="#ffffff" strokeWidth="1.2" />
          </svg>
        </div>

        {/* School / Teacher / Season Info Strip */}
        <div className="w-full flex items-start justify-between gap-4 mb-[3mm] text-[10.5pt] font-display font-extrabold">
          <div className="space-y-1 flex-1">
            <div className="flex items-center gap-2">
              <span style={{ color: 'var(--theme-p-end)' }}>المؤسسة :</span>
              <span className="border-b border-dotted border-slate-500 min-w-[54mm] text-slate-900 text-[10pt] pb-0.5">
                {schoolDisplay}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span style={{ color: 'var(--theme-p-end)' }}>الأستاذ :</span>
              <span className="border-b border-dotted border-slate-500 min-w-[56mm] text-slate-900 text-[10pt] pb-0.5">
                {teacherDisplay}
              </span>
            </div>
          </div>
          <div className="pt-2 shrink-0" style={{ color: 'var(--theme-p-end)' }}>
            السنة الدراسية : <span className="tabular-nums font-black">{cover.seasonYear}</span>
          </div>
        </div>

        {/* Article 33 Legal Notice Box */}
        <div
          className="w-full rounded-[10px] border-[1.6px] bg-white px-3.5 py-[2.5mm] flex items-center gap-3 mb-[4.5mm] shadow-xs relative overflow-hidden"
          style={{ borderColor: 'var(--theme-p-border)' }}
        >
          <div
            className="absolute right-0 inset-y-0 w-[1.8mm]"
            style={{ background: 'var(--theme-s-grad)' }}
          />
          <p className="flex-1 text-[9.5pt] font-bold leading-[1.55] text-slate-900 pr-2">
            <span className="font-display font-black text-[10.5pt]" style={{ color: 'var(--theme-s-end)' }}>
              المادة 33:{' '}
            </span>
            {articleText}
          </p>
          <svg viewBox="0 0 42 42" className="w-[12mm] h-[12mm] shrink-0" aria-hidden="true">
            <rect x="6" y="4" width="24" height="32" rx="2" fill="#ffffff" stroke="#0b3c85" strokeWidth="1.8" />
            <line x1="10" y1="11" x2="24" y2="11" stroke="#0b3c85" strokeWidth="1.6" />
            <line x1="10" y1="17" x2="20" y2="17" stroke="#0b3c85" strokeWidth="1.6" />
            <line x1="10" y1="23" x2="18" y2="23" stroke="#0b3c85" strokeWidth="1.6" />
            <line x1="27" y1="14" x2="27" y2="33" stroke="#ea580c" strokeWidth="2" />
            <line x1="18" y1="18" x2="36" y2="18" stroke="#ea580c" strokeWidth="1.8" />
            <polygon points="15,27 21,27 18,18" fill="#fb923c" fillOpacity="0.45" stroke="#ea580c" strokeWidth="1.3" />
            <polygon points="33,27 39,27 36,18" fill="#fb923c" fillOpacity="0.45" stroke="#ea580c" strokeWidth="1.3" />
          </svg>
        </div>

        {/* Exempt Students Table */}
        <div
          className="relative rounded-[10px] overflow-hidden border-[1.6px] bg-white shadow-sm"
          style={{
            width: `${tableW}mm`,
            height: `${tableH}mm`,
            borderColor: 'var(--theme-p-border)',
          }}
        >
          <div
            className="w-full h-full grid"
            style={{
              gridTemplateColumns: colsPct.map((p) => `${p}%`).join(' '),
              gridTemplateRows: `${headH}mm repeat(${rowCount}, ${rowH}mm)`,
            }}
          >
            {['الاسم واللقب', 'القسم', 'الملاحظات'].map((hdr, hIdx) => (
              <div
                key={hdr}
                className="relative flex items-center justify-center font-display font-black text-[11.5pt] text-white overflow-hidden"
                style={{ background: 'var(--theme-p-grad-deep)' }}
              >
                {/* Orange diagonal corner ribbon matching image */}
                <span
                  className="absolute top-0 right-0 w-[6mm] h-full -skew-x-[32deg] translate-x-[3mm] opacity-90"
                  style={{ background: 'var(--theme-s-grad)' }}
                />
                {hIdx === 2 && (
                  <span
                    className="absolute top-0 left-0 w-[6mm] h-full -skew-x-[32deg] -translate-x-[3mm] opacity-90"
                    style={{ background: 'var(--theme-s-grad)' }}
                  />
                )}
                <span className="relative z-10">{hdr}</span>
              </div>
            ))}

            {Array.from({ length: rowCount }, (_, rIdx) => {
              const row = rows[rIdx] || { studentName: '', section: '', notes: '' };
              const rowBg = rIdx % 2 === 1 ? 'var(--theme-p-zebra-soft)' : '#ffffff';
              return (
                <React.Fragment key={rIdx}>
                  <div className="flex items-center px-2.5" style={{ backgroundColor: rowBg }}>
                    {isPrintClone ? (
                      <span className="text-[9.5pt] font-bold text-slate-900 truncate w-full text-right">
                        {row.studentName}
                      </span>
                    ) : (
                      <input
                        type="text"
                        value={row.studentName}
                        onChange={(e) => onUpdateRow?.(rIdx, { studentName: e.target.value })}
                        className="w-full h-full bg-transparent text-[9.5pt] font-bold text-slate-900 focus:outline-none focus:bg-sky-50/70 text-right"
                      />
                    )}
                  </div>
                  <div className="flex items-center justify-center px-1.5" style={{ backgroundColor: rowBg }}>
                    {isPrintClone ? (
                      <span className="text-[9.5pt] font-bold text-slate-900 truncate">
                        {row.section}
                      </span>
                    ) : (
                      <input
                        type="text"
                        value={row.section}
                        onChange={(e) => onUpdateRow?.(rIdx, { section: e.target.value })}
                        className="w-full h-full bg-transparent text-center text-[9.5pt] font-bold text-slate-900 focus:outline-none focus:bg-sky-50/70"
                      />
                    )}
                  </div>
                  <div className="flex items-center px-2" style={{ backgroundColor: rowBg }}>
                    {isPrintClone ? (
                      <span className="text-[9pt] font-bold text-slate-800 truncate w-full text-right">
                        {row.notes}
                      </span>
                    ) : (
                      <input
                        type="text"
                        value={row.notes}
                        onChange={(e) => onUpdateRow?.(rIdx, { notes: e.target.value })}
                        className="w-full h-full bg-transparent text-[9pt] font-bold text-slate-800 focus:outline-none focus:bg-sky-50/70 text-right"
                      />
                    )}
                  </div>
                </React.Fragment>
              );
            })}
          </div>
          <SvgTableGridOverlay widthMm={tableW} heightMm={tableH} lines={gridLines} />
        </div>

        {/* Bottom Signatures */}
        <div className="w-full flex items-end justify-between mt-auto pt-[3mm] px-4">
          <div className="text-center">
            <p className="font-display font-black text-[12pt] mb-2" style={{ color: 'var(--theme-p-end)' }}>
              الأستاذ:
            </p>
            <div className="w-[44mm] border-b border-dotted border-slate-500" />
          </div>

          <div className="flex items-center gap-2 opacity-75">
            <div className="w-[14mm] h-[1px] bg-slate-400" />
            <span className="w-2 h-2 rounded-full bg-[#0b3c85]" />
            <span className="w-2 h-2 rounded-full bg-[#ea580c]" />
            <span className="w-2 h-2 rounded-full bg-[#0b3c85]" />
            <div className="w-[14mm] h-[1px] bg-slate-400" />
          </div>

          <div className="text-center">
            <p className="font-display font-black text-[12pt] mb-2" style={{ color: 'var(--theme-p-end)' }}>
              المدير(ة):
            </p>
            <div className="w-[44mm] border-b border-dotted border-slate-500" />
          </div>
        </div>
      </div>
    </div>
  );
}
