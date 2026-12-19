import type { LevelStickerTarget, RoomSurface } from '@/types';

/**
 * Shared room geometry for the isometric sticker room.
 *
 * The backdrop polygons in IsometricRoomBackdrop use these exact same corners.
 * Stickers are stored in the full 1000×700 room space, then framed into
 * ROOM_VIEW so the isometric room shell fills the stage cleanly.
 *
 * Left wall:  (118,224) (500,62)  (500,304) (118,466)  [u: 0→1 left-to-corner, v: 0→1 top-to-baseboard]
 * Right wall: (500,62)  (882,224) (882,466) (500,304)  [u: 0→1 corner-to-right, v: 0→1 top-to-baseboard]
 * Floor:      (500,304) (882,466) (500,628) (118,466)  [s: 0→1 along right wall, t: 0→1 along left wall]
 */

export type { RoomSurface };

export interface RoomPoint {
  x: number;
  y: number;
}

/** Tight window around the room shell so the cutaway walls & floor fill the stage BIG and crisp. */
export const ROOM_VIEW = { x: 92, y: 34, width: 816, height: 626 } as const;

export const ROOM_ASPECT = ROOM_VIEW.width / ROOM_VIEW.height;

/** Exact wall slope from the isometric parallelogram edges: dy/dx = 162/382 ≈ 22.9813°. */
export const WALL_SKEW_DEG = (Math.atan(162 / 382) * 180) / Math.PI;

/** Horizontal foreshortening cos(WALL_SKEW_DEG) for true isometric wall proportion. */
export const WALL_FORESHORTEN_X = 382 / Math.hypot(382, 162);

export const WALL_POLYGONS = {
  'left-wall': {
    svgPoints: '118,224 500,62 500,304 118,466',
    cssClipPath: 'polygon(11.8% 32%, 50% 8.86%, 50% 43.43%, 11.8% 66.57%)',
  },
  'right-wall': {
    svgPoints: '500,62 882,224 882,466 500,304',
    cssClipPath: 'polygon(50% 8.86%, 88.2% 32%, 88.2% 66.57%, 50% 43.43%)',
  },
  floor: {
    svgPoints: '500,304 882,466 500,628 118,466',
    cssClipPath: 'polygon(50% 43.43%, 88.2% 66.57%, 50% 89.71%, 11.8% 66.57%)',
  },
} as const;

const INSET = 0.05;

export function fitRoomStage(availW: number, availH: number): { width: number; height: number } {
  const w = Math.max(220, Math.min(Math.max(0, availW), Math.max(0, availH) * ROOM_ASPECT));
  return { width: Math.floor(w), height: Math.max(1, Math.floor(w / ROOM_ASPECT)) };
}

/** Pixel size of the full 1000×700 room when ROOM_VIEW fills `visibleWidth`. */
export function roomStagePixels(visibleWidth: number) {
  const scale = visibleWidth / ROOM_VIEW.width;
  return {
    fullWidth: scale * 1000,
    fullHeight: scale * 700,
    offsetX: -ROOM_VIEW.x * scale,
    offsetY: -ROOM_VIEW.y * scale,
  };
}

export function surfaceSkewDeg(surface: RoomSurface | 'ceiling'): number {
  if (surface === 'left-wall') return -WALL_SKEW_DEG;
  if (surface === 'right-wall') return WALL_SKEW_DEG;
  return 0;
}

export function surfaceLabel(surface: RoomSurface | 'ceiling'): string {
  if (surface === 'left-wall') return 'Left wall';
  if (surface === 'right-wall') return 'Right wall';
  if (surface === 'ceiling') return 'Upper corner';
  return 'Floor';
}

function clampRange(value: number, min: number, max: number): number {
  if (min > max) return (min + max) / 2;
  return Math.min(max, Math.max(min, value));
}

function clampInset(value: number): number {
  return Math.min(1 - INSET, Math.max(INSET, value));
}

function snapParam(value: number, enabled: boolean): number {
  if (!enabled) return value;
  const step = 1 / 12;
  return Math.round(value / step) * step;
}

