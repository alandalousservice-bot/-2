import React from 'react';
import { PedagogicalSchoolMapData, ThemeStyle } from '../types';
import { SchoolIllustrationSVG } from './PedagogicalEquipmentIcons';
import { PedagogicalPageBackdrop } from './PedagogicalPageBackdrop';
import { CoverSportsIconsRow, DotMatrixSVG } from './SportsIcons';

interface PedagogicalSchoolMapSheetProps {
  schoolMap: PedagogicalSchoolMapData;
  themeStyle: ThemeStyle;
  isPrintClone?: boolean;
  onUpdate?: (patch: Partial<PedagogicalSchoolMapData>) => void;
}

export function PedagogicalSchoolMapSheet({
  schoolMap,
  themeStyle,
  isPrintClone = false,
  onUpdate,
}: PedagogicalSchoolMapSheetProps) {
  const isHybrid = themeStyle === 'photo-hybrid';

  return (
    <div
      className={`sheet-portrait select-none ${isPrintClone ? 'print-page-portrait' : 'shadow-[0_16px_48px_rgba(15,23,42,0.18)] rounded-[2px]'}`}
      dir="rtl"
    >
      <PedagogicalPageBackdrop variant="map" isHybrid={isHybrid} />

      <DotMatrixSVG className="absolute top-[12mm] right-[12mm] w-[14mm] h-[10mm] opacity-55" />

      <div className="relative z-10 flex flex-col h-full px-[12mm] pt-[7mm] pb-[10mm]">
        {/* Header Title & School Building */}
        <div className="relative flex items-center justify-center h-[28mm] mb-[2mm]">
          <SchoolIllustrationSVG className="absolute left-0 top-0 w-[56mm] h-[29mm] opacity-90" />
          <div className="text-center flex flex-col items-center">
            <h1
              className="font-display font-black text-[28pt] leading-[1.02]"
              style={{ color: 'var(--theme-p-end)' }}
            >
              مخطط
            </h1>
            <h2
              className="font-display font-black text-[29pt] leading-[1.02]"
              style={{ color: 'var(--theme-s-end)' }}
            >
              المدرسة
            </h2>
            <div
              className="w-[46mm] h-[1.1mm] rounded-full mt-[1mm]"
              style={{ background: 'var(--theme-s-grad-h)' }}
            />
          </div>
        </div>

        {/* Section 1: معلومات المؤسسة */}
        <section
          className="rounded-[12px] border-[1.4px] bg-white/95 overflow-hidden mb-[3.5mm] shadow-sm"
          style={{ borderColor: 'var(--theme-p-rim)' }}
        >
          <div
            className="h-[8.8mm] flex items-center justify-between px-3 text-white"
            style={{ background: 'var(--theme-p-grad-h)' }}
          >
            <div className="w-[7.5mm]" />
            <h3 className="font-display font-black text-[13pt]">معلومات المؤسسة</h3>
            <div
              className="w-[7.5mm] h-[7.5mm] rounded-full bg-white flex items-center justify-center shadow-sm"
              style={{ color: 'var(--theme-p-end)' }}
            >
              <svg viewBox="0 0 24 24" className="w-[4.4mm] h-[4.4mm]" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M3 21h18M5 21V8l7-4 7 4v13M9 21v-6h6v6" />
              </svg>
            </div>
          </div>
          <div className="p-[3mm] grid grid-cols-2 gap-x-[4mm] gap-y-[2mm]">
            {(
              [
                { key: 'schoolName', label: 'اسم المؤسسة' },
                { key: 'district', label: 'المقاطعة' },
                { key: 'municipality', label: 'البلدية' },
                { key: 'directorName', label: 'المدير' },
              ] as const
            ).map((item) => (
              <div key={item.key} className="grid grid-cols-[24mm_3mm_1fr] items-center h-[6.8mm]">
                <span
                  className="font-display font-extrabold text-[10pt]"
                  style={{ color: 'var(--theme-p-end)' }}
                >
                  {item.label}
                </span>
                <span className="font-black text-[10pt] text-center">:</span>
                <div
                  className="h-[6.2mm] rounded-[6px] border bg-white px-2.5 flex items-center"
                  style={{ borderColor: 'var(--theme-p-rim)' }}
                >
                  {isPrintClone ? (
                    <span className="text-[9.5pt] font-bold text-slate-900 truncate">
                      {schoolMap[item.key]}
                    </span>
                  ) : (
                    <input
                      type="text"
                      value={schoolMap[item.key]}
                      onChange={(e) => onUpdate?.({ [item.key]: e.target.value })}
                      placeholder=".........................."
                      className="w-full bg-transparent text-[9.5pt] font-bold text-slate-900 focus:outline-none placeholder:text-slate-300"
                    />
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Section 2: المخطط العام للمؤسسة */}
        <section
          className="flex-1 rounded-[12px] border-[1.4px] bg-white/95 overflow-hidden mb-[3.5mm] flex flex-col shadow-sm"
          style={{ borderColor: 'var(--theme-p-rim)' }}
        >
          <div
            className="h-[8.8mm] flex items-center justify-between px-3 text-white shrink-0"
            style={{ background: 'var(--theme-p-grad-h)' }}
          >
            <div className="w-[7.5mm]" />
            <h3 className="font-display font-black text-[13pt]">المخطط العام للمؤسسة</h3>
            <div
              className="w-[7.5mm] h-[7.5mm] rounded-full bg-white flex items-center justify-center shadow-sm"
              style={{ color: 'var(--theme-p-end)' }}
            >
              <svg viewBox="0 0 24 24" className="w-[4.4mm] h-[4.4mm]" fill="none" stroke="currentColor" strokeWidth="2.2">
                <polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21" />
                <line x1="9" y1="3" x2="9" y2="18" />
                <line x1="15" y1="6" x2="15" y2="21" />
              </svg>
            </div>
          </div>
          <div className="flex-1 p-[3mm] flex items-center justify-center bg-white">
            <div
              className="w-full h-full rounded-[10px] border bg-white flex items-center justify-center overflow-hidden relative"
              style={{ borderColor: 'var(--theme-p-rim)' }}
            >
              {schoolMap.customMapUrl ? (
                <img
                  src={schoolMap.customMapUrl}
                  alt="مخطط المؤسسة"
                  className="max-w-full max-h-full object-contain p-2"
                />
              ) : (
                !isPrintClone && (
                  <p className="text-[10pt] text-slate-300 font-bold select-none pointer-events-none">
                    مساحة مخصّصة لرسم المخطط أو رفع صورة من اللوحة الجانبية
                  </p>
                )
              )}
            </div>
          </div>
        </section>

        {/* Section 3: مفتاح المخطط */}
        <section
          className="rounded-[12px] border-[1.4px] bg-white/95 overflow-hidden shadow-sm shrink-0"
          style={{ borderColor: 'var(--theme-p-rim)' }}
        >
          <div
            className="h-[8.8mm] flex items-center justify-between px-3 text-white"
            style={{ background: 'var(--theme-p-grad-h)' }}
          >
            <div className="w-[7.5mm]" />
            <h3 className="font-display font-black text-[13pt]">مفتاح المخطط</h3>
            <div
              className="w-[7.5mm] h-[7.5mm] rounded-full bg-white flex items-center justify-center shadow-sm"
              style={{ color: 'var(--theme-p-end)' }}
            >
              <svg viewBox="0 0 24 24" className="w-[4.4mm] h-[4.4mm]" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
                <rect x="9" y="3" width="6" height="4" rx="1" />
                <line x1="9" y1="12" x2="16" y2="12" />
                <line x1="9" y1="16" x2="16" y2="16" />
              </svg>
            </div>
          </div>
          <div className="px-[5mm] py-[2.8mm] grid grid-cols-2 gap-x-[6mm]">
            {/* Right col: 1..5, Left col: 6..10 */}
            {[0, 5].map((startIdx, colIdx) => (
              <div
                key={startIdx}
                className={`space-y-[1.2mm] ${colIdx === 0 ? 'pl-[3mm] border-l border-sky-200' : ''}`}
              >
                {Array.from({ length: 5 }, (_, offset) => {
                  const idx = startIdx + offset;
                  const val = schoolMap.legend[idx] || '';
                  return (
                    <div key={idx} className="flex items-center gap-2 h-[6mm]">
                      <span
                        className="font-display font-black text-[10pt] w-[6mm] shrink-0 tabular-nums"
                        style={{ color: 'var(--theme-p-end)' }}
                      >
                        {idx + 1}.
                      </span>
                      <div className="flex-1 border-b border-dotted border-slate-400 h-[5mm] flex items-center">
                        {isPrintClone ? (
                          <span className="text-[9.5pt] font-bold text-slate-800 truncate">{val}</span>
                        ) : (
                          <input
                            type="text"
                            value={val}
                            onChange={(e) => {
                              const next = [...schoolMap.legend];
                              next[idx] = e.target.value;
                              onUpdate?.({ legend: next });
                            }}
                            className="w-full bg-transparent text-[9.5pt] font-bold text-slate-800 focus:outline-none"
                          />
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </section>

        <div className="mt-[2.5mm] flex justify-center scale-[0.78] origin-center">
          <CoverSportsIconsRow />
        </div>
      </div>
    </div>
  );
}
