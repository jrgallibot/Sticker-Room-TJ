import React from 'react';
import type { RoomArchitectureStyle, RoomSurface } from '@/types';
import { floorPoint, leftPoint, rightPoint, WALL_SKEW_DEG } from '@/engine/room/roomSpace';

interface OpenAirProps {
  arch: RoomArchitectureStyle;
  uid: string;
  activeSurface?: RoomSurface | null;
  showGrid?: boolean;
}

const INK = '#5C4346';

function pts(coords: Array<{ x: number; y: number }>): string {
  return coords.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
}

function leftRect(u0: number, v0: number, u1: number, v1: number): string {
  return pts([leftPoint(u0, v0), leftPoint(u1, v0), leftPoint(u1, v1), leftPoint(u0, v1)]);
}

function rightRect(u0: number, v0: number, u1: number, v1: number): string {
  return pts([rightPoint(u0, v0), rightPoint(u1, v0), rightPoint(u1, v1), rightPoint(u0, v1)]);
}

function floorRect(s0: number, t0: number, s1: number, t1: number): string {
  return pts([floorPoint(s0, t0), floorPoint(s1, t0), floorPoint(s1, t1), floorPoint(s0, t1)]);
}

export const OPEN_AIR_ARCHITECTURES = new Set<RoomArchitectureStyle>([
  'mini-city',
  'sunny-playground',
  'beach-cabana',
  'frost-cabin',
  'royal-tower',
  'zen-garden',
]);

export function isOpenAirArchitecture(arch: RoomArchitectureStyle): boolean {
  return OPEN_AIR_ARCHITECTURES.has(arch);
}

/**
 * Renders true open-air isometric diorama worlds (City Block + Parking Lot, Floating Park Island,
 * Tropical Beach Lagoon, Starry Snow Forest, Fairytale Castle Terrace & Japanese Zen Koi Garden)
 * — completely breaking free from the indoor 2-wall bedroom box!
 */