function inUnit(value: number): boolean {
  return value >= -0.001 && value <= 1.001;
}

function margin(a: number, b: number): number {
  return Math.min(a, b, 1 - a, 1 - b);
}

export function leftUV(x: number, y: number) {
  const u = (x - 118) / 382;
  const v = (y - (224 - 162 * u)) / 242;
  return { a: u, b: v };
}

export function leftPoint(u: number, v: number): RoomPoint {
  return { x: 118 + u * 382, y: 224 - u * 162 + v * 242 };
}

export function rightUV(x: number, y: number) {
  const u = (x - 500) / 382;
  const v = (y - (62 + 162 * u)) / 242;
  return { a: u, b: v };
}

export function rightPoint(u: number, v: number): RoomPoint {
  return { x: 500 + u * 382, y: 62 + u * 162 + v * 242 };
}

export function floorUV(x: number, y: number) {
  const sum = (y - 304) / 162;
  const diff = (x - 500) / 382;
  return { a: (sum + diff) / 2, b: (sum - diff) / 2 };
}

export function floorPoint(s: number, t: number): RoomPoint {
  return { x: 500 + 382 * (s - t), y: 304 + 162 * (s + t) };
}

/** Exact parametric coordinate on either isometric wall (u: 0..1 horizontal, v: 0..1 top-to-bottom). */
export function wallPoint(wall: 'left-wall' | 'right-wall', u: number, v: number): RoomPoint {
  const pt = wall === 'left-wall' ? leftPoint(u, v) : rightPoint(u, v);
  return { x: Math.round(pt.x), y: Math.round(pt.y) };
}

interface SurfaceSample {
  surface: RoomSurface;
  a: number;
  b: number;
  toPoint: (a: number, b: number) => RoomPoint;
}

function samplesAt(x: number, y: number): SurfaceSample[] {
  const left = leftUV(x, y);
  const right = rightUV(x, y);
  const floor = floorUV(x, y);
  return [
    { surface: 'left-wall', a: left.a, b: left.b, toPoint: leftPoint },
    { surface: 'right-wall', a: right.a, b: right.b, toPoint: rightPoint },
    { surface: 'floor', a: floor.a, b: floor.b, toPoint: floorPoint },
  ];
}

function pickInside(samples: SurfaceSample[]): SurfaceSample | null {
  const inside = samples.filter((sample) => inUnit(sample.a) && inUnit(sample.b));
  if (inside.length === 0) return null;
  return inside.sort((a, b) => margin(b.a, b.b) - margin(a.a, a.b))[0];
}

/** Which plane a room point belongs to. Points outside the room use the nearest plane. */
export function surfaceAt(x: number, y: number): RoomSurface {
  const samples = samplesAt(x, y);
  const inside = pickInside(samples);
  if (inside) return inside.surface;

  let best = samples[0];
  let bestDist = Number.POSITIVE_INFINITY;
  for (const sample of samples) {
    const point = sample.toPoint(
      Math.min(1, Math.max(0, sample.a)),
      Math.min(1, Math.max(0, sample.b))
    );
    const dist = (point.x - x) ** 2 + (point.y - y) ** 2;
    if (dist < bestDist) {
      best = sample;
      bestDist = dist;
    }
  }
  return best.surface;
}

/** Checks whether a room point lies strictly inside the requested isometric surface. */
export function isPointOnSurface(x: number, y: number, surface: RoomSurface): boolean {
  const uv = surface === 'left-wall' ? leftUV(x, y) : surface === 'right-wall' ? rightUV(x, y) : floorUV(x, y);
  return inUnit(uv.a) && inUnit(uv.b);
}

/** Resolves the authoritative rendering plane, respecting explicit zone/surface metadata. */
export function resolveSurface(frame: {
  x: number;
  y: number;
  zone?: LevelStickerTarget['zone'];
  surface?: RoomSurface | 'ceiling';
}): RoomSurface | 'ceiling' {
  if (frame.surface) return frame.surface;
  if (frame.zone) {
    if (frame.zone === 'left-wall' || frame.zone === 'right-wall') return frame.zone;
    if (frame.zone === 'ceiling') return 'ceiling';
    return 'floor';
  }
  return surfaceAt(frame.x, frame.y);
}

