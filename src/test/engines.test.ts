import { describe, expect, it } from 'vitest';
import { BUILTIN_STICKERS_BY_ID } from '@/assets/stickers';
import { FUSION_STICKERS } from '@/assets/stickers/fusionStickers';
import { evaluateFusion } from '@/engine/fusion/fusionEngine';
import {
  createHistoryState,
  pushHistory,
  redoHistory,
  undoHistory,
} from '@/engine/history/historyManager';
import {
  angleBetweenDeg,
  clientToRoomCoords,
  distanceBetween,
  snapValue,
} from '@/engine/gestures/gestureMath';
import { generateDailyChallenges } from '@/engine/challenges/challengeEngine';
import {
  clampStickerToSurface,
  leftUV,
  placeOnSurface,
  stickerFrameStyle,
  surfaceAt,
} from '@/engine/room/roomSpace';
import type { RoomObject } from '@/types';

describe('Sticker Fusion Rules Engine', () => {
  const allFusionIds = FUSION_STICKERS.map((f) => f.id);

  it('matches exact recipes in either order (Cloud + Rainbow = Rainbow Cloud)', () => {
    const cloud = BUILTIN_STICKERS_BY_ID['happy-cloud'];
    const rainbow = BUILTIN_STICKERS_BY_ID['pastel-rainbow'];

    const res1 = evaluateFusion(cloud, rainbow, [], allFusionIds);
    const res2 = evaluateFusion(rainbow, cloud, [], allFusionIds);

    expect(res1.matched).toBe(true);
    expect(res1.resultStickerId).toBe('fusion-rainbow-cloud');
    expect(res2.matched).toBe(true);
    expect(res2.resultStickerId).toBe('fusion-rainbow-cloud');
  });

  it('matches Cat + Rocket = Space Cat and Robot + Flower = Robo-Bloom', () => {
    const spaceCat = evaluateFusion(
      BUILTIN_STICKERS_BY_ID['mochi-cat'],
      BUILTIN_STICKERS_BY_ID['retro-rocket'],
      [],
      allFusionIds
    );
    expect(spaceCat.resultStickerId).toBe('fusion-space-cat');

    const roboBloom = evaluateFusion(
      BUILTIN_STICKERS_BY_ID['beep-robot'],
      BUILTIN_STICKERS_BY_ID['blooming-flower'],
      [],
      allFusionIds
    );
    expect(roboBloom.resultStickerId).toBe('fusion-robo-bloom');
  });

  it('matches tag-based rules beyond predefined exact pairs (Cat + UFO -> Space Cat)', () => {
    const res = evaluateFusion(
      BUILTIN_STICKERS_BY_ID['mochi-cat'],
      BUILTIN_STICKERS_BY_ID['pastel-ufo'],
      [],
      allFusionIds
    );
    expect(res.matched).toBe(true);
    expect(res.matchType).toBe('tag-rule');
    expect(res.resultStickerId).toBe('fusion-space-cat');
  });

  it('rejects fusing the exact same sticker with itself', () => {
    const cat = BUILTIN_STICKERS_BY_ID['mochi-cat'];
    const res = evaluateFusion(cat, cat, [], allFusionIds);
    expect(res.matched).toBe(false);
    expect(res.rewardStars).toBe(0);
  });
});

describe('Room History Manager (Undo/Redo)', () => {
  const makeObj = (id: string, x: number): RoomObject => ({
    id,
    stickerId: 'mochi-cat',
    x,
    y: 400,
    width: 100,
    height: 100,
    rotation: 0,
    scaleX: 1,
    scaleY: 1,
    zIndex: 1,
    opacity: 1,
    locked: false,
    animation: 'bounce',
  });

  it('pushes snapshots, undoes, and redoes cleanly', () => {
    let h = createHistoryState(10);
    const s0 = [makeObj('a', 100)];
    const s1 = [makeObj('a', 250)];

    h = pushHistory(h, s0);
    const undone = undoHistory(h, s1);
    expect(undone).not.toBeNull();
    expect(undone!.objects[0].x).toBe(100);

    const redone = redoHistory(undone!.history, undone!.objects);
    expect(redone).not.toBeNull();
    expect(redone!.objects[0].x).toBe(250);
  });
});

describe('Gesture & Coordinate Math', () => {
  it('computes distance, angle, grid snapping, and room coordinate mapping', () => {
    expect(distanceBetween({ x: 0, y: 0 }, { x: 3, y: 4 })).toBe(5);
    expect(angleBetweenDeg({ x: 0, y: 0 }, { x: 0, y: 10 })).toBe(90);
    expect(snapValue(37, 25, true)).toBe(25);
    expect(snapValue(38, 25, true)).toBe(50);
    expect(snapValue(37, 25, false)).toBe(37);

    const pt = clientToRoomCoords(250, 175, {
      left: 0,
      top: 0,
      width: 500,
      height: 350,
      right: 500,
      bottom: 350,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });
    expect(pt).toEqual({ x: 500, y: 350 });
  });
});

describe('Room wall placement', () => {
  it('knows which plane a sticker sits on and keeps it there', () => {
    expect(surfaceAt(320, 270)).toBe('left-wall');
    expect(surfaceAt(640, 250)).toBe('right-wall');
    expect(surfaceAt(500, 480)).toBe('floor');

    const stuck = placeOnSurface(20, 20, false);
    expect(['left-wall', 'right-wall', 'floor']).toContain(stuck.surface);
    const again = placeOnSurface(stuck.x, stuck.y, false);
    expect(again.x).toBeCloseTo(stuck.x, 3);
    expect(again.y).toBeCloseTo(stuck.y, 3);
    expect(again.surface).toBe(stuck.surface);
  });

  it('shears wall stickers to match the wall and leaves floor stickers upright', () => {
    const left = stickerFrameStyle({ x: 320, y: 270, width: 80, height: 90, rotation: 0 });
    const right = stickerFrameStyle({ x: 640, y: 250, width: 80, height: 90, rotation: 0 });
    const floor = stickerFrameStyle({ x: 500, y: 480, width: 100, height: 100, rotation: 0 });
    expect(left.transform).toContain('skewY(-');
    expect(right.transform).toContain('skewY(');
    expect(right.transform).not.toContain('skewY(-');
    expect(floor.transform).not.toContain('skewY');

    // Explicit floor zone stays upright even when positioned high near the wall baseboard
    const tallFurniture = stickerFrameStyle({
      x: 650,
      y: 340,
      width: 110,
      height: 140,
      zone: 'floor',
    });
    expect(tallFurniture.transform).not.toContain('skewY');

    // Bounds-aware clamping keeps large wall stickers strictly within the left wall
    const clamped = clampStickerToSurface(118, 224, 120, 100, 'left-wall', false);
    const uv = leftUV(clamped.x, clamped.y);
    expect(uv.a - 60 / 382).toBeGreaterThanOrEqual(0);
    expect(uv.b - 50 / 242).toBeGreaterThanOrEqual(0);
  });
});

describe('Endless Daily Challenges Engine', () => {
  it('deterministically generates 4 distinct daily challenges for a date key', () => {
    const c1 = generateDailyChallenges('2026-12-14');
    const c2 = generateDailyChallenges('2026-12-14');
    expect(c1).toHaveLength(4);
    expect(c1.map((c) => c.id)).toEqual(c2.map((c) => c.id));
    expect(new Set(c1.map((c) => c.id)).size).toBe(4);
  });
});
