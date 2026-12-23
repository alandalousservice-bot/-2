import React from 'react';
import { PedagogicalSchoolCard, ThemeStyle } from '../types';
import { SchoolIllustrationSVG } from './PedagogicalEquipmentIcons';
import { PedagogicalPageBackdrop } from './PedagogicalPageBackdrop';
import { CoverSportsIconsRow, DotMatrixSVG } from './SportsIcons';

interface PedagogicalSchoolSheetProps {
  school: PedagogicalSchoolCard;
  themeStyle: ThemeStyle;
  isPrintClone?: boolean;
  onUpdate?: (patch: Partial<PedagogicalSchoolCard>) => void;
}

export function PedagogicalSchoolSheet({
  school,
  themeStyle,
  isPrintClone = false,
  onUpdate,
}: PedagogicalSchoolSheetProps) {
  const isHybrid = themeStyle === 'photo-hybrid';

  const generalFields: { key: keyof PedagogicalSchoolCard; label: string }[] = [
    { key: 'schoolName', label: 'اسم المؤسسة' },
    { key: 'municipality', label: 'البلدية' },
    { key: 'district', label: 'المقاطعة' },
    { key: 'wilayaCode', label: 'الولاية / الرمز' },
    { key: 'address', label: 'العنوان' },
    { key: 'phone', label: 'الهاتف' },
    { key: 'email', label: 'البريد الإلكتروني' },
    { key: 'foundedDate', label: 'تاريخ الإنشاء' },
  ];

  const adminFields: { key: keyof PedagogicalSchoolCard; label: string }[] = [
    { key: 'directorName', label: 'اسم المدير' },
    { key: 'directorPhone', label: 'الهاتف' },
  ];

  const statsItems: { key: keyof PedagogicalSchoolCard; label: string }[] = [
    { key: 'classesCount', label: 'عدد الأقسام' },
    { key: 'groupsCount', label: 'عدد الأفواج' },
    { key: 'studentsCount', label: 'عدد التلاميذ' },
    { key: 'teachersCount', label: 'عدد الأساتذة' },
    { key: 'adminsCount', label: 'عدد الإداريين' },
    { key: 'workersCount', label: 'عدد العمال' },
  ];

  const renderRow = (fieldKey: keyof PedagogicalSchoolCard, label: string) => {
    const value = String(school[fieldKey] || '');
    return (
      <div key={fieldKey} className="grid grid-cols-[36mm_4mm_1fr] items-center h-[6.6mm]">
        <span
          className="font-display font-extrabold text-[10pt] text-center truncate"
          style={{ color: 'var(--theme-p-end)' }}
        >
          {label}
        </span>
        <span className="font-display font-black text-[10.5pt] text-center text-slate-700">:</span>
        <div
          className="h-[5.8mm] rounded-full border bg-white px-3 flex items-center"
          style={{ borderColor: 'var(--theme-p-rim)' }}
        >
          {isPrintClone ? (
            <div className="w-full text-[9.5pt] font-bold text-slate-900 text-right truncate">
              {value || (
                <span className="block w-full border-b border-dotted border-slate-400/80 h-[3.4mm]" />
              )}
            </div>
          ) : (
            <input
              type="text"
              value={value}
              onChange={(e) => onUpdate?.({ [fieldKey]: e.target.value })}
              placeholder="............................................................................"
              className="w-full bg-transparent text-[9.5pt] font-bold text-slate-900 focus:outline-none placeholder:text-slate-300 text-right"
            />
          )}
        </div>
      </div>
    );
  };

  const renderHeaderBanner = (num: string, title: string, icon: React.ReactNode) => (
    <div
      className="h-[9mm] flex items-center justify-between px-3 text-white shrink-0"
      style={{ background: 'var(--theme-p-grad-h)' }}
    >
      <div
        className="w-[7.8mm] h-[7.8mm] rounded-full flex items-center justify-center font-display font-black text-[11.5pt] text-white border-2 border-white shadow-sm tabular-nums"
        style={{ background: 'var(--theme-s-grad)' }}
      >
        {num}
      </div>
      <h3 className="font-display font-black text-[13pt] tracking-wide">{title}</h3>
      <div
        className="w-[7.8mm] h-[7.8mm] rounded-full bg-white flex items-center justify-center shadow-sm"
        style={{ color: 'var(--theme-p-end)' }}
      >
        {icon}
      </div>
    </div>
  );

  return (
    <div
      className={`sheet-portrait select-none ${isPrintClone ? 'print-page-portrait' : 'shadow-[0_16px_48px_rgba(15,23,42,0.18)] rounded-[2px]'}`}
      dir="rtl"
    >
      <PedagogicalPageBackdrop variant="school" isHybrid={isHybrid} />

      <DotMatrixSVG className="absolute top-[11mm] right-[46mm] w-[14mm] h-[10mm] opacity-55" />

      <div className="relative z-10 flex flex-col h-full px-[12mm] pt-[6mm] pb-[10mm]">
        {/* Header Row with Title & School Illustration */}
        <div className="relative flex items-center justify-center h-[28mm] mb-[1.5mm]">
          <SchoolIllustrationSVG className="absolute left-0 top-0 w-[56mm] h-[29mm] opacity-90" />
          <div className="text-center flex flex-col items-center">
            <h1
              className="font-display font-black text-[25pt] leading-[1.06]"
              style={{ color: 'var(--theme-p-end)' }}
            >
              البطاقة الفنية
            </h1>
            <h2
              className="font-display font-black text-[29pt] leading-[1.04] -mt-[1mm]"
              style={{ color: 'var(--theme-s-end)' }}
            >
              للمدرسة
            </h2>
            <div
              className="w-[46mm] h-[1.1mm] rounded-full mt-[1mm]"
              style={{ background: 'var(--theme-s-grad-h)' }}
            />
          </div>
        </div>

        {/* 01: البيانات العامة للمؤسسة */}
        <section
          className="rounded-[12px] border-[1.4px] bg-white/95 overflow-hidden mb-[2.8mm] shadow-sm"
          style={{ borderColor: 'var(--theme-p-rim)' }}
        >
          {renderHeaderBanner(
            '01',
            'البيانات العامة للمؤسسة',
            <svg viewBox="0 0 24 24" className="w-[4.5mm] h-[4.5mm]" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M3 21h18M5 21V8l7-4 7 4v13M9 21v-6h6v6" />
            </svg>
          )}
          <div className="px-[4mm] py-[2mm] space-y-[0.55mm]">
            {generalFields.map((f) => renderRow(f.key, f.label))}
          </div>
        </section>

        {/* 02: إدارة المؤسسة */}
        <section
          className="rounded-[12px] border-[1.4px] bg-white/95 overflow-hidden mb-[2.8mm] shadow-sm"
          style={{ borderColor: 'var(--theme-p-rim)' }}
        >
          {renderHeaderBanner(
            '02',
            'إدارة المؤسسة',
            <svg viewBox="0 0 24 24" className="w-[4.5mm] h-[4.5mm]" fill="currentColor">
              <circle cx="12" cy="8" r="4" />
              <path d="M4 20c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5" />
            </svg>
          )}
          <div className="px-[4mm] py-[2mm] space-y-[0.55mm]">
            {adminFields.map((f) => renderRow(f.key, f.label))}
          </div>
        </section>

        {/* 03: إحصائيات المؤسسة */}
        <section
          className="rounded-[12px] border-[1.4px] bg-white/95 overflow-hidden mb-[2.8mm] shadow-sm"
          style={{ borderColor: 'var(--theme-p-rim)' }}
        >
          {renderHeaderBanner(
            '03',
            'إحصائيات المؤسسة',
            <svg viewBox="0 0 24 24" className="w-[4.5mm] h-[4.5mm]" fill="currentColor">
              <rect x="4" y="13" width="3.5" height="7" rx="1" />
              <rect x="10.2" y="9" width="3.5" height="11" rx="1" />
              <rect x="16.5" y="5" width="3.5" height="15" rx="1" />
            </svg>
          )}
          <div className="p-[2.5mm] grid grid-cols-3 gap-[2.2mm]">
            {statsItems.map((item) => {
              const val = String(school[item.key] || '');
              return (
                <div
                  key={item.key}
                  className="rounded-[8px] border overflow-hidden bg-white"
                  style={{ borderColor: 'var(--theme-p-rim)' }}
                >
                  <div
                    className="py-[1.2mm] text-center font-display font-extrabold text-[9.5pt]"
                    style={{
                      backgroundColor: 'var(--theme-p-soft)',
                      color: 'var(--theme-p-end)',
                    }}
                  >
                    {item.label}
                  </div>
                  <div className="px-2 py-[1.4mm] flex items-center justify-center">
                    {isPrintClone ? (
                      <div className="w-full text-center font-display font-black text-[11pt] text-slate-900 tabular-nums border-b border-dotted border-slate-400 h-[5mm]">
                        {val}
                      </div>
                    ) : (
                      <input
                        type="text"
                        value={val}
                        onChange={(e) => onUpdate?.({ [item.key]: e.target.value })}
                        className="w-full text-center bg-transparent font-display font-black text-[11pt] text-slate-900 tabular-nums border-b border-dotted border-slate-400 focus:outline-none h-[5mm]"
                      />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 04: التجهيزات والمرافق */}
        <section
          className="flex-1 rounded-[12px] border-[1.4px] bg-white/95 overflow-hidden flex flex-col shadow-sm"
          style={{ borderColor: 'var(--theme-p-rim)' }}
        >
          {renderHeaderBanner(
            '04',
            'التجهيزات والمرافق',
            <svg viewBox="0 0 24 24" className="w-[4.5mm] h-[4.5mm]" fill="none" stroke="currentColor" strokeWidth="2.2">
              <circle cx="9" cy="14" r="3" />
              <circle cx="16.5" cy="9.5" r="2.5" />
            </svg>
          )}
          <div className="flex-1 p-[2.5mm] flex flex-col gap-[2mm]">
            <div className="grid grid-cols-2 gap-[2.5mm]">
              {(
                [
                  { key: 'educationalFacilities', label: 'المرافق التربوية' },
                  { key: 'sportsFacilities', label: 'المنشآت الرياضية' },
                ] as const
              ).map((item) => (
                <div
                  key={item.key}
                  className="rounded-[8px] border overflow-hidden bg-white"
                  style={{ borderColor: 'var(--theme-p-rim)' }}
                >
                  <div
                    className="py-[1mm] text-center font-display font-extrabold text-[9.5pt]"
                    style={{
                      backgroundColor: 'var(--theme-p-soft)',
                      color: 'var(--theme-p-end)',
                    }}
                  >
                    {item.label}
                  </div>
                  <div className="px-2.5 py-[1.6mm]">
                    {isPrintClone ? (
                      <div className="w-full text-[9.5pt] font-bold text-slate-900 border-b border-dotted border-slate-400 min-h-[5mm]">
                        {school[item.key]}
                      </div>
                    ) : (
                      <input
                        type="text"
                        value={school[item.key]}
                        onChange={(e) => onUpdate?.({ [item.key]: e.target.value })}
                        className="w-full bg-transparent text-[9.5pt] font-bold text-slate-900 border-b border-dotted border-slate-400 focus:outline-none min-h-[5mm]"
                      />
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div
              className="flex-1 rounded-[8px] border overflow-hidden bg-white flex flex-col"
              style={{ borderColor: 'var(--theme-p-rim)' }}
            >
              <div
                className="py-[1mm] text-center font-display font-extrabold text-[9.5pt] shrink-0"
                style={{
                  backgroundColor: 'var(--theme-p-soft)',
                  color: 'var(--theme-p-end)',
                }}
              >
                ملاحظات
              </div>
              <div className="flex-1 px-3 py-[1.5mm] flex flex-col justify-around">
                {(['notes1', 'notes2'] as const).map((nk) => (
                  <div key={nk} className="border-b border-dotted border-slate-400 h-[5.5mm] flex items-center">
                    {isPrintClone ? (
                      <span className="text-[9.5pt] font-bold text-slate-800 truncate">{school[nk]}</span>
                    ) : (
                      <input
                        type="text"
                        value={school[nk]}
                        onChange={(e) => onUpdate?.({ [nk]: e.target.value })}
                        className="w-full bg-transparent text-[9.5pt] font-bold text-slate-800 focus:outline-none"
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <div className="mt-[2.5mm] flex justify-center scale-[0.78] origin-center">
          <CoverSportsIconsRow />
        </div>
      </div>
    </div>
  );
}
