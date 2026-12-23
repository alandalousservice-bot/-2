import React from 'react';
import { PedagogicalMunicipalityData, ThemeStyle } from '../types';
import { SchoolIllustrationSVG } from './PedagogicalEquipmentIcons';
import { PedagogicalPageBackdrop } from './PedagogicalPageBackdrop';

interface PedagogicalMunicipalitySheetProps {
  municipality: PedagogicalMunicipalityData;
  seasonYear: string;
  themeStyle: ThemeStyle;
  isPrintClone?: boolean;
  onUpdate?: (patch: Partial<PedagogicalMunicipalityData>) => void;
  onUpdateSquadStudent?: (squadIdx: number, slotIdx: number, name: string) => void;
}

const ROW_BADGE_COLORS = [
  '#0f2f76', // 1
  '#ea580c', // 2
  '#dc2626', // 3
  '#84cc16', // 4
  '#0284c7', // 5
  '#b91c1c', // 6
  '#7e22ce', // 7
  '#ca8a04', // 8
  '#15803d', // 9
  '#ef4444', // 10
];

export function PedagogicalMunicipalitySheet({
  municipality,
  seasonYear,
  themeStyle,
  isPrintClone = false,
  onUpdate,
  onUpdateSquadStudent,
}: PedagogicalMunicipalitySheetProps) {
  const isHybrid = themeStyle === 'photo-hybrid';

  const squadsMeta: { idx: number; title: string; isOrange: boolean }[] = [
    { idx: 0, title: 'الفوج الأول', isOrange: false },
    { idx: 1, title: 'الفوج الثاني', isOrange: true },
    { idx: 2, title: 'الفوج الثالث', isOrange: true },
    { idx: 3, title: 'الفوج الرابع', isOrange: false },
  ];

  return (
    <div
      className={`sheet-portrait select-none ${isPrintClone ? 'print-page-portrait' : 'shadow-[0_16px_48px_rgba(15,23,42,0.18)] rounded-[2px]'}`}
      dir="rtl"
    >
      <PedagogicalPageBackdrop variant="municipality" isHybrid={isHybrid} />

      <div className="relative z-10 flex flex-col items-center h-full px-[12mm] pt-[5.5mm] pb-[10mm]">
        {/* Header with running kids, center title, and schoolhouse */}
        <div className="w-full relative flex items-center justify-center h-[32mm] mb-[1.5mm]">
          {/* Running kids illustration (right side) */}
          <svg viewBox="0 0 110 80" className="absolute right-0 top-0 w-[44mm] h-[30mm]" aria-hidden="true">
            <rect x="6" y="4" width="22" height="16" fill="none" stroke="#1d4ed8" strokeWidth="1.6" />
            <circle cx="17" cy="14" r="3.5" fill="none" stroke="#ea580c" strokeWidth="1.6" />
            <line x1="6" y1="20" x2="6" y2="60" stroke="#475569" strokeWidth="2" />
            {/* Navy kid */}
            <circle cx="52" cy="18" r="5" fill="#0b3c85" />
            <path d="M 49 24 L 40 42 L 49 51 L 44 68 M 51 29 L 65 34 M 42 42 L 29 59" stroke="#0b3c85" strokeWidth="4.5" strokeLinecap="round" fill="none" />
            {/* Orange kid */}
            <circle cx="80" cy="30" r="4.2" fill="#ea580c" />
            <path d="M 78 35 L 71 48 L 78 56 L 74 68 M 80 39 L 90 43 M 73 48 L 63 60" stroke="#ea580c" strokeWidth="3.8" strokeLinecap="round" fill="none" />
            {/* Ball */}
            <circle cx="56" cy="64" r="6" fill="#ffffff" stroke="#0f172a" strokeWidth="1.4" />
            <polygon points="56,61 58.5,63 57.5,66 54.5,66 53.5,63" fill="#0f172a" />
          </svg>

          <SchoolIllustrationSVG className="absolute left-0 top-1 w-[46mm] h-[25mm] opacity-80" />

          <div className="text-center flex flex-col items-center">
            <h1
              className="font-display font-black text-[27pt] leading-[1.02]"
              style={{ color: 'var(--theme-p-end)' }}
            >
              البلدية
            </h1>
            <h2
              className="font-display font-black text-[27pt] leading-[1.02] -mt-[1mm]"
              style={{ color: 'var(--theme-s-end)' }}
            >
              التربوية
            </h2>
            <div
              className="w-[46mm] h-[1.1mm] rounded-full mt-[1mm]"
              style={{ background: 'var(--theme-s-grad-h)' }}
            />
          </div>
        </div>

        {/* Top Group Capsule ('الفوج') */}
        <div
          className="w-[144mm] h-[10.5mm] rounded-full border-[1.4px] bg-white px-2 flex items-center gap-2 mb-[3.5mm] shadow-xs"
          style={{ borderColor: 'var(--theme-p-rim)' }}
        >
          <div
            className="h-[8mm] px-4 rounded-full flex items-center gap-2 text-white font-display font-black text-[11pt] shrink-0"
            style={{ background: 'var(--theme-p-grad-deep)' }}
          >
            <svg viewBox="0 0 24 24" className="w-[4.5mm] h-[4.5mm]" fill="currentColor">
              <circle cx="9" cy="8" r="3" />
              <circle cx="16.5" cy="9" r="2.5" />
              <path d="M3 19c0-3 2.7-5 6-5s6 2 6 5M14.5 14.5c2.5 0 5.5 1.4 5.5 4.5" />
            </svg>
            <span>الفوج</span>
          </div>
          {isPrintClone ? (
            <div className="flex-1 text-center font-display font-extrabold text-[11pt] text-slate-900 border-b border-dotted border-slate-400 h-[6mm]">
              {municipality.groupLabel}
            </div>
          ) : (
            <input
              type="text"
              value={municipality.groupLabel}
              onChange={(e) => onUpdate?.({ groupLabel: e.target.value })}
              placeholder="اكتب اسم الفوج أو استورده من القائمة الجانبية..."
              className="flex-1 bg-transparent text-center font-display font-extrabold text-[11pt] text-slate-900 border-b border-dotted border-slate-400 focus:outline-none placeholder:text-slate-300 h-[6mm]"
            />
          )}
        </div>

        {/* 4 Quadrants Grid (الفوج الأول .. الفوج الرابع) */}
        <div className="w-full grid grid-cols-2 gap-[4mm] flex-1 mb-[3.5mm]">
          {squadsMeta.map((sq) => {
            const members = municipality.squads[sq.idx] || [];
            return (
              <div
                key={sq.idx}
                className="rounded-[12px] border-[1.4px] bg-white overflow-hidden flex flex-col shadow-xs"
                style={{ borderColor: sq.isOrange ? 'var(--theme-s-border)' : 'var(--theme-p-rim)' }}
              >
                {/* Header Tab */}
                <div className="flex justify-center">
                  <div
                    className="w-[74%] h-[9.2mm] rounded-b-[14px] flex items-center justify-center gap-2 text-white font-display font-black text-[12pt] shadow-xs"
                    style={{
                      background: sq.isOrange ? 'var(--theme-s-grad-h)' : 'var(--theme-p-grad-deep)',
                    }}
                  >
                    <svg viewBox="0 0 24 24" className="w-[4.6mm] h-[4.6mm]" fill="currentColor">
                      <circle cx="9" cy="8" r="3" />
                      <circle cx="16.5" cy="9" r="2.5" />
                      <path d="M3 19c0-3 2.7-5 6-5s6 2 6 5M14.5 14.5c2.5 0 5.5 1.4 5.5 4.5" />
                    </svg>
                    <span>{sq.title}</span>
                  </div>
                </div>

                {/* 10 Student Slots */}
                <div className="flex-1 px-[3.2mm] py-[2.2mm] flex flex-col justify-between">
                  {Array.from({ length: 10 }, (_, slotIdx) => {
                    const studentName = members[slotIdx] || '';
                    const badgeBg = ROW_BADGE_COLORS[slotIdx] || '#0f2f76';
                    return (
                      <div key={slotIdx} className="flex items-center gap-2 h-[6.2mm]">
                        <span
                          className="w-[5.2mm] h-[5.2mm] rounded-full flex items-center justify-center text-white font-display font-black text-[8.5pt] shrink-0 tabular-nums shadow-xs"
                          style={{ backgroundColor: badgeBg }}
                        >
                          {slotIdx + 1}
                        </span>
                        <div className="flex-1 border-b border-dotted border-slate-400 h-[5.2mm] flex items-center">
                          {isPrintClone ? (
                            <span className="text-[9pt] font-bold text-slate-900 truncate w-full text-right pr-1">
                              {studentName}
                            </span>
                          ) : (
                            <input
                              type="text"
                              value={studentName}
                              onChange={(e) =>
                                onUpdateSquadStudent?.(sq.idx, slotIdx, e.target.value)
                              }
                              className="w-full bg-transparent text-[9pt] font-bold text-slate-900 focus:outline-none text-right pr-1"
                            />
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom Stats Summary Box */}
        <div
          className="w-full rounded-[12px] border-[1.4px] bg-white px-[3mm] py-[2.4mm] mb-[3mm] shadow-xs"
          style={{ borderColor: 'var(--theme-p-rim)' }}
        >
          <div className="grid grid-cols-4 gap-[2.8mm] mb-[2.2mm]">
            {(
              [
                { key: 'femalesCount', label: 'عدد الإناث', isOrange: true },
                { key: 'exemptCount', label: 'عدد المعفيين', isOrange: false },
                { key: 'sectionName', label: 'القسم', isOrange: true },
                { key: 'malesCount', label: 'عدد الذكور', isOrange: false },
              ] as const
            ).map((stat) => (
              <div key={stat.key} className="flex flex-col items-center gap-[1mm]">
                <div
                  className="w-full h-[6.8mm] rounded-full flex items-center justify-center text-white font-display font-black text-[9.5pt]"
                  style={{
                    background: stat.isOrange ? 'var(--theme-s-grad-h)' : 'var(--theme-p-grad-deep)',
                  }}
                >
                  {stat.label}
                </div>
                <div
                  className="w-full h-[7.2mm] rounded-[8px] border bg-white px-2 flex items-center justify-center"
                  style={{ borderColor: 'var(--theme-p-rim)' }}
                >
                  {isPrintClone ? (
                    <span className="font-display font-black text-[10pt] text-slate-900 tabular-nums border-b border-dotted border-slate-400 w-full text-center h-[5mm]">
                      {municipality[stat.key]}
                    </span>
                  ) : (
                    <input
                      type="text"
                      value={municipality[stat.key]}
                      onChange={(e) => onUpdate?.({ [stat.key]: e.target.value })}
                      className="w-full bg-transparent text-center font-display font-black text-[10pt] text-slate-900 tabular-nums border-b border-dotted border-slate-400 focus:outline-none h-[5mm]"
                    />
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Equipment Manager ('مسؤول العتاد') */}
          <div className="flex flex-col items-center gap-[1mm]">
            <div
              className="w-[56mm] h-[6.6mm] rounded-full flex items-center justify-center gap-1.5 text-white font-display font-black text-[9.5pt]"
              style={{ background: 'var(--theme-p-grad-deep)' }}
            >
              <span>مسؤول العتاد</span>
            </div>
            <div
              className="w-[56mm] h-[7mm] rounded-[8px] border bg-white px-2 flex items-center"
              style={{ borderColor: 'var(--theme-p-rim)' }}
            >
              {isPrintClone ? (
                <span className="w-full text-center text-[9.5pt] font-bold text-slate-900 truncate">
                  {municipality.equipmentManager}
                </span>
              ) : (
                <input
                  type="text"
                  value={municipality.equipmentManager}
                  onChange={(e) => onUpdate?.({ equipmentManager: e.target.value })}
                  className="w-full bg-transparent text-center text-[9.5pt] font-bold text-slate-900 focus:outline-none"
                />
              )}
            </div>
          </div>
        </div>

        {/* Bottom Season Badge */}
        <div className="flex items-center justify-center gap-3">
          <div className="w-[16mm] h-[2px] rounded-full" style={{ backgroundColor: 'var(--theme-s-end)' }} />
          <div
            className="px-6 py-[1.4mm] rounded-full border-[1.4px] bg-white flex items-center gap-2 font-display font-black text-[11pt] tabular-nums shadow-xs"
            style={{ borderColor: 'var(--theme-p-rim)', color: 'var(--theme-p-end)' }}
          >
            <span>الموسم الدراسي: {seasonYear}</span>
          </div>
          <div className="w-[16mm] h-[2px] rounded-full" style={{ backgroundColor: 'var(--theme-s-end)' }} />
        </div>
      </div>
    </div>
  );
}