/**
 * Pull a pointer onto the wall or floor under it.
 * Centers stay inset so the sticker body sits on the surface, not in the margin.
 */
export function placeOnSurface(x: number, y: number, snap = false): RoomPoint & { surface: RoomSurface } {
  const samples = samplesAt(x, y);
  let chosen = pickInside(samples);

  if (!chosen) {
    let bestDist = Number.POSITIVE_INFINITY;
    for (const sample of samples) {
      const point = sample.toPoint(
        Math.min(1, Math.max(0, sample.a)),
        Math.min(1, Math.max(0, sample.b))
      );
      const dist = (point.x - x) ** 2 + (point.y - y) ** 2;
      if (dist < bestDist) {
        chosen = sample;
        bestDist = dist;
      }
    }
  }

  const sample = chosen ?? samples[2];
  const a = clampInset(snapParam(sample.a, snap));
  const b = clampInset(snapParam(sample.b, snap));
  return { ...sample.toPoint(a, b), surface: sample.surface };
}

/**
 * Bounds-aware surface placement: guarantees all four corners of a wall-mounted sticker
 * remain cleanly inside its isometric wall (above baseboard, inside corner seam & top rim),
 * and keeps floor stickers solidly inside the room floor diamond.
 */
export function clampStickerToSurface(
  x: number,
  y: number,
  width: number,
  height: number,
  preferredSurface?: RoomSurface | 'ceiling',
  snap = false
): RoomPoint & { surface: RoomSurface } {
  const targetSurface: RoomSurface =
    preferredSurface && preferredSurface !== 'ceiling' ? preferredSurface : surfaceAt(x, y);

  if (targetSurface === 'left-wall' || targetSurface === 'right-wall') {
    const uv = targetSurface === 'left-wall' ? leftUV(x, y) : rightUV(x, y);
    const halfU = Math.min(0.42, (width * 0.5) / 382);
    const halfV = Math.min(0.42, (height * 0.5) / 242);
    const u = clampRange(snapParam(uv.a, snap), halfU + 0.03, 1 - halfU - 0.03);
    const v = clampRange(snapParam(uv.b, snap), halfV + 0.04, 1 - halfV - 0.07);
    const pt = targetSurface === 'left-wall' ? leftPoint(u, v) : rightPoint(u, v);
    return { x: Math.round(pt.x), y: Math.round(pt.y), surface: targetSurface };
  }

  const fuv = floorUV(x, y);
  const s = clampRange(snapParam(fuv.a, snap), 0.09, 0.91);
  const t = clampRange(snapParam(fuv.b, snap), 0.09, 0.91);
  const pt = floorPoint(s, t);
  return { x: Math.round(pt.x), y: Math.round(pt.y), surface: 'floor' };
}

export function stickerFrameStyle(frame: {
  x: number;
  y: number;
  width: number;
  height: number;
  rotation?: number;
  scaleX?: number;
  scaleY?: number;
  zone?: LevelStickerTarget['zone'];
  surface?: RoomSurface | 'ceiling';
}): {
  left: string;
  top: string;
  width: string;
  height: string;
  transform: string;
  transformOrigin: string;
} {
  const surface = resolveSurface(frame);
  const skew = surfaceSkewDeg(surface);
  const parts = ['translate(-50%, -50%)'];
  if (skew !== 0) parts.push(`skewY(${skew}deg)`);
  parts.push(`rotate(${frame.rotation ?? 0}deg)`);
  if (frame.scaleX != null || frame.scaleY != null) {
    parts.push(`scale(${frame.scaleX ?? 1}, ${frame.scaleY ?? 1})`);
  }

  return {
    left: `${(frame.x / 1000) * 100}%`,
    top: `${(frame.y / 700) * 100}%`,
    width: `${(frame.width / 1000) * 100}%`,
    height: `${(frame.height / 700) * 100}%`,
    transform: parts.join(' '),
    transformOrigin: 'center',
  };
}
