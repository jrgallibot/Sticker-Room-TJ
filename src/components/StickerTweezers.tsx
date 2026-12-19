import React from 'react';

interface StickerTweezersProps {
  /** Slightly tighter grip and bright shimmer when hovering the matching sweet spot */
  nearMatch?: boolean;
  className?: string;
}

/**
 * Kawaii pastel-blue sticker tweezers inspired by My Sticker Room.
 * Anchored at the tip (top-left of SVG) so it naturally grips the bottom-right edge of a dragged sticker.
 */
export const StickerTweezers: React.FC<StickerTweezersProps> = ({
  nearMatch = false,
  className = '',
}) => {
  return (
    <svg
      viewBox="0 0 140 110"
      className={`pointer-events-none select-none ${className}`}
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="tweezer-body" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={nearMatch ? '#93C5FD' : '#7DD3FC'} />
          <stop offset="60%" stopColor={nearMatch ? '#60A5FA' : '#63B3ED'} />
          <stop offset="100%" stopColor="#3B82F6" />
        </linearGradient>
        <filter id="tweezer-shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="6" stdDeviation="4" floodColor="#3B2354" floodOpacity="0.24" />
        </filter>
      </defs>

      <g filter="url(#tweezer-shadow)" stroke="#4A354E" strokeWidth="3.5" strokeLinejoin="round" strokeLinecap="round">
        {/* Lower prong */}
        <path
          d={
            nearMatch
              ? 'M8,16 Q22,12 44,24 L128,84 Q134,89 129,96 Q123,102 115,96 L38,34 Q20,22 6,20 Z'
              : 'M6,22 Q22,18 44,28 L128,86 Q134,91 129,98 Q123,104 115,98 L36,38 Q18,28 5,26 Z'
          }
          fill="#60A5FA"
        />
        {/* Upper prong (main glossy pastel-blue arm) */}
        <path
          d="M10,12 Q28,6 50,20 L132,78 Q138,83 132,91 Q126,98 118,92 L42,29 Q24,16 8,16 Z"
          fill="url(#tweezer-body)"
        />
        {/* Soft glossy highlight along upper ridge */}
        <path
          d="M26,15 Q40,18 54,28 L118,76"
          fill="none"
          stroke="#E0F2FE"
          strokeWidth="3"
          strokeLinecap="round"
          opacity="0.85"
        />
      </g>
    </svg>
  );
};
