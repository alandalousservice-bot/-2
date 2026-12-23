import React from 'react';
import { LegendItem } from '../types';

/**
 * Clean vector Algerian Ministry of National Education emblem.
 * Keeps Arabic lettering sharp and typo-free at any print DPI.
 */
export function MinistryEmblemSVG({ className = 'w-24 h-24' }: { className?: string }) {
  return (
    <svg viewBox="0 0 180 180" className={className} aria-label="شعار وزارة التربية الوطنية">
      <defs>
        <path id="ministryTopArc" d="M 30 92 A 60 60 0 1 1 150 92" />
      </defs>
      {/* Outer red & green dynamic national arcs */}
      <path
        d="M 48 148 A 66 66 0 1 1 132 148"
        fill="none"
        stroke="#0b8c47"
        strokeWidth="3.5"
        strokeLinecap="round"
        opacity="0.92"
      />
      <path
        d="M 36 138 A 74 74 0 0 1 56 32"
        fill="none"
        stroke="#d62828"
        strokeWidth="4.2"
        strokeLinecap="round"
      />
      <path
        d="M 144 138 A 74 74 0 0 0 124 32"
        fill="none"
        stroke="#0b8c47"
        strokeWidth="4.2"
        strokeLinecap="round"
      />
      {/* White crisp disc behind emblem */}
      <circle cx="90" cy="94" r="56" fill="#ffffff" stroke="#e2e8f0" strokeWidth="1" />
      {/* Curved Arabic header text */}
      <text
        fill="#7f1d1d"
        fontSize="12.5"
        fontWeight="800"
        fontFamily="Cairo, sans-serif"
        textAnchor="middle"
        direction="rtl"
      >
        <textPath href="#ministryTopArc" startOffset="50%">
          وزارة التربية الوطنية
        </textPath>
      </text>
      {/* Inner seal ring */}
      <circle cx="90" cy="96" r="41" fill="#fffdf8" stroke="#a85527" strokeWidth="2.2" />
      <circle cx="90" cy="96" r="36" fill="none" stroke="#c88a4b" strokeWidth="1" strokeDasharray="3 2" />
      {/* Stylized wheat sheaves */}
      <g stroke="#b8732a" strokeWidth="1.8" fill="#d9a157" strokeLinecap="round">
        <path d="M 61 118 Q 52 98 62 74" fill="none" />
        <ellipse cx="56" cy="108" rx="3" ry="5" transform="rotate(-25 56 108)" />
        <ellipse cx="55" cy="97" rx="3" ry="5" transform="rotate(-10 55 97)" />
        <ellipse cx="57" cy="86" rx="3" ry="5" transform="rotate(10 57 86)" />
        <path d="M 119 118 Q 128 98 118 74" fill="none" />
        <ellipse cx="124" cy="108" rx="3" ry="5" transform="rotate(25 124 108)" />
        <ellipse cx="125" cy="97" rx="3" ry="5" transform="rotate(10 125 97)" />
        <ellipse cx="123" cy="86" rx="3" ry="5" transform="rotate(-10 123 86)" />
      </g>
      {/* Rising sun */}
      <path d="M 68 94 A 22 22 0 0 1 112 94" fill="#fde68a" stroke="#b45309" strokeWidth="1.4" />
      <g stroke="#b45309" strokeWidth="1.4" strokeLinecap="round">
        <line x1="90" y1="63" x2="90" y2="69" />
        <line x1="74" y1="69" x2="78" y2="73" />
        <line x1="106" y1="69" x2="102" y2="73" />
        <line x1="65" y1="81" x2="71" y2="83" />
        <line x1="115" y1="81" x2="109" y2="83" />
      </g>
      {/* Stylized open book / knowledge symbol */}
      <path
        d="M 67 98 Q 78 93 90 98 Q 102 93 113 98 L 111 108 Q 101 104 90 109 Q 79 104 69 108 Z"
        fill="#fef3c7"
        stroke="#92400e"
        strokeWidth="1.5"
      />
      <line x1="90" y1="98" x2="90" y2="109" stroke="#92400e" strokeWidth="1.4" />
      {/* Crescent and 5-point star */}
      <g transform="translate(90 122)">
        <path
          d="M -4 -9 A 10 10 0 1 0 9 3 A 7.8 7.8 0 1 1 -4 -9 Z"
          fill="#b91c1c"
        />
        <polygon
          points="3,-5 4.3,-1.2 8.2,-1.2 5,1.1 6.2,4.8 3,2.5 -0.2,4.8 1,1.1 -2.2,-1.2 1.7,-1.2"
          fill="#b91c1c"
          transform="scale(0.88) translate(1 1)"
        />
      </g>
      {/* Bottom curved green/red ribbon accents */}
      <path d="M 62 152 Q 90 165 118 152" fill="none" stroke="#d62828" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M 70 158 Q 90 168 110 158" fill="none" stroke="#0b8c47" strokeWidth="2.8" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Blue laurel wreath flanking headers, matching reference images 2, 3, and 4.
 */
export function LaurelWreathSVG({
  side,
  className = 'w-12 h-16',
}: {
  side: 'left' | 'right';
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 60 110"
      className={className}
      style={{ transform: side === 'right' ? 'scaleX(-1)' : undefined }}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="laurelGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" style={{ stopColor: 'var(--theme-p-start)' }} />
          <stop offset="100%" style={{ stopColor: 'var(--theme-p-end)' }} />
        </linearGradient>
      </defs>
      {/* Main curved stem */}
      <path
        d="M 48 102 C 18 88, 12 46, 36 8"
        fill="none"
        stroke="url(#laurelGrad)"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      {/* Leaves along stem */}
      <g fill="url(#laurelGrad)">
        <ellipse cx="42" cy="96" rx="10" ry="4.5" transform="rotate(-25 42 96)" />
        <ellipse cx="29" cy="87" rx="10" ry="4.5" transform="rotate(-50 29 87)" />
        <ellipse cx="20" cy="73" rx="10" ry="4.5" transform="rotate(-70 20 73)" />
        <ellipse cx="16" cy="58" rx="10" ry="4.3" transform="rotate(-82 16 58)" />
        <ellipse cx="18" cy="43" rx="9.5" ry="4.2" transform="rotate(-95 18 43)" />
        <ellipse cx="23" cy="29" rx="9" ry="4" transform="rotate(-110 23 29)" />
        <ellipse cx="32" cy="17" rx="8.5" ry="3.8" transform="rotate(-122 32 17)" />
        {/* Inner leaves */}
        <ellipse cx="37" cy="80" rx="8.5" ry="3.8" transform="rotate(-10 37 80)" />
        <ellipse cx="29" cy="66" rx="8.5" ry="3.8" transform="rotate(-28 29 66)" />
        <ellipse cx="25" cy="51" rx="8" ry="3.6" transform="rotate(-40 25 51)" />
        <ellipse cx="26" cy="37" rx="7.8" ry="3.5" transform="rotate(-52 26 37)" />
        <ellipse cx="32" cy="24" rx="7" ry="3.2" transform="rotate(-65 32 24)" />
        {/* Top tip leaf */}
        <ellipse cx="39" cy="8" rx="7.5" ry="3.2" transform="rotate(-145 39 8)" />
      </g>
    </svg>
  );
}

/**
 * Six colorful sports icons row from the cover page (matching Image 1).
 */
export function CoverSportsIconsRow() {
  return (
    <div className="flex items-center justify-center gap-3 w-full" aria-hidden="true">
      {/* Soccer Ball */}
      <svg viewBox="0 0 40 40" className="w-8 h-8">
        <circle cx="20" cy="20" r="16" fill="#fff" stroke="#0f172a" strokeWidth="2" />
        <polygon points="20,12 26,16.5 23.8,23.5 16.2,23.5 14,16.5" fill="#0f172a" />
        <path d="M20,4 L20,12 M34,14 L26,16.5 M29,33 L23.8,23.5 M11,33 L16.2,23.5 M6,14 L14,16.5" stroke="#0f172a" strokeWidth="2" />
      </svg>
      <div className="h-6 w-[1.5px] bg-slate-600/80" />
      {/* Runner (orange) */}
      <svg viewBox="0 0 40 40" className="w-8 h-8" fill="#f97316">
        <circle cx="25" cy="8" r="4" />
        <path d="M22 13 L15 17 L11 13 L8.5 15.5 L14 21.5 L18 19 L15 26 L8 29 L9.5 32.5 L18 29 L21 23 L25 27 L23 35 L27 36 L29.5 25.5 L24.5 20.5 L27.5 16 L32 19 L34 16 L26 11 Z" />
      </svg>
      <div className="h-6 w-[1.5px] bg-slate-600/80" />
      {/* Basketball (red) */}
      <svg viewBox="0 0 40 40" className="w-8 h-8">
        <circle cx="20" cy="20" r="16" fill="#e11d1d" stroke="#fff" strokeWidth="1" />
        <path d="M4,20 H36 M20,4 V36 M8.5,8.5 Q20,20 8.5,31.5 M31.5,8.5 Q20,20 31.5,31.5" fill="none" stroke="#fff" strokeWidth="2" />
      </svg>
      <div className="h-6 w-[1.5px] bg-slate-600/80" />
      {/* Victory Athlete / Trophy (cerulean) */}
      <svg viewBox="0 0 40 40" className="w-8 h-8" fill="#0284c7">
        <circle cx="20" cy="9" r="3.5" />
        <path d="M8 10 Q14 15 20 15 Q26 15 32 10 L33.5 13 Q26 19 22 19 V29 H29 V33 H11 V29 H18 V19 Q14 19 6.5 13 Z" />
      </svg>
      <div className="h-6 w-[1.5px] bg-slate-600/80" />
      {/* Medal (orange) */}
      <svg viewBox="0 0 40 40" className="w-8 h-8">
        <path d="M11 4 L18 17 L14 17 L7 4 Z M29 4 L22 17 L26 17 L33 4 Z" fill="#f97316" />
        <circle cx="20" cy="25" r="10.5" fill="#fff" stroke="#f97316" strokeWidth="2.8" />
        <circle cx="20" cy="25" r="5" fill="#f97316" />
        <circle cx="20" cy="25" r="2.2" fill="#fff" />
      </svg>
      <div className="h-6 w-[1.5px] bg-slate-600/80" />
      {/* Shuttlecock (royal indigo-blue) */}
      <svg viewBox="0 0 40 40" className="w-8 h-8" fill="#1d4ed8">
        <path d="M11 31 Q8 27 12 24 L17 29 Q14 33 11 31 Z" />
        <path d="M15 21 L23 6 L27 9 L19 24 Z" opacity="0.88" />
        <path d="M18 24 L31 11 L34 15 L21 28 Z" opacity="0.95" />
        <path d="M21 27 L34 21 L35 26 L21 31 Z" opacity="0.78" />
        <path d="M14 23 L19 28" stroke="#fff" strokeWidth="1.8" />
      </svg>
    </div>
  );
}

/**
 * Circular status icons for the Legend / Key page rows (matching Image 2).
 */
export function LegendRowIcon({ type }: { type: LegendItem['iconType'] }) {
  switch (type) {
    case 'check':
      return (
        <svg viewBox="0 0 48 48" className="w-11 h-11">
          <circle cx="24" cy="15" r="7" fill="#ffffff" />
          <path d="M11 36 C11 26, 37 26, 37 36" fill="#ffffff" />
          <circle cx="24" cy="31" r="7.5" fill="#167c40" stroke="#ffffff" strokeWidth="2.2" />
          <path d="M20.5 31 L23 33.5 L27.8 28.5" fill="none" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'cross':
      return (
        <svg viewBox="0 0 48 48" className="w-11 h-11">
          <circle cx="24" cy="15" r="7" fill="#ffffff" />
          <path d="M11 36 C11 26, 37 26, 37 36" fill="#ffffff" />
          <circle cx="24" cy="31" r="7.5" fill="#c61c1c" stroke="#ffffff" strokeWidth="2.2" />
          <path d="M21 28 L27 34 M27 28 L21 34" fill="none" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
    case 'shirt':
      return (
        <svg viewBox="0 0 48 48" className="w-11 h-11">
          <path
            d="M16 11 L20 11 Q24 16 28 11 L32 11 L39 17 L35 23 L31 20 V36 H17 V20 L13 23 L9 17 Z"
            fill="#ffffff"
          />
          <circle cx="31" cy="31" r="8.5" fill="#e66a00" stroke="#ffffff" strokeWidth="2.2" />
          <line x1="25.5" y1="25.5" x2="36.5" y2="36.5" stroke="#ffffff" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      );
    case 'doc':
      return (
        <svg viewBox="0 0 48 48" className="w-11 h-11">
          <rect x="12" y="10" width="20" height="27" rx="3" fill="#ffffff" />
          <line x1="16" y1="16" x2="28" y2="16" stroke="#5b2c98" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="16" y1="21.5" x2="28" y2="21.5" stroke="#5b2c98" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="16" y1="27" x2="23" y2="27" stroke="#5b2c98" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="32" cy="31" r="8" fill="#5b2c98" stroke="#ffffff" strokeWidth="2.2" />
          <path d="M32 27 V35 M28 31 H36" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'star':
      return (
        <svg viewBox="0 0 48 48" className="w-11 h-11">
          <path
            d="M24 9 L28.4 18.2 L38.5 19.6 L31.2 26.6 L33 36.7 L24 31.9 L15 36.7 L16.8 26.6 L9.5 19.6 L19.6 18.2 Z"
            fill="#ffffff"
            stroke="#e2e8f0"
            strokeWidth="1"
            strokeLinejoin="round"
          />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 48 48" className="w-11 h-11">
          <circle cx="24" cy="24" r="13" fill="none" stroke="#ffffff" strokeWidth="3" />
          <path d="M24 16 V24 L30 28" fill="none" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
  }
}

/**
 * Clean dot matrix pattern for vector-clean theme background mode.
 */
export function DotMatrixSVG({
  color = '#0ea5e9',
  cols = 5,
  rows = 5,
  className = '',
}: {
  color?: string;
  cols?: number;
  rows?: number;
  className?: string;
}) {
  const dots: React.ReactNode[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      dots.push(
        <circle
          key={`${r}-${c}`}
          cx={c * 14 + 4}
          cy={r * 14 + 4}
          r="2.8"
          fill={color}
          opacity={0.75}
        />
      );
    }
  }
  return (
    <svg
      viewBox={`0 0 ${cols * 14} ${rows * 14}`}
      className={className}
      aria-hidden="true"
    >
      {dots}
    </svg>
  );
}

/**
 * Dynamic diagonal sky-blue & orange ribbons used in vector-clean print mode.
 */
export function VectorCornerRibbons({ variant }: { variant: 'portrait' | 'landscape' | 'cover' }) {
  if (variant === 'cover') {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 42%, #ffffff 0%, var(--theme-p-soft-alt) 52%, var(--theme-p-zebra) 100%)',
          }}
        />
        {/* Top-left swoosh */}
        <svg viewBox="0 0 800 1130" className="absolute inset-0 w-full h-full" preserveAspectRatio="none">
          <defs>
            <linearGradient id="swBlue" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" style={{ stopColor: 'var(--theme-p-end)' }} />
              <stop offset="100%" style={{ stopColor: 'var(--theme-p-bright)' }} />
            </linearGradient>
            <linearGradient id="swOrange" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" style={{ stopColor: 'var(--theme-s-start)' }} />
              <stop offset="100%" style={{ stopColor: 'var(--theme-s-end)' }} />
            </linearGradient>
          </defs>
          {/* Top diagonal ribbons */}
          <path d="M0,0 L260,0 L0,230 Z" style={{ fill: 'var(--theme-p-soft)' }} opacity="0.85" />
          <path d="M0,330 Q180,220 310,165 Q140,260 0,385 Z" fill="url(#swBlue)" />
          <path d="M0,360 Q140,275 240,220 Q110,295 0,412 Z" fill="url(#swOrange)" />
          <path d="M800,0 L560,0 L800,230 Z" style={{ fill: 'var(--theme-p-soft)' }} opacity="0.85" />
          <path d="M800,320 Q620,210 500,160 Q670,250 800,375 Z" fill="url(#swBlue)" />
          <path d="M800,350 Q660,265 565,215 Q690,285 800,400 Z" fill="url(#swOrange)" />
          {/* Bottom track swooshes */}
          <path d="M0,890 Q240,1010 520,1130 L0,1130 Z" style={{ fill: 'var(--theme-p-end)' }} opacity="0.1" />
          <path d="M0,915 Q210,1030 430,1130 L345,1130 Q175,1040 0,958 Z" fill="url(#swBlue)" />
          <path d="M0,965 Q165,1050 325,1130 L275,1130 Q140,1060 0,992 Z" fill="url(#swOrange)" />
          <path d="M800,895 Q590,1015 390,1130 L470,1130 Q635,1030 800,938 Z" fill="url(#swBlue)" />
          <path d="M800,945 Q640,1040 490,1130 L540,1130 Q665,1052 800,972 Z" fill="url(#swOrange)" />
        </svg>
        <DotMatrixSVG color="var(--theme-p-start)" className="absolute top-6 right-6 w-16 h-16 opacity-60" />
        <DotMatrixSVG color="var(--theme-p-start)" className="absolute top-6 left-6 w-16 h-16 opacity-60" />
        <DotMatrixSVG color="var(--theme-s-end)" className="absolute bottom-24 right-8 w-14 h-14 opacity-45" />
        <DotMatrixSVG color="var(--theme-p-start)" className="absolute bottom-24 left-8 w-14 h-14 opacity-45" />
      </div>
    );
  }

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <div
        className="absolute inset-0"
        style={{
          background: 'linear-gradient(135deg, var(--theme-p-soft-alt) 0%, #ffffff 48%, var(--theme-p-soft-alt) 100%)',
        }}
      />
      <svg
        viewBox={variant === 'landscape' ? '0 0 1122 794' : '0 0 794 1122'}
        className="absolute inset-0 w-full h-full"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id={`ribBlue-${variant}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" style={{ stopColor: 'var(--theme-p-end)' }} />
            <stop offset="100%" style={{ stopColor: 'var(--theme-p-bright)' }} />
          </linearGradient>
          <linearGradient id={`ribOrange-${variant}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" style={{ stopColor: 'var(--theme-s-start)' }} />
            <stop offset="100%" style={{ stopColor: 'var(--theme-s-end)' }} />
          </linearGradient>
        </defs>
        {variant === 'landscape' ? (
          <>
            <polygon points="0,0 130,0 0,90" fill={`url(#ribBlue-${variant})`} opacity="0.88" />
            <polygon points="0,42 180,0 205,0 0,68" fill={`url(#ribOrange-${variant})`} opacity="0.92" />
            <polygon points="1122,0 990,0 1122,95" fill={`url(#ribBlue-${variant})`} opacity="0.88" />
            <polygon points="1122,40 940,0 915,0 1122,68" fill={`url(#ribOrange-${variant})`} opacity="0.92" />
            <path d="M0,735 Q120,765 210,794 L0,794 Z" fill={`url(#ribBlue-${variant})`} opacity="0.9" />
            <path d="M60,794 L165,750 L185,762 L110,794 Z" fill={`url(#ribOrange-${variant})`} />
            <path d="M1122,735 Q1000,765 912,794 L1122,794 Z" fill={`url(#ribBlue-${variant})`} opacity="0.9" />
            <path d="M1060,794 L955,750 L935,762 L1010,794 Z" fill={`url(#ribOrange-${variant})`} />
          </>
        ) : (
          <>
            <polygon points="0,0 135,0 0,110" fill={`url(#ribBlue-${variant})`} opacity="0.85" />
            <polygon points="0,65 190,0 212,0 0,90" fill={`url(#ribOrange-${variant})`} opacity="0.9" />
            <polygon points="794,0 660,0 794,110" fill={`url(#ribBlue-${variant})`} opacity="0.85" />
            <polygon points="794,65 604,0 582,0 794,90" fill={`url(#ribOrange-${variant})`} opacity="0.9" />
            <path d="M0,1040 Q260,1110 794,1045 L794,1122 L0,1122 Z" fill={`url(#ribBlue-${variant})`} opacity="0.92" />
            <path d="M0,1072 Q340,1005 794,1085 L794,1102 Q340,1022 0,1090 Z" fill={`url(#ribOrange-${variant})`} />
            <path d="M0,1102 Q390,1042 794,1110 L794,1122 L0,1122 Z" style={{ fill: 'var(--theme-p-end)' }} opacity="0.85" />
          </>
        )}
      </svg>
      <DotMatrixSVG
        color="var(--theme-p-start)"
        cols={6}
        rows={3}
        className="absolute top-3 left-1/3 w-16 opacity-35"
      />
      <DotMatrixSVG
        color="var(--theme-s-end)"
        cols={5}
        rows={3}
        className="absolute top-3 right-1/4 w-14 opacity-35"
      />
    </div>
  );
}
