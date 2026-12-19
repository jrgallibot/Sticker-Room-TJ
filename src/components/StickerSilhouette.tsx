import React, { useMemo } from 'react';
import type { StickerDefinition } from '@/types';

export type SilhouetteVariant =
  | 'room-active'
  | 'room-ghost'
  | 'room-outline'
  | 'room-hint'
  | 'tray-peeled';

interface StickerSilhouetteProps {
  sticker: StickerDefinition;
  variant: SilhouetteVariant;
  className?: string;
}

/**
 * Renders an exact shape-matched silhouette of any sticker (SVG or raster image).
 * Used for:
 * - Accurate wall/floor placement shadows in Level Play (matching My Sticker Room)
 * - Peeled sticker paper imprints in the bottom tray while dragging
 */
export const StickerSilhouette: React.FC<StickerSilhouetteProps> = ({
  sticker,
  variant,
  className = '',
}) => {
  const svgDataUri = useMemo(() => {
    if (!sticker.svgContent) return null;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(sticker.svgContent)}`;
  }, [sticker.svgContent]);

  const src = sticker.assetUrl || svgDataUri || '';
  if (!src) return null;

  const filterByVariant: Record<SilhouetteVariant, string> = {
    'room-active':
      'brightness(0) saturate(100%) invert(18%) sepia(24%) saturate(850%) hue-rotate(248deg) brightness(92%) contrast(95%) drop-shadow(0 0 2px rgba(255,255,255,0.7))',
    'room-ghost':
      'brightness(0) saturate(100%) invert(24%) sepia(18%) saturate(650%) hue-rotate(250deg) brightness(95%) contrast(90%)',
    'room-outline':
      'brightness(0) saturate(100%) invert(26%) sepia(22%) saturate(620%) hue-rotate(250deg) drop-shadow(0 0 1.5px #ffffff) drop-shadow(0 0 2px #5B425E)',
    'room-hint':
      'brightness(0) saturate(100%) invert(78%) sepia(68%) saturate(850%) hue-rotate(355deg) brightness(102%) contrast(102%) drop-shadow(0 0 6px rgba(253,224,71,0.95))',
    'tray-peeled':
      'brightness(0) saturate(100%) invert(64%) sepia(36%) saturate(420%) hue-rotate(348deg) brightness(92%) contrast(92%)',
  };

  const opacityByVariant: Record<SilhouetteVariant, number> = {
    'room-active': 0.34,
    'room-ghost': 0.16,
    'room-outline': 0.19,
    'room-hint': 0.62,
    'tray-peeled': 0.42,
  };

  return (
    <div
      className={`pointer-events-none inline-flex h-full w-full items-center justify-center select-none ${className}`}
      style={{ opacity: opacityByVariant[variant] }}
      aria-hidden="true"
    >
      <img
        src={src}
        alt=""
        draggable={false}
        className="h-full w-full object-contain pointer-events-none select-none"
        style={{ filter: filterByVariant[variant] }}
      />
    </div>
  );
};
