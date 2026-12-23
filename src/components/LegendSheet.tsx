import React from 'react';
import { IMAGE_ASSETS, LEGEND_COLOR_STYLES } from '../defaults';
import { LegendHeader, LegendItem, ThemeStyle } from '../types';
import { LaurelWreathSVG, LegendRowIcon, VectorCornerRibbons } from './SportsIcons';

interface LegendSheetProps {
  header: LegendHeader;
  items: LegendItem[];
  themeStyle: ThemeStyle;
  isPrintClone?: boolean;
}

export function LegendSheet({ header, items, themeStyle, isPrintClone = false }: LegendSheetProps) {
  const isHybrid = themeStyle === 'photo-hybrid';

  return (
    <div
      className={`sheet-portrait select-none ${isPrintClone ? 'print-page-portrait' : 'shadow-[0_16px_48px_rgba(15,23,42,0.18)] rounded-[2px]'}`}
      dir="rtl"
    >
      {/* Background Layer */}
      {isHybrid ? (
        <>
          <img
            src={IMAGE_ASSETS.legend}
            alt="خلفية مفتاح متابعة الغياب"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover pointer-events-none"
          />
          {/* Clean luminous center plate hiding only the original banner & legend table
              while keeping top athletes, side streaks, dot matrices, soccer ball, 4 runners, basketball & volleyball */}
          <div
            className="absolute pointer-events-none"
            style={{
              top: '15.8%',
              bottom: '14.8%',
              left: '6.5%',
              right: '6.5%',
              background:
                'linear-gradient(180deg, rgba(248,252,255,0.97) 0%, #ffffff 10%, #ffffff 90%, rgba(248,252,255,0.97) 100%)',
              boxShadow: '0 0 28px 18px rgba(248, 252, 255, 0.96)',
              borderRadius: '26px',
            }}
          />
        </>
      ) : (
        <VectorCornerRibbons variant="portrait" />
      )}

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center h-full px-[18mm] pt-[51mm] pb-[44mm]">
        {/* Header Banner flanked by blue laurel wreaths */}
        <div className="w-full flex flex-col items-center">
          <div className="flex items-center justify-center gap-2 w-full">
            <LaurelWreathSVG side="right" className="w-[15mm] h-[27mm] shrink-0" />
            <div
              className="banner-navy-3d rounded-full px-[11mm] py-[3.8mm] border-2"
              style={{ borderColor: 'var(--theme-p-rim)' }}
            >
              <h1 className="font-display font-black text-[31pt] text-white leading-none whitespace-nowrap">
                {header.title}
              </h1>
            </div>
            <LaurelWreathSVG side="left" className="w-[15mm] h-[27mm] shrink-0" />
          </div>
          <div
            className="-mt-[2.5mm] border rounded-full px-[9mm] py-[1.8mm] shadow-sm"
            style={{
              backgroundColor: 'var(--theme-p-soft)',
              borderColor: 'var(--theme-p-border-soft)',
            }}
          >
            <p className="font-display font-extrabold text-[18pt] leading-tight whitespace-nowrap" style={{ color: 'var(--theme-p-ink)' }}>
              {header.subtitle}
            </p>
          </div>
        </div>

        {/* Main Legend Frame */}
        <div
          className="mt-[8mm] w-full flex-1 bg-white border-[2.6px] rounded-[20px] p-[4.5mm] flex flex-col gap-[3.6mm]"
          style={{
            borderColor: 'var(--theme-p-border)',
            boxShadow: '0 8px 24px var(--theme-p-shadow-soft)',
          }}
        >
          {items.map((item) => {
            const palette = LEGEND_COLOR_STYLES[item.colorScheme] || LEGEND_COLOR_STYLES.blue;
            return (
              <div
                key={item.id}
                className="flex-1 flex items-stretch gap-[3mm] min-h-[24mm]"
              >
                {/* 3D Glossy Symbol Tile */}
                <div
                  className="w-[24.5mm] shrink-0 rounded-[14px] flex items-center justify-center border border-white/60"
                  style={{
                    background: palette.tileGradient,
                    boxShadow: palette.tileShadow,
                  }}
                >
                  <span
                    className="font-display font-black text-white leading-none"
                    style={{
                      fontSize: item.symbol.length > 1 ? '22pt' : '38pt',
                      textShadow: '0 2px 4px rgba(0,0,0,0.22)',
                    }}
                  >
                    {item.symbol}
                  </span>
                </div>

                {/* Status Label Card */}
                <div
                  className="w-[37mm] shrink-0 rounded-[14px] flex items-center justify-center text-center px-2.5 border-[1.6px]"
                  style={{
                    backgroundColor: palette.rowBg,
                    borderColor: palette.borderColor,
                  }}
                >
                  <span
                    className="font-display font-extrabold leading-tight"
                    style={{
                      color: palette.labelColor,
                      fontSize: item.label.length > 14 ? '14.5pt' : '21pt',
                    }}
                  >
                    {item.label}
                  </span>
                </div>

                {/* Description + Circular Icon Card */}
                <div
                  className="flex-1 rounded-[14px] flex items-center justify-between gap-3 px-[4.5mm] py-2 border-[1.6px]"
                  style={{
                    backgroundColor: palette.rowBg,
                    borderColor: palette.borderColor,
                  }}
                >
                  <p className="font-sans font-bold text-[#0f294d] text-[12.5pt] leading-[1.45] flex-1">
                    {item.description}
                  </p>
                  <div
                    className="w-[17.5mm] h-[17.5mm] rounded-full shrink-0 flex items-center justify-center shadow-[0_3px_8px_rgba(0,0,0,0.18)] border-2 border-white"
                    style={{
                      background: palette.circleGradient,
                    }}
                  >
                    <LegendRowIcon type={item.iconType} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
