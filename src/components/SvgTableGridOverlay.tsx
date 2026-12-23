import React from 'react';

export interface GridLineSegment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
  widthMm: number;
}

interface SvgTableGridOverlayProps {
  /** Exact inner width of the grid container in millimeters */
  widthMm: number;
  /** Exact inner height of the grid container in millimeters */
  heightMm: number;
  /** Vector line segments drawn in exact mm coordinates above cell fills */
  lines: GridLineSegment[];
}

/**
 * Helper to convert RTL column widths (ordered right -> left, summing to 100%)
 * into SVG X coordinates (where 0 = left edge, widthMm = right edge).
 */
export function computeRtlColumnBoundsMm(colsPct: number[], widthMm: number): number[] {
  const bounds: number[] = [widthMm]; // right edge of col 0
  let cumPct = 0;
  for (let i = 0; i < colsPct.length; i++) {
    cumPct += colsPct[i];
    bounds.push(widthMm * (1 - Math.min(100, cumPct) / 100));
  }
  return bounds;
}

/**
 * Renders an exact physical-millimeter SVG vector grid overlay above CSS Grid cells.
 * Completely eliminates Chromium Print/PDF HTML <table> border dropouts, uneven line
 * weights, and background fill clipping on every browser and printer.
 */
export function SvgTableGridOverlay({
  widthMm,
  heightMm,
  lines,
}: SvgTableGridOverlayProps) {
  return (
    <svg
      viewBox={`0 0 ${widthMm} ${heightMm}`}
      preserveAspectRatio="none"
      className="absolute inset-0 w-full h-full pointer-events-none"
      style={{ zIndex: 20, overflow: 'visible' }}
      aria-hidden="true"
    >
      {lines.map((ln, idx) => (
        <line
          key={idx}
          x1={ln.x1}
          y1={ln.y1}
          x2={ln.x2}
          y2={ln.y2}
          style={{ stroke: ln.color }}
          strokeWidth={ln.widthMm}
          strokeLinecap="square"
        />
      ))}
    </svg>
  );
}
