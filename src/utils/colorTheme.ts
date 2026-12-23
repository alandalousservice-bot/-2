import React from 'react';
import { NotebookColorTheme } from '../types';

export interface ColorThemePreset {
  id: string;
  name: string;
  description: string;
  primary: { start: string; end: string };
  secondary: { start: string; end: string };
}

export const DEFAULT_COLOR_THEME: NotebookColorTheme = {
  presetId: 'athletic-blue-orange',
  primary: { start: '#1b72c9', end: '#06316b' },
  secondary: { start: '#ffae19', end: '#ea580c' },
};

export const COLOR_THEME_PRESETS: ColorThemePreset[] = [
  {
    id: 'athletic-blue-orange',
    name: 'الأزرق الرياضي والبرتقالي',
    description: 'الثيم الافتراضي الموحد للدفتر',
    primary: { start: '#1b72c9', end: '#06316b' },
    secondary: { start: '#ffae19', end: '#ea580c' },
  },
  {
    id: 'emerald-gold',
    name: 'الأخضر الوطني والذهبي',
    description: 'تدرج زمردي هادئ مع لمسة ذهبية',
    primary: { start: '#10b981', end: '#065f46' },
    secondary: { start: '#fbbf24', end: '#d97706' },
  },
  {
    id: 'teal-coral',
    name: 'الفيروزي والمرجاني',
    description: 'تدرج بحري عصري مع لون مرجاني نشط',
    primary: { start: '#0ea5e9', end: '#0f766e' },
    secondary: { start: '#fb923c', end: '#e11d48' },
  },
  {
    id: 'indigo-amber',
    name: 'النيلي والعنبري',
    description: 'مظهر رسمي متوازن مع إبراز عنبري',
    primary: { start: '#4f46e5', end: '#1e1b4b' },
    secondary: { start: '#f59e0b', end: '#c2410c' },
  },
  {
    id: 'slate-crimson',
    name: 'الأردوازي والقرمزي',
    description: 'طباعة راقية عالية الوضوح',
    primary: { start: '#475569', end: '#0f172a' },
    secondary: { start: '#f43f5e', end: '#be123c' },
  },
  {
    id: 'forest-sky',
    name: 'الأخضر الغابي والسماوي',
    description: 'تباين مريح للمطالعة والطباعة',
    primary: { start: '#16a34a', end: '#14532d' },
    secondary: { start: '#38bdf8', end: '#0369a1' },
  },
];

interface RGB {
  r: number;
  g: number;
  b: number;
}

export function isValidHex(hex: string): boolean {
  return /^#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})$/.test(hex.trim());
}

function normalizeHex(hex: string, fallback: string): string {
  const clean = hex.trim();
  if (!isValidHex(clean)) return fallback;
  if (clean.length === 4) {
    return `#${clean[1]}${clean[1]}${clean[2]}${clean[2]}${clean[3]}${clean[3]}`.toLowerCase();
  }
  return clean.toLowerCase();
}