export const OpenAirDioramaBackdrop: React.FC<OpenAirProps> = ({
  arch,
  uid,
  activeSurface = null,
  showGrid = false,
}) => {
  const id = (name: string) => `${uid}-oa-${name}`;

  const renderBaseSlab = (leftFill: string, rightFill: string, lipColor?: string) => (
    <g>
      {/* Left front 3D earth/concrete thickness */}
      <polygon
        points="118,466 500,628 500,664 118,502"
        fill={leftFill}
        stroke={INK}
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
      {/* Right front 3D earth/concrete thickness */}
      <polygon
        points="882,466 500,628 500,664 882,502"
        fill={rightFill}
        stroke={INK}
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
      {lipColor && (
        <>
          <polygon
            points="118,466 500,628 500,641 118,479"
            fill={lipColor}
            stroke={INK}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <polygon
            points="882,466 500,628 500,641 882,479"
            fill={lipColor}
            fillOpacity="0.88"
            stroke={INK}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
        </>
      )}
    </g>
  );

  // =========================================================================
  // 1. MINI CITY PLAZA, TWO-LANE AVENUE & MARKED PARKING LOT (NOT A ROOM!)
  // =========================================================================
  if (arch === 'mini-city') {
    const pCenter = floorPoint(0.64, 0.82);
    return (
      <svg viewBox="0 0 1000 700" className="h-full w-full select-none pointer-events-none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <clipPath id={id('clip-floor')}>
            <polygon points="500,304 882,466 500,628 118,466" />
          </clipPath>
          <filter id={id('shadow')} x="-10%" y="-10%" width="120%" height="125%">
            <feDropShadow dx="0" dy="14" stdDeviation="12" floodColor="#334155" floodOpacity="0.18" />
          </filter>
        </defs>

        <g filter={`url(#${id('shadow')})`}>
          {/* Soft open sky dome behind city skyline (NO indoor bedroom box!) */}
          <path
            d="M118,224 Q300,34 500,48 Q700,34 882,224 L882,466 L500,304 L118,466 Z"
            fill="#E0F2FE"
            fillOpacity="0.78"
          />
          {/* Fluffy daytime city clouds */}
          <g fill="#FFFFFF" opacity="0.92">
            <circle cx="245" cy="118" r="20" />
            <circle cx="270" cy="112" r="26" />
            <circle cx="298" cy="119" r="18" />
            <circle cx="712" cy="112" r="22" />
            <circle cx="742" cy="108" r="26" />
            <circle cx="768" cy="118" r="18" />
          </g>

          {/* 3D City Concrete & Asphalt Foundation Slab */}
          {renderBaseSlab('#94A3B8', '#64748B', '#CBD5E1')}

          {/* LEFT CITY BLOCK SKYLINE — 3 Distinct Multi-Story Pastel Buildings! */}
          <g>
            {/* Building 1 (Front-Left): Mint Bakery Building */}
            <polygon points={leftRect(0.01, 0.14, 0.34, 1)} fill="#A7F3D0" stroke={INK} strokeWidth="2.8" strokeLinejoin="round" />
            {/* 3D roof cap & parapet */}
            <polygon points={leftRect(0.0, 0.08, 0.35, 0.16)} fill="#FFFDF9" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
            {/* Striped mint/white shop awning on ground floor */}
            {[0, 1, 2, 3].map((i) => (
              <polygon
                key={`b1a-${i}`}
                points={leftRect(0.04 + i * 0.068, 0.56, 0.04 + (i + 1) * 0.068, 0.68)}
                fill={i % 2 === 0 ? '#34D399' : '#FFFDF9'}
                stroke={INK}
                strokeWidth="1.8"
              />
            ))}
            <polygon points={leftRect(0.06, 0.68, 0.29, 0.96)} fill="#E0F2FE" stroke={INK} strokeWidth="2" />

            {/* Building 2 (Mid-Left): Tall Sunny Yellow City Apartment Tower */}
            <polygon points={leftRect(0.34, 0.02, 0.67, 1)} fill="#FEF08A" stroke={INK} strokeWidth="2.8" strokeLinejoin="round" />
            <polygon points={leftRect(0.33, -0.04, 0.68, 0.04)} fill="#F59E0B" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
            {/* Ground floor café doorway & upper windows (kept clean for wall signs) */}
            <polygon points={leftRect(0.39, 0.66, 0.62, 0.97)} fill="#FDE68A" stroke={INK} strokeWidth="2.2" />
            <polygon points={leftRect(0.45, 0.72, 0.56, 0.97)} fill="#BAE6FD" stroke={INK} strokeWidth="2" />

            {/* Building 3 (Back-Corner): Coral Corner Townhouse */}
            <polygon points={leftRect(0.67, 0.10, 1.0, 1)} fill="#FECDD3" stroke={INK} strokeWidth="2.8" strokeLinejoin="round" />
            <polygon points={leftRect(0.66, 0.04, 1.0, 0.12)} fill="#FB7185" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
            <polygon points={leftRect(0.73, 0.68, 0.94, 0.97)} fill="#FFFDF9" stroke={INK} strokeWidth="2" />
          </g>

          {/* RIGHT CITY BLOCK — Parking Garage Facade + Boutique Shopping Arcade! */}
          <g>
            {/* Left bay (u ∈ [0, 0.45]): Modern Parking Garage Structure with Blue P Header */}
            <polygon points={rightRect(0.0, 0.12, 0.46, 1)} fill="#E2E8F0" stroke={INK} strokeWidth="2.8" strokeLinejoin="round" />
            <polygon points={rightRect(0.0, 0.06, 0.46, 0.14)} fill="#3B82F6" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
            {/* Garage lower concrete entry arch */}
            <polygon points={rightRect(0.06, 0.64, 0.40, 0.99)} fill="#475569" stroke={INK} strokeWidth="2.4" />
            <polygon points={rightRect(0.06, 0.64, 0.40, 0.71)} fill="#FDE047" stroke={INK} strokeWidth="2" />

            {/* Right bay (u ∈ [0.46, 1.0]): 2-Story Pastel City Boutique Arcade */}
            <polygon points={rightRect(0.46, 0.05, 0.99, 1)} fill="#FCE7F3" stroke={INK} strokeWidth="2.8" strokeLinejoin="round" />
            <polygon points={rightRect(0.45, -0.01, 1.0, 0.07)} fill="#FFFDF9" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
            {/* Upper apartment windows */}
            {[0.51, 0.73].map((u0, idx) => (
              <polygon
                key={`rw-${idx}`}
                points={rightRect(u0, 0.15, u0 + 0.17, 0.38)}
                fill="#BAE6FD"
                stroke="#FFFFFF"
                strokeWidth="3.5"
              />
            ))}
            {[0.51, 0.73].map((u0, idx) => (
              <polygon
                key={`rwo-${idx}`}
                points={rightRect(u0, 0.15, u0 + 0.17, 0.38)}
                fill="none"
                stroke={INK}
                strokeWidth="2"
              />
            ))}
            {/* Street-level boutique window + striped red/white awning */}
            <polygon points={rightRect(0.50, 0.56, 0.92, 0.96)} fill="#FEF9C3" stroke={INK} strokeWidth="2.6" />
            <polygon points={rightRect(0.54, 0.60, 0.88, 0.92)} fill="#BAE6FD" stroke={INK} strokeWidth="1.8" />
            {[0, 1, 2, 3, 4].map((i) => (
              <polygon
                key={`aw-${i}`}
                points={rightRect(0.48 + i * 0.092, 0.46, 0.48 + (i + 1) * 0.092, 0.60)}
                fill={i % 2 === 0 ? '#FB7185' : '#FFFDF9'}
                stroke={INK}
                strokeWidth="2"
              />
            ))}
          </g>

          {/* CITY GROUND PLANE — Tiled Sidewalks + 2-Lane Asphalt Avenue + Marked 4-Bay Parking Lot! */}
          <g clipPath={`url(#${id('clip-floor')})`}>
            {/* Base cream tiled city sidewalk */}
            <polygon points="500,304 882,466 500,628 118,466" fill="#FEF3C7" />
            {/* Sidewalk paver grid lines */}
            {[0.14, 0.28, 0.42, 0.56, 0.7, 0.84].map((k, idx) => (
              <React.Fragment key={`sw-${idx}`}>
                <line x1={floorPoint(0, k).x} y1={floorPoint(0, k).y} x2={floorPoint(0.28, k).x} y2={floorPoint(0.28, k).y} stroke={INK} strokeOpacity="0.18" strokeWidth="1.5" />
                <line x1={floorPoint(k, 0).x} y1={floorPoint(k, 0).y} x2={floorPoint(k, 0.28).x} y2={floorPoint(k, 0.28).y} stroke={INK} strokeOpacity="0.18" strokeWidth="1.5" />
              </React.Fragment>
            ))}

            {/* TWO-LANE ASPHALT CITY AVENUE (s ∈ [0.28, 1.0], t ∈ [0.28, 0.64]) */}
            <polygon points={floorRect(0.28, 0.28, 1.0, 0.64)} fill="#475569" />

            {/* DEDICATED MARKED PARKING LOT PLAZA (s ∈ [0.28, 1.0], t ∈ [0.64, 1.0]) */}
            <polygon points={floorRect(0.28, 0.64, 1.0, 1.0)} fill="#5B6B7F" />

            {/* Raised White Concrete Sidewalk Curbs */}
            <polyline
              points={pts([floorPoint(0.28, 1.0), floorPoint(0.28, 0.28), floorPoint(1.0, 0.28)])}
              fill="none"
              stroke="#FFFDF9"
              strokeWidth="7"
              strokeLinejoin="round"
            />
            <polyline
              points={pts([floorPoint(0.28, 1.0), floorPoint(0.28, 0.28), floorPoint(1.0, 0.28)])}
              fill="none"
              stroke={INK}
              strokeWidth="2"
              strokeLinejoin="round"
            />

            {/* Road-to-Parking-Lot Divider Line with Entry Opening */}
            <line
              x1={floorPoint(0.46, 0.64).x}
              y1={floorPoint(0.46, 0.64).y}
              x2={floorPoint(1.0, 0.64).x}
              y2={floorPoint(1.0, 0.64).y}
              stroke="#FFFDF9"
              strokeWidth="4"
            />

            {/* Dashed Yellow Center Lane Markings on City Avenue */}
            {[0.52, 0.68, 0.84].map((s, idx) => (
              <polygon key={`yl-${idx}`} points={floorRect(s, 0.445, s + 0.09, 0.475)} fill="#FDE047" />
            ))}

            {/* Bold White Pedestrian Zebra Crosswalk */}
            {[0.32, 0.40, 0.48, 0.56].map((t, idx) => (
              <polygon key={`cw-${idx}`} points={floorRect(0.32, t, 0.45, t + 0.045)} fill="#FFFFFF" fillOpacity="0.95" />
            ))}

            {/* 4 CRISP WHITE PAINTED ISOMETRIC PARKING BAYS + WHEEL STOPS! */}
            {[0.30, 0.47, 0.64, 0.81, 0.97].map((s, idx) => (
              <line
                key={`pb-${idx}`}
                x1={floorPoint(s, 0.68).x}
                y1={floorPoint(s, 0.68).y}
                x2={floorPoint(s, 0.97).x}
                y2={floorPoint(s, 0.97).y}
                stroke="#FFFFFF"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
            ))}
            {/* Concrete wheel-stop bumpers inside each parking bay */}
            {[0.385, 0.555, 0.725, 0.89].map((s, idx) => (
              <polygon
                key={`ws-${idx}`}
                points={floorRect(s - 0.045, 0.91, s + 0.045, 0.945)}
                fill="#FDE047"
                stroke={INK}
                strokeWidth="1.5"
              />
            ))}

            {/* Blue-and-White Painted "P" Parking Ground Emblem */}
            <g transform={`translate(${pCenter.x}, ${pCenter.y}) scale(1, 0.46) rotate(-25)`}>
              <rect x="-24" y="-24" width="48" height="48" rx="10" fill="#3B82F6" stroke="#FFFFFF" strokeWidth="4" />
              <text
                x="0"
                y="11"
                textAnchor="middle"
                fill="#FFFFFF"
                fontWeight="900"
                fontSize="32"
                fontFamily="system-ui, sans-serif"
              >
                P
              </text>
            </g>
          </g>

          {/* Crisp outer ground diamond outline */}
          <polygon points="500,304 882,466 500,628 118,466" fill="none" stroke={INK} strokeWidth="3.2" strokeLinejoin="round" />
        </g>

        {renderOverlays(activeSurface, showGrid, id('clip-floor'))}
      </svg>
    );
  }

  // =========================================================================
  // 2. SUNNY PARK & PLAYGROUND FLOATING ISLAND (OPEN SKY, GRASSY EARTH SLAB!)
  // =========================================================================
  if (arch === 'sunny-playground') {
    return (
      <svg viewBox="0 0 1000 700" className="h-full w-full select-none pointer-events-none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <clipPath id={id('clip-floor')}>
            <polygon points="500,304 882,466 500,628 118,466" />
          </clipPath>
          <filter id={id('shadow')} x="-10%" y="-10%" width="120%" height="125%">
            <feDropShadow dx="0" dy="14" stdDeviation="12" floodColor="#15803D" floodOpacity="0.18" />
          </filter>
        </defs>

        <g filter={`url(#${id('shadow')})`}>
          {/* Open bright sky arch behind park (NO bedroom plaster walls!) */}
          <path
            d="M118,240 Q310,48 500,56 Q690,48 882,240 L882,466 L500,304 L118,466 Z"
            fill="#BAE6FD"
            fillOpacity="0.82"
          />
          {/* Smiling sun & fluffy park clouds */}
          <circle cx="500" cy="128" r="34" fill="#FEF08A" stroke="#F59E0B" strokeWidth="3" />
          <g fill="#FFFFFF" opacity="0.92">
            <circle cx="240" cy="150" r="20" />
            <circle cx="268" cy="144" r="25" />
            <circle cx="294" cy="152" r="17" />
            <circle cx="720" cy="152" r="18" />
            <circle cx="748" cy="144" r="24" />
            <circle cx="774" cy="154" r="17" />
          </g>

          {/* Lush Green Bushes & Low White Picket Fence along Back Horizons */}
          {[0.12, 0.3, 0.48, 0.66, 0.84].map((u, idx) => {
            const pL = leftPoint(u, 0.62);
            const pR = rightPoint(u, 0.62);
            return (
              <g key={`hb-${idx}`}>
                <circle cx={pL.x} cy={pL.y} r={idx % 2 === 0 ? 28 : 22} fill={idx % 2 === 0 ? '#4ADE80' : '#86EFAC'} stroke={INK} strokeWidth="2.2" />
                <circle cx={pR.x} cy={pR.y} r={idx % 2 === 0 ? 26 : 22} fill={idx % 2 === 0 ? '#4ADE80' : '#86EFAC'} stroke={INK} strokeWidth="2.2" />
              </g>
            );
          })}
          {/* Low wooden picket fence rails */}
          <polygon points={leftRect(0, 0.74, 1, 0.80)} fill="#FFFDF9" stroke={INK} strokeWidth="2" />
          <polygon points={leftRect(0, 0.89, 1, 0.94)} fill="#FFFDF9" stroke={INK} strokeWidth="2" />
          <polygon points={rightRect(0, 0.74, 1, 0.80)} fill="#FFFDF9" stroke={INK} strokeWidth="2" />
          <polygon points={rightRect(0, 0.89, 1, 0.94)} fill="#FFFDF9" stroke={INK} strokeWidth="2" />
          {[0.05, 0.17, 0.29, 0.41, 0.53, 0.65, 0.77, 0.89].map((u, idx) => (
            <g key={`pf-${idx}`}>
              <polygon points={leftRect(u, 0.64, u + 0.065, 0.99)} fill="#FFFDF9" stroke={INK} strokeWidth="2" />
              <polygon points={rightRect(u, 0.64, u + 0.065, 0.99)} fill="#FFFDF9" stroke={INK} strokeWidth="2" />
            </g>
          ))}

          {/* Floating Earth Soil Slab + Overhanging Green Grass Lip */}
          {renderBaseSlab('#C28D64', '#A26D47', '#4ADE80')}

          {/* PARK GROUND: Mowed Grass + Sand Play Pit + Sparkling Duck Pond + Stepping Stones */}
          <g clipPath={`url(#${id('clip-floor')})`}>
            <polygon points="500,304 882,466 500,628 118,466" fill="#86EFAC" />
            {[0, 0.25, 0.5, 0.75].map((s, idx) => (
              <polygon key={`mg-${idx}`} points={floorRect(s, 0, s + 0.125, 1)} fill="#FFFFFF" fillOpacity="0.18" />
            ))}
            {/* Golden sand play zone */}
            <polygon points={floorRect(0.08, 0.56, 0.48, 0.92)} fill="#FEF08A" stroke="#D97706" strokeWidth="3.2" strokeLinejoin="round" />
            {/* Sparkling sky-blue park pond in right corner */}
            <ellipse
              cx={floorPoint(0.78, 0.24).x}
              cy={floorPoint(0.78, 0.24).y}
              rx="66"
              ry="32"
              fill="#7DD3FC"
              stroke="#38BDF8"
              strokeWidth="4"
            />
            <ellipse cx={floorPoint(0.75, 0.22).x} cy={floorPoint(0.75, 0.22).y} rx="14" ry="7" fill="#4ADE80" stroke={INK} strokeWidth="1.5" />
            {/* Stepping stone gravel trail */}
            {[[0.58, 0.28], [0.60, 0.44], [0.64, 0.60], [0.68, 0.76]].map(([s, t], idx) => {
              const p = floorPoint(s, t);
              return <ellipse key={`st-${idx}`} cx={p.x} cy={p.y} rx="22" ry="10" fill="#FFFBEB" stroke="#D99B66" strokeWidth="2" />;
            })}
          </g>
          <polygon points="500,304 882,466 500,628 118,466" fill="none" stroke={INK} strokeWidth="3.2" strokeLinejoin="round" />
        </g>

        {renderOverlays(activeSurface, showGrid, id('clip-floor'))}
      </svg>
    );
  }

  // =========================================================================
  // 3. TROPICAL SEASIDE BEACH & OCEAN LAGOON ISLAND (NO ROOM WALLS!)
  // =========================================================================
  if (arch === 'beach-cabana') {
    const lagoon = floorPoint(0.76, 0.74);
    return (
      <svg viewBox="0 0 1000 700" className="h-full w-full select-none pointer-events-none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <clipPath id={id('clip-floor')}>
            <polygon points="500,304 882,466 500,628 118,466" />
          </clipPath>
          <filter id={id('shadow')} x="-10%" y="-10%" width="120%" height="125%">
            <feDropShadow dx="0" dy="14" stdDeviation="12" floodColor="#0284C7" floodOpacity="0.2" />
          </filter>
        </defs>

        <g filter={`url(#${id('shadow')})`}>
          {/* Breezy ocean sky horizon */}
          <path
            d="M118,236 Q310,48 500,56 Q690,48 882,236 L882,466 L500,304 L118,466 Z"
            fill="#CCFBF1"
            fillOpacity="0.82"
          />
          <circle cx="710" cy="138" r="30" fill="#FEF08A" stroke="#F59E0B" strokeWidth="2.8" />
          {/* Wooden beach pier rope railing along back edges */}
          {[0.08, 0.28, 0.48, 0.68, 0.88].map((u, idx) => (
            <g key={`bp-${idx}`}>
              <polygon points={leftRect(u, 0.66, u + 0.045, 0.99)} fill="#D99B66" stroke={INK} strokeWidth="2" />
              <polygon points={rightRect(u, 0.66, u + 0.045, 0.99)} fill="#D99B66" stroke={INK} strokeWidth="2" />
            </g>
          ))}
          <polygon points={leftRect(0, 0.72, 1, 0.78)} fill="#F5CCA0" stroke={INK} strokeWidth="2" />
          <polygon points={rightRect(0, 0.72, 1, 0.78)} fill="#F5CCA0" stroke={INK} strokeWidth="2" />

          {/* Glowing Aqua Ocean Wave Slab Base */}
          {renderBaseSlab('#38BDF8', '#0EA5E9', '#BAE6FD')}

          {/* Sandy Beach + Wooden Boardwalk Pier + Shimmering Turquoise Lagoon */}
          <g clipPath={`url(#${id('clip-floor')})`}>
            <polygon points="500,304 882,466 500,628 118,466" fill="#FEF3C7" />
            {/* Wooden boardwalk deck strip along left side */}
            <polygon points={floorRect(0, 0, 0.30, 1)} fill="#F5CCA0" stroke={INK} strokeWidth="2.4" />
            {[0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9].map((t, idx) => (
              <line key={`bw-${idx}`} x1={floorPoint(0, t).x} y1={floorPoint(0, t).y} x2={floorPoint(0.30, t).x} y2={floorPoint(0.30, t).y} stroke={INK} strokeOpacity="0.22" strokeWidth="1.6" />
            ))}
            {/* Sparkling turquoise tide lagoon in front-right */}
            <ellipse cx={lagoon.x} cy={lagoon.y} rx="128" ry="62" fill="#E0F2FE" />
            <ellipse cx={lagoon.x + 12} cy={lagoon.y + 8} rx="112" ry="52" fill="#38BDF8" />
            <path d={`M${lagoon.x - 40},${lagoon.y} Q${lagoon.x},${lagoon.y - 12} ${lagoon.x + 40},${lagoon.y}`} fill="none" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" opacity="0.8" />
          </g>
          <polygon points="500,304 882,466 500,628 118,466" fill="none" stroke={INK} strokeWidth="3.2" strokeLinejoin="round" />
        </g>

        {renderOverlays(activeSurface, showGrid, id('clip-floor'))}
      </svg>
    );
  }

  // =========================================================================
  // 4. STARRY WINTER SNOW VILLAGE & PINE FOREST CLEARING (NO ROOM BOX!)
  // =========================================================================
  if (arch === 'frost-cabin') {
    return (
      <svg viewBox="0 0 1000 700" className="h-full w-full select-none pointer-events-none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <clipPath id={id('clip-floor')}>
            <polygon points="500,304 882,466 500,628 118,466" />
          </clipPath>
          <filter id={id('shadow')} x="-10%" y="-10%" width="120%" height="125%">
            <feDropShadow dx="0" dy="14" stdDeviation="12" floodColor="#1E3A8A" floodOpacity="0.22" />
          </filter>
        </defs>

        <g filter={`url(#${id('shadow')})`}>
          {/* Starry winter twilight sky dome */}
          <path
            d="M118,236 Q310,42 500,52 Q690,42 882,236 L882,466 L500,304 L118,466 Z"
            fill="#C7D2FE"
            fillOpacity="0.86"
          />
          {/* Twinkling aurora ribbon */}
          <path d="M220,168 Q380,82 520,126 T800,156" fill="none" stroke="#6EE7B7" strokeWidth="18" strokeOpacity="0.32" strokeLinecap="round" />
          {/* Snow-dusted pine tree silhouettes along back forest edge */}
          {[0.16, 0.36, 0.58, 0.80].map((u, idx) => {
            const pL = leftPoint(u, 0.86);
            const pR = rightPoint(u, 0.86);
            return (
              <g key={`pine-${idx}`}>
                <polygon points={`${pL.x},${pL.y - 88} ${pL.x - 26},${pL.y} ${pL.x + 26},${pL.y}`} fill="#34D399" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
                <polygon points={`${pL.x},${pL.y - 88} ${pL.x - 13},${pL.y - 46} ${pL.x + 13},${pL.y - 46}`} fill="#FFFFFF" />
                <polygon points={`${pR.x},${pR.y - 84} ${pR.x - 26},${pR.y} ${pR.x + 26},${pR.y}`} fill="#10B981" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
                <polygon points={`${pR.x},${pR.y - 84} ${pR.x - 13},${pR.y - 44} ${pR.x + 13},${pR.y - 44}`} fill="#FFFFFF" />
              </g>
            );
          })}

          {/* Frosted Glacier Rock & Snowdrift Slab */}
          {renderBaseSlab('#93C5FD', '#60A5FA', '#FFFFFF')}

          {/* Snowy Village Ground + Frozen Skating Pond + Warm Timber Deck */}
          <g clipPath={`url(#${id('clip-floor')})`}>
            <polygon points="500,304 882,466 500,628 118,466" fill="#F8FAFC" />
            <polygon points={floorRect(0.06, 0.06, 0.44, 0.56)} fill="#F5CCA0" stroke={INK} strokeWidth="2.4" />
            {/* Frozen ice skating pond */}
            <ellipse
              cx={floorPoint(0.72, 0.68).x}
              cy={floorPoint(0.72, 0.68).y}
              rx="82"
              ry="38"
              fill="#BAE6FD"
              stroke="#7DD3FC"
              strokeWidth="4"
            />
          </g>
          <polygon points="500,304 882,466 500,628 118,466" fill="none" stroke={INK} strokeWidth="3.2" strokeLinejoin="round" />
        </g>

        {renderOverlays(activeSurface, showGrid, id('clip-floor'))}
      </svg>
    );
  }

  // =========================================================================
  // 5. JAPANESE ZEN TEA VERANDA & KOI POND GARDEN (OPEN AIR!)
  // =========================================================================
  if (arch === 'zen-garden') {
    const koi = floorPoint(0.76, 0.72);
    return (
      <svg viewBox="0 0 1000 700" className="h-full w-full select-none pointer-events-none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <clipPath id={id('clip-floor')}>
            <polygon points="500,304 882,466 500,628 118,466" />
          </clipPath>
          <filter id={id('shadow')} x="-10%" y="-10%" width="120%" height="125%">
            <feDropShadow dx="0" dy="14" stdDeviation="12" floodColor="#5C4346" floodOpacity="0.18" />
          </filter>
        </defs>

        <g filter={`url(#${id('shadow')})`}>
          {/* Warm golden-hour garden sky */}
          <path
            d="M118,236 Q310,48 500,56 Q690,48 882,236 L882,466 L500,304 L118,466 Z"
            fill="#FEF3C7"
            fillOpacity="0.82"
          />
          {/* Traditional Bamboo Garden Fence + Shoji Tea Pavilion along back */}
          <polygon points={leftRect(0, 0.42, 1, 1)} fill="#FDE68A" stroke={INK} strokeWidth="2.6" />
          {[0.12, 0.24, 0.36, 0.48, 0.6, 0.72, 0.84].map((u, idx) => (
            <line key={`bf-${idx}`} x1={leftPoint(u, 0.42).x} y1={leftPoint(u, 0.42).y} x2={leftPoint(u, 1).x} y2={leftPoint(u, 1).y} stroke="#B45309" strokeOpacity="0.35" strokeWidth="2.2" />
          ))}
          <polygon points={rightRect(0, 0.42, 1, 1)} fill="#FEF9C3" stroke={INK} strokeWidth="2.6" />
          {/* Shoji lattice screen on right pavilion */}
          <polygon points={rightRect(0.48, 0.16, 0.88, 0.88)} fill="#FFFDF9" stroke="#7C4A2D" strokeWidth="5" />
          {[0.61, 0.75].map((u, idx) => (
            <line key={`sv-${idx}`} x1={rightPoint(u, 0.16).x} y1={rightPoint(u, 0.16).y} x2={rightPoint(u, 0.88).x} y2={rightPoint(u, 0.88).y} stroke="#7C4A2D" strokeWidth="2.4" />
          ))}
          {/* Curved clay tiled eaves above shoji */}
          <polygon points={rightRect(0.44, 0.06, 0.92, 0.18)} fill="#92400E" stroke={INK} strokeWidth="2.6" />

          {/* Mossy Stone & Cedar Slab */}
          {renderBaseSlab('#A87B51', '#7C5333', '#A3E635')}

          {/* Zen Gravel + Cedar Engawa Veranda + Koi Pond */}
          <g clipPath={`url(#${id('clip-floor')})`}>
            <polygon points="500,304 882,466 500,628 118,466" fill="#D9F99D" />
            {/* Raked sand center courtyard */}
            <polygon points={floorRect(0.18, 0.18, 0.78, 0.78)} fill="#FEF3C7" stroke="#D4A373" strokeWidth="2.5" />
            {/* Cedar wooden engawa porch along right pavilion */}
            <polygon points={floorRect(0, 0, 1, 0.22)} fill="#D99B66" stroke={INK} strokeWidth="2.4" />
            {/* Turquoise Koi Pond */}
            <ellipse cx={koi.x} cy={koi.y} rx="88" ry="42" fill="#38BDF8" stroke="#94A3B8" strokeWidth="5" />
            <ellipse cx={koi.x - 16} cy={koi.y - 4} rx="11" ry="4.5" fill="#FB923C" />
            <ellipse cx={koi.x + 18} cy={koi.y + 8} rx="12" ry="6" fill="#4ADE80" stroke={INK} strokeWidth="1.4" />
          </g>
          <polygon points="500,304 882,466 500,628 118,466" fill="none" stroke={INK} strokeWidth="3.2" strokeLinejoin="round" />
        </g>

        {renderOverlays(activeSurface, showGrid, id('clip-floor'))}
      </svg>
    );
  }

  // =========================================================================
  // 6. ROYAL CASTLE GRAND PLAZA & OPEN COURTYARD TERRACE
  // =========================================================================
  return (
    <svg viewBox="0 0 1000 700" className="h-full w-full select-none pointer-events-none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <clipPath id={id('clip-floor')}>
          <polygon points="500,304 882,466 500,628 118,466" />
        </clipPath>
        <filter id={id('shadow')} x="-10%" y="-10%" width="120%" height="125%">
          <feDropShadow dx="0" dy="14" stdDeviation="12" floodColor="#6B21A8" floodOpacity="0.18" />
        </filter>
      </defs>

      <g filter={`url(#${id('shadow')})`}>
        {/* Magical lavender sky dome */}
        <path
          d="M118,232 Q310,40 500,48 Q690,40 882,232 L882,466 L500,304 L118,466 Z"
          fill="#EDE9FE"
          fillOpacity="0.86"
        />
        {/* Castle Stone Battlements along back edges */}
        <polygon points={leftRect(0, 0.24, 1, 1)} fill="#F5F3FF" stroke={INK} strokeWidth="2.8" />
        <polygon points={rightRect(0, 0.24, 1, 1)} fill="#EDE9FE" stroke={INK} strokeWidth="2.8" />
        {/* Crenellations along castle wall tops */}
        {[0.04, 0.22, 0.40, 0.58, 0.76].map((u, idx) => (
          <g key={`cr-${idx}`}>
            <polygon points={leftRect(u, 0.14, u + 0.12, 0.26)} fill="#FFFDF9" stroke={INK} strokeWidth="2.4" />
            <polygon points={rightRect(u, 0.14, u + 0.12, 0.26)} fill="#FFFDF9" stroke={INK} strokeWidth="2.4" />
          </g>
        ))}
        {/* Royal Gothic Arch on right parapet */}
        <polygon points={rightRect(0.50, 0.30, 0.86, 0.72)} fill="#E0E7FF" stroke="#F59E0B" strokeWidth="4.5" />

        {/* Carved Royal Stone Terrace Slab */}
        {renderBaseSlab('#DDD6FE', '#C4B5FD', '#FEF08A')}

        {/* Checkered Marble Courtyard + Royal Red Carpet Runner */}
        <g clipPath={`url(#${id('clip-floor')})`}>
          <polygon points="500,304 882,466 500,628 118,466" fill="#FFFDF9" />
          {[0, 1, 2, 3, 4, 5].map((s) =>
            [0, 1, 2, 3, 4, 5].map((t) =>
              (s + t) % 2 === 0 ? (
                <polygon
                  key={`rc-${s}-${t}`}
                  points={floorRect(s / 6, t / 6, (s + 1) / 6, (t + 1) / 6)}
                  fill="#EDE9FE"
                />
              ) : null
            )
          )}
          {/* Royal plush carpet walkway */}
          <polygon points={floorRect(0.40, 0.16, 0.62, 0.94)} fill="#F472B6" stroke="#FDE047" strokeWidth="3.5" />
        </g>
        <polygon points="500,304 882,466 500,628 118,466" fill="none" stroke={INK} strokeWidth="3.2" strokeLinejoin="round" />
      </g>

      {renderOverlays(activeSurface, showGrid, id('clip-floor'))}
    </svg>
  );
};

