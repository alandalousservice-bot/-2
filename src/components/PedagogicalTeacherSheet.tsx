import React from 'react';
import { PedagogicalTeacherCard, ThemeStyle } from '../types';
import { PedagogicalPageBackdrop } from './PedagogicalPageBackdrop';
import { CoverSportsIconsRow, DotMatrixSVG } from './SportsIcons';

interface PedagogicalTeacherSheetProps {
  teacher: PedagogicalTeacherCard;
  themeStyle: ThemeStyle;
  isPrintClone?: boolean;
  onUpdate?: (patch: Partial<PedagogicalTeacherCard>) => void;
}

export function PedagogicalTeacherSheet({
  teacher,
  themeStyle,
  isPrintClone = false,
  onUpdate,
}: PedagogicalTeacherSheetProps) {
  const isHybrid = themeStyle === 'photo-hybrid';

  const personalFields: { key: keyof PedagogicalTeacherCard; label: string }[] = [
    { key: 'fullName', label: 'الاسم واللقب' },
    { key: 'birthDate', label: 'تاريخ الميلاد' },
    { key: 'birthPlace', label: 'مكان الميلاد' },
    { key: 'address', label: 'العنوان' },
    { key: 'phone', label: 'رقم الهاتف' },
    { key: 'email', label: 'البريد الإلكتروني' },
    { key: 'maritalStatus', label: 'الحالة العائلية' },
    { key: 'childrenCount', label: 'عدد الأولاد' },
  ];

  const professionalFields: { key: keyof PedagogicalTeacherCard; label: string }[] = [
    { key: 'rank', label: 'الرتبة' },
    { key: 'degree', label: 'الشهادة / المؤهل العلمي' },
    { key: 'specialty', label: 'التخصص' },
    { key: 'firstAppointmentDate', label: 'تاريخ أول تعيين' },
    { key: 'schoolAppointmentDate', label: 'تاريخ التعيين بالمؤسسة' },
    { key: 'schoolName', label: 'المؤسسة' },
    { key: 'municipality', label: 'البلدية' },
    { key: 'district', label: 'المقاطعة التربوية' },
    { key: 'wilaya', label: 'الولاية' },
    { key: 'assignedGroupsCount', label: 'عدد الأفواج المسندة' },
    { key: 'assignedClassesCount', label: 'عدد الأقسام المسندة' },
  ];

  const renderInputRow = (fieldKey: keyof PedagogicalTeacherCard, label: string) => {
    const value = String(teacher[fieldKey] || '');
    return (
      <div key={fieldKey} className="grid grid-cols-[44mm_4mm_1fr] items-center h-[7.2mm]">
        <span
          className="font-display font-extrabold text-[10.5pt] text-center truncate"
          style={{ color: 'var(--theme-p-end)' }}
        >
          {label}
        </span>
        <span className="font-display font-black text-[11pt] text-center text-slate-700">:</span>
        <div
          className="h-[6.3mm] rounded-full border bg-white/95 px-3 flex items-center"
          style={{ borderColor: 'var(--theme-p-rim)' }}
        >
          {isPrintClone ? (
            <div className="w-full text-[10pt] font-bold text-slate-900 text-right truncate">
              {value || (
                <span className="block w-full border-b border-dotted border-slate-400/80 h-[3.8mm]" />
              )}
            </div>
          ) : (
            <input
              type="text"
              value={value}
              onChange={(e) => onUpdate?.({ [fieldKey]: e.target.value })}
              placeholder="............................................................................"
              className="w-full bg-transparent text-[10pt] font-bold text-slate-900 focus:outline-none placeholder:text-slate-300 text-right"
            />
          )}
        </div>
      </div>
    );
  };

  return (
    <div
      className={`sheet-portrait select-none ${isPrintClone ? 'print-page-portrait' : 'shadow-[0_16px_48px_rgba(15,23,42,0.18)] rounded-[2px]'}`}
      dir="rtl"
    >
      <PedagogicalPageBackdrop variant="teacher" isHybrid={isHybrid} />

      {/* Decorative Side Silhouettes & Dot Matrices matching reference */}
      <DotMatrixSVG className="absolute top-[11mm] left-[10mm] w-[14mm] h-[10mm] opacity-55" />
      <DotMatrixSVG className="absolute top-[14mm] right-[10mm] w-[14mm] h-[10mm] opacity-55" />

      <div className="relative z-10 flex flex-col h-full px-[12mm] pt-[8mm] pb-[11mm]">
        {/* Header Title */}
        <div className="flex flex-col items-center justify-center mb-[3mm]">
          <h1
            className="font-display font-black text-[25pt] leading-[1.08] tracking-tight"
            style={{ color: 'var(--theme-p-end)' }}
          >
            البطاقة الفنية
          </h1>
          <h2
            className="font-display font-black text-[29pt] leading-[1.05] -mt-[1mm]"
            style={{ color: 'var(--theme-s-end)' }}
          >
            للأستاذ
          </h2>
          <div
            className="w-[46mm] h-[1.1mm] rounded-full mt-[1mm]"
            style={{ background: 'var(--theme-s-grad-h)' }}
          />
        </div>

        {/* Section 1: المعلومات الشخصية */}
        <section
          className="rounded-[12px] border-[1.4px] bg-white/95 overflow-hidden mb-[3.5mm] shadow-sm"
          style={{ borderColor: 'var(--theme-p-rim)' }}
        >
          <div
            className="relative h-[9.5mm] flex items-center justify-between px-3 text-white"
            style={{ background: 'var(--theme-p-grad-h)' }}
          >
            <div
              className="w-[8.2mm] h-[8.2mm] rounded-full flex items-center justify-center font-display font-black text-[13pt] text-white border-2 border-white shadow-sm tabular-nums"
              style={{ background: 'var(--theme-s-grad)' }}
            >
              1
            </div>
            <h3 className="font-display font-black text-[13.5pt] tracking-wide">
              المعلومات الشخصية
            </h3>
            <div
              className="w-[8.2mm] h-[8.2mm] rounded-full bg-white flex items-center justify-center shadow-sm"
              style={{ color: 'var(--theme-p-end)' }}
            >
              <svg viewBox="0 0 24 24" className="w-[5mm] h-[5mm]" fill="currentColor">
                <circle cx="12" cy="8" r="4" />
                <path d="M4 20c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5" />
              </svg>
            </div>
          </div>
          <div className="px-[4mm] py-[2.5mm] space-y-[0.7mm]">
            {personalFields.map((f) => renderInputRow(f.key, f.label))}
          </div>
        </section>

        {/* Section 2: المعلومات المهنية */}
        <section
          className="rounded-[12px] border-[1.4px] bg-white/95 overflow-hidden mb-[3.5mm] shadow-sm"
          style={{ borderColor: 'var(--theme-p-rim)' }}
        >
          <div
            className="relative h-[9.5mm] flex items-center justify-between px-3 text-white"
            style={{ background: 'var(--theme-p-grad-h)' }}
          >
            <div
              className="w-[8.2mm] h-[8.2mm] rounded-full flex items-center justify-center font-display font-black text-[13pt] text-white border-2 border-white shadow-sm tabular-nums"
              style={{ background: 'var(--theme-s-grad)' }}
            >
              2
            </div>
            <h3 className="font-display font-black text-[13.5pt] tracking-wide">
              المعلومات المهنية
            </h3>
            <div
              className="w-[8.2mm] h-[8.2mm] rounded-full bg-white flex items-center justify-center shadow-sm"
              style={{ color: 'var(--theme-p-end)' }}
            >
              <svg viewBox="0 0 24 24" className="w-[4.8mm] h-[4.8mm]" fill="none" stroke="currentColor" strokeWidth="2.2">
                <rect x="3" y="7" width="18" height="13" rx="2" />
                <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
              </svg>
            </div>
          </div>
          <div className="px-[4mm] py-[2.5mm] space-y-[0.65mm]">
            {professionalFields.map((f) => renderInputRow(f.key, f.label))}
          </div>
        </section>

        {/* Section 3: ملاحظات */}
        <section
          className="flex-1 rounded-[12px] border-[1.4px] bg-white/95 overflow-hidden flex flex-col shadow-sm"
          style={{ borderColor: 'var(--theme-p-rim)' }}
        >
          <div
            className="relative h-[9.5mm] flex items-center justify-between px-3 text-white shrink-0"
            style={{ background: 'var(--theme-p-grad-h)' }}
          >
            <div
              className="w-[8.2mm] h-[8.2mm] rounded-full flex items-center justify-center font-display font-black text-[13pt] text-white border-2 border-white shadow-sm tabular-nums"
              style={{ background: 'var(--theme-s-grad)' }}
            >
              3
            </div>
            <h3 className="font-display font-black text-[13.5pt] tracking-wide">
              ملاحظات
            </h3>
            <div
              className="w-[8.2mm] h-[8.2mm] rounded-full bg-white flex items-center justify-center shadow-sm"
              style={{ color: 'var(--theme-p-end)' }}
            >
              <svg viewBox="0 0 24 24" className="w-[4.8mm] h-[4.8mm]" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
                <rect x="9" y="3" width="6" height="4" rx="1" />
                <line x1="8" y1="12" x2="16" y2="12" />
                <line x1="8" y1="16" x2="14" y2="16" />
              </svg>
            </div>
          </div>
          <div className="flex-1 px-[5mm] py-[3mm] flex flex-col justify-between">
            {[0, 1, 2, 3].map((idx) => (
              <div key={idx} className="border-b border-dotted border-slate-400 h-[6.5mm] flex items-center">
                {isPrintClone ? (
                  <span className="text-[10pt] font-bold text-slate-800 w-full truncate">
                    {teacher.notes[idx] || ''}
                  </span>
                ) : (
                  <input
                    type="text"
                    value={teacher.notes[idx] || ''}
                    onChange={(e) => {
                      const next = [...teacher.notes] as [string, string, string, string];
                      next[idx] = e.target.value;
                      onUpdate?.({ notes: next });
                    }}
                    className="w-full bg-transparent text-[10pt] font-bold text-slate-800 focus:outline-none"
                  />
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Bottom Sports Icons Strip */}
        <div className="mt-[3mm] flex justify-center scale-[0.78] origin-center">
          <CoverSportsIconsRow />
        </div>
      </div>
    </div>
  );
}
