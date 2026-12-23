import React from 'react';
import { DotMatrixSVG, VectorCornerRibbons } from './SportsIcons';

export type PedagogicalBackdropVariant =
  | 'teacher'
  | 'school'
  | 'map'
  | 'schedule'
  | 'inventory'
  | 'exempt'
  | 'municipality';

interface PedagogicalPageBackdropProps {
  variant: PedagogicalBackdropVariant;
  isHybrid: boolean;
}

/**
 * Pure white A4 Portrait backdrop for Pedagogical Notebook interior pages.
 * Keeps 100% of the inner content/table area crisp white with zero background image bleed,
 * placing subtle themed waves, corner arcs, and edge athletic silhouettes strictly in outer margins.
 */
export function PedagogicalPageBackdrop({
  variant,
  isHybrid,
}: PedagogicalPageBackdropProps) {
  if (!isHybrid) {
    return <VectorCornerRibbons variant="portrait" />;
  }

  return (
    <div className="absolute inset-0 bg-white pointer-events-none overflow-hidden" aria-hidden="true">
      {/* Subtle Top & Bottom Edge Sweeps matching Pedagogical Notebook sheets */}
      <svg
        viewBox="0 0 794 1123"
        className="absolute inset-0 w-full h-full"
        preserveAspectRatio="none"
      >
        {/* Top-Right gentle wave */}
        <path
          d="M 520,0 C 625,22 710,56 794,98 L 794,0 Z"
          style={{ fill: 'var(--theme-p-soft)' }}
          opacity="0.72"
        />
        <path
          d="M 615,0 C 690,18 745,44 794,74 L 794,0 Z"
          style={{ fill: 'var(--theme-p-bright)' }}
          opacity="0.24"
        />
        <path
          d="M 685,0 C 735,14 768,30 794,48"
          fill="none"
          strokeWidth="4"
          style={{ stroke: 'var(--theme-s-start)' }}
          opacity="0.78"
        />

        {/* Top-Left gentle wave */}
        <path
          d="M 0,0 L 250,0 C 165,24 85,58 0,104 Z"
          style={{ fill: 'var(--theme-p-soft)' }}
          opacity="0.72"
        />
        <path
          d="M 0,0 L 165,0 C 102,22 52,46 0,76 Z"
          style={{ fill: 'var(--theme-p-bright)' }}
          opacity="0.24"
        />
        <path
          d="M 0,52 C 42,32 82,16 125,0"
          fill="none"
          strokeWidth="4"
          style={{ stroke: 'var(--theme-p-start)' }}
          opacity="0.65"
        />

        {/* Bottom-Right gentle wave */}
        <path
          d="M 794,1123 L 495,1123 C 605,1104 705,1068 794,1018 Z"
          style={{ fill: 'var(--theme-p-soft)' }}
          opacity="0.78"
        />
        <path
          d="M 794,1123 L 580,1123 C 665,1102 732,1074 794,1036 Z"
          style={{ fill: 'var(--theme-p-bright)' }}
          opacity="0.26"
        />
        <path
          d="M 650,1123 C 708,1105 754,1082 794,1054"
          fill="none"
          strokeWidth="4.5"
          style={{ stroke: 'var(--theme-s-end)' }}
          opacity="0.82"
        />

        {/* Bottom-Left gentle wave */}
        <path
          d="M 0,1123 L 295,1123 C 190,1104 92,1068 0,1018 Z"
          style={{ fill: 'var(--theme-p-soft)' }}
          opacity="0.78"
        />
        <path
          d="M 0,1123 L 210,1123 C 132,1102 64,1074 0,1036 Z"
          style={{ fill: 'var(--theme-p-bright)' }}
          opacity="0.26"
        />
        <path
          d="M 0,1054 C 42,1082 90,1105 148,1123"
          fill="none"
          strokeWidth="4.5"
          style={{ stroke: 'var(--theme-p-start)' }}
          opacity="0.75"
        />

        {/* Delicate outer margin side accents strictly outside printable content (<7mm from edge) */}
        <polygon points="0,330 14,305 14,335 0,360" style={{ fill: 'var(--theme-p-bright)' }} opacity="0.45" />
        <polygon points="0,375 11,355 11,375 0,395" style={{ fill: 'var(--theme-s-start)' }} opacity="0.55" />
        <polygon points="794,700 780,725 780,755 794,730" style={{ fill: 'var(--theme-s-end)' }} opacity="0.5" />
        <polygon points="794,760 783,780 783,800 794,780" style={{ fill: 'var(--theme-p-start)' }} opacity="0.4" />
      </svg>

      {/* Subtle corner dot matrices matching the pedagogical visual motif */}
      <DotMatrixSVG
        color="var(--theme-p-start)"
        cols={4}
        rows={3}
        className="absolute top-[5mm] right-[6mm] w-[10mm] opacity-35"
      />
      <DotMatrixSVG
        color="var(--theme-s-end)"
        cols={4}
        rows={3}
        className="absolute bottom-[5mm] left-[6mm] w-[10mm] opacity-35"
      />

      {/* Page-specific faint perimeter athletic silhouettes strictly in margin corners */}
      {(variant === 'teacher' || variant === 'exempt') && (
        <svg
          viewBox="0 0 64 90"
          className="absolute bottom-[12mm] left-[2mm] w-[14mm] h-[20mm] opacity-20"
          style={{ color: 'var(--theme-p-start)' }}
        >
          <circle cx="34" cy="14" r="7" fill="currentColor" />
          <path
            d="M32 23 24 44 35 55 29 79M34 29l15 6M26 44 12 63"
            stroke="currentColor"
            strokeWidth="6"
            strokeLinecap="round"
            fill="none"
          />
        </svg>
      )}
    </div>
  );
}