function renderOverlays(
  activeSurface: RoomSurface | null | undefined,
  showGrid: boolean,
  floorClipId: string
) {
  return (
    <>
      {activeSurface === 'left-wall' && (
        <polygon
          points="118,224 500,62 500,304 118,466"
          fill="#FFFFFF"
          fillOpacity="0.16"
          stroke="#FDE047"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
      )}
      {activeSurface === 'right-wall' && (
        <polygon
          points="500,62 882,224 882,466 500,304"
          fill="#FFFFFF"
          fillOpacity="0.16"
          stroke="#FDE047"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
      )}
      {activeSurface === 'floor' && (
        <polygon
          points="500,304 882,466 500,628 118,466"
          fill="#FFFFFF"
          fillOpacity="0.16"
          stroke="#FDE047"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
      )}
      {showGrid && (
        <g clipPath={`url(#${floorClipId})`} opacity="0.45">
          {Array.from({ length: 11 }).map((_, idx) => {
            const k = (idx + 1) / 12;
            const a1 = floorPoint(k, 0);
            const b1 = floorPoint(k, 1);
            const a2 = floorPoint(0, k);
            const b2 = floorPoint(1, k);
            return (
              <React.Fragment key={idx}>
                <line x1={a1.x} y1={a1.y} x2={b1.x} y2={b1.y} stroke={INK} strokeWidth="1.2" strokeDasharray="5 5" />
                <line x1={a2.x} y1={a2.y} x2={b2.x} y2={b2.y} stroke={INK} strokeWidth="1.2" strokeDasharray="5 5" />
              </React.Fragment>
            );
          })}
        </g>
      )}
    </>
  );
}

// Keep unused export reference tidy for any wall skew labels
export const OPEN_AIR_WALL_SKEW = WALL_SKEW_DEG;