function hexToRgb(hex: string): RGB {
  const norm = normalizeHex(hex, '#0b4da2');
  const num = parseInt(norm.slice(1), 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

function rgbToHex({ r, g, b }: RGB): string {
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return `#${((1 << 24) | (clamp(r) << 16) | (clamp(g) << 8) | clamp(b)).toString(16).slice(1)}`;
}

function mixHex(hexA: string, hexB: string, weightB: number): string {
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  const w = Math.max(0, Math.min(1, weightB));
  return rgbToHex({
    r: a.r * (1 - w) + b.r * w,
    g: a.g * (1 - w) + b.g * w,
    b: a.b * (1 - w) + b.b * w,
  });
}

function rgbaString(hex: string, alpha: number): string {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/** Relative luminance (0 = black, 1 = white) for WCAG contrast warnings */
export function getRelativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  const toLinear = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

/** Returns true if a white label on this color has low contrast (< ~3:1) */
export function isTooLightForWhiteText(hex: string): boolean {
  return getRelativeLuminance(hex) > 0.56;
}

export function resolveColorTheme(theme?: NotebookColorTheme): NotebookColorTheme {
  if (!theme || !theme.primary || !theme.secondary) {
    return DEFAULT_COLOR_THEME;
  }
  return {
    presetId: theme.presetId || 'custom',
    primary: {
      start: normalizeHex(theme.primary.start, DEFAULT_COLOR_THEME.primary.start),
      end: normalizeHex(theme.primary.end, DEFAULT_COLOR_THEME.primary.end),
    },
    secondary: {
      start: normalizeHex(theme.secondary.start, DEFAULT_COLOR_THEME.secondary.start),
      end: normalizeHex(theme.secondary.end, DEFAULT_COLOR_THEME.secondary.end),
    },
  };
}

/**
 * Generates CSS custom properties for both live preview and A4 print clones.
 * Guarantees crisp ink-saving soft header tints and readable dark text inks
 * for any primary/secondary gradient pair chosen by the teacher.
 */
export function getThemeCssVars(input?: NotebookColorTheme): React.CSSProperties {
  const theme = resolveColorTheme(input);
  const pStart = theme.primary.start;
  const pEnd = theme.primary.end;
  const pMid = mixHex(pStart, pEnd, 0.48);
  const pBright = mixHex(pStart, '#ffffff', 0.22);
  const pDeep = mixHex(pEnd, '#000000', 0.24);
  const pBorder = mixHex(pStart, pEnd, 0.72);
  const pInk = mixHex(pEnd, '#0f172a', 0.22);

  const sStart = theme.secondary.start;
  const sEnd = theme.secondary.end;
  const sMid = mixHex(sStart, sEnd, 0.5);
  const sBright = mixHex(sStart, '#ffffff', 0.14);
  const sDeep = mixHex(sEnd, '#000000', 0.2);
  const sBorder = mixHex(sStart, sEnd, 0.72);
  const sInk = mixHex(sEnd, '#0f172a', 0.34);

  const pSoft = mixHex(pStart, '#ffffff', 0.9);
  const pSoftAlt = mixHex(pStart, '#ffffff', 0.95);
  const pBadge = mixHex(pStart, '#ffffff', 0.84);
  const pZebra = mixHex(pStart, '#ffffff', 0.86);
  const pZebraSoft = mixHex(pStart, '#ffffff', 0.92);
  const pDivider = mixHex(pStart, pEnd, 0.56);
  const pRim = mixHex(pStart, '#ffffff', 0.58);

  const sSoft = mixHex(sEnd, '#ffffff', 0.9);
  const sSoftAlt = mixHex(sEnd, '#ffffff', 0.955);
  const sBadge = mixHex(sEnd, '#ffffff', 0.84);

  // Harmonious third accent blending primary & secondary (for Domain 3 on key sheet)
  const tStart = mixHex(pBright, '#38bdf8', 0.35);
  const tEnd = mixHex(pMid, sEnd, 0.18);
  const tDeep = mixHex(tEnd, '#0f172a', 0.26);
  const tSoft = mixHex(tStart, '#ffffff', 0.9);

  const vars: Record<string, string> = {
    // Primary core
    '--theme-p-start': pStart,
    '--theme-p-end': pEnd,
    '--theme-p-mid': pMid,
    '--theme-p-bright': pBright,
    '--theme-p-deep': pDeep,
    '--theme-p-border': pBorder,
    '--theme-p-border-soft': pDivider,
    '--theme-p-border-bold': pEnd,
    '--theme-p-rim': pRim,
    '--theme-p-ink': pInk,
    '--theme-p-soft': pSoft,
    '--theme-p-soft-alt': pSoftAlt,
    '--theme-p-badge': pBadge,
    '--theme-p-zebra': pZebra,
    '--theme-p-zebra-soft': pZebraSoft,
    '--theme-p-shadow': rgbaString(pEnd, 0.28),
    '--theme-p-shadow-soft': rgbaString(pStart, 0.14),
    '--theme-p-grad': `linear-gradient(180deg, ${pBright} 0%, ${pStart} 100%)`,
    '--theme-p-grad-deep': `linear-gradient(180deg, ${pStart} 0%, ${pEnd} 100%)`,
    '--theme-p-grad-h': `linear-gradient(90deg, ${pStart} 0%, ${pMid} 55%, ${pEnd} 100%)`,
    '--theme-p-banner': `linear-gradient(180deg, ${pStart} 0%, ${pMid} 52%, ${pEnd} 100%)`,
    '--theme-p-title': `linear-gradient(180deg, ${pStart} 0%, ${pEnd} 58%, ${pDeep} 100%)`,
    '--theme-p-badge-grad': `linear-gradient(145deg, ${pBright} 0%, ${pEnd} 100%)`,

    // Secondary core
    '--theme-s-start': sStart,
    '--theme-s-end': sEnd,
    '--theme-s-mid': sMid,
    '--theme-s-bright': sBright,
    '--theme-s-deep': sDeep,
    '--theme-s-border': sBorder,
    '--theme-s-ink': sInk,
    '--theme-s-soft': sSoft,
    '--theme-s-soft-alt': sSoftAlt,
    '--theme-s-badge': sBadge,
    '--theme-s-shadow': rgbaString(sEnd, 0.26),
    '--theme-s-grad': `linear-gradient(180deg, ${sStart} 0%, ${sEnd} 100%)`,
    '--theme-s-grad-h': `linear-gradient(90deg, ${sStart} 0%, ${sMid} 55%, ${sDeep} 100%)`,
    '--theme-s-title': `linear-gradient(180deg, ${sStart} 0%, ${sMid} 46%, ${sDeep} 100%)`,
    '--theme-s-badge-grad': `linear-gradient(145deg, ${sBright} 0%, ${sDeep} 100%)`,

    // Accent / Tertiary (Domain 3 harmony)
    '--theme-t-start': tStart,
    '--theme-t-end': tEnd,
    '--theme-t-deep': tDeep,
    '--theme-t-soft': tSoft,
    '--theme-t-grad-h': `linear-gradient(90deg, ${tStart} 0%, ${tEnd} 55%, ${tDeep} 100%)`,
    '--theme-t-badge-grad': `linear-gradient(145deg, ${tStart} 0%, ${tDeep} 100%)`,
  };

  return vars as React.CSSProperties;
}
