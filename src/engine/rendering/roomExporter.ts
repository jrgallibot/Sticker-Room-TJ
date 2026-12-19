import type { RoomData, StickerDefinition } from '@/types';
import { ROOM_VIEW, resolveSurface, surfaceSkewDeg } from '@/engine/room/roomSpace';

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

/**
 * Renders the active room SVG backdrop element + all RoomObjects to an offscreen
 * HiDPI canvas and returns a compressed PNG or JPEG data URL.
 */
export async function exportRoomToImage(
  room: RoomData,
  backdropSvgElement: SVGSVGElement | null,
  stickersById: Record<string, StickerDefinition>,
  options: { format: 'png' | 'jpeg'; quality?: number; scale?: number } = { format: 'png' }
): Promise<string> {
  const width = ROOM_VIEW.width;
  const height = ROOM_VIEW.height;
  const scale = options.scale ?? 2;

  const canvas = document.createElement('canvas');
  canvas.width = width * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');

  ctx.scale(scale, scale);
  ctx.translate(-ROOM_VIEW.x, -ROOM_VIEW.y);

  // Fill soft cream base (especially important for JPEG)
  ctx.fillStyle = '#FFFBF4';
  ctx.fillRect(ROOM_VIEW.x, ROOM_VIEW.y, ROOM_VIEW.width, ROOM_VIEW.height);

  // 1. Render isometric room SVG backdrop in the full 1000×700 space, then crop to the walls
  if (backdropSvgElement) {
    const serializer = new XMLSerializer();
    const svgString = serializer.serializeToString(backdropSvgElement);
    const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    try {
      const bgImg = await loadImage(url);
      ctx.drawImage(bgImg, 0, 0, 1000, 700);
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  // 2. Render stickers sorted by zIndex
  const sorted = [...room.objects]
    .filter((o) => !o.hidden)
    .sort((a, b) => a.zIndex - b.zIndex);

  for (const obj of sorted) {
    const def = stickersById[obj.stickerId];
    if (!def) continue;
    const src =
      def.assetUrl ||
      (def.svgContent
        ? `data:image/svg+xml;charset=utf-8,${encodeURIComponent(def.svgContent)}`
        : null);
    if (!src) continue;

    try {
      const img = await loadImage(src);
      ctx.save();
      ctx.globalAlpha = obj.opacity;
      ctx.translate(obj.x, obj.y);
      const skew = surfaceSkewDeg(resolveSurface({ x: obj.x, y: obj.y, surface: obj.surface }));
      if (skew !== 0) {
        ctx.transform(1, Math.tan((skew * Math.PI) / 180), 0, 1, 0, 0);
      }
      ctx.rotate((obj.rotation * Math.PI) / 180);
      ctx.scale(obj.scaleX, obj.scaleY);
      // Soft die-cut shadow
      ctx.shadowColor = 'rgba(59, 35, 84, 0.22)';
      ctx.shadowBlur = 8;
      ctx.shadowOffsetY = 4;
      ctx.drawImage(img, -obj.width / 2, -obj.height / 2, obj.width, obj.height);
      ctx.restore();
    } catch {
      // Skip unreadable asset gracefully
    }
  }

  // Subtle corner watermark
  ctx.save();
  ctx.font = 'bold 16px Fredoka, Nunito, sans-serif';
  ctx.fillStyle = 'rgba(91, 66, 94, 0.55)';
  ctx.textAlign = 'right';
  ctx.fillText('TJ Sticktopia ✨', ROOM_VIEW.x + width - 22, ROOM_VIEW.y + height - 18);
  ctx.restore();

  const mime = options.format === 'jpeg' ? 'image/jpeg' : 'image/png';
  return canvas.toDataURL(mime, options.quality ?? 0.92);
}

export function downloadDataUrl(dataUrl: string, filename: string) {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
