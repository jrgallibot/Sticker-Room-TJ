import React, { useId } from 'react';
import type { RoomArchitectureStyle, RoomCustomization, RoomThemeId } from '@/types';
import { ROOM_THEMES_BY_ID } from '@/assets/themes/roomThemes';
import {
  isOpenAirArchitecture,
  OpenAirDioramaBackdrop,
} from '@/components/OpenAirDioramaBackdrops';
import {
  floorPoint,
  leftPoint,
  rightPoint,
  WALL_SKEW_DEG,
  type RoomSurface,
} from '@/engine/room/roomSpace';

interface Props {
  themeId: RoomThemeId;
  customization: RoomCustomization;
  showGrid?: boolean;
  /** Soft highlight wash on the isometric plane a sticker is currently aiming at. */
  activeSurface?: RoomSurface | null;
  /** When true, omits the outer rectangular canvas fill so the cutaway room floats cleanly on the page pattern. */
  transparentBackdrop?: boolean;
}

function pts(coords: Array<{ x: number; y: number }>): string {
  return coords.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
}

function rightRect(u0: number, v0: number, u1: number, v1: number): string {
  return pts([rightPoint(u0, v0), rightPoint(u1, v0), rightPoint(u1, v1), rightPoint(u0, v1)]);
}

function leftRect(u0: number, v0: number, u1: number, v1: number): string {
  return pts([leftPoint(u0, v0), leftPoint(u1, v0), leftPoint(u1, v1), leftPoint(u0, v1)]);
}

function floorRect(s0: number, t0: number, s1: number, t1: number): string {
  return pts([floorPoint(s0, t0), floorPoint(s1, t0), floorPoint(s1, t1), floorPoint(s0, t1)]);
}

function resolveArchitecture(
  themeId: RoomThemeId,
  customization: RoomCustomization
): RoomArchitectureStyle {
  if (customization.architecture) return customization.architecture;
  const theme = ROOM_THEMES_BY_ID[themeId];
  return theme?.defaults.architecture ?? 'pastel-bedroom';
}

/**
 * Renders a crisp, kawaii isometric cutaway miniature room (inspired by My Sticker Room)
 * inside the 1000×700 logical room space.
 * Every architectural element is parametrically projected onto the exact same wall/floor
 * planes as `roomSpace.ts` so wall stickers sit flush with zero drift.
 */
