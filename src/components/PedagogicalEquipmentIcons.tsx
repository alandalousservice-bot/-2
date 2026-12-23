import React from 'react';
import { PedagogicalEquipmentIconId } from '../types';

/**
 * Vector Algerian schoolhouse with palm trees and national flag
 * used in the headers of بطاقة المدرسة, مخطط المدرسة, والتوقيت الأسبوعي.
 */
export function SchoolIllustrationSVG({ className = 'w-44 h-24' }: { className?: string }) {
  return (
    <svg viewBox="0 0 220 120" className={className} aria-hidden="true">
      {/* Palm trees */}
      <g opacity="0.55">
        <path d="M 32 108 Q 34 78 30 56" fill="none" stroke="#6488b4" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M 30 56 Q 16 48 8 56 M 30 56 Q 18 40 24 32 M 30 56 Q 42 40 48 50 M 30 56 Q 44 54 50 64" fill="none" stroke="#6488b4" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M 192 108 Q 190 80 194 60" fill="none" stroke="#6488b4" strokeWidth="3.2" strokeLinecap="round" />
        <path d="M 194 60 Q 180 52 174 60 M 194 60 Q 186 44 192 38 M 194 60 Q 208 48 214 58" fill="none" stroke="#6488b4" strokeWidth="2.2" strokeLinecap="round" />
      </g>
      {/* Building body */}
      <rect x="52" y="46" width="118" height="62" rx="2" fill="#e2eef9" stroke="#92b4d8" strokeWidth="1.5" />
      <rect x="92" y="34" width="38" height="74" rx="2" fill="#edf4fc" stroke="#7aa2cc" strokeWidth="1.5" />
      {/* Pediment & clock */}
      <polygon points="88,34 111,20 134,34" fill="#d3e5f7" stroke="#7aa2cc" strokeWidth="1.5" />
      <circle cx="111" cy="44" r="5" fill="#ffffff" stroke="#4676ab" strokeWidth="1.3" />
      <line x1="111" y1="44" x2="111" y2="41" stroke="#4676ab" strokeWidth="1.2" />
      <line x1="111" y1="44" x2="113.5" y2="45.5" stroke="#4676ab" strokeWidth="1.2" />
      {/* Door & steps */}
      <rect x="102" y="82" width="18" height="26" rx="2" fill="#b7d2ee" stroke="#5b88ba" strokeWidth="1.3" />
      <rect x="98" y="108" width="26" height="4" fill="#92b4d8" />
      {/* Windows */}
      {[62, 76, 136, 150].map((x) => (
        <React.Fragment key={x}>
          <rect x={x} y="56" width="9" height="13" rx="1" fill="#ffffff" stroke="#85aad2" strokeWidth="1.1" />
          <rect x={x} y="78" width="9" height="13" rx="1" fill="#ffffff" stroke="#85aad2" strokeWidth="1.1" />
        </React.Fragment>
      ))}
      <rect x="99" y="56" width="9" height="12" rx="1" fill="#ffffff" stroke="#6f97c4" strokeWidth="1.1" />
      <rect x="114" y="56" width="9" height="12" rx="1" fill="#ffffff" stroke="#6f97c4" strokeWidth="1.1" />
      {/* Algerian Flag on roof */}
      <line x1="111" y1="20" x2="111" y2="3" stroke="#475569" strokeWidth="1.4" />
      <rect x="111" y="3" width="11" height="13" fill="#15803d" />
      <rect x="122" y="3" width="11" height="13" fill="#ffffff" stroke="#cbd5e1" strokeWidth="0.5" />
      <path d="M 124 6.5 A 3.4 3.4 0 1 0 124 12.5 A 2.6 2.6 0 1 1 124 6.5 Z" fill="#dc2626" />
      <circle cx="124.2" cy="9.5" r="1.1" fill="#dc2626" />
      {/* Ground */}
      <line x1="16" y1="108" x2="208" y2="108" stroke="#92b4d8" strokeWidth="1.6" />
    </svg>
  );
}

/**
 * Clean vector icons for the 16 standard sports inventory rows (بطاقة جرد العتاد الرياضي).
 */
