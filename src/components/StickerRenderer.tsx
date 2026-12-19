import React, { useMemo } from 'react';
import type { LivingAnimationType, StickerDefinition } from '@/types';

interface StickerRendererProps {
  sticker: StickerDefinition;
  animation?: LivingAnimationType;
  livingEnabled?: boolean;
  className?: string;
  size?: number;
  dieCut?: boolean;
  /** Tighter contact shadow so wall-mounted stickers sit completely flat on the wallpaper */
  flatOnWall?: boolean;
}

export const StickerRenderer: React.FC<StickerRendererProps> = ({
  sticker,
  animation = 'none',
  livingEnabled = false,
  className = '',
  size,
  dieCut = true,
  flatOnWall = false,
}) => {
  const animClass =
    livingEnabled && animation && animation !== 'none' ? `anim-${animation}` : '';

  const svgDataUri = useMemo(() => {
    if (!sticker.svgContent) return null;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(sticker.svgContent)}`;
  }, [sticker.svgContent]);

  const src = sticker.assetUrl || svgDataUri || '';
  const dieCutClass = !dieCut ? '' : flatOnWall ? 'sticker-diecut-wall' : 'sticker-diecut';

  return (
    <div
      className={`inline-flex items-center justify-center select-none ${animClass} ${dieCutClass} ${className}`}
      style={size ? { width: size, height: size } : { width: '100%', height: '100%' }}
    >
      {src ? (
        <img
          src={src}
          alt={sticker.name}
          draggable={false}
          loading="lazy"
          className="h-full w-full object-contain pointer-events-none select-none"
        />
      ) : null}
    </div>
  );
};