export const IsometricRoomBackdrop: React.FC<Props> = ({
  themeId,
  customization,
  showGrid = false,
  activeSurface = null,
  transparentBackdrop = false,
}) => {
  const uid = useId().replace(/:/g, '');
  const theme = ROOM_THEMES_BY_ID[themeId] ?? ROOM_THEMES_BY_ID['dream-bedroom'];
  const {
    wallLeftColor,
    wallRightColor,
    floorColor,
    floorPattern,
    accentColor,
    ambientGlow,
    decorativeVariant,
    wallPattern,
    trimColor,
  } = customization;

  const arch = resolveArchitecture(themeId, customization);

  // Non-room open-air worlds (City & Parking, Park Island, Beach Lagoon, Snow Forest, Zen Garden, Royal Plaza)
  if (isOpenAirArchitecture(arch)) {
    return (
      <OpenAirDioramaBackdrop
        arch={arch}
        uid={uid}
        activeSurface={activeSurface}
        showGrid={showGrid}
      />
    );
  }

  const pattern = wallPattern ?? theme.defaults.wallPattern ?? (decorativeVariant % 2 === 0 ? 'dots' : 'stripes');
  const isDarkTheme = arch === 'space-deck' || themeId === 'space-adventure';
  const strokeColor = isDarkTheme ? '#DDD6FE' : '#5C4346';
  const rimColor = trimColor ?? (isDarkTheme ? '#312E81' : '#FFFDF9');

  const id = (name: string) => `${uid}-${name}`;

  const renderWallOverlayLines = (side: 'left' | 'right') => {
    const pt = side === 'left' ? leftPoint : rightPoint;
    if (pattern === 'plain') return null;

    if (pattern === 'tiles') {
      // Crisp isometric ceramic wall tiles (like the cozy bathroom spa)
      const lines: React.ReactNode[] = [];
      for (let i = 1; i <= 7; i++) {
        const u = i / 8;
        const a = pt(u, 0.42);
        const b = pt(u, 1);
        lines.push(
          <line
            key={`vt-${i}`}
            x1={a.x}
            y1={a.y}
            x2={b.x}
            y2={b.y}
            stroke={strokeColor}
            strokeOpacity="0.16"
            strokeWidth="1.5"
          />
        );
      }
      for (let j = 0; j <= 4; j++) {
        const v = 0.42 + (j / 4) * 0.58;
        const a = pt(0, v);
        const b = pt(1, v);
        lines.push(
          <line
            key={`ht-${j}`}
            x1={a.x}
            y1={a.y}
            x2={b.x}
            y2={b.y}
            stroke={strokeColor}
            strokeOpacity={j === 0 ? '0.32' : '0.16'}
            strokeWidth={j === 0 ? '2.4' : '1.5'}
          />
        );
      }
      return (
        <g>
          <polygon
            points={side === 'left' ? leftRect(0, 0.42, 1, 1) : rightRect(0, 0.42, 1, 1)}
            fill="#FFFFFF"
            fillOpacity="0.45"
          />
          {lines}
        </g>
      );
    }

    if (pattern === 'slats') {
      // Horizontal wood/shiplap/bamboo planks following the exact wall slope
      return (
        <g>
          {[0.16, 0.32, 0.48, 0.64, 0.8].map((v, i) => {
            const a = pt(0, v);
            const b = pt(1, v);
            return (
              <line
                key={i}
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                stroke={strokeColor}
                strokeOpacity="0.14"
                strokeWidth="1.6"
              />
            );
          })}
        </g>
      );
    }

    if (pattern === 'panels') {
      // Wainscoting recessed architectural panels
      return (
        <g>
          {[0.06, 0.38, 0.7].map((u0, idx) => (
            <polygon
              key={idx}
              points={
                side === 'left'
                  ? leftRect(u0, 0.68, u0 + 0.24, 0.89)
                  : rightRect(u0, 0.68, u0 + 0.24, 0.89)
              }
              fill="#FFFFFF"
              fillOpacity="0.22"
              stroke={strokeColor}
              strokeOpacity="0.22"
              strokeWidth="1.6"
            />
          ))}
        </g>
      );
    }

    if (pattern === 'grid') {
      // Tech/space isometric blueprint grid lines
      const lines: React.ReactNode[] = [];
      for (let i = 1; i <= 5; i++) {
        const u = i / 6;
        const a = pt(u, 0);
        const b = pt(u, 1);
        lines.push(
          <line
            key={`gv-${i}`}
            x1={a.x}
            y1={a.y}
            x2={b.x}
            y2={b.y}
            stroke={isDarkTheme ? '#A78BFA' : accentColor}
            strokeOpacity={isDarkTheme ? '0.24' : '0.2'}
            strokeWidth="1.4"
          />
        );
      }
      for (let j = 1; j <= 3; j++) {
        const v = j / 4;
        const a = pt(0, v);
        const b = pt(1, v);
        lines.push(
          <line
            key={`gh-${j}`}
            x1={a.x}
            y1={a.y}
            x2={b.x}
            y2={b.y}
            stroke={isDarkTheme ? '#A78BFA' : accentColor}
            strokeOpacity={isDarkTheme ? '0.24' : '0.2'}
            strokeWidth="1.4"
          />
        );
      }
      return <g>{lines}</g>;
    }

    if (pattern === 'stripes') {
      // Crisp vertical wallpaper stripes
      return (
        <g>
          {[0, 0.14, 0.28, 0.42, 0.56, 0.7, 0.84].map((u0, idx) => (
            <polygon
              key={idx}
              points={
                side === 'left'
                  ? leftRect(u0, 0, u0 + 0.07, 1)
                  : rightRect(u0, 0, u0 + 0.07, 1)
              }
              fill="#FFFFFF"
              fillOpacity="0.22"
            />
          ))}
        </g>
      );
    }

    if (pattern === 'stars') {
      return (
        <g>
          {[
            [0.18, 0.22],
            [0.44, 0.18],
            [0.74, 0.26],
            [0.3, 0.54],
            [0.62, 0.5],
          ].map(([u, v], idx) => {
            const p = pt(u, v);
            return (
              <path
                key={idx}
                d={`M${p.x},${p.y - 6} L${p.x + 1.8},${p.y - 1.8} L${p.x + 6},${p.y} L${p.x + 1.8},${p.y + 1.8} L${p.x},${p.y + 6} L${p.x - 1.8},${p.y + 1.8} L${p.x - 6},${p.y} L${p.x - 1.8},${p.y - 1.8} Z`}
                fill="#FFFFFF"
                fillOpacity="0.45"
              />
            );
          })}
        </g>
      );
    }

    // Default: soft isometric polka dots
    const dots: React.ReactNode[] = [];
    for (let i = 1; i <= 6; i++) {
      for (let j = 1; j <= 3; j++) {
        const u = i / 7;
        const v = j / 4.2 + (i % 2 === 0 ? 0.06 : 0);
        const p = pt(u, v);
        dots.push(
          <circle key={`${i}-${j}`} cx={p.x} cy={p.y} r="3.2" fill="#FFFFFF" fillOpacity="0.34" />
        );
      }
    }
    return <g>{dots}</g>;
  };

  /** Renders a crisp isometric architectural feature strictly in the outer right-wall bay u ∈ [0.46, 0.88] */
  const renderRightWallArchitecture = () => {
    switch (arch) {
      case 'multi-zone-apt': {
        // Inspired by Image 2: split pink + mint right wall with cute wooden entry door on far right!
        return (
          <g>
            {/* Outer mint zone on right wall */}
            <polygon points={rightRect(0.46, 0, 1, 0.91)} fill="#D8ECEE" />
            <line
              x1={rightPoint(0.46, 0).x}
              y1={rightPoint(0.46, 0).y}
              x2={rightPoint(0.46, 0.91).x}
              y2={rightPoint(0.46, 0.91).y}
              stroke={strokeColor}
              strokeOpacity="0.22"
              strokeWidth="2"
            />
            {/* Cute wooden entryway door on far right u ∈ [0.70, 0.92] */}
            <polygon
              points={rightRect(0.7, 0.24, 0.92, 0.96)}
              fill="#E5A267"
              stroke={strokeColor}
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            <polygon
              points={rightRect(0.73, 0.29, 0.89, 0.88)}
              fill="#90CFE0"
              stroke={strokeColor}
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <polygon
              points={rightRect(0.73, 0.74, 0.89, 0.88)}
              fill="#FDE08D"
              stroke="none"
            />
            {/* Cute white round emblem & door handle */}
            <circle
              cx={rightPoint(0.81, 0.52).x}
              cy={rightPoint(0.81, 0.52).y}
              r="11"
              fill="#FFFDF9"
              stroke={strokeColor}
              strokeWidth="1.8"
            />
            <circle
              cx={rightPoint(0.86, 0.64).x}
              cy={rightPoint(0.86, 0.64).y}
              r="3.8"
              fill="#FFFDF9"
              stroke={strokeColor}
              strokeWidth="1.8"
            />
          </g>
        );
      }

      case 'two-story-loft': {
        // Inspired by Images 1 & 4: round attic window up top + sunny sliding garden door below
        const c = rightPoint(0.54, 0.26);
        return (
          <g>
            {/* Round wooden attic window */}
            <g transform={`translate(${c.x}, ${c.y}) skewY(${WALL_SKEW_DEG})`}>
              <circle cx="0" cy="0" r="38" fill="#E0F2FE" stroke="#D49A6A" strokeWidth="7" />
              <circle cx="0" cy="0" r="38" fill="none" stroke={strokeColor} strokeWidth="2.4" />
              <line x1="-35" y1="0" x2="35" y2="0" stroke="#D49A6A" strokeWidth="4.5" />
              <line x1="0" y1="-35" x2="0" y2="35" stroke="#D49A6A" strokeWidth="4.5" />
            </g>
            {/* Sunny sliding patio glass door on lower right */}
            <polygon
              points={rightRect(0.58, 0.54, 0.9, 0.96)}
              fill="#FFFDF9"
              stroke={strokeColor}
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
            <polygon points={rightRect(0.61, 0.58, 0.87, 0.93)} fill="#DCFCE7" stroke={strokeColor} strokeWidth="1.8" />
            <polygon points={rightRect(0.61, 0.58, 0.87, 0.72)} fill="#BAE6FD" stroke="none" />
            <line
              x1={rightPoint(0.74, 0.56).x}
              y1={rightPoint(0.74, 0.56).y}
              x2={rightPoint(0.74, 0.95).x}
              y2={rightPoint(0.74, 0.95).y}
              stroke="#FFFDF9"
              strokeWidth="4.5"
            />
          </g>
        );
      }

      case 'beauty-salon-loft': {
        // Inspired by Image 3: sunlit salon window + lush hanging ivy glass panels
        return (
          <g>
            <polygon
              points={rightRect(0.52, 0.14, 0.86, 0.54)}
              fill="#FEF9C3"
              stroke="#FFFDF9"
              strokeWidth="6"
              strokeLinejoin="round"
            />
            <polygon points={rightRect(0.52, 0.14, 0.86, 0.54)} fill="none" stroke={strokeColor} strokeWidth="2.4" />
            <line
              x1={rightPoint(0.69, 0.14).x}
              y1={rightPoint(0.69, 0.14).y}
              x2={rightPoint(0.69, 0.54).x}
              y2={rightPoint(0.69, 0.54).y}
              stroke="#F5B971"
              strokeWidth="4"
            />
            <line
              x1={rightPoint(0.52, 0.34).x}
              y1={rightPoint(0.52, 0.34).y}
              x2={rightPoint(0.86, 0.34).x}
              y2={rightPoint(0.86, 0.34).y}
              stroke="#F5B971"
              strokeWidth="4"
            />
            {/* Botanical vine wall panels on lower right */}
            {[0.54, 0.67, 0.8].map((u0, idx) => (
              <g key={idx}>
                <polygon
                  points={rightRect(u0, 0.62, u0 + 0.1, 0.94)}
                  fill="#FFFDF9"
                  stroke={strokeColor}
                  strokeWidth="2"
                />
                <circle
                  cx={rightPoint(u0 + 0.05, 0.72).x}
                  cy={rightPoint(u0 + 0.05, 0.72).y}
                  r="8"
                  fill="#6EE7B7"
                />
                <circle
                  cx={rightPoint(u0 + 0.05, 0.84).x}
                  cy={rightPoint(u0 + 0.05, 0.84).y}
                  r="7"
                  fill="#4ADE80"
                />
              </g>
            ))}
          </g>
        );
      }

      case 'pastel-bedroom': {
        // Warm wooden-framed cozy bedroom window with ruffled curtain rod & potted sill (like Image 3!)
        const pTopL = rightPoint(0.47, 0.14);
        const pTopR = rightPoint(0.87, 0.14);
        return (
          <g>
            {/* Outer wooden frame */}
            <polygon
              points={rightRect(0.49, 0.16, 0.85, 0.62)}
              fill="#F6B778"
              stroke={strokeColor}
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            {/* Sky & sunlit garden view inside */}
            <polygon points={rightRect(0.52, 0.2, 0.82, 0.57)} fill="#CFEFFF" stroke={strokeColor} strokeWidth="2" />
            <polygon points={rightRect(0.52, 0.43, 0.82, 0.57)} fill="#BBF7D0" />
            {/* Window cross mullions */}
            <line
              x1={rightPoint(0.67, 0.2).x}
              y1={rightPoint(0.67, 0.2).y}
              x2={rightPoint(0.67, 0.57).x}
              y2={rightPoint(0.67, 0.57).y}
              stroke="#FFFBF4"
              strokeWidth="4.5"
            />
            <line
              x1={rightPoint(0.52, 0.39).x}
              y1={rightPoint(0.52, 0.39).y}
              x2={rightPoint(0.82, 0.39).x}
              y2={rightPoint(0.82, 0.39).y}
              stroke="#FFFBF4"
              strokeWidth="4.5"
            />
            {/* Cozy window sill ledge */}
            <polygon
              points={rightRect(0.47, 0.58, 0.87, 0.64)}
              fill="#FFFDF9"
              stroke={strokeColor}
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            {/* Curtain rod */}
            <line
              x1={pTopL.x}
              y1={pTopL.y}
              x2={pTopR.x}
              y2={pTopR.y}
              stroke="#D99B66"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <circle cx={pTopL.x} cy={pTopL.y} r="4.5" fill="#FDE68A" stroke={strokeColor} strokeWidth="2" />
            <circle cx={pTopR.x} cy={pTopR.y} r="4.5" fill="#FDE68A" stroke={strokeColor} strokeWidth="2" />
            {/* Cute pleated pastel curtain valance */}
            {[0, 1, 2, 3, 4].map((i) => {
              const u0 = 0.49 + i * 0.072;
              return (
                <polygon
                  key={i}
                  points={rightRect(u0, 0.16, u0 + 0.072, 0.35 + (i % 2) * 0.03)}
                  fill={i % 2 === 0 ? accentColor : '#DDD6FE'}
                  fillOpacity="0.88"
                  stroke={strokeColor}
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
              );
            })}
          </g>
        );
      }

      case 'tiled-spa': {
        // Arched tiled spa window + warm wood frame + chrome towel bar (like Image 2!)
        const aL = rightPoint(0.51, 0.24);
        const aMid = rightPoint(0.68, 0.09);
        const aR = rightPoint(0.85, 0.24);
        const bR = rightPoint(0.85, 0.58);
        const bL = rightPoint(0.51, 0.58);
        const barL = rightPoint(0.53, 0.72);
        const barR = rightPoint(0.82, 0.72);
        return (
          <g>
            <path
              d={`M${aL.x},${aL.y} Q${aMid.x},${aMid.y} ${aR.x},${aR.y} L${bR.x},${bR.y} L${bL.x},${bL.y} Z`}
              fill="#E0F2FE"
              stroke="#E89E68"
              strokeWidth="7"
              strokeLinejoin="round"
            />
            <path
              d={`M${aL.x},${aL.y} Q${aMid.x},${aMid.y} ${aR.x},${aR.y} L${bR.x},${bR.y} L${bL.x},${bL.y} Z`}
              fill="none"
              stroke={strokeColor}
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            {/* Frosted shimmer lines & bubbles */}
            <circle cx={rightPoint(0.6, 0.35).x} cy={rightPoint(0.6, 0.35).y} r="9" fill="#FFFFFF" fillOpacity="0.6" />
            <circle cx={rightPoint(0.73, 0.28).x} cy={rightPoint(0.73, 0.28).y} r="6" fill="#FFFFFF" fillOpacity="0.7" />
            <circle cx={rightPoint(0.76, 0.46).x} cy={rightPoint(0.76, 0.46).y} r="10" fill="#FFFFFF" fillOpacity="0.45" />
            {/* Chrome towel bar */}
            <line x1={barL.x} y1={barL.y} x2={barR.x} y2={barR.y} stroke="#94A3B8" strokeWidth="5" strokeLinecap="round" />
            <circle cx={barL.x} cy={barL.y} r="4.5" fill="#E2E8F0" stroke={strokeColor} strokeWidth="1.8" />
            <circle cx={barR.x} cy={barR.y} r="4.5" fill="#E2E8F0" stroke={strokeColor} strokeWidth="1.8" />
          </g>
        );
      }

      case 'sweet-cafe': {
        // Bakery display window with candy-striped café awning
        return (
          <g>
            <polygon
              points={rightRect(0.49, 0.2, 0.86, 0.62)}
              fill="#FFFBF4"
              stroke={strokeColor}
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            <polygon points={rightRect(0.52, 0.24, 0.83, 0.58)} fill="#FEF9C3" stroke={strokeColor} strokeWidth="1.8" />
            {/* Scalloped striped bakery awning */}
            {[0, 1, 2, 3, 4, 5].map((i) => {
              const u0 = 0.48 + i * 0.065;
              return (
                <polygon
                  key={i}
                  points={rightRect(u0, 0.14, u0 + 0.065, 0.31)}
                  fill={i % 2 === 0 ? '#F472B6' : '#FFFBF4'}
                  stroke={strokeColor}
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
              );
            })}
            {/* Bakery ledge */}
            <polygon
              points={rightRect(0.47, 0.6, 0.88, 0.66)}
              fill="#FBCFE8"
              stroke={strokeColor}
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
          </g>
        );
      }

      case 'zen-garden': {
        // Traditional Japanese Shoji lattice screen (inspired by Image 1 top-left!)
        const lines: React.ReactNode[] = [];
        for (let i = 1; i <= 3; i++) {
          const u = 0.48 + (i / 4) * 0.38;
          const a = rightPoint(u, 0.15);
          const b = rightPoint(u, 0.78);
          lines.push(<line key={`sv-${i}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#7C4A2D" strokeWidth="2.4" />);
        }
        for (let j = 1; j <= 4; j++) {
          const v = 0.15 + (j / 5) * 0.63;
          const a = rightPoint(0.48, v);
          const b = rightPoint(0.86, v);
          lines.push(<line key={`sh-${j}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#7C4A2D" strokeWidth="2.4" />);
        }
        return (
          <g>
            <polygon
              points={rightRect(0.48, 0.15, 0.86, 0.78)}
              fill="#FFFBEB"
              stroke="#7C4A2D"
              strokeWidth="5.5"
              strokeLinejoin="round"
            />
            {lines}
            <polygon points={rightRect(0.48, 0.64, 0.86, 0.78)} fill="#D99B66" stroke="#7C4A2D" strokeWidth="2.5" />
          </g>
        );
      }

      case 'space-deck': {
        // Glowing starship porthole window + neon LED accent bar (inspired by Image 1 center!)
        const c = rightPoint(0.68, 0.38);
        const ledA = rightPoint(0.06, 0.1);
        const ledB = rightPoint(0.94, 0.1);
        return (
          <g>
            <line x1={ledA.x} y1={ledA.y} x2={ledB.x} y2={ledB.y} stroke="#67E8F9" strokeWidth="4" strokeLinecap="round" opacity="0.85" />
            <g transform={`translate(${c.x}, ${c.y}) skewY(${WALL_SKEW_DEG})`}>
              <circle cx="0" cy="0" r="56" fill="#0F172A" stroke="#F472B6" strokeWidth="7" />
              <circle cx="0" cy="0" r="48" fill="none" stroke="#67E8F9" strokeWidth="2.5" strokeDasharray="8 6" />
              <circle cx="-14" cy="-12" r="14" fill="#F472B6" />
              <ellipse cx="-14" cy="-12" rx="25" ry="6" fill="none" stroke="#FDE047" strokeWidth="3" transform="rotate(-18 -14 -12)" />
              <circle cx="18" cy="14" r="3" fill="#FFFFFF" />
              <circle cx="12" cy="-24" r="2.5" fill="#FEF08A" />
              <circle cx="-22" cy="22" r="2" fill="#67E8F9" />
            </g>
          </g>
        );
      }

      case 'fairy-sunroom': {
        // Tall arched botanical greenhouse window (inspired by Image 1 left!)
        const aL = rightPoint(0.49, 0.28);
        const aMid = rightPoint(0.68, 0.08);
        const aR = rightPoint(0.87, 0.28);
        const bR = rightPoint(0.87, 0.68);
        const bL = rightPoint(0.49, 0.68);
        return (
          <g>
            <path
              d={`M${aL.x},${aL.y} Q${aMid.x},${aMid.y} ${aR.x},${aR.y} L${bR.x},${bR.y} L${bL.x},${bL.y} Z`}
              fill="#D1FAE5"
              stroke="#4D7C5D"
              strokeWidth="5"
              strokeLinejoin="round"
            />
            {/* Sunbeams & mullions */}
            <line
              x1={rightPoint(0.68, 0.18).x}
              y1={rightPoint(0.68, 0.18).y}
              x2={rightPoint(0.68, 0.68).x}
              y2={rightPoint(0.68, 0.68).y}
              stroke="#FFFFFF"
              strokeWidth="4"
            />
            <line
              x1={rightPoint(0.49, 0.44).x}
              y1={rightPoint(0.49, 0.44).y}
              x2={rightPoint(0.87, 0.44).x}
              y2={rightPoint(0.87, 0.44).y}
              stroke="#FFFFFF"
              strokeWidth="4"
            />
            {/* Leafy silhouette accents outside glass */}
            <circle cx={rightPoint(0.58, 0.34).x} cy={rightPoint(0.58, 0.34).y} r="13" fill="#6EE7B7" opacity="0.7" />
            <circle cx={rightPoint(0.77, 0.52).x} cy={rightPoint(0.77, 0.52).y} r="15" fill="#34D399" opacity="0.55" />
          </g>
        );
      }

      case 'dino-terrace': {
        // Warm canyon archway cutout looking out onto sunny palms
        const aL = rightPoint(0.5, 0.28);
        const aMid = rightPoint(0.68, 0.1);
        const aR = rightPoint(0.86, 0.28);
        const bR = rightPoint(0.86, 0.64);
        const bL = rightPoint(0.5, 0.64);
        return (
          <g>
            <path
              d={`M${aL.x},${aL.y} Q${aMid.x},${aMid.y} ${aR.x},${aR.y} L${bR.x},${bR.y} L${bL.x},${bL.y} Z`}
              fill="#BAE6FD"
              stroke="#D97706"
              strokeWidth="6"
              strokeLinejoin="round"
            />
            {/* Warm canyon hills */}
            <polygon points={rightRect(0.52, 0.5, 0.84, 0.63)} fill="#86EFAC" />
            <circle cx={rightPoint(0.75, 0.32).x} cy={rightPoint(0.75, 0.32).y} r="12" fill="#FDE047" />
          </g>
        );
      }

      case 'beach-cabana': {
        // Nautical round porthole + breezy blue shutter trim
        const c = rightPoint(0.68, 0.38);
        return (
          <g transform={`translate(${c.x}, ${c.y}) skewY(${WALL_SKEW_DEG})`}>
            <circle cx="0" cy="0" r="52" fill="#BAE6FD" stroke="#F59E0B" strokeWidth="8" />
            <circle cx="0" cy="0" r="52" fill="none" stroke={strokeColor} strokeWidth="2.5" />
            <path d="M-48,10 Q-20,0 0,10 T48,10 L48,50 L-48,50 Z" fill="#38BDF8" clipPath="circle(47px at 0 0)" />
            <circle cx="16" cy="-16" r="11" fill="#FDE047" />
            <line x1="-48" y1="0" x2="48" y2="0" stroke="#FFFBF4" strokeWidth="4" />
            <line x1="0" y1="-48" x2="0" y2="48" stroke="#FFFBF4" strokeWidth="4" />
          </g>
        );
      }

      case 'royal-tower': {
        // Gothic royal arched window with velvet curtains
        const aL = rightPoint(0.5, 0.27);
        const peak = rightPoint(0.68, 0.08);
        const aR = rightPoint(0.86, 0.27);
        const bR = rightPoint(0.86, 0.66);
        const bL = rightPoint(0.5, 0.66);
        return (
          <g>
            <path
              d={`M${aL.x},${aL.y} Q${rightPoint(0.57, 0.14).x},${rightPoint(0.57, 0.14).y} ${peak.x},${peak.y} Q${rightPoint(0.79, 0.14).x},${rightPoint(0.79, 0.14).y} ${aR.x},${aR.y} L${bR.x},${bR.y} L${bL.x},${bL.y} Z`}
              fill="#E0E7FF"
              stroke="#F59E0B"
              strokeWidth="5.5"
              strokeLinejoin="round"
            />
            <polygon points={rightRect(0.5, 0.25, 0.59, 0.65)} fill="#C084FC" fillOpacity="0.82" stroke={strokeColor} strokeWidth="2" />
            <polygon points={rightRect(0.77, 0.25, 0.86, 0.65)} fill="#C084FC" fillOpacity="0.82" stroke={strokeColor} strokeWidth="2" />
          </g>
        );
      }

      case 'cyber-lab': {
        // Panoramic holographic viewport + glowing console trim
        return (
          <g>
            <polygon
              points={rightRect(0.47, 0.18, 0.88, 0.56)}
              fill="#0F172A"
              stroke="#06B6D4"
              strokeWidth="5"
              strokeLinejoin="round"
            />
            <polygon points={rightRect(0.5, 0.22, 0.85, 0.52)} fill="#164E63" />
            {/* Circuit waveform inside screen */}
            <polyline
              points={pts([
                rightPoint(0.52, 0.4),
                rightPoint(0.6, 0.4),
                rightPoint(0.64, 0.28),
                rightPoint(0.7, 0.46),
                rightPoint(0.76, 0.34),
                rightPoint(0.83, 0.34),
              ])}
              fill="none"
              stroke="#67E8F9"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        );
      }

      case 'frost-cabin': {
        // Frosted timber cabin window with snow sill & tiny icicles
        return (
          <g>
            <polygon
              points={rightRect(0.49, 0.18, 0.86, 0.6)}
              fill="#BAE6FD"
              stroke="#93C5FD"
              strokeWidth="6"
              strokeLinejoin="round"
            />
            <polygon points={rightRect(0.49, 0.18, 0.86, 0.6)} fill="none" stroke={strokeColor} strokeWidth="2.4" />
            <line
              x1={rightPoint(0.675, 0.18).x}
              y1={rightPoint(0.675, 0.18).y}
              x2={rightPoint(0.675, 0.6).x}
              y2={rightPoint(0.675, 0.6).y}
              stroke="#FFFFFF"
              strokeWidth="5"
            />
            <line
              x1={rightPoint(0.49, 0.39).x}
              y1={rightPoint(0.49, 0.39).y}
              x2={rightPoint(0.86, 0.39).x}
              y2={rightPoint(0.86, 0.39).y}
              stroke="#FFFFFF"
              strokeWidth="5"
            />
            {/* Snowy sill */}
            <polygon
              points={rightRect(0.47, 0.56, 0.88, 0.64)}
              fill="#FFFFFF"
              stroke={strokeColor}
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
          </g>
        );
      }

      case 'jungle-treehouse': {
        // Bamboo-framed canopy window
        return (
          <g>
            <polygon
              points={rightRect(0.49, 0.18, 0.86, 0.62)}
              fill="#DCFCE7"
              stroke="#A16207"
              strokeWidth="6"
              strokeLinejoin="round"
            />
            <circle cx={rightPoint(0.62, 0.34).x} cy={rightPoint(0.62, 0.34).y} r="16" fill="#4ADE80" opacity="0.7" />
            <circle cx={rightPoint(0.76, 0.44).x} cy={rightPoint(0.76, 0.44).y} r="18" fill="#16A34A" opacity="0.45" />
            <line
              x1={rightPoint(0.675, 0.18).x}
              y1={rightPoint(0.675, 0.18).y}
              x2={rightPoint(0.675, 0.62).x}
              y2={rightPoint(0.675, 0.62).y}
              stroke="#CA8A04"
              strokeWidth="4.5"
            />
          </g>
        );
      }

      case 'vintage-library': {
        // Classic arched study window with rich golden drapes (like Image 1 bottom-right!)
        const aL = rightPoint(0.49, 0.28);
        const aMid = rightPoint(0.68, 0.1);
        const aR = rightPoint(0.87, 0.28);
        const bR = rightPoint(0.87, 0.66);
        const bL = rightPoint(0.49, 0.66);
        return (
          <g>
            <path
              d={`M${aL.x},${aL.y} Q${aMid.x},${aMid.y} ${aR.x},${aR.y} L${bR.x},${bR.y} L${bL.x},${bL.y} Z`}
              fill="#FEF3C7"
              stroke="#78350F"
              strokeWidth="5.5"
              strokeLinejoin="round"
            />
            <polygon points={rightRect(0.49, 0.26, 0.57, 0.65)} fill="#BE123C" fillOpacity="0.82" stroke={strokeColor} strokeWidth="2" />
            <polygon points={rightRect(0.79, 0.26, 0.87, 0.65)} fill="#BE123C" fillOpacity="0.82" stroke={strokeColor} strokeWidth="2" />
          </g>
        );
      }

      case 'sunny-playground': {
        // White picket fence + fluffy green park bushes along right park border
        const pickets: React.ReactNode[] = [];
        for (let i = 0; i < 8; i++) {
          const u0 = 0.04 + i * 0.12;
          pickets.push(
            <polygon
              key={i}
              points={rightRect(u0, 0.56, u0 + 0.08, 0.96)}
              fill="#FFFDF9"
              stroke={strokeColor}
              strokeWidth="2"
              strokeLinejoin="round"
            />
          );
        }
        return (
          <g>
            {/* Soft clouds in park sky */}
            <circle cx={rightPoint(0.64, 0.24).x} cy={rightPoint(0.64, 0.24).y} r="18" fill="#FFFFFF" fillOpacity="0.88" />
            <circle cx={rightPoint(0.74, 0.28).x} cy={rightPoint(0.74, 0.28).y} r="14" fill="#FFFFFF" fillOpacity="0.88" />
            {/* Lush park hedges peeking behind fence */}
            {[0.14, 0.34, 0.54, 0.74, 0.9].map((u, idx) => {
              const p = rightPoint(u, 0.58);
              return (
                <circle
                  key={idx}
                  cx={p.x}
                  cy={p.y}
                  r={idx % 2 === 0 ? 24 : 20}
                  fill={idx % 2 === 0 ? '#4ADE80' : '#86EFAC'}
                  stroke={strokeColor}
                  strokeWidth="2"
                />
              );
            })}
            {/* Horizontal fence rails */}
            <polygon points={rightRect(0, 0.68, 1, 0.74)} fill="#FFFDF9" stroke={strokeColor} strokeWidth="2" />
            <polygon points={rightRect(0, 0.86, 1, 0.92)} fill="#FFFDF9" stroke={strokeColor} strokeWidth="2" />
            {pickets}
          </g>
        );
      }

      case 'mini-city': {
        // Pastel city storefront facade on right wall with upper apartment windows & striped shop awning
        return (
          <g>
            {/* Upper apartment windows */}
            {[0.5, 0.72].map((u0, idx) => (
              <g key={idx}>
                <polygon
                  points={rightRect(u0, 0.14, u0 + 0.16, 0.38)}
                  fill="#E0F2FE"
                  stroke="#FFFFFF"
                  strokeWidth="4"
                  strokeLinejoin="round"
                />
                <polygon
                  points={rightRect(u0, 0.14, u0 + 0.16, 0.38)}
                  fill="none"
                  stroke={strokeColor}
                  strokeWidth="2"
                />
              </g>
            ))}
            {/* Street-level boutique shop window */}
            <polygon
              points={rightRect(0.48, 0.54, 0.88, 0.92)}
              fill="#FEF9C3"
              stroke={strokeColor}
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            <polygon points={rightRect(0.51, 0.58, 0.85, 0.88)} fill="#BAE6FD" stroke={strokeColor} strokeWidth="1.8" />
            {/* Striped city storefront awning */}
            {[0, 1, 2, 3, 4].map((i) => {
              const u0 = 0.46 + i * 0.088;
              return (
                <polygon
                  key={i}
                  points={rightRect(u0, 0.46, u0 + 0.088, 0.6)}
                  fill={i % 2 === 0 ? '#FB7185' : '#FFFDF9'}
                  stroke={strokeColor}
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
              );
            })}
          </g>
        );
      }

      case 'cozy-kitchen': {
        // Pastel upper kitchen cabinet & range hood + sunlit kitchen window on right wall
        return (
          <g>
            {/* Upper pastel wall cabinet */}
            <polygon
              points={rightRect(0.47, 0.14, 0.7, 0.44)}
              fill="#CCFBF1"
              stroke={strokeColor}
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
            <line
              x1={rightPoint(0.585, 0.14).x}
              y1={rightPoint(0.585, 0.14).y}
              x2={rightPoint(0.585, 0.44).x}
              y2={rightPoint(0.585, 0.44).y}
              stroke={strokeColor}
              strokeWidth="2.2"
            />
            {/* Range hood */}
            <polygon
              points={rightRect(0.73, 0.08, 0.87, 0.36)}
              fill="#E2E8F0"
              stroke={strokeColor}
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
            <polygon
              points={rightRect(0.71, 0.34, 0.89, 0.44)}
              fill="#CBD5E1"
              stroke={strokeColor}
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
            {/* Warm wood kitchen counter rail */}
            <polygon
              points={rightRect(0.46, 0.56, 0.89, 0.62)}
              fill="#FDBA74"
              stroke={strokeColor}
              strokeWidth="2.2"
            />
          </g>
        );
      }

      case 'flower-shop': {
        // Conservatory glass panes + wooden flower-box awning on right wall
        return (
          <g>
            <polygon
              points={rightRect(0.48, 0.14, 0.88, 0.64)}
              fill="#DCFCE7"
              stroke="#4D7C5D"
              strokeWidth="5"
              strokeLinejoin="round"
            />
            {[0.61, 0.75].map((u, idx) => (
              <line
                key={idx}
                x1={rightPoint(u, 0.14).x}
                y1={rightPoint(u, 0.14).y}
                x2={rightPoint(u, 0.64).x}
                y2={rightPoint(u, 0.64).y}
                stroke="#FFFFFF"
                strokeWidth="3.5"
              />
            ))}
            <line
              x1={rightPoint(0.48, 0.38).x}
              y1={rightPoint(0.48, 0.38).y}
              x2={rightPoint(0.88, 0.38).x}
              y2={rightPoint(0.88, 0.38).y}
              stroke="#FFFFFF"
              strokeWidth="3.5"
            />
            {/* Blooming window flower box */}
            <polygon
              points={rightRect(0.47, 0.59, 0.89, 0.69)}
              fill="#D97706"
              stroke={strokeColor}
              strokeWidth="2.4"
            />
            {[0.54, 0.64, 0.74, 0.83].map((u, idx) => {
              const p = rightPoint(u, 0.57);
              return (
                <circle
                  key={idx}
                  cx={p.x}
                  cy={p.y}
                  r="7"
                  fill={idx % 2 === 0 ? '#F472B6' : '#FDE047'}
                  stroke={strokeColor}
                  strokeWidth="1.6"
                />
              );
            })}
          </g>
        );
      }

      case 'music-studio': {
        // Soundproof studio control booth window + acoustic foam blocks on right wall
        return (
          <g>
            <polygon
              points={rightRect(0.48, 0.18, 0.88, 0.56)}
              fill="#1E1B4B"
              stroke="#F59E0B"
              strokeWidth="5.5"
              strokeLinejoin="round"
            />
            <polygon points={rightRect(0.51, 0.22, 0.85, 0.52)} fill="#312E81" />
            {/* Sound wave bars */}
            {[0.56, 0.62, 0.68, 0.74, 0.8].map((u, idx) => {
              const h = [0.1, 0.22, 0.14, 0.24, 0.12][idx];
              return (
                <polygon
                  key={idx}
                  points={rightRect(u, 0.46 - h, u + 0.032, 0.46)}
                  fill={idx % 2 === 0 ? '#F472B6' : '#38BDF8'}
                />
              );
            })}
          </g>
        );
      }

      case 'toy-arcade-shop': {
        // Bright toy shopfront display window + festive marquee trim
        return (
          <g>
            <polygon
              points={rightRect(0.48, 0.2, 0.88, 0.62)}
              fill="#E0F2FE"
              stroke="#F472B6"
              strokeWidth="5.5"
              strokeLinejoin="round"
            />
            <polygon points={rightRect(0.48, 0.2, 0.88, 0.62)} fill="none" stroke={strokeColor} strokeWidth="2.2" />
            {[0, 1, 2, 3, 4].map((i) => {
              const u0 = 0.47 + i * 0.084;
              return (
                <polygon
                  key={i}
                  points={rightRect(u0, 0.12, u0 + 0.084, 0.24)}
                  fill={['#FDE047', '#F472B6', '#38BDF8', '#6EE7B7', '#C4B5FD'][i]}
                  stroke={strokeColor}
                  strokeWidth="2"
                />
              );
            })}
          </g>
        );
      }

      case 'playroom-loft':
      default: {
        // Cheerful wide sunlit playroom loft window
        return (
          <g>
            <polygon
              points={rightRect(0.48, 0.18, 0.87, 0.59)}
              fill="#BAE6FD"
              stroke="#FFFFFF"
              strokeWidth="7"
              strokeLinejoin="round"
            />
            <polygon points={rightRect(0.48, 0.18, 0.87, 0.59)} fill="none" stroke={strokeColor} strokeWidth="2.4" />
            <line
              x1={rightPoint(0.675, 0.18).x}
              y1={rightPoint(0.675, 0.18).y}
              x2={rightPoint(0.675, 0.59).x}
              y2={rightPoint(0.675, 0.59).y}
              stroke="#FFFFFF"
              strokeWidth="4.5"
            />
            <line
              x1={rightPoint(0.48, 0.39).x}
              y1={rightPoint(0.48, 0.39).y}
              x2={rightPoint(0.87, 0.39).x}
              y2={rightPoint(0.87, 0.39).y}
              stroke="#FFFFFF"
              strokeWidth="4.5"
            />
            <circle cx={rightPoint(0.58, 0.32).x} cy={rightPoint(0.58, 0.32).y} r="10" fill="#FFFFFF" opacity="0.8" />
            <circle cx={rightPoint(0.62, 0.34).x} cy={rightPoint(0.62, 0.34).y} r="8" fill="#FFFFFF" opacity="0.8" />
          </g>
        );
      }
    }
  };

  /** Left wall architectural details (picket fence for playground, city facade for mini-city, crown trim for interiors) */
  const renderLeftWallCrownAccent = () => {
    if (arch === 'multi-zone-apt') {
      // Split mint outer half + cozy wood-framed window on inner pink half (Image 2 style!)
      return (
        <g>
          <polygon points={leftRect(0, 0, 0.46, 0.91)} fill="#D8ECEE" />
          <line
            x1={leftPoint(0.46, 0).x}
            y1={leftPoint(0.46, 0).y}
            x2={leftPoint(0.46, 0.91).x}
            y2={leftPoint(0.46, 0.91).y}
            stroke={strokeColor}
            strokeOpacity="0.22"
            strokeWidth="2"
          />
          {/* Cozy wooden 4-pane window on inner pink wall u ∈ [0.58, 0.86] */}
          <polygon
            points={leftRect(0.58, 0.2, 0.86, 0.6)}
            fill="#F5CCA0"
            stroke={strokeColor}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <polygon points={leftRect(0.61, 0.24, 0.83, 0.56)} fill="#BAE6FD" stroke={strokeColor} strokeWidth="1.8" />
          <line
            x1={leftPoint(0.72, 0.24).x}
            y1={leftPoint(0.72, 0.24).y}
            x2={leftPoint(0.72, 0.56).x}
            y2={leftPoint(0.72, 0.56).y}
            stroke="#D49A6A"
            strokeWidth="4"
          />
          <line
            x1={leftPoint(0.61, 0.4).x}
            y1={leftPoint(0.61, 0.4).y}
            x2={leftPoint(0.83, 0.4).x}
            y2={leftPoint(0.83, 0.4).y}
            stroke="#D49A6A"
            strokeWidth="4"
          />
          {/* Cute rolled blind bar across top */}
          <polygon
            points={leftRect(0.56, 0.16, 0.88, 0.22)}
            fill="#E5B07E"
            stroke={strokeColor}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
        </g>
      );
    }

    if (arch === 'two-story-loft' || arch === 'beauty-salon-loft') {
      // Twinkling warm string lights / pastel pendant lamps across upper wall (Images 3 & 4!)
      const a = leftPoint(0.08, 0.1);
      const mid = leftPoint(0.5, 0.16);
      const b = leftPoint(0.92, 0.08);
      return (
        <g>
          <path d={`M${a.x},${a.y} Q${mid.x},${mid.y} ${b.x},${b.y}`} fill="none" stroke={strokeColor} strokeWidth="2.2" />
          {[0.22, 0.42, 0.62, 0.8].map((u, idx) => {
            const p = leftPoint(u, 0.13);
            const colors = ['#FEF08A', '#F9A8D4', '#7DD3FC', '#FEF08A'];
            return (
              <g key={idx}>
                <circle cx={p.x} cy={p.y + 8} r="10" fill={colors[idx]} fillOpacity="0.38" />
                <circle cx={p.x} cy={p.y + 8} r="5.5" fill={colors[idx]} stroke={strokeColor} strokeWidth="1.8" />
              </g>
            );
          })}
        </g>
      );
    }

    if (arch === 'sunny-playground') {
      const pickets: React.ReactNode[] = [];
      for (let i = 0; i < 8; i++) {
        const u0 = 0.04 + i * 0.12;
        pickets.push(
          <polygon
            key={i}
            points={leftRect(u0, 0.56, u0 + 0.08, 0.96)}
            fill="#FFFDF9"
            stroke={strokeColor}
            strokeWidth="2"
            strokeLinejoin="round"
          />
        );
      }
      return (
        <g>
          {[0.12, 0.32, 0.54, 0.74, 0.9].map((u, idx) => {
            const p = leftPoint(u, 0.58);
            return (
              <circle
                key={idx}
                cx={p.x}
                cy={p.y}
                r={idx % 2 === 0 ? 24 : 20}
                fill={idx % 2 === 0 ? '#4ADE80' : '#86EFAC'}
                stroke={strokeColor}
                strokeWidth="2"
              />
            );
          })}
          <polygon points={leftRect(0, 0.68, 1, 0.74)} fill="#FFFDF9" stroke={strokeColor} strokeWidth="2" />
          <polygon points={leftRect(0, 0.86, 1, 0.92)} fill="#FFFDF9" stroke={strokeColor} strokeWidth="2" />
          {pickets}
        </g>
      );
    }

    if (arch === 'mini-city') {
      // Pastel city building roof ledge + upper cornice + cute brick cornice strip
      return (
        <g>
          <polygon points={leftRect(0, 0, 1, 0.08)} fill="#FFFDF9" stroke={strokeColor} strokeWidth="2" />
          <polygon points={leftRect(0, 0.5, 1, 0.55)} fill="#FFFFFF" fillOpacity="0.65" stroke={strokeColor} strokeWidth="1.6" />
        </g>
      );
    }

    if (arch === 'space-deck' || arch === 'cyber-lab') {
      const a = leftPoint(0.06, 0.1);
      const b = leftPoint(0.94, 0.1);
      return (
        <line
          x1={a.x}
          y1={a.y}
          x2={b.x}
          y2={b.y}
          stroke={arch === 'space-deck' ? '#F472B6' : '#06B6D4'}
          strokeWidth="4"
          strokeLinecap="round"
          opacity="0.85"
        />
      );
    }

    if (arch === 'fairy-sunroom' || arch === 'jungle-treehouse') {
      // Gentle vine crown along very top edge
      const a = leftPoint(0.08, 0.09);
      const mid = leftPoint(0.5, 0.13);
      const b = leftPoint(0.92, 0.09);
      return (
        <g opacity="0.85">
          <path d={`M${a.x},${a.y} Q${mid.x},${mid.y} ${b.x},${b.y}`} fill="none" stroke="#15803D" strokeWidth="2.8" />
          {[0.2, 0.38, 0.56, 0.74].map((u, idx) => {
            const p = leftPoint(u, 0.11);
            return <ellipse key={idx} cx={p.x} cy={p.y + 4} rx="8" ry="4.5" fill="#4ADE80" stroke={strokeColor} strokeWidth="1.4" />;
          })}
        </g>
      );
    }

    // Clean crown molding strip
    return (
      <polygon
        points={leftRect(0, 0, 1, 0.055)}
        fill="#FFFFFF"
        fillOpacity={isDarkTheme ? '0.16' : '0.45'}
      />
    );
  };

  /** True isometric floor geometry patterns (including City Crosswalk Road & Playground Grass/Sand!) */
  const renderIsometricFloorLines = () => {
    if (arch === 'multi-zone-apt') {
      // Multi-zone flooring right from Image 2: soft pink dressing zone + cream main floor + warm wood living zone + entry mat!
      return (
        <g>
          {/* Left pink dressing floor zone */}
          <polygon
            points={floorRect(0, 0.48, 0.42, 1)}
            fill="#FBCFE8"
            stroke={strokeColor}
            strokeOpacity="0.35"
            strokeWidth="2"
          />
          {/* Front-center warm honey wood living zone */}
          <polygon
            points={floorRect(0.42, 0.48, 1, 1)}
            fill="#FDE2B8"
            stroke={strokeColor}
            strokeOpacity="0.35"
            strokeWidth="2"
          />
          {/* Wood plank lines in living zone */}
          {[0.58, 0.72, 0.86].map((t, idx) => (
            <line
              key={idx}
              x1={floorPoint(0.42, t).x}
              y1={floorPoint(0.42, t).y}
              x2={floorPoint(1, t).x}
              y2={floorPoint(1, t).y}
              stroke={strokeColor}
              strokeOpacity="0.16"
              strokeWidth="1.5"
            />
          ))}
          {/* Cute woven striped entryway doormat by the right door */}
          <polygon
            points={floorRect(0.7, 0.04, 0.94, 0.24)}
            fill="#FEF08A"
            stroke={strokeColor}
            strokeWidth="2"
          />
          <polygon
            points={floorRect(0.76, 0.04, 0.82, 0.24)}
            fill="#FFFDF9"
            fillOpacity="0.7"
          />
          <polygon
            points={floorRect(0.86, 0.04, 0.9, 0.24)}
            fill="#FFFDF9"
            fillOpacity="0.7"
          />
        </g>
      );
    }

    if (arch === 'two-story-loft' || arch === 'beauty-salon-loft') {
      // Warm honey wood planks + cozy center staircase / landing divider accent
      const lines: React.ReactNode[] = [];
      for (let i = 1; i < 9; i++) {
        const k = i / 9;
        lines.push(
          <line
            key={i}
            x1={floorPoint(0, k).x}
            y1={floorPoint(0, k).y}
            x2={floorPoint(1, k).x}
            y2={floorPoint(1, k).y}
            stroke={strokeColor}
            strokeOpacity="0.16"
            strokeWidth="1.5"
          />
        );
      }
      return (
        <g>
          {/* Soft raised lounge zone on back-left */}
          <polygon
            points={floorRect(0, 0, 0.5, 0.5)}
            fill={arch === 'beauty-salon-loft' ? '#FCE7F3' : '#FDE2B8'}
            stroke={strokeColor}
            strokeOpacity="0.28"
            strokeWidth="2"
          />
          {lines}
        </g>
      );
    }

    if (arch === 'mini-city') {
      // Isometric city block: warm tiled sidewalk along both walls + charcoal asphalt street + white crosswalk!
      return (
        <g>
          {/* Asphalt street area in front-center */}
          <polygon
            points={floorRect(0.32, 0.32, 1, 1)}
            fill="#64748B"
            stroke={strokeColor}
            strokeWidth="2.4"
          />
          {/* Raised sidewalk curb highlight */}
          <polyline
            points={pts([floorPoint(0.32, 1), floorPoint(0.32, 0.32), floorPoint(1, 0.32)])}
            fill="none"
            stroke="#FFFDF9"
            strokeWidth="6"
            strokeLinejoin="round"
          />
          {/* Crisp white pedestrian crosswalk stripes */}
          {[0.44, 0.56, 0.68, 0.8].map((s, idx) => (
            <polygon
              key={idx}
              points={floorRect(s, 0.42, s + 0.06, 0.62)}
              fill="#FFFFFF"
              fillOpacity="0.92"
            />
          ))}
          {/* Dashed yellow road divider */}
          {[0.4, 0.62, 0.84].map((t, idx) => (
            <polygon
              key={`y-${idx}`}
              points={floorRect(0.64, t, 0.68, t + 0.1)}
              fill="#FDE047"
              fillOpacity="0.88"
            />
          ))}
          {/* Sidewalk tile grid along buildings */}
          {[0.16, 0.32, 0.48, 0.64, 0.8].map((k, idx) => (
            <React.Fragment key={`sw-${idx}`}>
              <line
                x1={floorPoint(0, k).x}
                y1={floorPoint(0, k).y}
                x2={floorPoint(0.32, k).x}
                y2={floorPoint(0.32, k).y}
                stroke={strokeColor}
                strokeOpacity="0.2"
                strokeWidth="1.5"
              />
              <line
                x1={floorPoint(k, 0).x}
                y1={floorPoint(k, 0).y}
                x2={floorPoint(k, 0.32).x}
                y2={floorPoint(k, 0.32).y}
                stroke={strokeColor}
                strokeOpacity="0.2"
                strokeWidth="1.5"
              />
            </React.Fragment>
          ))}
        </g>
      );
    }

    if (arch === 'sunny-playground') {
      // Lush park lawn + sunny golden sand play zone + stepping stone footpath!
      return (
        <g>
          {/* Soft alternating mowed grass stripes */}
          {[0, 0.25, 0.5, 0.75].map((s, idx) => (
            <polygon
              key={idx}
              points={floorRect(s, 0, s + 0.125, 1)}
              fill="#FFFFFF"
              fillOpacity="0.16"
            />
          ))}
          {/* Warm sandy play zone in front-left corner */}
          <polygon
            points={floorRect(0.1, 0.54, 0.56, 0.94)}
            fill="#FEF08A"
            stroke="#D97706"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          {/* Stepping stone walkway */}
          {[
            [0.64, 0.24],
            [0.66, 0.42],
            [0.7, 0.6],
            [0.74, 0.78],
          ].map(([s, t], idx) => {
            const p = floorPoint(s, t);
            return (
              <ellipse
                key={idx}
                cx={p.x}
                cy={p.y}
                rx="22"
                ry="11"
                fill="#FFFBEB"
                stroke={strokeColor}
                strokeOpacity="0.35"
                strokeWidth="2"
              />
            );
          })}
        </g>
      );
    }

    if (floorPattern === 'solid') return null;

    if (floorPattern === 'checkered') {
      const cells: React.ReactNode[] = [];
      const n = 6;
      for (let s = 0; s < n; s++) {
        for (let t = 0; t < n; t++) {
          if ((s + t) % 2 === 0) {
            cells.push(
              <polygon
                key={`${s}-${t}`}
                points={floorRect(s / n, t / n, (s + 1) / n, (t + 1) / n)}
                fill="#FFFFFF"
                fillOpacity="0.34"
              />
            );
          }
        }
      }
      return <g>{cells}</g>;
    }

    if (floorPattern === 'tiles') {
      const lines: React.ReactNode[] = [];
      const n = 7;
      for (let i = 1; i < n; i++) {
        const k = i / n;
        const a1 = floorPoint(k, 0);
        const b1 = floorPoint(k, 1);
        const a2 = floorPoint(0, k);
        const b2 = floorPoint(1, k);
        lines.push(
          <line key={`fs-${i}`} x1={a1.x} y1={a1.y} x2={b1.x} y2={b1.y} stroke={strokeColor} strokeOpacity="0.16" strokeWidth="1.5" />,
          <line key={`ft-${i}`} x1={a2.x} y1={a2.y} x2={b2.x} y2={b2.y} stroke={strokeColor} strokeOpacity="0.16" strokeWidth="1.5" />
        );
      }
      return <g>{lines}</g>;
    }

    if (floorPattern === 'planks') {
      const lines: React.ReactNode[] = [];
      const n = 9;
      for (let i = 1; i < n; i++) {
        const k = i / n;
        const a = floorPoint(0, k);
        const b = floorPoint(1, k);
        lines.push(
          <line key={`pl-${i}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={strokeColor} strokeOpacity="0.15" strokeWidth="1.5" />
        );
        // Staggered plank joints
        const jointS = ((i * 0.37) % 0.7) + 0.15;
        const j1 = floorPoint(jointS, k - 1 / n);
        const j2 = floorPoint(jointS, k);
        lines.push(
          <line key={`pj-${i}`} x1={j1.x} y1={j1.y} x2={j2.x} y2={j2.y} stroke={strokeColor} strokeOpacity="0.12" strokeWidth="1.3" />
        );
      }
      return <g>{lines}</g>;
    }

    if (floorPattern === 'waves') {
      return (
        <g opacity="0.5">
          {[0.2, 0.4, 0.6, 0.8].map((t, idx) => {
            const a = floorPoint(0.05, t);
            const m = floorPoint(0.5, t + (idx % 2 === 0 ? 0.04 : -0.04));
            const b = floorPoint(0.95, t);
            return (
              <path
                key={idx}
                d={`M${a.x},${a.y} Q${m.x},${m.y} ${b.x},${b.y}`}
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
            );
          })}
        </g>
      );
    }

    // stars pattern
    return (
      <g>
        {[
          [0.24, 0.28],
          [0.72, 0.26],
          [0.48, 0.52],
          [0.28, 0.74],
          [0.74, 0.72],
        ].map(([s, t], idx) => {
          const p = floorPoint(s, t);
          return (
            <path
              key={idx}
              d={`M${p.x},${p.y - 7} L${p.x + 2},${p.y - 2} L${p.x + 7},${p.y} L${p.x + 2},${p.y + 2} L${p.x},${p.y + 7} L${p.x - 2},${p.y + 2} L${p.x - 7},${p.y} L${p.x - 2},${p.y - 2} Z`}
              fill="#FFFFFF"
              fillOpacity="0.5"
            />
          );
        })}
      </g>
    );
  };

  return (
    <svg
      viewBox="0 0 1000 700"
      className="h-full w-full select-none pointer-events-none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id={id('bg-grad')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={theme.backdropGradient[0]} />
          <stop offset="100%" stopColor={theme.backdropGradient[1]} />
        </linearGradient>

        {/* Subtle 3D inner-corner ambient shadow */}
        <linearGradient id={id('corner-left')} x1="0" y1="0" x2="1" y2="0">
          <stop offset="75%" stopColor="#3B2354" stopOpacity="0" />
          <stop offset="100%" stopColor="#3B2354" stopOpacity={isDarkTheme ? '0.28' : '0.1'} />
        </linearGradient>
        <linearGradient id={id('corner-right')} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#3B2354" stopOpacity={isDarkTheme ? '0.32' : '0.13'} />
          <stop offset="28%" stopColor="#3B2354" stopOpacity="0" />
        </linearGradient>

        <clipPath id={id('clip-left-wall')}>
          <polygon points="118,224 500,62 500,304 118,466" />
        </clipPath>
        <clipPath id={id('clip-right-wall')}>
          <polygon points="500,62 882,224 882,466 500,304" />
        </clipPath>
        <clipPath id={id('clip-floor')}>
          <polygon points="500,304 882,466 500,628 118,466" />
        </clipPath>

        <filter id={id('room-shadow')} x="-10%" y="-10%" width="120%" height="125%">
          <feDropShadow dx="0" dy="16" stdDeviation="14" floodColor="#4A354E" floodOpacity="0.16" />
        </filter>
      </defs>

      {/* Optional pastel backdrop card (omitted on transparent playfield so room floats like Image 3!) */}
      {!transparentBackdrop && (
        <rect x="0" y="0" width="1000" height="700" rx="28" fill={`url(#${id('bg-grad')})`} />
      )}

      {ambientGlow && !transparentBackdrop && (
        <g opacity="0.6">
          <circle cx="95" cy="95" r="52" fill="#FFFFFF" fillOpacity="0.28" />
          <circle cx="905" cy="115" r="42" fill="#FFFFFF" fillOpacity="0.24" />
          <path d="M84,120 L89,130 L99,135 L89,140 L84,150 L79,140 L69,135 L79,130 Z" fill="#FEF08A" />
          <path d="M915,560 L920,570 L930,575 L920,580 L915,590 L910,580 L900,575 L910,570 Z" fill="#FEF08A" />
        </g>
      )}

      {/* Isometric Miniature Cutaway Room Shell */}
      <g filter={`url(#${id('room-shadow')})`}>
        {/* Outer thick 3D wall cutaway top & side rim (white plaster cross-section like Image 3!) */}
        <polygon
          points="500,44 900,214 900,480 500,650 100,480 100,214"
          fill={rimColor}
          stroke={strokeColor}
          strokeWidth="4.5"
          strokeLinejoin="round"
        />

        {/* Cutaway left top bevel & left edge */}
        <polygon
          points="100,214 500,44 500,62 118,224"
          fill="#FFFFFF"
          fillOpacity={isDarkTheme ? '0.2' : '0.95'}
          stroke={strokeColor}
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        {/* Cutaway right top bevel */}
        <polygon
          points="500,44 900,214 882,224 500,62"
          fill="#FFFFFF"
          fillOpacity={isDarkTheme ? '0.14' : '0.86'}
          stroke={strokeColor}
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        {/* Cutaway vertical end caps */}
        <polygon
          points="100,214 118,224 118,466 100,480"
          fill={accentColor}
          fillOpacity="0.22"
          stroke={strokeColor}
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <polygon
          points="882,224 900,214 900,480 882,466"
          fill={accentColor}
          fillOpacity="0.32"
          stroke={strokeColor}
          strokeWidth="2.4"
          strokeLinejoin="round"
        />

        {/* 3D Floor Base Slab */}
        <polygon
          points="100,480 500,650 500,628 118,466"
          fill={accentColor}
          fillOpacity="0.38"
          stroke={strokeColor}
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <polygon
          points="900,480 500,650 500,628 882,466"
          fill={accentColor}
          fillOpacity="0.24"
          stroke={strokeColor}
          strokeWidth="3"
          strokeLinejoin="round"
        />

        {/* LEFT WALL */}
        <g clipPath={`url(#${id('clip-left-wall')})`}>
          <polygon points="118,224 500,62 500,304 118,466" fill={wallLeftColor} />
          {renderWallOverlayLines('left')}
          {renderLeftWallCrownAccent()}
          {/* Baseboard molding */}
          <polygon
            points={leftRect(0, 0.91, 1, 1)}
            fill="#FFFFFF"
            fillOpacity={isDarkTheme ? '0.14' : '0.68'}
            stroke={strokeColor}
            strokeWidth="2"
          />
          <polygon points="118,224 500,62 500,304 118,466" fill={`url(#${id('corner-left')})`} />
        </g>
        <polygon
          points="118,224 500,62 500,304 118,466"
          fill="none"
          stroke={strokeColor}
          strokeWidth="3"
          strokeLinejoin="round"
        />

        {/* RIGHT WALL */}
        <g clipPath={`url(#${id('clip-right-wall')})`}>
          <polygon points="500,62 882,224 882,466 500,304" fill={wallRightColor} />
          {renderWallOverlayLines('right')}
          {/* Baseboard molding */}
          <polygon
            points={rightRect(0, 0.91, 1, 1)}
            fill="#FFFFFF"
            fillOpacity={isDarkTheme ? '0.1' : '0.58'}
            stroke={strokeColor}
            strokeWidth="2"
          />
          {renderRightWallArchitecture()}
          <polygon points="500,62 882,224 882,466 500,304" fill={`url(#${id('corner-right')})`} />
        </g>
        <polygon
          points="500,62 882,224 882,466 500,304"
          fill="none"
          stroke={strokeColor}
          strokeWidth="3"
          strokeLinejoin="round"
        />

        {/* FLOOR */}
        <g clipPath={`url(#${id('clip-floor')})`}>
          <polygon points="500,304 882,466 500,628 118,466" fill={floorColor} />
          {renderIsometricFloorLines()}
          {/* Soft ambient occlusion along wall-floor baseboards */}
          <polyline
            points="118,466 500,304 882,466"
            fill="none"
            stroke="#3B2354"
            strokeOpacity="0.12"
            strokeWidth="10"
            strokeLinejoin="round"
          />
        </g>
        <polygon
          points="500,304 882,466 500,628 118,466"
          fill="none"
          stroke={strokeColor}
          strokeWidth="3"
          strokeLinejoin="round"
        />

        {/* Novelty Shop/Loft Exterior Details (Roof Eaves, Porch Steps, Cinema Red Carpet!) */}
        {arch === 'music-studio' && (
          <g>
            {/* Mint scalloped shingle roof cap along top rims (inspired by Treble Music Shop!) */}
            <polygon points="100,214 500,44 500,26 100,196" fill="#99F6E4" stroke={strokeColor} strokeWidth="2.8" strokeLinejoin="round" />
            <polygon points="500,44 900,214 900,196 500,26" fill="#5EEAD4" stroke={strokeColor} strokeWidth="2.8" strokeLinejoin="round" />
            {/* Cute wooden front entry porch steps on front-left edge */}
            <polygon points="210,527 295,563 272,576 187,540" fill="#F5CCA0" stroke={strokeColor} strokeWidth="2.6" strokeLinejoin="round" />
            <polygon points="196,544 281,580 264,590 179,554" fill="#E5B07E" stroke={strokeColor} strokeWidth="2.6" strokeLinejoin="round" />
          </g>
        )}

        {arch === 'toy-arcade-shop' && (
          <g>
            {/* Cute Cinema / Arcade glowing marquee strip + red carpet entrance! */}
            <polygon points={floorRect(0.56, 0.56, 0.88, 0.94)} fill="#F43F5E" fillOpacity="0.88" stroke="#FDE047" strokeWidth="3" />
            {[0.12, 0.24, 0.36, 0.48, 0.6, 0.72, 0.84].map((u, idx) => {
              const p = leftPoint(u, 0.08);
              return <circle key={`mq-${idx}`} cx={p.x} cy={p.y} r="4.5" fill="#FEF08A" stroke={strokeColor} strokeWidth="1.4" />;
            })}
          </g>
        )}

        {(arch === 'beauty-salon-loft' || arch === 'two-story-loft') && (
          <g>
            {/* Charming pitched pastel gabled roof peak framing the top loft corner! */}
            <polygon points="100,214 500,44 500,28 100,198" fill="#F9A8D4" stroke={strokeColor} strokeWidth="2.8" strokeLinejoin="round" />
            <polygon points="500,44 900,214 900,198 500,28" fill="#F472B6" stroke={strokeColor} strokeWidth="2.8" strokeLinejoin="round" />
          </g>
        )}

        {/* Active surface highlight wash when hovering/dragging a sticker */}
        {activeSurface === 'left-wall' && (
          <polygon
            points="118,224 500,62 500,304 118,466"
            fill="#FFFFFF"
            fillOpacity="0.24"
            stroke="#FDE047"
            strokeWidth="4"
            strokeLinejoin="round"
          />
        )}
        {activeSurface === 'right-wall' && (
          <polygon
            points="500,62 882,224 882,466 500,304"
            fill="#FFFFFF"
            fillOpacity="0.24"
            stroke="#FDE047"
            strokeWidth="4"
            strokeLinejoin="round"
          />
        )}
        {activeSurface === 'floor' && (
          <polygon
            points="500,304 882,466 500,628 118,466"
            fill="#FFFFFF"
            fillOpacity="0.2"
            stroke="#FDE047"
            strokeWidth="4"
            strokeLinejoin="round"
          />
        )}

        {/* Optional Snap-to-Grid Overlay */}
        {showGrid && (
          <g clipPath={`url(#${id('clip-floor')})`} opacity="0.45">
            {Array.from({ length: 11 }).map((_, idx) => {
              const k = (idx + 1) / 12;
              const a1 = floorPoint(k, 0);
              const b1 = floorPoint(k, 1);
              const a2 = floorPoint(0, k);
              const b2 = floorPoint(1, k);
              return (
                <React.Fragment key={idx}>
                  <line x1={a1.x} y1={a1.y} x2={b1.x} y2={b1.y} stroke={strokeColor} strokeWidth="1.2" strokeDasharray="5 5" />
                  <line x1={a2.x} y1={a2.y} x2={b2.x} y2={b2.y} stroke={strokeColor} strokeWidth="1.2" strokeDasharray="5 5" />
                </React.Fragment>
              );
            })}
          </g>
        )}
      </g>
    </svg>
  );
};