export function EquipmentItemSVG({
  iconId,
  className = 'w-6 h-6',
}: {
  iconId: PedagogicalEquipmentIconId;
  className?: string;
}) {
  switch (iconId) {
    case 'soccer':
      return (
        <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
          <circle cx="18" cy="18" r="14" fill="#ffffff" stroke="#1e293b" strokeWidth="1.8" />
          <polygon points="18,12 23,16 21,22 15,22 13,16" fill="#0f172a" />
          <line x1="18" y1="12" x2="18" y2="5" stroke="#1e293b" strokeWidth="1.4" />
          <line x1="23" y1="16" x2="30" y2="13" stroke="#1e293b" strokeWidth="1.4" />
          <line x1="21" y1="22" x2="26" y2="29" stroke="#1e293b" strokeWidth="1.4" />
          <line x1="15" y1="22" x2="10" y2="29" stroke="#1e293b" strokeWidth="1.4" />
          <line x1="13" y1="16" x2="6" y2="13" stroke="#1e293b" strokeWidth="1.4" />
        </svg>
      );
    case 'basketball':
      return (
        <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
          <circle cx="18" cy="18" r="14" fill="#ea580c" stroke="#9a3412" strokeWidth="1.8" />
          <line x1="4" y1="18" x2="32" y2="18" stroke="#7c2d12" strokeWidth="1.4" />
          <line x1="18" y1="4" x2="18" y2="32" stroke="#7c2d12" strokeWidth="1.4" />
          <path d="M 9 7 Q 17 18 9 29" fill="none" stroke="#7c2d12" strokeWidth="1.3" />
          <path d="M 27 7 Q 19 18 27 29" fill="none" stroke="#7c2d12" strokeWidth="1.3" />
        </svg>
      );
    case 'volleyball':
      return (
        <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
          <circle cx="18" cy="18" r="14" fill="#f8fafc" stroke="#1d4ed8" strokeWidth="1.6" />
          <path d="M 6 12 Q 18 8 28 14" fill="#facc15" stroke="#1d4ed8" strokeWidth="1.3" />
          <path d="M 8 26 Q 18 18 30 22" fill="#2563eb" stroke="#1e3a8a" strokeWidth="1.3" />
          <path d="M 18 4 Q 14 18 20 32" fill="none" stroke="#1e3a8a" strokeWidth="1.3" />
        </svg>
      );
    case 'tennis':
      return (
        <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
          <circle cx="18" cy="18" r="12.5" fill="#bef264" stroke="#4d7c0f" strokeWidth="1.7" />
          <path d="M 8 11 Q 18 18 8 25" fill="none" stroke="#ffffff" strokeWidth="1.8" />
          <path d="M 28 11 Q 18 18 28 25" fill="none" stroke="#ffffff" strokeWidth="1.8" />
        </svg>
      );
    case 'pingpong':
      return (
        <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
          <ellipse cx="20" cy="15" rx="10" ry="11" transform="rotate(-35 20 15)" fill="#dc2626" stroke="#991b1b" strokeWidth="1.5" />
          <rect x="8" y="21" width="5" height="11" rx="2" transform="rotate(40 10 26)" fill="#d97706" stroke="#78350f" strokeWidth="1.2" />
          <circle cx="11" cy="10" r="4" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.2" />
        </svg>
      );
    case 'cone':
      return (
        <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
          <ellipse cx="18" cy="30" rx="12" ry="3.5" fill="#ea580c" stroke="#9a3412" strokeWidth="1.2" />
          <polygon points="15,6 21,6 26,29 10,29" fill="#f97316" stroke="#9a3412" strokeWidth="1.4" />
          <polygon points="13.5,15 22.5,15 23.8,21 12.2,21" fill="#ffffff" />
        </svg>
      );
    case 'hoops':
      return (
        <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
          <ellipse cx="18" cy="21" rx="13" ry="6.5" fill="none" stroke="#16a34a" strokeWidth="2.8" />
          <ellipse cx="18" cy="16" rx="13" ry="6.5" fill="none" stroke="#eab308" strokeWidth="2.5" />
          <ellipse cx="18" cy="12" rx="13" ry="6.5" fill="none" stroke="#dc2626" strokeWidth="2.5" />
        </svg>
      );
    case 'whistle':
      return (
        <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
          <path d="M 6 14 L 22 14 A 8 8 0 1 1 14 24 L 6 19 Z" fill="#f59e0b" stroke="#92400e" strokeWidth="1.6" />
          <circle cx="21" cy="21" r="3" fill="#ffffff" stroke="#92400e" strokeWidth="1.3" />
          <circle cx="29" cy="16" r="2.5" fill="none" stroke="#64748b" strokeWidth="1.4" />
        </svg>
      );
    case 'stopwatch':
      return (
        <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
          <rect x="15" y="3" width="6" height="4" rx="1" fill="#334155" />
          <circle cx="18" cy="20" r="12" fill="#e2e8f0" stroke="#1e293b" strokeWidth="2" />
          <circle cx="18" cy="20" r="9.5" fill="#ffffff" />
          <line x1="18" y1="20" x2="18" y2="13" stroke="#dc2626" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="18" y1="20" x2="23" y2="22" stroke="#0f172a" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'hurdle':
      return (
        <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
          <rect x="5" y="9" width="26" height="5" rx="1.5" fill="#ea580c" stroke="#9a3412" strokeWidth="1.2" />
          <rect x="10" y="9" width="4" height="5" fill="#ffffff" />
          <rect x="22" y="9" width="4" height="5" fill="#ffffff" />
          <line x1="8" y1="14" x2="8" y2="30" stroke="#334155" strokeWidth="2.4" />
          <line x1="28" y1="14" x2="28" y2="30" stroke="#334155" strokeWidth="2.4" />
          <line x1="4" y1="30" x2="12" y2="30" stroke="#334155" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="24" y1="30" x2="32" y2="30" stroke="#334155" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
    case 'ladder':
      return (
        <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
          <line x1="7" y1="31" x2="15" y2="5" stroke="#0f172a" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="21" y1="31" x2="29" y2="5" stroke="#0f172a" strokeWidth="2.2" strokeLinecap="round" />
          {[9, 15, 21, 27].map((y, idx) => (
            <line key={y} x1={13.5 - idx * 1.8} y1={y} x2={27.5 - idx * 1.8} y2={y} stroke="#facc15" strokeWidth="2.6" strokeLinecap="round" />
          ))}
        </svg>
      );
    case 'discs':
      return (
        <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
          <ellipse cx="18" cy="26" rx="13" ry="4" fill="#2563eb" stroke="#1e3a8a" strokeWidth="1.2" />
          <ellipse cx="18" cy="21" rx="11" ry="3.5" fill="#eab308" stroke="#854d0e" strokeWidth="1.2" />
          <ellipse cx="18" cy="16" rx="9" ry="3" fill="#dc2626" stroke="#7f1d1d" strokeWidth="1.2" />
          <circle cx="18" cy="15.5" r="2.2" fill="#ffffff" />
        </svg>
      );
    case 'jumprope':
      return (
        <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
          <path d="M 9 23 C 8 6, 28 6, 27 23" fill="none" stroke="#4f46e5" strokeWidth="2.6" strokeLinecap="round" />
          <rect x="6" y="21" width="5" height="10" rx="2" transform="rotate(15 8 26)" fill="#0f172a" />
          <rect x="25" y="21" width="5" height="10" rx="2" transform="rotate(-15 27 26)" fill="#0f172a" />
        </svg>
      );
    case 'dumbbell':
      return (
        <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
          <rect x="11" y="16" width="14" height="4" fill="#64748b" />
          <rect x="6" y="11" width="5" height="14" rx="2" fill="#1e3a8a" />
          <rect x="25" y="11" width="5" height="14" rx="2" fill="#1e3a8a" />
          <rect x="3" y="13" width="3" height="10" rx="1" fill="#0f172a" />
          <rect x="30" y="13" width="3" height="10" rx="1" fill="#0f172a" />
        </svg>
      );
    case 'net':
      return (
        <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
          <line x1="6" y1="8" x2="6" y2="30" stroke="#ea580c" strokeWidth="2.6" strokeLinecap="round" />
          <line x1="30" y1="8" x2="30" y2="30" stroke="#ea580c" strokeWidth="2.6" strokeLinecap="round" />
          <rect x="7" y="10" width="22" height="13" fill="#eff6ff" stroke="#1e293b" strokeWidth="1.2" />
          <path d="M 12 10 V 23 M 18 10 V 23 M 24 10 V 23 M 7 15 H 29 M 7 19 H 29" stroke="#64748b" strokeWidth="0.9" />
        </svg>
      );
    case 'mat':
      return (
        <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
          <polygon points="4,22 22,13 32,18 14,27" fill="#3b82f6" stroke="#1d4ed8" strokeWidth="1.3" />
          <polygon points="4,22 14,27 14,30 4,25" fill="#1d4ed8" />
          <polygon points="14,27 32,18 32,21 14,30" fill="#1e40af" />
        </svg>
      );
    default:
      return null;
  }
}
