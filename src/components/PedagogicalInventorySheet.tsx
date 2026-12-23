import React from 'react';
import { IMAGE_ASSETS } from '../defaults';
import { CoverInfo, PedagogicalInventoryRow, ThemeStyle } from '../types';
import { EquipmentItemSVG } from './PedagogicalEquipmentIcons';
import { PedagogicalPageBackdrop } from './PedagogicalPageBackdrop';
import {
  GridLineSegment,
  SvgTableGridOverlay,
  computeRtlColumnBoundsMm,
} from './SvgTableGridOverlay';

interface PedagogicalInventorySheetProps {
  rows: PedagogicalInventoryRow[];
  cover: CoverInfo;
  themeStyle: ThemeStyle;
  boldBorders: boolean;
  isPrintClone?: boolean;
  onUpdateRow?: (
    rowIdx: number,
    patch: Partial<PedagogicalInventoryRow>
  ) => void;
}

export function PedagogicalInventorySheet({
  rows,
  cover,
  themeStyle,
  boldBorders,
  isPrintClone = false,
  onUpdateRow,
}: PedagogicalInventorySheetProps) {
  const isHybrid = themeStyle === 'photo-hybrid';

  const tableW = 178;
  const tableH = 198;
  const headH = 11;
  const rowCount = 20;
  const rowH = (tableH - headH) / rowCount;
  // الرقم | العتاد | الكمية | الحالة | الملاحظات
  const colsPct = [9, 31, 14, 17, 29];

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

  return (
    <div
      className={`sheet-portrait select-none ${isPrintClone ? 'print-page-portrait' : 'shadow-[0_16px_48px_rgba(15,23,42,0.18)] rounded-[2px]'}`}
      dir="rtl"
    >
      <PedagogicalPageBackdrop variant="inventory" isHybrid={isHybrid} />

      <div className="relative z-10 flex flex-col items-center h-full px-[14mm] pt-[7mm] pb-[11mm]">
        {/* Top Ministry Emblem + Algerian Flag + Title */}
        <div className="w-full flex items-center justify-between mb-[1mm]">
          <div className="flex items-center gap-1.5">
            {cover.customLogoUrl ? (
              <img
                src={cover.customLogoUrl}
                alt="شعار المؤسسة"
                className="w-[15mm] h-[15mm] object-contain rounded-full bg-white p-0.5 border"
                style={{ borderColor: 'var(--theme-p-rim)' }}
              />
            ) : (
              <img
                src={IMAGE_ASSETS.ministryEmblem}
                alt="شعار الوزارة"
                referrerPolicy="no-referrer"
                className="w-[16mm] h-[16mm] object-contain"
              />
            )}
            {/* Mini National Flag */}
            <svg viewBox="0 0 36 24" className="w-[11mm] h-[7.5mm] rounded-[2px] border border-slate-300 shadow-xs" aria-hidden="true">
              <rect x="0" y="0" width="18" height="24" fill="#15803d" />
              <rect x="18" y="0" width="18" height="24" fill="#ffffff" />
              <path d="M 20.5 6.5 A 6 6 0 1 0 20.5 17.5 A 4.8 4.8 0 1 1 20.5 6.5 Z" fill="#dc2626" />
              <circle cx="20.6" cy="12" r="1.8" fill="#dc2626" />
            </svg>
          </div>

          <div className="flex-1 text-center">
            <h1 className="font-display font-black text-[23pt] leading-tight" style={{ color: 'var(--theme-p-end)' }}>
              بطاقة{' '}
              <span style={{ color: 'var(--theme-s-end)' }}>جرد</span>{' '}
              العتاد الرياضي
            </h1>
            <div
              className="w-[64mm] h-[1mm] mx-auto rounded-full mt-[1mm]"
              style={{ background: 'var(--theme-s-grad-h)' }}
            />
          </div>

          <div className="w-[24mm] shrink-0" />
        </div>

        {/* Season Year Badges */}
        <div className="flex flex-col items-center gap-[1.4mm] mb-[4mm]">
          <div
            className="px-[5mm] py-[0.8mm] rounded-full text-white font-display font-black text-[10pt]"
            style={{ background: 'var(--theme-s-grad-h)' }}
          >
            {cover.seasonLabel}
          </div>
          <div
            className="px-[8mm] py-[0.9mm] rounded-full text-white font-display font-black text-[13pt] tabular-nums shadow-sm"
            style={{ background: 'var(--theme-p-grad-deep)' }}
          >
            {cover.seasonYear}
          </div>
        </div>

        {/* 20-Row Inventory Grid */}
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
            {['الرقم', 'العتاد', 'الكمية', 'الحالة', 'الملاحظات'].map((hdr) => (
              <div
                key={hdr}
                className="flex items-center justify-center font-display font-black text-[11pt] text-white"
                style={{ background: 'var(--theme-p-grad-h)' }}
              >
                {hdr}
              </div>
            ))}

            {Array.from({ length: rowCount }, (_, rIdx) => {
              const row = rows[rIdx] || {
                num: String(rIdx + 1).padStart(2, '0'),
                iconId: 'none' as const,
                name: '',
                quantity: '',
                condition: '',
                notes: '',
              };
              const rowBg = rIdx % 2 === 1 ? 'var(--theme-p-zebra-soft)' : '#ffffff';

              return (
                <React.Fragment key={rIdx}>
                  {/* Num */}
                  <div
                    className="flex items-center justify-center font-display font-extrabold text-[10pt] tabular-nums"
                    style={{ backgroundColor: rowBg, color: 'var(--theme-p-end)' }}
                  >
                    {row.num}
                  </div>

                  {/* Equipment Name + Icon */}
                  <div
                    className="flex items-center justify-between px-2 gap-1.5"
                    style={{ backgroundColor: rowBg }}
                  >
                    {isPrintClone ? (
                      <span className="text-[9pt] font-bold text-slate-900 truncate flex-1 text-right">
                        {row.name}
                      </span>
                    ) : (
                      <input
                        type="text"
                        value={row.name}
                        onChange={(e) => onUpdateRow?.(rIdx, { name: e.target.value })}
                        className="w-full min-w-0 bg-transparent text-[9pt] font-bold text-slate-900 focus:outline-none text-right"
                      />
                    )}
                    {row.iconId !== 'none' && (
                      <EquipmentItemSVG iconId={row.iconId} className="w-[6.2mm] h-[6.2mm] shrink-0" />
                    )}
                  </div>

                  {/* Quantity */}
                  <div className="flex items-center justify-center px-1" style={{ backgroundColor: rowBg }}>
                    {isPrintClone ? (
                      <span className="font-display font-bold text-[9.5pt] tabular-nums text-slate-900">
                        {row.quantity}
                      </span>
                    ) : (
                      <input
                        type="text"
                        value={row.quantity}
                        onChange={(e) => onUpdateRow?.(rIdx, { quantity: e.target.value })}
                        className="w-full h-full bg-transparent text-center font-display font-bold text-[9.5pt] tabular-nums text-slate-900 focus:outline-none focus:bg-sky-50/70"
                      />
                    )}
                  </div>

                  {/* Condition */}
                  <div className="flex items-center justify-center px-1" style={{ backgroundColor: rowBg }}>
                    {isPrintClone ? (
                      <span className="font-bold text-[9pt] text-slate-900 truncate">
                        {row.condition}
                      </span>
                    ) : (
                      <input
                        type="text"
                        value={row.condition}
                        onChange={(e) => onUpdateRow?.(rIdx, { condition: e.target.value })}
                        className="w-full h-full bg-transparent text-center font-bold text-[9pt] text-slate-900 focus:outline-none focus:bg-sky-50/70"
                      />
                    )}
                  </div>

                  {/* Notes */}
                  <div className="flex items-center justify-center px-1.5" style={{ backgroundColor: rowBg }}>
                    {isPrintClone ? (
                      <span className="font-bold text-[8.8pt] text-slate-800 truncate w-full text-right">
                        {row.notes}
                      </span>
                    ) : (
                      <input
                        type="text"
                        value={row.notes}
                        onChange={(e) => onUpdateRow?.(rIdx, { notes: e.target.value })}
                        className="w-full h-full bg-transparent font-bold text-[8.8pt] text-slate-800 focus:outline-none focus:bg-sky-50/70 text-right"
                      />
                    )}
                  </div>
                </React.Fragment>
              );
            })}
          </div>
          <SvgTableGridOverlay widthMm={tableW} heightMm={tableH} lines={gridLines} />
        </div>

        {/* Bottom 3 Signature Cards */}
        <div
          className="mt-auto grid grid-cols-3 gap-[4mm]"
          style={{ width: `${tableW}mm` }}
        >
          {[
            {
              title: 'إمضاء الأستاذ',
              icon: (
                <svg viewBox="0 0 24 24" className="w-[5.2mm] h-[5.2mm]" fill="currentColor">
                  <path d="M20.7 3.3a1 1 0 0 0-1.4 0C14 5 8 10 5 18l-2 3 3-2c8-3 13-9 14.7-14.3a1 1 0 0 0 0-1.4z" />
                </svg>
              ),
            },
            {
              title: 'إمضاء مدير المؤسسة',
              icon: (
                <svg viewBox="0 0 24 24" className="w-[5.2mm] h-[5.2mm]" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <path d="M12 2a4 4 0 0 1 4 4c0 2-1.5 3.4-2.5 5l3.5 5H7l3.5-5C9.5 9.4 8 8 8 6a4 4 0 0 1 4-4z" />
                  <line x1="6" y1="19" x2="18" y2="19" />
                </svg>
              ),
            },
            {
              title: 'التاريخ',
              icon: (
                <svg viewBox="0 0 24 24" className="w-[5.2mm] h-[5.2mm]" fill="none" stroke="currentColor" strokeWidth="2.1">
                  <rect x="3" y="5" width="18" height="16" rx="2" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                  <line x1="8" y1="3" x2="8" y2="7" />
                  <line x1="16" y1="3" x2="16" y2="7" />
                </svg>
              ),
            },
          ].map((box) => (
            <div
              key={box.title}
              className="rounded-[9px] border-[1.4px] bg-white px-2.5 py-[2mm] flex items-center gap-2 h-[15mm] shadow-xs"
              style={{ borderColor: 'var(--theme-p-border)' }}
            >
              <div className="shrink-0" style={{ color: 'var(--theme-p-end)' }}>
                {box.icon}
              </div>
              <div className="flex-1 flex flex-col justify-between h-full">
                <span
                  className="font-display font-black text-[9.5pt] text-center"
                  style={{ color: 'var(--theme-p-end)' }}
                >
                  {box.title}
                </span>
                <div className="border-b border-dotted border-slate-400 w-full mb-1" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
