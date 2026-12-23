import React, { useEffect, useState } from 'react';
import { ArrowLeftRight, Check, Palette, RotateCcw, X } from 'lucide-react';
import { NotebookColorTheme } from '../types';
import {
  COLOR_THEME_PRESETS,
  DEFAULT_COLOR_THEME,
  getThemeCssVars,
  isTooLightForWhiteText,
  isValidHex,
} from '../utils/colorTheme';

interface ColorThemeModalProps {
  isOpen: boolean;
  value: NotebookColorTheme;
  onDraftChange: (draft: NotebookColorTheme) => void;
  onApply: (theme: NotebookColorTheme) => void;
  onClose: () => void;
}

export function ColorThemeModal({
  isOpen,
  value,
  onDraftChange,
  onApply,
  onClose,
}: ColorThemeModalProps) {
  const [draft, setDraft] = useState<NotebookColorTheme>(value);
  const [hexInputs, setHexInputs] = useState({
    pStart: value.primary.start,
    pEnd: value.primary.end,
    sStart: value.secondary.start,
    sEnd: value.secondary.end,
  });

  useEffect(() => {
    if (isOpen) {
      setDraft(value);
      setHexInputs({
        pStart: value.primary.start,
        pEnd: value.primary.end,
        sStart: value.secondary.start,
        sEnd: value.secondary.end,
      });
    }
  }, [isOpen, value]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const commitDraft = (next: NotebookColorTheme) => {
    setDraft(next);
    setHexInputs({
      pStart: next.primary.start,
      pEnd: next.primary.end,
      sStart: next.secondary.start,
      sEnd: next.secondary.end,
    });
    onDraftChange(next);
  };

  const handleSelectPreset = (presetId: string) => {
    const preset = COLOR_THEME_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    commitDraft({
      presetId: preset.id,
      primary: { ...preset.primary },
      secondary: { ...preset.secondary },
    });
  };

  const updateColor = (
    group: 'primary' | 'secondary',
    stop: 'start' | 'end',
    hex: string
  ) => {
    const inputKey =
      group === 'primary'
        ? stop === 'start'
          ? 'pStart'
          : 'pEnd'
        : stop === 'start'
          ? 'sStart'
          : 'sEnd';
    setHexInputs((prev) => ({ ...prev, [inputKey]: hex }));
    if (isValidHex(hex)) {
      const normalized =
        hex.trim().length === 4
          ? `#${hex.trim()[1]}${hex.trim()[1]}${hex.trim()[2]}${hex.trim()[2]}${hex.trim()[3]}${hex.trim()[3]}`.toLowerCase()
          : hex.trim().toLowerCase();
      const next: NotebookColorTheme = {
        presetId: 'custom',
        primary: group === 'primary' ? { ...draft.primary, [stop]: normalized } : draft.primary,
        secondary:
          group === 'secondary' ? { ...draft.secondary, [stop]: normalized } : draft.secondary,
      };
      setDraft(next);
      onDraftChange(next);
    }
  };

  const handleSwap = () => {
    commitDraft({
      presetId: 'custom',
      primary: { ...draft.secondary },
      secondary: { ...draft.primary },
    });
  };

  const handleReset = () => {
    commitDraft({
      presetId: DEFAULT_COLOR_THEME.presetId,
      primary: { ...DEFAULT_COLOR_THEME.primary },
      secondary: { ...DEFAULT_COLOR_THEME.secondary },
    });
  };

  const primaryLowContrast =
    isTooLightForWhiteText(draft.primary.start) && isTooLightForWhiteText(draft.primary.end);
  const secondaryLowContrast =
    isTooLightForWhiteText(draft.secondary.start) && isTooLightForWhiteText(draft.secondary.end);

  const previewVars = getThemeCssVars(draft);

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="color-theme-modal-title"
      dir="rtl"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col max-h-[92vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-slate-200 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center text-white shrink-0 shadow-sm"
              style={{
                background: `linear-gradient(135deg, ${draft.primary.start} 0%, ${draft.primary.end} 100%)`,
              }}
            >
              <Palette className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2
                id="color-theme-modal-title"
                className="font-display font-black text-base text-slate-900 leading-tight"
              >
                تخصيص ألوان الدفتر
              </h2>
              <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                اختر تدرجاً جاهزاً أو عدّل اللون الأساسي والثانوي لرأسية الجداول وصفحات الأغلفة.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
            aria-label="إغلاق نافذة الألوان"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto sidebar-scroll px-6 py-5 space-y-6">
          {/* Live Mini Preview of Cover + Table Headers */}
          <section aria-label="معاينة مباشرة للألوان">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-display font-bold text-xs text-slate-700">
                معاينة مباشرة
              </h3>
              <span className="text-[11px] text-slate-500">
                تُطبق التغييرات على دفتري الغياب والتقويم والطباعة معاً
              </span>
            </div>

            <div
              style={previewVars}
              className="rounded-xl border border-slate-200 bg-slate-50 p-4 grid grid-cols-1 sm:grid-cols-2 gap-4"
            >
              {/* Mini Cover Preview */}
              <div className="bg-white rounded-lg border border-slate-200 p-3 flex flex-col items-center justify-center text-center relative overflow-hidden">
                <div
                  className="absolute top-0 inset-x-0 h-1"
                  style={{ background: 'var(--theme-p-grad-h)' }}
                />
                <div
                  className="font-display font-black text-2xl leading-none"
                  style={{
                    background: 'var(--theme-p-title)',
                    WebkitBackgroundClip: 'text',
                    backgroundClip: 'text',
                    color: 'transparent',
                  }}
                >
                  دفتر
                </div>
                <div
                  className="font-display font-black text-sm leading-tight mt-0.5"
                  style={{
                    background: 'var(--theme-s-title)',
                    WebkitBackgroundClip: 'text',
                    backgroundClip: 'text',
                    color: 'transparent',
                  }}
                >
                  متابعة الغياب والتقويم
                </div>
                <div className="flex items-center gap-1.5 my-2" aria-hidden="true">
                  <span
                    className="h-1.5 w-7 -skew-x-[24deg] rounded-[1px]"
                    style={{ background: 'var(--theme-p-grad)' }}
                  />
                  <span
                    className="h-1.5 w-7 -skew-x-[24deg] rounded-[1px]"
                    style={{ background: 'var(--theme-s-grad)' }}
                  />
                </div>
                <div
                  className="rounded-full px-3.5 py-1 text-[10px] font-display font-bold text-white shadow-xs"
                  style={{ background: 'var(--theme-p-banner)' }}
                >
                  الموسم الدراسي 2026 / 2027
                </div>
              </div>

              {/* Mini Table Header Preview */}
              <div className="bg-white rounded-lg border border-slate-200 p-3 flex flex-col justify-center gap-2.5">
                {/* Attendance gradient strip */}
                <div>
                  <div className="text-[10px] font-bold text-slate-500 mb-1">
                    رأسية جدول الغياب
                  </div>
                  <div
                    className="grid grid-cols-4 rounded-md overflow-hidden border text-center text-[10px] font-display font-bold text-white"
                    style={{ borderColor: 'var(--theme-p-border)' }}
                  >
                    <div className="py-1.5" style={{ background: 'var(--theme-p-grad-deep)' }}>
                      الاسم
                    </div>
                    <div className="py-1.5" style={{ background: 'var(--theme-s-grad)' }}>
                      سبتمبر
                    </div>
                    <div className="py-1.5" style={{ background: 'var(--theme-p-grad)' }}>
                      أكتوبر
                    </div>
                    <div className="py-1.5" style={{ background: 'var(--theme-s-grad)' }}>
                      نوفمبر
                    </div>
                  </div>
                </div>

                {/* Assessment soft pastel ink-saving strip */}
                <div>
                  <div className="text-[10px] font-bold text-slate-500 mb-1">
                    رأسية شبكة التقويم (موفرة للحبر)
                  </div>
                  <div
                    className="grid grid-cols-3 rounded-md overflow-hidden border text-center text-[10px] font-display font-bold"
                    style={{ borderColor: 'var(--theme-p-border)' }}
                  >
                    <div
                      className="py-1.5 border-l"
                      style={{
                        backgroundColor: 'var(--theme-p-soft)',
                        borderTop: '2.5px solid var(--theme-p-border)',
                        borderLeftColor: 'var(--theme-p-border-soft)',
                        color: 'var(--theme-p-ink)',
                      }}
                    >
                      المعيار 1
                    </div>
                    <div
                      className="py-1.5 border-l"
                      style={{
                        backgroundColor: 'var(--theme-s-soft)',
                        borderTop: '2.5px solid var(--theme-s-end)',
                        borderLeftColor: 'var(--theme-p-border-soft)',
                        color: 'var(--theme-s-ink)',
                      }}
                    >
                      المعيار 2
                    </div>
                    <div
                      className="py-1.5"
                      style={{
                        backgroundColor: 'var(--theme-p-soft)',
                        borderTop: '2.5px solid var(--theme-p-end)',
                        color: 'var(--theme-p-ink)',
                      }}
                    >
                      تملك الكفاءة
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Curated Presets */}
          <section>
            <h3 className="font-display font-bold text-xs text-slate-700 mb-2.5">
              تدرجات جاهزة مقترحة
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {COLOR_THEME_PRESETS.map((preset) => {
                const isSelected = draft.presetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleSelectPreset(preset.id)}
                    className={`group text-right p-2.5 rounded-xl border transition-all cursor-pointer flex flex-col gap-2 ${
                      isSelected
                        ? 'border-slate-900 bg-slate-50 shadow-xs'
                        : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/70'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 w-full">
                      <span
                        className="h-5 flex-[1.35] rounded-md shadow-inner"
                        style={{
                          background: `linear-gradient(135deg, ${preset.primary.start} 0%, ${preset.primary.end} 100%)`,
                        }}
                      />
                      <span
                        className="h-5 flex-1 rounded-md shadow-inner"
                        style={{
                          background: `linear-gradient(135deg, ${preset.secondary.start} 0%, ${preset.secondary.end} 100%)`,
                        }}
                      />
                    </div>
                    <div className="flex items-start justify-between gap-1">
                      <span className="font-display font-bold text-xs text-slate-800 leading-snug">
                        {preset.name}
                      </span>
                      {isSelected && (
                        <Check className="w-4 h-4 text-slate-900 shrink-0 mt-0.5" />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Custom Primary & Secondary Gradient Pickers */}
          <section className="space-y-3 pt-2 border-t border-slate-100">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display font-bold text-xs text-slate-700">
                تخصيص يدوي للتدرجات
              </h3>
              <button
                type="button"
                onClick={handleSwap}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-slate-200 text-[11px] font-bold text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <ArrowLeftRight className="w-3.5 h-3.5" />
                <span>تبديل اللونين</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Primary Gradient Card */}
              <div className="rounded-xl border border-slate-200 p-3.5 space-y-3 bg-white">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="font-display font-bold text-xs text-slate-900">
                      التدرج الأساسي
                    </div>
                    <div className="text-[11px] text-slate-500">
                      الأشرطة الرئيسية وعناوين الغلاف والحدود
                    </div>
                  </div>
                </div>
                <div
                  className="h-3.5 rounded-full w-full shadow-inner"
                  style={{
                    background: `linear-gradient(90deg, ${draft.primary.start} 0%, ${draft.primary.end} 100%)`,
                  }}
                />
                <div className="grid grid-cols-2 gap-2.5">
                  <ColorInputField
                    label="لون البداية"
                    colorValue={draft.primary.start}
                    textValue={hexInputs.pStart}
                    onChange={(hex) => updateColor('primary', 'start', hex)}
                  />
                  <ColorInputField
                    label="لون النهاية"
                    colorValue={draft.primary.end}
                    textValue={hexInputs.pEnd}
                    onChange={(hex) => updateColor('primary', 'end', hex)}
                  />
                </div>
                {primaryLowContrast && (
                  <p className="text-[11px] text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5 leading-snug">
                    تنبيه: اللون المختار فاتح جداً، يُفضّل تغميقه لضمان وضوح النص الأبيض.
                  </p>
                )}
              </div>

              {/* Secondary Gradient Card */}
              <div className="rounded-xl border border-slate-200 p-3.5 space-y-3 bg-white">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="font-display font-bold text-xs text-slate-900">
                      التدرج الثانوي
                    </div>
                    <div className="text-[11px] text-slate-500">
                      الأشهر المتناوبة والعنوان الفرعي والزخارف
                    </div>
                  </div>
                </div>
                <div
                  className="h-3.5 rounded-full w-full shadow-inner"
                  style={{
                    background: `linear-gradient(90deg, ${draft.secondary.start} 0%, ${draft.secondary.end} 100%)`,
                  }}
                />
                <div className="grid grid-cols-2 gap-2.5">
                  <ColorInputField
                    label="لون البداية"
                    colorValue={draft.secondary.start}
                    textValue={hexInputs.sStart}
                    onChange={(hex) => updateColor('secondary', 'start', hex)}
                  />
                  <ColorInputField
                    label="لون النهاية"
                    colorValue={draft.secondary.end}
                    textValue={hexInputs.sEnd}
                    onChange={(hex) => updateColor('secondary', 'end', hex)}
                  />
                </div>
                {secondaryLowContrast && (
                  <p className="text-[11px] text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5 leading-snug">
                    تنبيه: اللون الثانوي فاتح جداً، قد يقل وضوح عناوين الجداول البيضاء.
                  </p>
                )}
              </div>
            </div>
          </section>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-3.5 border-t border-slate-200 bg-slate-50 shrink-0">
          <button
            type="button"
            onClick={handleReset}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold text-slate-600 hover:text-slate-900 hover:bg-slate-200/70 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>استعادة الافتراضي</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-slate-200 bg-white text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="button"
              onClick={() => onApply(draft)}
              className="px-5 py-2 rounded-lg text-xs font-bold text-white shadow-sm hover:opacity-95 transition-opacity cursor-pointer"
              style={{
                background: `linear-gradient(135deg, ${draft.primary.start} 0%, ${draft.primary.end} 100%)`,
              }}
            >
              تطبيق الألوان
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

interface ColorInputFieldProps {
  label: string;
  colorValue: string;
  textValue: string;
  onChange: (hex: string) => void;
}

function ColorInputField({ label, colorValue, textValue, onChange }: ColorInputFieldProps) {
  return (
    <label className="block space-y-1">
      <span className="text-[11px] font-bold text-slate-600">{label}</span>
      <div className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 focus-within:border-slate-500 focus-within:bg-white transition-colors">
        <input
          type="color"
          value={isValidHex(colorValue) ? colorValue : '#0b4da2'}
          onChange={(e) => onChange(e.target.value)}
          className="w-6 h-6 rounded border-0 bg-transparent p-0 cursor-pointer shrink-0"
          aria-label={label}
        />
        <input
          type="text"
          dir="ltr"
          value={textValue}
          onChange={(e) => onChange(e.target.value)}
          spellCheck={false}
          maxLength={7}
          className="w-full min-w-0 bg-transparent text-xs font-mono font-bold text-slate-800 outline-none uppercase tabular-nums"
          placeholder="#0B4DA2"
        />
      </div>
    </label>
  );
}
