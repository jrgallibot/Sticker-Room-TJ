import type {
  FloorPattern,
  LevelDifficulty,
  LevelStickerTarget,
  PlacedLevelDecoration,
  RoomArchitectureStyle,
  RoomCustomization,
  RoomLevelDefinition,
  RoomThemeId,
  SilhouetteMode,
  WallPattern,
  WorldCategory,
} from '@/types';
import { ROOM_THEMES, ROOM_THEMES_BY_ID } from '@/assets/themes/roomThemes';
import { BUILTIN_STICKERS_BY_ID } from '@/assets/stickers';
import {
  clampStickerToSurface,
  floorPoint,
  wallPoint,
  type DecorationPlacementKind,
} from '@/engine/room/roomSpace';

interface SlotTemplate {
  stickerId: string;
  x: number;
  y: number;
  width?: number;
  height?: number;
  rotation?: number;
  scaleX?: number;
  zIndex: number;
  zone: LevelStickerTarget['zone'];
}

/** Parametric left-wall helper (u: 0..1 left-to-corner, v: 0..1 top-to-baseboard). */
function lw(u: number, v: number) {
  return wallPoint('left-wall', u, v);
}

/** Parametric right-wall helper (open inner bay u: 0.14..0.38 avoids the right-wall window/door). */
function rw(u: number, v: number) {
  return wallPoint('right-wall', u, v);
}

/** Parametric isometric floor center helper (used for flat rugs & picnic mats). */
function fl(s: number, t: number) {
  const p = floorPoint(s, t);
  return { x: Math.round(p.x), y: Math.round(p.y) };
}

/** Foot-anchored isometric floor helper: places an object's base/feet cleanly at floorPoint(s, t). */
function fa(s: number, t: number, height: number) {
  const p = floorPoint(s, t);
  return { x: Math.round(p.x), y: Math.round(p.y - height * 0.36) };
}

/** Tabletop placement helper: anchors a small prop cleanly onto a parent counter, table, desk, or mat. */
function onTop(anchor: { x: number; y: number }, dx: number, dy: number) {
  return { x: Math.round(anchor.x + dx), y: Math.round(anchor.y + dy) };
}

/** Difficulty-scaled countdown timer: simpler levels grant generous time per sticker; hard/master tighten the pace. */
export function computeLevelTimeLimit(
  difficulty: LevelDifficulty,
  stickerCount: number
): number {
  switch (difficulty) {
    case 'easy':
      return Math.round(stickerCount * 9 + 18);
    case 'medium':
      return Math.round(stickerCount * 7 + 12);
    case 'hard':
      return Math.round(stickerCount * 5.6 + 8);
    case 'master':
      return Math.round(stickerCount * 4.5 + 6);
  }
}

function toTarget(levelNumber: number, idx: number, slot: SlotTemplate): LevelStickerTarget {
  const def = BUILTIN_STICKERS_BY_ID[slot.stickerId];
  const width = Math.round(slot.width ?? def?.defaultWidth ?? 108);
  const height = Math.round(slot.height ?? def?.defaultHeight ?? 108);

  // Guarantee wall stickers sit 100% flush inside their isometric wall bounds
  let x = slot.x;
  let y = slot.y;
  if (slot.zone === 'left-wall' || slot.zone === 'right-wall') {
    const clamped = clampStickerToSurface(x, y, width, height, slot.zone, false);
    x = clamped.x;
    y = clamped.y;
  }

  return {
    targetId: `lvl_${levelNumber}_t_${idx}`,
    stickerId: slot.stickerId,
    x,
    y,
    width,
    height,
    rotation: slot.rotation ?? 0,
    scaleX: slot.scaleX ?? 1,
    zIndex: slot.zIndex,
    zone: slot.zone,
  };
}

interface HandcraftedLevelConfig {
  title: string;
  subtitle: string;
  worldCategory: WorldCategory;
  themeId: RoomThemeId;
  difficulty: LevelDifficulty;
  silhouetteMode: SilhouetteMode;
  snapRadius: number;
  rewardStars: number;
  customizationPatch?: Partial<RoomCustomization>;
  slots: SlotTemplate[];
}

function buildHandcraftedLevels(): HandcraftedLevelConfig[] {
  // ---- LEVEL 1 ANCHORS (Cozy Dream Apartment) ----
  const l1Desk = fa(0.78, 0.24, 118);

  // ---- LEVEL 2 ANCHORS (Sunny Park Playground) ----
  const l2Mat = fl(0.68, 0.68);

  // ---- LEVEL 3 ANCHORS (Sweet Bakery & Café) ----
  const l3Counter = fa(0.22, 0.34, 128);
  const l3Pastry = fa(0.50, 0.18, 126);
  const l3Table = fa(0.26, 0.68, 108);

  // ---- LEVEL 4 ANCHORS (City Plaza & Parking Lot) ----
  const l4Umbrella = fa(0.78, 0.20, 122);

  // ---- LEVEL 5 ANCHORS (Pink Vanity & Loft House) ----
  const l5Vanity = fa(0.22, 0.28, 138);

  // ---- LEVEL 6 ANCHORS (Sunlit Home Kitchen) ----
  const l6Island = fa(0.48, 0.42, 126);
  const l6Table = fa(0.26, 0.68, 106);

  // ---- LEVEL 7 ANCHORS (Blooming Florist Shop) ----
  const l7Counter = fa(0.50, 0.18, 124);
  const l7Mat = fl(0.56, 0.64);

  // ---- LEVEL 8 ANCHORS (Vinyl & Music Studio) ----
  const l8Console = fa(0.78, 0.20, 116);
  const l8Desk = fa(0.20, 0.76, 112);

  // ---- LEVEL 9 ANCHORS (Seaside Boardwalk Pier) ----
  const l9Mat = fl(0.54, 0.62);

  // ---- LEVEL 10 ANCHORS (Japanese Zen Tea House) ----
  const l10Table = fa(0.46, 0.46, 102);

  // ---- LEVEL 11 ANCHORS (Toy & Arcade Boutique) ----
  const l11Counter = fa(0.20, 0.76, 120);
  const l11Console = fa(0.78, 0.20, 114);

  // ---- LEVEL 12 ANCHORS (Starlight Space Station) ----
  const l12Desk = fa(0.20, 0.76, 114);
  const l12Console = fa(0.18, 0.26, 118);

  // ---- LEVEL 13 ANCHORS (Vintage Bookshop & Study) ----
  const l13Desk = fa(0.78, 0.52, 114);
  const l13Table = fa(0.48, 0.54, 102);

  // ---- LEVEL 14 ANCHORS (Winter Snow Village Lodge) ----
  const l14Table = fa(0.20, 0.76, 104);

  // ---- LEVEL 15 ANCHORS (Royal Castle Grand Plaza) ----
  const l15Table = fa(0.20, 0.76, 104);
  const l15Vanity = fa(0.18, 0.24, 132);

  return [
    // LEVEL 1 — House: Cozy Multi-Zone Apartment (17 balanced isometric decorations)
    {
      title: 'Cozy Dream Apartment',
      subtitle: 'Arrange the pastel bedroom, wardrobe, desk & cozy living nook!',
      worldCategory: 'house',
      themeId: 'dream-bedroom',
      difficulty: 'easy',
      silhouetteMode: 'ghost',
      snapRadius: 86,
      rewardStars: 12,
      customizationPatch: {
        architecture: 'multi-zone-apt',
        wallLeftColor: '#FBCFE8',
        wallRightColor: '#FBCFE8',
        floorColor: '#FFFBEB',
        floorPattern: 'solid',
        wallPattern: 'plain',
        accentColor: '#E5A267',
        trimColor: '#F8FAFC',
      },
      slots: [
        { stickerId: 'fluffy-rug', ...fl(0.52, 0.58), width: 204, height: 118, zIndex: 1, zone: 'rug' },
        { stickerId: 'wall-shelf', ...lw(0.20, 0.34), width: 92, height: 64, zIndex: 2, zone: 'left-wall' },
        { stickerId: 'cork-board', ...lw(0.42, 0.62), width: 78, height: 64, zIndex: 3, zone: 'left-wall' },
        { stickerId: 'polaroid-photo', ...rw(0.20, 0.44), width: 64, height: 72, zIndex: 4, zone: 'right-wall' },
        { stickerId: 'wall-clock', ...rw(0.46, 0.40), width: 62, height: 62, zIndex: 5, zone: 'right-wall' },
        { stickerId: 'cloud-bed', ...fa(0.22, 0.24, 142), width: 174, height: 142, scaleX: 1, zIndex: 6, zone: 'floor' },
        { stickerId: 'pastel-wardrobe', ...fa(0.52, 0.18, 148), width: 122, height: 148, scaleX: -1, zIndex: 7, zone: 'floor' },
        { stickerId: 'cozy-desk', ...l1Desk, width: 148, height: 118, scaleX: -1, zIndex: 8, zone: 'floor' },
        { stickerId: 'clothing-rack', ...fa(0.18, 0.56, 138), width: 126, height: 138, scaleX: 1, zIndex: 9, zone: 'floor' },
        { stickerId: 'standing-mirror', ...fa(0.24, 0.80, 134), width: 86, height: 134, scaleX: 1, zIndex: 10, zone: 'floor' },
        { stickerId: 'cozy-sofa', ...fa(0.46, 0.46, 118), width: 158, height: 118, scaleX: 1, zIndex: 11, zone: 'floor' },
        { stickerId: 'tv-console', ...fa(0.78, 0.54, 116), width: 138, height: 116, scaleX: -1, zIndex: 12, zone: 'floor' },
        { stickerId: 'potted-monstera', ...fa(0.84, 0.76, 94), width: 82, height: 94, zIndex: 13, zone: 'floor' },
        { stickerId: 'ribbon-gift', ...fa(0.44, 0.80, 60), width: 58, height: 60, zIndex: 14, zone: 'floor' },
        { stickerId: 'mochi-cat', ...fa(0.62, 0.70, 86), width: 86, height: 86, zIndex: 15, zone: 'floor' },
        { stickerId: 'cozy-lamp', ...onTop(l1Desk, -24, -28), width: 50, height: 60, zIndex: 16, zone: 'floor' },
        { stickerId: 'cozy-teacup', ...onTop(l1Desk, 24, -14), width: 46, height: 44, zIndex: 17, zone: 'floor' },
      ],
    },

    // LEVEL 2 — Playground: Sunny Park Playground (17 outdoor park items, clear of fence!)
    {
      title: 'Sunny Park Playground',
      subtitle: 'Design a lively outdoor park with slides, swings & sunny picnic!',
      worldCategory: 'playground',
      themeId: 'magical-forest',
      difficulty: 'easy',
      silhouetteMode: 'ghost',
      snapRadius: 82,
      rewardStars: 15,
      customizationPatch: {
        architecture: 'sunny-playground',
        wallLeftColor: '#BAE6FD',
        wallRightColor: '#93C5FD',
        floorColor: '#86EFAC',
        floorPattern: 'solid',
        wallPattern: 'plain',
        accentColor: '#4ADE80',
        trimColor: '#FFFDF7',
      },
      slots: [
        { stickerId: 'picnic-blanket', ...l2Mat, width: 178, height: 104, zIndex: 1, zone: 'rug' },
        { stickerId: 'kite-banner', ...lw(0.28, 0.28), width: 112, height: 64, zIndex: 2, zone: 'left-wall' },
        { stickerId: 'happy-cloud', ...lw(0.72, 0.28), width: 88, height: 64, zIndex: 3, zone: 'left-wall' },
        { stickerId: 'pastel-rainbow', ...rw(0.32, 0.28), width: 102, height: 66, zIndex: 4, zone: 'right-wall' },
        { stickerId: 'oak-tree', ...fa(0.18, 0.22, 134), width: 116, height: 134, zIndex: 5, zone: 'floor' },
        { stickerId: 'swing-set', ...fa(0.48, 0.16, 132), width: 152, height: 132, scaleX: -1, zIndex: 6, zone: 'floor' },
        { stickerId: 'park-fountain', ...fa(0.78, 0.20, 114), width: 118, height: 114, zIndex: 7, zone: 'floor' },
        { stickerId: 'park-slide', ...fa(0.18, 0.50, 130), width: 148, height: 130, scaleX: 1, zIndex: 8, zone: 'floor' },
        { stickerId: 'seesaw', ...fa(0.46, 0.44, 94), width: 134, height: 94, zIndex: 9, zone: 'floor' },
        { stickerId: 'park-bench', ...fa(0.78, 0.50, 102), width: 132, height: 102, scaleX: -1, zIndex: 10, zone: 'floor' },
        { stickerId: 'sandbox-castle', ...fa(0.20, 0.78, 104), width: 138, height: 104, zIndex: 11, zone: 'floor' },
        { stickerId: 'ice-cream-cart', ...fa(0.42, 0.76, 112), width: 118, height: 112, zIndex: 12, zone: 'floor' },
        { stickerId: 'balloon-bunch', ...fa(0.84, 0.74, 98), width: 78, height: 98, zIndex: 13, zone: 'floor' },
        { stickerId: 'blooming-flower', ...fa(0.62, 0.84, 80), width: 70, height: 80, zIndex: 14, zone: 'floor' },
        { stickerId: 'shiba-pup', ...fa(0.62, 0.66, 86), width: 88, height: 86, zIndex: 15, zone: 'floor' },
        { stickerId: 'berry-cupcake', ...onTop(l2Mat, -32, -8), width: 46, height: 50, zIndex: 16, zone: 'floor' },
        { stickerId: 'boba-tea', ...onTop(l2Mat, 32, -10), width: 42, height: 54, zIndex: 17, zone: 'floor' },
      ],
    },

    // LEVEL 3 — Shop: Sweet Bakery & Café (18 crisp, magazine-clean bakery items!)
    {
      title: 'Sweet Bakery & Café',
      subtitle: 'Set up the espresso bar, glass pastry showcase & cozy café tables!',
      worldCategory: 'shop',
      themeId: 'candy-world',
      difficulty: 'easy',
      silhouetteMode: 'ghost',
      snapRadius: 80,
      rewardStars: 16,
      slots: [
        { stickerId: 'fluffy-rug', ...fl(0.54, 0.64), width: 196, height: 112, zIndex: 1, zone: 'rug' },
        { stickerId: 'open-sign', ...lw(0.22, 0.44), width: 86, height: 66, zIndex: 2, zone: 'left-wall' },
        { stickerId: 'pastel-rainbow', ...lw(0.54, 0.42), width: 108, height: 74, zIndex: 3, zone: 'left-wall' },
        { stickerId: 'wall-shelf', ...lw(0.82, 0.46), width: 90, height: 64, zIndex: 4, zone: 'left-wall' },
        { stickerId: 'wall-clock', ...rw(0.22, 0.44), width: 66, height: 66, zIndex: 5, zone: 'right-wall' },
        { stickerId: 'bakery-counter', ...l3Counter, width: 168, height: 128, scaleX: 1, zIndex: 6, zone: 'floor' },
        { stickerId: 'pastry-case', ...l3Pastry, width: 146, height: 126, scaleX: -1, zIndex: 7, zone: 'floor' },
        { stickerId: 'cozy-sofa', ...fa(0.78, 0.34, 118), width: 152, height: 118, scaleX: -1, zIndex: 8, zone: 'floor' },
        { stickerId: 'dining-table', ...l3Table, width: 148, height: 108, scaleX: 1, zIndex: 9, zone: 'floor' },
        { stickerId: 'potted-monstera', ...fa(0.80, 0.66, 94), width: 82, height: 94, zIndex: 10, zone: 'floor' },
        { stickerId: 'ribbon-gift', ...fa(0.74, 0.82, 60), width: 58, height: 60, zIndex: 11, zone: 'floor' },
        { stickerId: 'marshmallow-bunny', ...fa(0.46, 0.48, 88), width: 82, height: 88, zIndex: 12, zone: 'floor' },
        { stickerId: 'mochi-cat', ...fa(0.62, 0.74, 84), width: 84, height: 84, zIndex: 13, zone: 'floor' },
        { stickerId: 'espresso-machine', ...onTop(l3Counter, -28, -32), width: 56, height: 60, zIndex: 14, zone: 'floor' },
        { stickerId: 'cash-register', ...onTop(l3Counter, 28, -16), width: 52, height: 52, zIndex: 15, zone: 'floor' },
        { stickerId: 'cozy-teacup', ...onTop(l3Pastry, -10, -40), width: 46, height: 44, zIndex: 16, zone: 'floor' },
        { stickerId: 'berry-cupcake', ...onTop(l3Table, -26, -22), width: 46, height: 50, zIndex: 17, zone: 'floor' },
        { stickerId: 'boba-tea', ...onTop(l3Table, 0, -28), width: 42, height: 54, zIndex: 18, zone: 'floor' },
        { stickerId: 'sprinkled-donut', ...onTop(l3Table, 28, -14), width: 48, height: 42, zIndex: 19, zone: 'floor' },
      ],
    },

    // LEVEL 4 — City: City Plaza & Parking Lot (18 open-air city street & parking bay items!)
    {
      title: 'City Plaza & Parking Lot',
      subtitle: 'Park cars in the bays, run the city bus & style the bustling sidewalks!',
      worldCategory: 'city',
      themeId: 'toy-city',
      difficulty: 'medium',
      silhouetteMode: 'outline',
      snapRadius: 74,
      rewardStars: 18,
      customizationPatch: {
        architecture: 'mini-city',
        wallLeftColor: '#FEF3C7',
        wallRightColor: '#FCE7F3',
        floorColor: '#FDE68A',
        floorPattern: 'solid',
        wallPattern: 'panels',
        accentColor: '#3B82F6',
        trimColor: '#FFFDF7',
      },
      slots: [
        // Building facade signs (mounted cleanly on the 3D city storefronts & parking garage!)
        { stickerId: 'open-sign', ...lw(0.18, 0.40), width: 82, height: 62, zIndex: 1, zone: 'left-wall' },
        { stickerId: 'pastel-rainbow', ...lw(0.50, 0.34), width: 102, height: 70, zIndex: 2, zone: 'left-wall' },
        { stickerId: 'cork-board', ...lw(0.82, 0.42), width: 84, height: 68, zIndex: 3, zone: 'left-wall' },
        { stickerId: 'wall-clock', ...rw(0.22, 0.38), width: 64, height: 64, zIndex: 4, zone: 'right-wall' },
        // Left & Right raised tiled sidewalks
        { stickerId: 'vending-machine', ...fa(0.18, 0.22, 122), width: 96, height: 122, scaleX: 1, zIndex: 5, zone: 'floor' },
        { stickerId: 'street-lamp', ...fa(0.36, 0.16, 120), width: 68, height: 120, zIndex: 6, zone: 'floor' },
        { stickerId: 'flower-stall', ...fa(0.56, 0.18, 122), width: 138, height: 122, scaleX: -1, zIndex: 7, zone: 'floor' },
        { stickerId: 'cafe-umbrella', ...l4Umbrella, width: 118, height: 122, zIndex: 8, zone: 'floor' },
        { stickerId: 'park-bench', ...fa(0.18, 0.50, 100), width: 124, height: 100, scaleX: 1, zIndex: 9, zone: 'floor' },
        { stickerId: 'post-mailbox', ...fa(0.18, 0.78, 92), width: 64, height: 92, zIndex: 10, zone: 'floor' },
        // Crosswalk curb, 2-lane Asphalt City Avenue & City Bus
        { stickerId: 'traffic-light', ...fa(0.40, 0.38, 114), width: 64, height: 114, zIndex: 11, zone: 'floor' },
        { stickerId: 'shiba-pup', ...fa(0.42, 0.56, 82), width: 84, height: 82, zIndex: 12, zone: 'floor' },
        { stickerId: 'mini-bus', ...fa(0.78, 0.48, 114), width: 158, height: 114, scaleX: -1, zIndex: 13, zone: 'floor' },
        // Marked 4-Bay Parking Lot: Entry Sign, Cones & Parked 3D Vehicles inside White Bays!
        { stickerId: 'traffic-cone', ...fa(0.62, 0.56, 66), width: 68, height: 66, zIndex: 14, zone: 'floor' },
        { stickerId: 'parking-sign', ...fa(0.38, 0.80, 104), width: 72, height: 104, zIndex: 15, zone: 'floor' },
        { stickerId: 'pastel-car', ...fa(0.60, 0.82, 96), width: 132, height: 96, scaleX: 1, zIndex: 16, zone: 'floor' },
        { stickerId: 'delivery-van', ...fa(0.84, 0.78, 106), width: 140, height: 106, scaleX: 1, zIndex: 17, zone: 'floor' },
        { stickerId: 'boba-tea', ...onTop(l4Umbrella, 0, 20), width: 42, height: 54, zIndex: 18, zone: 'floor' },
      ],
    },

    // LEVEL 5 — House: Pink Vanity & Loft House (18 chic loft pieces!)
    {
      title: 'Pink Vanity & Loft House',
      subtitle: 'Style the pastel loft with vanity desk, grand piano & mirrors!',
      worldCategory: 'house',
      themeId: 'dream-bedroom',
      difficulty: 'medium',
      silhouetteMode: 'outline',
      snapRadius: 72,
      rewardStars: 18,
      customizationPatch: {
        architecture: 'beauty-salon-loft',
        wallLeftColor: '#FBCFE8',
        wallRightColor: '#F9A8D4',
        floorColor: '#FDE2B8',
        floorPattern: 'planks',
        wallPattern: 'dots',
        accentColor: '#F472B6',
        trimColor: '#FFFDF7',
      },
      slots: [
        { stickerId: 'fluffy-rug', ...fl(0.52, 0.58), width: 204, height: 118, zIndex: 1, zone: 'rug' },
        { stickerId: 'wall-shelf', ...lw(0.22, 0.42), width: 96, height: 66, zIndex: 2, zone: 'left-wall' },
        { stickerId: 'cork-board', ...lw(0.52, 0.46), width: 88, height: 72, zIndex: 3, zone: 'left-wall' },
        { stickerId: 'polaroid-photo', ...lw(0.80, 0.46), width: 68, height: 76, zIndex: 4, zone: 'left-wall' },
        { stickerId: 'wall-clock', ...rw(0.22, 0.42), width: 64, height: 64, zIndex: 5, zone: 'right-wall' },
        { stickerId: 'vanity-table', ...l5Vanity, width: 152, height: 138, scaleX: 1, zIndex: 6, zone: 'floor' },
        { stickerId: 'pastel-wardrobe', ...fa(0.50, 0.18, 144), width: 120, height: 144, scaleX: -1, zIndex: 7, zone: 'floor' },
        { stickerId: 'grand-piano', ...fa(0.76, 0.28, 134), width: 146, height: 134, scaleX: -1, zIndex: 8, zone: 'floor' },
        { stickerId: 'clothing-rack', ...fa(0.18, 0.58, 138), width: 126, height: 138, scaleX: 1, zIndex: 9, zone: 'floor' },
        { stickerId: 'standing-mirror', ...fa(0.24, 0.80, 134), width: 86, height: 134, scaleX: 1, zIndex: 10, zone: 'floor' },
        { stickerId: 'cozy-sofa', ...fa(0.76, 0.54, 118), width: 156, height: 118, scaleX: -1, zIndex: 11, zone: 'floor' },
        { stickerId: 'potted-monstera', ...fa(0.84, 0.76, 92), width: 80, height: 92, zIndex: 12, zone: 'floor' },
        { stickerId: 'ribbon-gift', ...fa(0.42, 0.80, 60), width: 58, height: 60, zIndex: 13, zone: 'floor' },
        { stickerId: 'blooming-flower', ...fa(0.62, 0.84, 82), width: 70, height: 82, zIndex: 14, zone: 'floor' },
        { stickerId: 'marshmallow-bunny', ...fa(0.46, 0.44, 86), width: 80, height: 86, zIndex: 15, zone: 'floor' },
        { stickerId: 'mochi-cat', ...fa(0.60, 0.66, 84), width: 84, height: 84, zIndex: 16, zone: 'floor' },
        { stickerId: 'cozy-lamp', ...onTop(l5Vanity, 26, -34), width: 50, height: 60, zIndex: 17, zone: 'floor' },
        { stickerId: 'heart-sunglasses', ...onTop(l5Vanity, -22, -16), width: 52, height: 36, zIndex: 18, zone: 'floor' },
      ],
    },

    // LEVEL 6 — House: Sunlit Home Kitchen (19 well-proportioned kitchen pieces!)
    {
      title: 'Sunlit Home Kitchen',
      subtitle: 'Place the retro fridge, stove, kitchen island & dining treats!',
      worldCategory: 'house',
      themeId: 'dinosaur-island',
      difficulty: 'medium',
      silhouetteMode: 'outline',
      snapRadius: 70,
      rewardStars: 20,
      customizationPatch: {
        architecture: 'cozy-kitchen',
        wallLeftColor: '#FFFBEB',
        wallRightColor: '#FEF3C7',
        floorColor: '#FED7AA',
        floorPattern: 'checkered',
        wallPattern: 'tiles',
        accentColor: '#FB923C',
        trimColor: '#FFFDF7',
      },
      slots: [
        { stickerId: 'fluffy-rug', ...fl(0.54, 0.66), width: 188, height: 108, zIndex: 1, zone: 'rug' },
        { stickerId: 'wall-clock', ...lw(0.22, 0.42), width: 64, height: 64, zIndex: 2, zone: 'left-wall' },
        { stickerId: 'wall-shelf', ...lw(0.52, 0.40), width: 98, height: 68, zIndex: 3, zone: 'left-wall' },
        { stickerId: 'cork-board', ...lw(0.80, 0.46), width: 86, height: 70, zIndex: 4, zone: 'left-wall' },
        { stickerId: 'hanging-ivy', ...rw(0.22, 0.44), width: 72, height: 90, zIndex: 5, zone: 'right-wall' },
        { stickerId: 'pastel-fridge', ...fa(0.20, 0.28, 150), width: 118, height: 150, scaleX: 1, zIndex: 6, zone: 'floor' },
        { stickerId: 'kitchen-stove', ...fa(0.50, 0.18, 136), width: 136, height: 136, scaleX: -1, zIndex: 7, zone: 'floor' },
        { stickerId: 'pastry-case', ...fa(0.78, 0.24, 122), width: 142, height: 122, scaleX: -1, zIndex: 8, zone: 'floor' },
        { stickerId: 'kitchen-island', ...l6Island, width: 168, height: 126, scaleX: 1, zIndex: 9, zone: 'floor' },
        { stickerId: 'dining-table', ...l6Table, width: 146, height: 106, scaleX: 1, zIndex: 10, zone: 'floor' },
        { stickerId: 'potted-monstera', ...fa(0.80, 0.56, 92), width: 80, height: 92, zIndex: 11, zone: 'floor' },
        { stickerId: 'ribbon-gift', ...fa(0.76, 0.78, 60), width: 58, height: 60, zIndex: 12, zone: 'floor' },
        { stickerId: 'mochi-cat', ...fa(0.58, 0.66, 84), width: 84, height: 84, zIndex: 13, zone: 'floor' },
        { stickerId: 'shiba-pup', ...fa(0.48, 0.84, 84), width: 86, height: 84, zIndex: 14, zone: 'floor' },
        { stickerId: 'espresso-machine', ...onTop(l6Island, -26, -32), width: 54, height: 58, zIndex: 15, zone: 'floor' },
        { stickerId: 'cozy-teacup', ...onTop(l6Island, 26, -18), width: 44, height: 42, zIndex: 16, zone: 'floor' },
        { stickerId: 'berry-cupcake', ...onTop(l6Table, -26, -22), width: 46, height: 50, zIndex: 17, zone: 'floor' },
        { stickerId: 'boba-tea', ...onTop(l6Table, 2, -26), width: 42, height: 54, zIndex: 18, zone: 'floor' },
        { stickerId: 'sprinkled-donut', ...onTop(l6Table, 28, -14), width: 48, height: 42, zIndex: 19, zone: 'floor' },
      ],
    },

    // LEVEL 7 — Shop: Blooming Florist Shop (19 lush botanical items!)
    {
      title: 'Blooming Florist Shop',
      subtitle: 'Fill the sunlit glass flower shop with bouquets & greenery!',
      worldCategory: 'shop',
      themeId: 'jungle-adventure',
      difficulty: 'medium',
      silhouetteMode: 'outline',
      snapRadius: 68,
      rewardStars: 22,
      customizationPatch: {
        architecture: 'flower-shop',
        wallLeftColor: '#ECFDF5',
        wallRightColor: '#DCFCE7',
        floorColor: '#FEF3C7',
        floorPattern: 'tiles',
        wallPattern: 'panels',
        accentColor: '#34D399',
        trimColor: '#FFFDF7',
      },
      slots: [
        { stickerId: 'picnic-blanket', ...l7Mat, width: 184, height: 106, zIndex: 1, zone: 'rug' },
        { stickerId: 'open-sign', ...lw(0.22, 0.44), width: 84, height: 64, zIndex: 2, zone: 'left-wall' },
        { stickerId: 'hanging-ivy', ...lw(0.52, 0.42), width: 76, height: 94, zIndex: 3, zone: 'left-wall' },
        { stickerId: 'wall-shelf', ...lw(0.80, 0.46), width: 92, height: 64, zIndex: 4, zone: 'left-wall' },
        { stickerId: 'flutter-butterfly', ...rw(0.22, 0.42), width: 72, height: 68, zIndex: 5, zone: 'right-wall' },
        { stickerId: 'flower-stall', ...fa(0.20, 0.34, 126), width: 142, height: 126, scaleX: 1, zIndex: 6, zone: 'floor' },
        { stickerId: 'bakery-counter', ...l7Counter, width: 158, height: 124, scaleX: -1, zIndex: 7, zone: 'floor' },
        { stickerId: 'oak-tree', ...fa(0.78, 0.24, 130), width: 112, height: 130, zIndex: 8, zone: 'floor' },
        { stickerId: 'bonsai-pot', ...fa(0.18, 0.56, 98), width: 90, height: 98, zIndex: 9, zone: 'floor' },
        { stickerId: 'park-fountain', ...fa(0.78, 0.54, 112), width: 114, height: 112, zIndex: 10, zone: 'floor' },
        { stickerId: 'park-bench', ...fa(0.24, 0.80, 102), width: 126, height: 102, scaleX: 1, zIndex: 11, zone: 'floor' },
        { stickerId: 'potted-monstera', ...fa(0.84, 0.78, 92), width: 80, height: 92, zIndex: 12, zone: 'floor' },
        { stickerId: 'blooming-flower', ...fa(0.62, 0.84, 84), width: 72, height: 84, zIndex: 13, zone: 'floor' },
        { stickerId: 'magic-mushroom', ...fa(0.44, 0.42, 78), width: 74, height: 78, zIndex: 14, zone: 'floor' },
        { stickerId: 'balloon-bunch', ...fa(0.42, 0.78, 96), width: 76, height: 96, zIndex: 15, zone: 'floor' },
        { stickerId: 'marshmallow-bunny', ...fa(0.60, 0.64, 86), width: 80, height: 86, zIndex: 16, zone: 'floor' },
        { stickerId: 'cash-register', ...onTop(l7Counter, -20, -28), width: 52, height: 52, zIndex: 17, zone: 'floor' },
        { stickerId: 'cozy-teacup', ...onTop(l7Counter, 26, -16), width: 44, height: 42, zIndex: 18, zone: 'floor' },
        { stickerId: 'ribbon-gift', ...onTop(l7Mat, -36, 12), width: 54, height: 56, zIndex: 19, zone: 'floor' },
      ],
    },

    // LEVEL 8 — Shop: Vinyl & Music Studio (19 studio items!)
    {
      title: 'Vinyl & Music Studio',
      subtitle: 'Arrange guitars, turntables, microphones & studio speakers!',
      worldCategory: 'shop',
      themeId: 'robot-laboratory',
      difficulty: 'hard',
      silhouetteMode: 'sparkle',
      snapRadius: 64,
      rewardStars: 24,
      customizationPatch: {
        architecture: 'music-studio',
        wallLeftColor: '#E0E7FF',
        wallRightColor: '#EDE9FE',
        floorColor: '#FDE68A',
        floorPattern: 'planks',
        wallPattern: 'grid',
        accentColor: '#8B5CF6',
        trimColor: '#FFFDF7',
      },
      slots: [
        { stickerId: 'fluffy-rug', ...fl(0.52, 0.58), width: 196, height: 112, zIndex: 1, zone: 'rug' },
        { stickerId: 'wall-guitar', ...lw(0.22, 0.46), width: 74, height: 102, zIndex: 2, zone: 'left-wall' },
        { stickerId: 'cork-board', ...lw(0.52, 0.42), width: 90, height: 74, zIndex: 3, zone: 'left-wall' },
        { stickerId: 'polaroid-photo', ...lw(0.80, 0.46), width: 68, height: 76, zIndex: 4, zone: 'left-wall' },
        { stickerId: 'wall-clock', ...rw(0.22, 0.42), width: 64, height: 64, zIndex: 5, zone: 'right-wall' },
        { stickerId: 'cozy-sofa', ...fa(0.22, 0.34, 118), width: 156, height: 118, scaleX: 1, zIndex: 6, zone: 'floor' },
        { stickerId: 'grand-piano', ...fa(0.48, 0.18, 130), width: 142, height: 130, scaleX: -1, zIndex: 7, zone: 'floor' },
        { stickerId: 'tv-console', ...l8Console, width: 138, height: 116, scaleX: -1, zIndex: 8, zone: 'floor' },
        { stickerId: 'cozy-desk', ...l8Desk, width: 140, height: 112, scaleX: 1, zIndex: 9, zone: 'floor' },
        { stickerId: 'mini-bookshelf', ...fa(0.78, 0.52, 128), width: 114, height: 128, scaleX: -1, zIndex: 10, zone: 'floor' },
        { stickerId: 'studio-mic', ...fa(0.46, 0.44, 108), width: 68, height: 108, zIndex: 11, zone: 'floor' },
        { stickerId: 'pastel-boombox', ...fa(0.84, 0.74, 66), width: 80, height: 66, zIndex: 12, zone: 'floor' },
        { stickerId: 'potted-monstera', ...fa(0.42, 0.78, 90), width: 78, height: 90, zIndex: 13, zone: 'floor' },
        { stickerId: 'honey-bear', ...fa(0.18, 0.50, 86), width: 82, height: 86, zIndex: 14, zone: 'floor' },
        { stickerId: 'fusion-disco-robot', ...fa(0.62, 0.70, 92), width: 86, height: 92, zIndex: 15, zone: 'floor' },
        { stickerId: 'vinyl-player', ...onTop(l8Desk, -18, -28), width: 64, height: 54, zIndex: 16, zone: 'floor' },
        { stickerId: 'boba-tea', ...onTop(l8Desk, 28, -16), width: 42, height: 54, zIndex: 17, zone: 'floor' },
        { stickerId: 'cozy-lamp', ...onTop(l8Console, -24, -26), width: 48, height: 58, zIndex: 18, zone: 'floor' },
        { stickerId: 'ribbon-gift', ...onTop(l8Console, 24, -14), width: 52, height: 54, zIndex: 19, zone: 'floor' },
      ],
    },

    // LEVEL 9 — Outdoor: Seaside Boardwalk Pier (19 breezy coastal items!)
    {
      title: 'Seaside Boardwalk Pier',
      subtitle: 'Style the sunny beach pier with parasols, carts & coastal fun!',
      worldCategory: 'outdoor',
      themeId: 'ocean-paradise',
      difficulty: 'hard',
      silhouetteMode: 'sparkle',
      snapRadius: 62,
      rewardStars: 26,
      slots: [
        { stickerId: 'picnic-blanket', ...l9Mat, width: 190, height: 110, zIndex: 1, zone: 'rug' },
        { stickerId: 'pastel-rainbow', ...lw(0.26, 0.42), width: 108, height: 74, zIndex: 2, zone: 'left-wall' },
        { stickerId: 'happy-cloud', ...lw(0.56, 0.40), width: 92, height: 72, zIndex: 3, zone: 'left-wall' },
        { stickerId: 'open-sign', ...lw(0.82, 0.46), width: 82, height: 62, zIndex: 4, zone: 'left-wall' },
        { stickerId: 'twinkle-star', ...rw(0.22, 0.42), width: 66, height: 66, zIndex: 5, zone: 'right-wall' },
        { stickerId: 'cafe-umbrella', ...fa(0.22, 0.30, 126), width: 122, height: 126, zIndex: 6, zone: 'floor' },
        { stickerId: 'street-lamp', ...fa(0.46, 0.18, 122), width: 70, height: 122, zIndex: 7, zone: 'floor' },
        { stickerId: 'ice-cream-cart', ...fa(0.74, 0.24, 114), width: 120, height: 114, scaleX: -1, zIndex: 8, zone: 'floor' },
        { stickerId: 'park-bench', ...fa(0.18, 0.62, 102), width: 126, height: 102, scaleX: 1, zIndex: 9, zone: 'floor' },
        { stickerId: 'sandbox-castle', ...fa(0.78, 0.54, 104), width: 138, height: 104, zIndex: 10, zone: 'floor' },
        { stickerId: 'bicycle-stand', ...fa(0.36, 0.84, 82), width: 102, height: 82, zIndex: 11, zone: 'floor' },
        { stickerId: 'balloon-bunch', ...fa(0.18, 0.44, 98), width: 76, height: 98, zIndex: 12, zone: 'floor' },
        { stickerId: 'potted-monstera', ...fa(0.84, 0.78, 90), width: 78, height: 90, zIndex: 13, zone: 'floor' },
        { stickerId: 'pastel-boombox', ...fa(0.60, 0.84, 66), width: 80, height: 66, zIndex: 14, zone: 'floor' },
        { stickerId: 'shiba-pup', ...fa(0.46, 0.44, 86), width: 88, height: 86, zIndex: 15, zone: 'floor' },
        { stickerId: 'marshmallow-bunny', ...fa(0.60, 0.66, 86), width: 80, height: 86, zIndex: 16, zone: 'floor' },
        { stickerId: 'boba-tea', ...onTop(l9Mat, -36, 4), width: 42, height: 54, zIndex: 17, zone: 'floor' },
        { stickerId: 'heart-sunglasses', ...onTop(l9Mat, 0, 18), width: 52, height: 36, zIndex: 18, zone: 'floor' },
        { stickerId: 'bath-ducky', ...onTop(l9Mat, 36, -6), width: 50, height: 50, zIndex: 19, zone: 'floor' },
      ],
    },

    // LEVEL 10 — House: Japanese Zen Tea House (19 tranquil items!)
    {
      title: 'Japanese Zen Tea House',
      subtitle: 'Arrange tatami cushions, bonsai trees, hearth & warm tea sets!',
      worldCategory: 'house',
      themeId: 'dinosaur-island',
      difficulty: 'hard',
      silhouetteMode: 'sparkle',
      snapRadius: 60,
      rewardStars: 28,
      customizationPatch: {
        architecture: 'zen-garden',
        wallLeftColor: '#FEF3C7',
        wallRightColor: '#FDE68A',
        floorColor: '#D9F99D',
        floorPattern: 'tiles',
        wallPattern: 'slats',
        accentColor: '#84CC16',
        trimColor: '#FFFBEB',
      },
      slots: [
        { stickerId: 'fluffy-rug', ...fl(0.50, 0.56), width: 196, height: 112, zIndex: 1, zone: 'rug' },
        { stickerId: 'hanging-ivy', ...lw(0.22, 0.42), width: 76, height: 94, zIndex: 2, zone: 'left-wall' },
        { stickerId: 'wall-shelf', ...lw(0.54, 0.40), width: 96, height: 66, zIndex: 3, zone: 'left-wall' },
        { stickerId: 'flutter-butterfly', ...lw(0.82, 0.46), width: 68, height: 64, zIndex: 4, zone: 'left-wall' },
        { stickerId: 'crescent-moon', ...rw(0.22, 0.42), width: 70, height: 70, zIndex: 5, zone: 'right-wall' },
        { stickerId: 'oak-tree', ...fa(0.20, 0.28, 130), width: 112, height: 130, zIndex: 6, zone: 'floor' },
        { stickerId: 'cozy-fireplace', ...fa(0.48, 0.18, 118), width: 124, height: 118, scaleX: -1, zIndex: 7, zone: 'floor' },
        { stickerId: 'park-fountain', ...fa(0.78, 0.26, 112), width: 114, height: 112, zIndex: 8, zone: 'floor' },
        { stickerId: 'bonsai-pot', ...fa(0.20, 0.62, 98), width: 90, height: 98, zIndex: 9, zone: 'floor' },
        { stickerId: 'dining-table', ...l10Table, width: 142, height: 102, scaleX: 1, zIndex: 10, zone: 'floor' },
        { stickerId: 'mini-bookshelf', ...fa(0.80, 0.54, 128), width: 114, height: 128, scaleX: -1, zIndex: 11, zone: 'floor' },
        { stickerId: 'potted-monstera', ...fa(0.84, 0.78, 90), width: 78, height: 90, zIndex: 12, zone: 'floor' },
        { stickerId: 'blooming-flower', ...fa(0.24, 0.82, 82), width: 72, height: 82, zIndex: 13, zone: 'floor' },
        { stickerId: 'magic-mushroom', ...fa(0.62, 0.84, 78), width: 74, height: 78, zIndex: 14, zone: 'floor' },
        { stickerId: 'mochi-cat', ...fa(0.42, 0.76, 84), width: 84, height: 84, zIndex: 15, zone: 'floor' },
        { stickerId: 'baby-dino', ...fa(0.62, 0.68, 92), width: 94, height: 92, zIndex: 16, zone: 'floor' },
        { stickerId: 'cozy-teacup', ...onTop(l10Table, -22, -20), width: 44, height: 42, zIndex: 17, zone: 'floor' },
        { stickerId: 'boba-tea', ...onTop(l10Table, 24, -18), width: 42, height: 54, zIndex: 18, zone: 'floor' },
        { stickerId: 'cozy-lamp', ...onTop(l10Table, 0, -30), width: 46, height: 56, zIndex: 19, zone: 'floor' },
      ],
    },

    // LEVEL 11 — Shop: Toy & Arcade Boutique (20 playful shop items!)
    {
      title: 'Toy & Arcade Boutique',
      subtitle: 'Stock the ultimate toy shop & retro arcade corner!',
      worldCategory: 'shop',
      themeId: 'toy-city',
      difficulty: 'hard',
      silhouetteMode: 'sparkle',
      snapRadius: 58,
      rewardStars: 30,
      customizationPatch: {
        architecture: 'toy-arcade-shop',
        wallLeftColor: '#E0F2FE',
        wallRightColor: '#FCE7F3',
        floorColor: '#FEF9C3',
        floorPattern: 'checkered',
        wallPattern: 'dots',
        accentColor: '#F472B6',
        trimColor: '#FFFDF7',
      },
      slots: [
        { stickerId: 'fluffy-rug', ...fl(0.54, 0.60), width: 192, height: 110, zIndex: 1, zone: 'rug' },
        { stickerId: 'kite-banner', ...lw(0.24, 0.42), width: 112, height: 64, zIndex: 2, zone: 'left-wall' },
        { stickerId: 'pastel-rainbow', ...lw(0.54, 0.42), width: 104, height: 70, zIndex: 3, zone: 'left-wall' },
        { stickerId: 'open-sign', ...lw(0.82, 0.46), width: 82, height: 62, zIndex: 4, zone: 'left-wall' },
        { stickerId: 'wall-clock', ...rw(0.22, 0.42), width: 64, height: 64, zIndex: 5, zone: 'right-wall' },
        { stickerId: 'arcade-machine', ...fa(0.18, 0.28, 138), width: 112, height: 138, scaleX: 1, zIndex: 6, zone: 'floor' },
        { stickerId: 'vending-machine', ...fa(0.48, 0.16, 124), width: 96, height: 124, scaleX: -1, zIndex: 7, zone: 'floor' },
        { stickerId: 'tv-console', ...l11Console, width: 136, height: 114, scaleX: -1, zIndex: 8, zone: 'floor' },
        { stickerId: 'bakery-counter', ...l11Counter, width: 156, height: 120, scaleX: 1, zIndex: 9, zone: 'floor' },
        { stickerId: 'pastry-case', ...fa(0.78, 0.54, 122), width: 140, height: 122, scaleX: -1, zIndex: 10, zone: 'floor' },
        { stickerId: 'retro-rocket', ...fa(0.84, 0.76, 102), width: 84, height: 102, zIndex: 11, zone: 'floor' },
        { stickerId: 'pastel-boombox', ...fa(0.42, 0.82, 66), width: 80, height: 66, zIndex: 12, zone: 'floor' },
        { stickerId: 'balloon-bunch', ...fa(0.18, 0.48, 96), width: 76, height: 96, zIndex: 13, zone: 'floor' },
        { stickerId: 'honey-bear', ...fa(0.46, 0.44, 86), width: 82, height: 86, zIndex: 14, zone: 'floor' },
        { stickerId: 'beep-robot', ...fa(0.62, 0.66, 90), width: 82, height: 90, zIndex: 15, zone: 'floor' },
        { stickerId: 'shiba-pup', ...fa(0.62, 0.84, 84), width: 86, height: 84, zIndex: 16, zone: 'floor' },
        { stickerId: 'cash-register', ...onTop(l11Counter, -24, -26), width: 52, height: 52, zIndex: 17, zone: 'floor' },
        { stickerId: 'berry-cupcake', ...onTop(l11Counter, 26, -16), width: 46, height: 50, zIndex: 18, zone: 'floor' },
        { stickerId: 'ribbon-gift', ...onTop(l11Console, -24, -24), width: 52, height: 54, zIndex: 19, zone: 'floor' },
        { stickerId: 'boba-tea', ...onTop(l11Console, 24, -18), width: 42, height: 54, zIndex: 20, zone: 'floor' },
      ],
    },

    // LEVEL 12 — Fantasy: Starlight Space Station (20 cosmic deck items!)
    {
      title: 'Starlight Space Station',
      subtitle: 'Master Level: Build a glowing neon cosmic command deck!',
      worldCategory: 'fantasy',
      themeId: 'space-adventure',
      difficulty: 'master',
      silhouetteMode: 'sparkle',
      snapRadius: 56,
      rewardStars: 40,
      slots: [
        { stickerId: 'fluffy-rug', ...fl(0.54, 0.58), width: 196, height: 112, zIndex: 1, zone: 'rug' },
        { stickerId: 'pastel-ufo', ...lw(0.24, 0.42), width: 106, height: 78, zIndex: 2, zone: 'left-wall' },
        { stickerId: 'fusion-rainbow-cloud', ...lw(0.54, 0.40), width: 96, height: 78, zIndex: 3, zone: 'left-wall' },
        { stickerId: 'crescent-moon', ...lw(0.82, 0.44), width: 72, height: 72, zIndex: 4, zone: 'left-wall' },
        { stickerId: 'twinkle-star', ...rw(0.22, 0.42), width: 66, height: 66, zIndex: 5, zone: 'right-wall' },
        { stickerId: 'tv-console', ...l12Console, width: 138, height: 118, scaleX: 1, zIndex: 6, zone: 'floor' },
        { stickerId: 'arcade-machine', ...fa(0.48, 0.18, 134), width: 110, height: 134, scaleX: -1, zIndex: 7, zone: 'floor' },
        { stickerId: 'retro-rocket', ...fa(0.76, 0.24, 118), width: 98, height: 118, zIndex: 8, zone: 'floor' },
        { stickerId: 'cozy-desk', ...l12Desk, width: 142, height: 114, scaleX: 1, zIndex: 9, zone: 'floor' },
        { stickerId: 'vending-machine', ...fa(0.78, 0.52, 118), width: 92, height: 118, scaleX: -1, zIndex: 10, zone: 'floor' },
        { stickerId: 'pastel-boombox', ...fa(0.84, 0.74, 66), width: 80, height: 66, zIndex: 11, zone: 'floor' },
        { stickerId: 'fusion-robo-bloom', ...fa(0.42, 0.78, 92), width: 86, height: 92, zIndex: 12, zone: 'floor' },
        { stickerId: 'beep-robot', ...fa(0.46, 0.44, 92), width: 84, height: 92, zIndex: 13, zone: 'floor' },
        { stickerId: 'fusion-space-cat', ...fa(0.18, 0.50, 92), width: 88, height: 92, zIndex: 14, zone: 'floor' },
        { stickerId: 'fusion-cyber-bunny', ...fa(0.62, 0.68, 90), width: 84, height: 90, zIndex: 15, zone: 'floor' },
        { stickerId: 'fusion-astro-dino', ...fa(0.62, 0.84, 90), width: 90, height: 90, zIndex: 16, zone: 'floor' },
        { stickerId: 'starlight-potion', ...onTop(l12Desk, -22, -26), width: 46, height: 56, zIndex: 17, zone: 'floor' },
        { stickerId: 'crystal-gem', ...onTop(l12Desk, 24, -14), width: 48, height: 48, zIndex: 18, zone: 'floor' },
        { stickerId: 'cozy-lamp', ...onTop(l12Console, -24, -26), width: 48, height: 58, zIndex: 19, zone: 'floor' },
        { stickerId: 'vinyl-player', ...onTop(l12Console, 22, -16), width: 60, height: 52, zIndex: 20, zone: 'floor' },
      ],
    },

    // LEVEL 13 — Shop: Vintage Bookshop & Study (20 cozy library pieces!)
    {
      title: 'Vintage Bookshop & Study',
      subtitle: 'Organize the cozy arched bookshop, hearth & reading nooks!',
      worldCategory: 'shop',
      themeId: 'fantasy-castle',
      difficulty: 'master',
      silhouetteMode: 'sparkle',
      snapRadius: 55,
      rewardStars: 42,
      customizationPatch: {
        architecture: 'vintage-library',
        wallLeftColor: '#FDE68A',
        wallRightColor: '#FED7AA',
        floorColor: '#FDBA74',
        floorPattern: 'planks',
        wallPattern: 'panels',
        accentColor: '#B45309',
        trimColor: '#FFFBEB',
      },
      slots: [
        { stickerId: 'fluffy-rug', ...fl(0.50, 0.58), width: 196, height: 112, zIndex: 1, zone: 'rug' },
        { stickerId: 'wall-shelf', ...lw(0.22, 0.42), width: 96, height: 66, zIndex: 2, zone: 'left-wall' },
        { stickerId: 'cork-board', ...lw(0.54, 0.42), width: 90, height: 74, zIndex: 3, zone: 'left-wall' },
        { stickerId: 'polaroid-photo', ...lw(0.82, 0.46), width: 66, height: 74, zIndex: 4, zone: 'left-wall' },
        { stickerId: 'wall-clock', ...rw(0.22, 0.42), width: 64, height: 64, zIndex: 5, zone: 'right-wall' },
        { stickerId: 'mini-bookshelf', ...fa(0.20, 0.30, 132), width: 116, height: 132, scaleX: 1, zIndex: 6, zone: 'floor' },
        { stickerId: 'cozy-fireplace', ...fa(0.48, 0.18, 120), width: 126, height: 120, scaleX: -1, zIndex: 7, zone: 'floor' },
        { stickerId: 'pastel-wardrobe', ...fa(0.76, 0.24, 138), width: 116, height: 138, scaleX: -1, zIndex: 8, zone: 'floor' },
        { stickerId: 'cozy-sofa', ...fa(0.18, 0.54, 116), width: 152, height: 116, scaleX: 1, zIndex: 9, zone: 'floor' },
        { stickerId: 'cozy-desk', ...l13Desk, width: 140, height: 114, scaleX: -1, zIndex: 10, zone: 'floor' },
        { stickerId: 'dining-table', ...l13Table, width: 138, height: 102, scaleX: 1, zIndex: 11, zone: 'floor' },
        { stickerId: 'bonsai-pot', ...fa(0.20, 0.78, 92), width: 84, height: 92, zIndex: 12, zone: 'floor' },
        { stickerId: 'treasure-chest', ...fa(0.42, 0.78, 86), width: 96, height: 86, zIndex: 13, zone: 'floor' },
        { stickerId: 'potted-monstera', ...fa(0.84, 0.76, 90), width: 78, height: 90, zIndex: 14, zone: 'floor' },
        { stickerId: 'honey-bear', ...fa(0.46, 0.34, 86), width: 82, height: 86, zIndex: 15, zone: 'floor' },
        { stickerId: 'star-princess', ...fa(0.64, 0.80, 94), width: 86, height: 94, zIndex: 16, zone: 'floor' },
        { stickerId: 'cozy-lamp', ...onTop(l13Desk, -24, -28), width: 48, height: 58, zIndex: 17, zone: 'floor' },
        { stickerId: 'vinyl-player', ...onTop(l13Desk, 24, -16), width: 60, height: 52, zIndex: 18, zone: 'floor' },
        { stickerId: 'cozy-teacup', ...onTop(l13Table, -22, -20), width: 44, height: 42, zIndex: 19, zone: 'floor' },
        { stickerId: 'berry-cupcake', ...onTop(l13Table, 24, -16), width: 46, height: 50, zIndex: 20, zone: 'floor' },
      ],
    },

    // LEVEL 14 — Outdoor: Winter Snow Village Lodge (20 cozy frost-cabin pieces!)
    {
      title: 'Winter Snow Village Lodge',
      subtitle: 'Create a glowing frosted lodge with fireplace, cocoa & snowy pines!',
      worldCategory: 'outdoor',
      themeId: 'winter-wonderland',
      difficulty: 'master',
      silhouetteMode: 'sparkle',
      snapRadius: 54,
      rewardStars: 44,
      slots: [
        { stickerId: 'fluffy-rug', ...fl(0.54, 0.58), width: 196, height: 112, zIndex: 1, zone: 'rug' },
        { stickerId: 'happy-cloud', ...lw(0.22, 0.42), width: 92, height: 72, zIndex: 2, zone: 'left-wall' },
        { stickerId: 'kite-banner', ...lw(0.54, 0.40), width: 110, height: 64, zIndex: 3, zone: 'left-wall' },
        { stickerId: 'twinkle-star', ...lw(0.82, 0.46), width: 64, height: 64, zIndex: 4, zone: 'left-wall' },
        { stickerId: 'crescent-moon', ...rw(0.22, 0.42), width: 70, height: 70, zIndex: 5, zone: 'right-wall' },
        { stickerId: 'cloud-bed', ...fa(0.22, 0.30, 134), width: 162, height: 134, scaleX: 1, zIndex: 6, zone: 'floor' },
        { stickerId: 'cozy-fireplace', ...fa(0.48, 0.18, 120), width: 126, height: 120, scaleX: -1, zIndex: 7, zone: 'floor' },
        { stickerId: 'oak-tree', ...fa(0.76, 0.24, 130), width: 112, height: 130, zIndex: 8, zone: 'floor' },
        { stickerId: 'dining-table', ...l14Table, width: 144, height: 104, scaleX: 1, zIndex: 9, zone: 'floor' },
        { stickerId: 'cozy-sofa', ...fa(0.78, 0.54, 118), width: 152, height: 118, scaleX: -1, zIndex: 10, zone: 'floor' },
        { stickerId: 'street-lamp', ...fa(0.18, 0.50, 116), width: 66, height: 116, zIndex: 11, zone: 'floor' },
        { stickerId: 'bonsai-pot', ...fa(0.84, 0.76, 94), width: 84, height: 94, zIndex: 12, zone: 'floor' },
        { stickerId: 'ribbon-gift', ...fa(0.42, 0.82, 60), width: 58, height: 60, zIndex: 13, zone: 'floor' },
        { stickerId: 'honey-bear', ...fa(0.46, 0.44, 86), width: 82, height: 86, zIndex: 14, zone: 'floor' },
        { stickerId: 'mochi-cat', ...fa(0.62, 0.68, 84), width: 84, height: 84, zIndex: 15, zone: 'floor' },
        { stickerId: 'marshmallow-bunny', ...fa(0.62, 0.84, 84), width: 78, height: 84, zIndex: 16, zone: 'floor' },
        { stickerId: 'cozy-teacup', ...onTop(l14Table, -26, -22), width: 44, height: 42, zIndex: 17, zone: 'floor' },
        { stickerId: 'sprinkled-donut', ...onTop(l14Table, 2, -24), width: 48, height: 42, zIndex: 18, zone: 'floor' },
        { stickerId: 'berry-cupcake', ...onTop(l14Table, 28, -14), width: 46, height: 50, zIndex: 19, zone: 'floor' },
        { stickerId: 'cozy-lamp', ...onTop(fa(0.76, 0.56, 118), 38, -20), width: 48, height: 58, zIndex: 20, zone: 'floor' },
      ],
    },

    // LEVEL 15 — Fantasy: Royal Castle Grand Plaza (21 grand-finale pieces!)
    {
      title: 'Royal Castle Grand Plaza',
      subtitle: 'Grand Finale! Decorate the sparkling royal castle & courtyard!',
      worldCategory: 'fantasy',
      themeId: 'fantasy-castle',
      difficulty: 'master',
      silhouetteMode: 'sparkle',
      snapRadius: 52,
      rewardStars: 50,
      slots: [
        { stickerId: 'fluffy-rug', ...fl(0.52, 0.58), width: 204, height: 118, zIndex: 1, zone: 'rug' },
        { stickerId: 'kite-banner', ...lw(0.24, 0.42), width: 110, height: 64, zIndex: 2, zone: 'left-wall' },
        { stickerId: 'crescent-moon', ...lw(0.54, 0.40), width: 74, height: 74, zIndex: 3, zone: 'left-wall' },
        { stickerId: 'twinkle-star', ...lw(0.82, 0.46), width: 64, height: 64, zIndex: 4, zone: 'left-wall' },
        { stickerId: 'fairy-wand', ...rw(0.22, 0.44), width: 68, height: 80, zIndex: 5, zone: 'right-wall' },
        { stickerId: 'vanity-table', ...l15Vanity, width: 146, height: 132, scaleX: 1, zIndex: 6, zone: 'floor' },
        { stickerId: 'park-fountain', ...fa(0.46, 0.16, 112), width: 114, height: 112, zIndex: 7, zone: 'floor' },
        { stickerId: 'oak-tree', ...fa(0.76, 0.20, 126), width: 110, height: 126, zIndex: 8, zone: 'floor' },
        { stickerId: 'dining-table', ...l15Table, width: 142, height: 104, scaleX: 1, zIndex: 9, zone: 'floor' },
        { stickerId: 'grand-piano', ...fa(0.80, 0.56, 130), width: 140, height: 130, scaleX: -1, zIndex: 10, zone: 'floor' },
        { stickerId: 'treasure-chest', ...fa(0.44, 0.82, 86), width: 96, height: 86, zIndex: 11, zone: 'floor' },
        { stickerId: 'blooming-flower', ...fa(0.84, 0.76, 84), width: 72, height: 84, zIndex: 12, zone: 'floor' },
        { stickerId: 'ribbon-gift', ...fa(0.62, 0.84, 60), width: 58, height: 60, zIndex: 13, zone: 'floor' },
        { stickerId: 'star-princess', ...fa(0.46, 0.44, 96), width: 88, height: 96, zIndex: 14, zone: 'floor' },
        { stickerId: 'fusion-dreamy-unicorn', ...fa(0.62, 0.68, 94), width: 94, height: 94, zIndex: 15, zone: 'floor' },
        { stickerId: 'marshmallow-bunny', ...fa(0.18, 0.50, 86), width: 80, height: 86, zIndex: 16, zone: 'floor' },
        { stickerId: 'cozy-teacup', ...onTop(l15Table, -24, -22), width: 44, height: 42, zIndex: 17, zone: 'floor' },
        { stickerId: 'berry-cupcake', ...onTop(l15Table, 24, -16), width: 46, height: 50, zIndex: 18, zone: 'floor' },
        { stickerId: 'fusion-crystal-crown', ...onTop(l15Vanity, -16, -24), width: 52, height: 44, zIndex: 19, zone: 'floor' },
        { stickerId: 'crystal-gem', ...onTop(l15Vanity, 26, -16), width: 44, height: 44, zIndex: 20, zone: 'floor' },
        { stickerId: 'mochi-cat', ...fa(0.68, 0.34, 82), width: 82, height: 82, zIndex: 21, zone: 'floor' },
      ],
    },
  ];
}

const HANDCRAFTED_LEVELS = buildHandcraftedLevels();

// Deterministic PRNG for Endless Levels (Level 16 -> ∞)
function seededRand(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** Curated multi-world presets for Endless Mode (Houses, Playgrounds, Cities, Shops & Outdoor Worlds!) */
const ENDLESS_WORLD_PRESETS: Array<{
  name: string;
  worldCategory: WorldCategory;
  themeId: RoomThemeId;
  architecture: RoomArchitectureStyle;
  wallLeftColor: string;
  wallRightColor: string;
  floorColor: string;
  floorPattern: FloorPattern;
  wallPattern: WallPattern;
  accentColor: string;
  surfacePool: string[];
  largePool: string[];
  floorAccentPool: string[];
  tabletopPool: string[];
  wallPool: string[];
}> = [
  {
    name: 'Park Playground',
    worldCategory: 'playground',
    themeId: 'magical-forest',
    architecture: 'sunny-playground',
    wallLeftColor: '#BAE6FD',
    wallRightColor: '#93C5FD',
    floorColor: '#86EFAC',
    floorPattern: 'solid',
    wallPattern: 'plain',
    accentColor: '#4ADE80',
    surfacePool: ['park-bench', 'dining-table', 'cafe-umbrella'],
    largePool: ['park-slide', 'swing-set', 'seesaw', 'sandbox-castle', 'park-fountain', 'oak-tree'],
    floorAccentPool: ['balloon-bunch', 'blooming-flower', 'magic-mushroom', 'street-lamp', 'shiba-pup', 'mochi-cat'],
    tabletopPool: ['berry-cupcake', 'boba-tea', 'sprinkled-donut', 'cozy-teacup'],
    wallPool: ['kite-banner', 'happy-cloud', 'pastel-rainbow', 'flutter-butterfly'],
  },
  {
    name: 'City Plaza & Parking',
    worldCategory: 'city',
    themeId: 'toy-city',
    architecture: 'mini-city',
    wallLeftColor: '#FEF3C7',
    wallRightColor: '#FCE7F3',
    floorColor: '#FDE68A',
    floorPattern: 'solid',
    wallPattern: 'panels',
    accentColor: '#3B82F6',
    surfacePool: ['cafe-umbrella', 'park-bench', 'bakery-counter'],
    largePool: ['mini-bus', 'pastel-car', 'delivery-van', 'vending-machine', 'flower-stall', 'ice-cream-cart'],
    floorAccentPool: ['parking-sign', 'traffic-cone', 'street-lamp', 'traffic-light', 'post-mailbox', 'shiba-pup', 'mochi-cat'],
    tabletopPool: ['boba-tea', 'berry-cupcake', 'cozy-teacup', 'cash-register'],
    wallPool: ['open-sign', 'cork-board', 'wall-clock', 'pastel-rainbow'],
  },
  {
    name: 'Pastry Bakery Shop',
    worldCategory: 'shop',
    themeId: 'candy-world',
    architecture: 'sweet-cafe',
    wallLeftColor: '#FCE7F3',
    wallRightColor: '#FEF3C7',
    floorColor: '#FBCFE8',
    floorPattern: 'checkered',
    wallPattern: 'stripes',
    accentColor: '#F472B6',
    surfacePool: ['bakery-counter', 'dining-table', 'pastry-case'],
    largePool: ['cozy-sofa', 'pastel-fridge', 'kitchen-island', 'flower-stall'],
    floorAccentPool: ['potted-monstera', 'ribbon-gift', 'marshmallow-bunny', 'mochi-cat', 'honey-bear'],
    tabletopPool: ['espresso-machine', 'cash-register', 'berry-cupcake', 'sprinkled-donut', 'boba-tea', 'cozy-teacup'],
    wallPool: ['open-sign', 'pastel-rainbow', 'wall-clock', 'wall-shelf'],
  },
  {
    name: 'Sunlit Family Kitchen',
    worldCategory: 'house',
    themeId: 'dinosaur-island',
    architecture: 'cozy-kitchen',
    wallLeftColor: '#FFFBEB',
    wallRightColor: '#FEF3C7',
    floorColor: '#FED7AA',
    floorPattern: 'checkered',
    wallPattern: 'tiles',
    accentColor: '#FB923C',
    surfacePool: ['kitchen-island', 'dining-table', 'bakery-counter'],
    largePool: ['pastel-fridge', 'kitchen-stove', 'pastry-case', 'mini-bookshelf'],
    floorAccentPool: ['potted-monstera', 'ribbon-gift', 'mochi-cat', 'shiba-pup', 'honey-bear'],
    tabletopPool: ['espresso-machine', 'berry-cupcake', 'sprinkled-donut', 'cozy-teacup', 'boba-tea'],
    wallPool: ['wall-clock', 'wall-shelf', 'cork-board', 'hanging-ivy'],
  },
  {
    name: 'Botanical Flower Shop',
    worldCategory: 'shop',
    themeId: 'jungle-adventure',
    architecture: 'flower-shop',
    wallLeftColor: '#ECFDF5',
    wallRightColor: '#DCFCE7',
    floorColor: '#FEF3C7',
    floorPattern: 'tiles',
    wallPattern: 'panels',
    accentColor: '#34D399',
    surfacePool: ['bakery-counter', 'dining-table', 'park-bench'],
    largePool: ['flower-stall', 'oak-tree', 'park-fountain', 'mini-bookshelf'],
    floorAccentPool: ['bonsai-pot', 'potted-monstera', 'blooming-flower', 'magic-mushroom', 'ribbon-gift', 'marshmallow-bunny'],
    tabletopPool: ['cash-register', 'cozy-teacup', 'berry-cupcake', 'cozy-lamp'],
    wallPool: ['open-sign', 'hanging-ivy', 'flutter-butterfly', 'wall-shelf'],
  },
  {
    name: 'Vinyl & Guitar Studio',
    worldCategory: 'shop',
    themeId: 'robot-laboratory',
    architecture: 'music-studio',
    wallLeftColor: '#E0E7FF',
    wallRightColor: '#EDE9FE',
    floorColor: '#FDE68A',
    floorPattern: 'planks',
    wallPattern: 'grid',
    accentColor: '#8B5CF6',
    surfacePool: ['cozy-desk', 'tv-console', 'dining-table'],
    largePool: ['cozy-sofa', 'grand-piano', 'mini-bookshelf', 'arcade-machine'],
    floorAccentPool: ['studio-mic', 'pastel-boombox', 'potted-monstera', 'honey-bear', 'fusion-disco-robot', 'mochi-cat'],
    tabletopPool: ['vinyl-player', 'cozy-lamp', 'boba-tea', 'ribbon-gift'],
    wallPool: ['wall-guitar', 'cork-board', 'polaroid-photo', 'wall-clock'],
  },
  {
    name: 'Zen Tea Garden House',
    worldCategory: 'house',
    themeId: 'magical-forest',
    architecture: 'zen-garden',
    wallLeftColor: '#FEF3C7',
    wallRightColor: '#FDE68A',
    floorColor: '#D9F99D',
    floorPattern: 'tiles',
    wallPattern: 'slats',
    accentColor: '#84CC16',
    surfacePool: ['dining-table', 'cozy-desk', 'park-bench'],
    largePool: ['oak-tree', 'cozy-fireplace', 'park-fountain', 'mini-bookshelf'],
    floorAccentPool: ['bonsai-pot', 'potted-monstera', 'blooming-flower', 'magic-mushroom', 'mochi-cat', 'baby-dino'],
    tabletopPool: ['cozy-teacup', 'cozy-lamp', 'boba-tea', 'berry-cupcake'],
    wallPool: ['hanging-ivy', 'wall-shelf', 'crescent-moon', 'flutter-butterfly'],
  },
  {
    name: 'Toy & Arcade Boutique',
    worldCategory: 'shop',
    themeId: 'toy-city',
    architecture: 'toy-arcade-shop',
    wallLeftColor: '#E0F2FE',
    wallRightColor: '#FCE7F3',
    floorColor: '#FEF9C3',
    floorPattern: 'checkered',
    wallPattern: 'dots',
    accentColor: '#F472B6',
    surfacePool: ['bakery-counter', 'tv-console', 'cozy-desk'],
    largePool: ['arcade-machine', 'vending-machine', 'pastry-case', 'cozy-sofa'],
    floorAccentPool: ['balloon-bunch', 'pastel-boombox', 'retro-rocket', 'ribbon-gift', 'honey-bear', 'beep-robot'],
    tabletopPool: ['cash-register', 'boba-tea', 'berry-cupcake', 'cozy-lamp'],
    wallPool: ['kite-banner', 'open-sign', 'wall-clock', 'pastel-rainbow'],
  },
  {
    name: 'Seaside Boardwalk',
    worldCategory: 'outdoor',
    themeId: 'ocean-paradise',
    architecture: 'beach-cabana',
    wallLeftColor: '#CCFBF1',
    wallRightColor: '#BAE6FD',
    floorColor: '#FEF3C7',
    floorPattern: 'waves',
    wallPattern: 'slats',
    accentColor: '#14B8A6',
    surfacePool: ['cafe-umbrella', 'dining-table', 'park-bench'],
    largePool: ['ice-cream-cart', 'sandbox-castle', 'bicycle-stand', 'oak-tree'],
    floorAccentPool: ['street-lamp', 'balloon-bunch', 'potted-monstera', 'pastel-boombox', 'shiba-pup', 'marshmallow-bunny'],
    tabletopPool: ['boba-tea', 'heart-sunglasses', 'bath-ducky', 'sprinkled-donut'],
    wallPool: ['pastel-rainbow', 'open-sign', 'happy-cloud', 'twinkle-star'],
  },
  {
    name: 'Vintage Bookshop',
    worldCategory: 'shop',
    themeId: 'fantasy-castle',
    architecture: 'vintage-library',
    wallLeftColor: '#FDE68A',
    wallRightColor: '#FED7AA',
    floorColor: '#FDBA74',
    floorPattern: 'planks',
    wallPattern: 'panels',
    accentColor: '#B45309',
    surfacePool: ['cozy-desk', 'dining-table', 'tv-console'],
    largePool: ['mini-bookshelf', 'cozy-fireplace', 'cozy-sofa', 'pastel-wardrobe'],
    floorAccentPool: ['bonsai-pot', 'treasure-chest', 'potted-monstera', 'honey-bear', 'star-princess', 'mochi-cat'],
    tabletopPool: ['cozy-lamp', 'cozy-teacup', 'vinyl-player', 'berry-cupcake'],
    wallPool: ['wall-shelf', 'cork-board', 'wall-clock', 'polaroid-photo'],
  },
  {
    name: 'Tiled Bath Spa',
    worldCategory: 'house',
    themeId: 'underwater-kingdom',
    architecture: 'tiled-spa',
    wallLeftColor: '#ECFCCB',
    wallRightColor: '#D9F99D',
    floorColor: '#CCFBF1',
    floorPattern: 'tiles',
    wallPattern: 'tiles',
    accentColor: '#38BDF8',
    surfacePool: ['vanity-table', 'dining-table', 'cozy-desk'],
    largePool: ['bubble-bathtub', 'pastel-wardrobe', 'mini-bookshelf', 'lavender-armchair'],
    floorAccentPool: ['potted-monstera', 'bonsai-pot', 'ribbon-gift', 'star-princess', 'marshmallow-bunny', 'mochi-cat'],
    tabletopPool: ['bath-ducky', 'crystal-gem', 'cozy-lamp', 'starlight-potion'],
    wallPool: ['hanging-ivy', 'wall-shelf', 'happy-cloud', 'twinkle-star'],
  },
  {
    name: 'Neon Space Observatory',
    worldCategory: 'fantasy',
    themeId: 'space-adventure',
    architecture: 'space-deck',
    wallLeftColor: '#3B0764',
    wallRightColor: '#312E81',
    floorColor: '#4C1D95',
    floorPattern: 'stars',
    wallPattern: 'grid',
    accentColor: '#EC4899',
    surfacePool: ['cozy-desk', 'tv-console', 'bakery-counter'],
    largePool: ['arcade-machine', 'retro-rocket', 'vending-machine', 'cozy-sofa'],
    floorAccentPool: ['pastel-boombox', 'beep-robot', 'fusion-space-cat', 'fusion-cyber-bunny', 'fusion-astro-dino', 'fusion-robo-bloom'],
    tabletopPool: ['starlight-potion', 'crystal-gem', 'cozy-lamp', 'vinyl-player'],
    wallPool: ['pastel-ufo', 'crescent-moon', 'twinkle-star', 'fusion-rainbow-cloud'],
  },
  {
    name: 'Snow Village Lodge',
    worldCategory: 'outdoor',
    themeId: 'winter-wonderland',
    architecture: 'frost-cabin',
    wallLeftColor: '#E0F2FE',
    wallRightColor: '#DBEAFE',
    floorColor: '#F1F5F9',
    floorPattern: 'planks',
    wallPattern: 'slats',
    accentColor: '#38BDF8',
    surfacePool: ['dining-table', 'cozy-desk', 'bakery-counter'],
    largePool: ['cozy-fireplace', 'cloud-bed', 'oak-tree', 'cozy-sofa'],
    floorAccentPool: ['street-lamp', 'bonsai-pot', 'ribbon-gift', 'honey-bear', 'mochi-cat', 'marshmallow-bunny'],
    tabletopPool: ['cozy-teacup', 'sprinkled-donut', 'berry-cupcake', 'cozy-lamp'],
    wallPool: ['happy-cloud', 'kite-banner', 'crescent-moon', 'twinkle-star'],
  },
  {
    name: 'Two-Story Gabled Villa',
    worldCategory: 'house',
    themeId: 'dream-bedroom',
    architecture: 'two-story-loft',
    wallLeftColor: '#FCE7F3',
    wallRightColor: '#FDE2E4',
    floorColor: '#FDE2B8',
    floorPattern: 'planks',
    wallPattern: 'plain',
    accentColor: '#F59E0B',
    surfacePool: ['vanity-table', 'kitchen-island', 'dining-table'],
    largePool: ['cloud-bed', 'cozy-sofa', 'cozy-fireplace', 'grand-piano'],
    floorAccentPool: ['potted-monstera', 'ribbon-gift', 'mochi-cat', 'marshmallow-bunny', 'honey-bear'],
    tabletopPool: ['cozy-lamp', 'cozy-teacup', 'berry-cupcake', 'heart-sunglasses'],
    wallPool: ['wall-shelf', 'cork-board', 'polaroid-photo', 'wall-clock'],
  },
  {
    name: 'Pastel Dream Villa',
    worldCategory: 'house',
    themeId: 'dream-bedroom',
    architecture: 'pastel-bedroom',
    wallLeftColor: '#FCE7F3',
    wallRightColor: '#EDE9FE',
    floorColor: '#FEF3C7',
    floorPattern: 'planks',
    wallPattern: 'dots',
    accentColor: '#A855F7',
    surfacePool: ['cozy-desk', 'tv-console', 'vanity-table'],
    largePool: ['cloud-bed', 'pastel-wardrobe', 'clothing-rack', 'cozy-sofa'],
    floorAccentPool: ['standing-mirror', 'potted-monstera', 'ribbon-gift', 'mochi-cat', 'marshmallow-bunny'],
    tabletopPool: ['cozy-lamp', 'boba-tea', 'cozy-teacup', 'berry-cupcake'],
    wallPool: ['cork-board', 'wall-shelf', 'polaroid-photo', 'wall-clock'],
  },
];

interface EndlessFloorSlot {
  kind: 'rug' | 'wall-left' | 'wall-right' | 'surface' | 'large' | 'accent' | 'tabletop';
  s?: number;
  t?: number;
  u?: number;
  v?: number;
  scaleX?: number;
  surfaceRef?: number;
  dx?: number;
  dy?: number;
}

/** Architecturally spaced Endless Mode blueprint (every pair >= 66px apart, strictly inside room!) */
const ENDLESS_BLUEPRINT: EndlessFloorSlot[] = [
  { kind: 'rug', s: 0.52, t: 0.58 },
  { kind: 'wall-left', u: 0.22, v: 0.42 },
  { kind: 'wall-left', u: 0.54, v: 0.42 },
  { kind: 'wall-left', u: 0.82, v: 0.46 },
  { kind: 'wall-right', u: 0.22, v: 0.42 },
  // 2 surface pieces (Slots G & C)
  { kind: 'surface', s: 0.20, t: 0.78, scaleX: 1 },
  { kind: 'surface', s: 0.78, t: 0.20, scaleX: -1 },
  // 4 large architectural furniture pieces around walls & center (Slots A, B, F, E)
  { kind: 'large', s: 0.18, t: 0.22, scaleX: 1 },
  { kind: 'large', s: 0.48, t: 0.16, scaleX: -1 },
  { kind: 'large', s: 0.78, t: 0.52, scaleX: -1 },
  { kind: 'large', s: 0.46, t: 0.44, scaleX: 1 },
  // 5 well-spaced standing accents / characters (Slots D, H, I, J, K)
  { kind: 'accent', s: 0.18, t: 0.50, scaleX: 1 },
  { kind: 'accent', s: 0.42, t: 0.76, scaleX: 1 },
  { kind: 'accent', s: 0.62, t: 0.68, scaleX: 1 },
  { kind: 'accent', s: 0.84, t: 0.74, scaleX: 1 },
  { kind: 'accent', s: 0.62, t: 0.84, scaleX: 1 },
  // 4 realistic tabletop items perched cleanly onto the 2 surface pieces
  { kind: 'tabletop', surfaceRef: 0, dx: -24, dy: -22 },
  { kind: 'tabletop', surfaceRef: 0, dx: 24, dy: -16 },
  { kind: 'tabletop', surfaceRef: 1, dx: -24, dy: -26 },
  { kind: 'tabletop', surfaceRef: 1, dx: 24, dy: -16 },
];

const ENDLESS_ADJECTIVES = [
  'Sunny', 'Dreamy', 'Cozy', 'Sparkling', 'Pastel', 'Charming',
  'Happy', 'Rainbow', 'Wonder', 'Sweet', 'Golden', 'Starlight',
];

export function getLevelDefinition(levelNumber: number): RoomLevelDefinition {
  const safeNum = Math.max(1, Math.floor(levelNumber));

  // Handcrafted Multi-World Campaign Levels 1..15
  if (safeNum <= HANDCRAFTED_LEVELS.length) {
    const cfg = HANDCRAFTED_LEVELS[safeNum - 1];
    const theme = ROOM_THEMES_BY_ID[cfg.themeId];
    const targets = cfg.slots.map((slot, idx) => toTarget(safeNum, idx, slot));
    const depthSorted = computeDecorationsWithDepth(
      targets.map((t) => ({
        targetId: t.targetId,
        stickerId: t.stickerId,
        x: t.x,
        y: t.y,
        width: t.width,
        height: t.height,
        rotation: t.rotation,
        scaleX: t.scaleX,
        surface: t.zone === 'left-wall' || t.zone === 'right-wall' ? t.zone : 'floor',
        kind: getDecorationPlacementKind(t.stickerId, t.zone),
        zIndex: t.zIndex,
      }))
    );
    const zById = new Map(depthSorted.map((d) => [d.targetId, d.zIndex]));

    return {
      levelNumber: safeNum,
      title: cfg.title,
      subtitle: cfg.subtitle,
      worldCategory: cfg.worldCategory,
      themeId: cfg.themeId,
      customization: { ...theme.defaults, ...cfg.customizationPatch },
      difficulty: cfg.difficulty,
      silhouetteMode: cfg.silhouetteMode,
      snapRadius: cfg.snapRadius,
      timeLimitSeconds: computeLevelTimeLimit(cfg.difficulty, targets.length),
      rewardStars: cfg.rewardStars,
      targets: targets.map((t) => ({ ...t, zIndex: zById.get(t.targetId) ?? t.zIndex })),
      isProcedural: false,
    };
  }

  // Endless Multi-World Procedural Levels (Level 16 -> ∞!)
  const rand = seededRand(safeNum * 9973 + 42);
  const preset = ENDLESS_WORLD_PRESETS[(safeNum - HANDCRAFTED_LEVELS.length - 1) % ENDLESS_WORLD_PRESETS.length];
  const theme = ROOM_THEMES_BY_ID[preset.themeId] ?? ROOM_THEMES[(safeNum - 1) % ROOM_THEMES.length];
  const adj = ENDLESS_ADJECTIVES[Math.floor(rand() * ENDLESS_ADJECTIVES.length)];

  const targetCount = Math.min(ENDLESS_BLUEPRINT.length, 17 + ((safeNum - 16) % 4));
  const usedStickerIds = new Set<string>();
  const targets: LevelStickerTarget[] = [];
  const surfaceAnchors: Array<{ x: number; y: number }> = [];

  const pickFrom = (basePool: string[]) => {
    const fresh = basePool.filter((id) => !usedStickerIds.has(id));
    const pool = fresh.length > 0 ? fresh : basePool;
    const chosen = pool[Math.floor(rand() * pool.length)];
    usedStickerIds.add(chosen);
    return chosen;
  };

  for (let i = 0; i < targetCount; i++) {
    const bp = ENDLESS_BLUEPRINT[i];
    if (bp.kind === 'rug') {
      const stickerId =
        preset.worldCategory === 'playground' || preset.worldCategory === 'outdoor'
          ? 'picnic-blanket'
          : 'fluffy-rug';
      usedStickerIds.add(stickerId);
      const pos = fl(bp.s ?? 0.52, bp.t ?? 0.58);
      targets.push({
        targetId: `lvl_${safeNum}_t_${i}`,
        stickerId,
        x: pos.x,
        y: pos.y,
        width: 192,
        height: 110,
        rotation: 0,
        scaleX: 1,
        zIndex: 1,
        zone: 'rug',
      });
    } else if (bp.kind === 'wall-left' || bp.kind === 'wall-right') {
      const stickerId = pickFrom(preset.wallPool);
      const def = BUILTIN_STICKERS_BY_ID[stickerId];
      const zone = bp.kind === 'wall-left' ? 'left-wall' : 'right-wall';
      const maxW = zone === 'right-wall' ? 70 : 96;
      const rawW = Math.round((def?.defaultWidth ?? 88) * 0.82);
      const rawH = Math.round((def?.defaultHeight ?? 76) * 0.82);
      const scaleDown = rawW > maxW ? maxW / rawW : 1;
      const width = Math.round(rawW * scaleDown);
      const height = Math.round(rawH * scaleDown);
      const vSafe = preset.architecture === 'sunny-playground' ? 0.28 : (bp.v ?? 0.42);
      const pt = zone === 'left-wall' ? lw(bp.u ?? 0.24, vSafe) : rw(bp.u ?? 0.22, vSafe);
      const clamped = clampStickerToSurface(pt.x, pt.y, width, height, zone, false);
      targets.push({
        targetId: `lvl_${safeNum}_t_${i}`,
        stickerId,
        x: clamped.x,
        y: clamped.y,
        width,
        height,
        rotation: 0,
        scaleX: 1,
        zIndex: i + 1,
        zone,
      });
    } else if (bp.kind === 'surface' || bp.kind === 'large' || bp.kind === 'accent') {
      const pool =
        bp.kind === 'surface'
          ? preset.surfacePool
          : bp.kind === 'large'
            ? preset.largePool
            : preset.floorAccentPool;
      const stickerId = pickFrom(pool);
      const def = BUILTIN_STICKERS_BY_ID[stickerId];
      const scale = bp.kind === 'accent' ? 0.84 : 0.92;
      const width = Math.round((def?.defaultWidth ?? 116) * scale);
      const height = Math.round((def?.defaultHeight ?? 112) * scale);
      const pos = fa(bp.s ?? 0.5, bp.t ?? 0.5, height);
      if (bp.kind === 'surface') {
        surfaceAnchors.push(pos);
      }
      targets.push({
        targetId: `lvl_${safeNum}_t_${i}`,
        stickerId,
        x: pos.x,
        y: pos.y,
        width,
        height,
        rotation: 0,
        scaleX: bp.scaleX ?? 1,
        zIndex: i + 1,
        zone: 'floor',
      });
    } else if (bp.kind === 'tabletop') {
      const stickerId = pickFrom(preset.tabletopPool);
      const def = BUILTIN_STICKERS_BY_ID[stickerId];
      const width = Math.min(58, Math.round((def?.defaultWidth ?? 52) * 0.95));
      const height = Math.min(60, Math.round((def?.defaultHeight ?? 54) * 0.95));
      const anchor = surfaceAnchors[bp.surfaceRef ?? 0] ?? fl(0.52, 0.58);
      const pos = onTop(anchor, bp.dx ?? 0, bp.dy ?? -20);
      targets.push({
        targetId: `lvl_${safeNum}_t_${i}`,
        stickerId,
        x: pos.x,
        y: pos.y,
        width,
        height,
        rotation: 0,
        scaleX: 1,
        zIndex: i + 1,
        zone: 'floor',
      });
    }
  }

  const customization: RoomCustomization = {
    ...theme.defaults,
    wallLeftColor: preset.wallLeftColor,
    wallRightColor: preset.wallRightColor,
    floorColor: preset.floorColor,
    floorPattern: preset.floorPattern,
    wallPattern: preset.wallPattern,
    accentColor: preset.accentColor,
    architecture: preset.architecture,
    decorativeVariant: safeNum % 4,
  };

  const endlessDifficulty: LevelDifficulty = safeNum % 3 === 0 ? 'master' : 'hard';
  const depthSortedEndless = computeDecorationsWithDepth(
    targets.map((t) => ({
      targetId: t.targetId,
      stickerId: t.stickerId,
      x: t.x,
      y: t.y,
      width: t.width,
      height: t.height,
      rotation: t.rotation,
      scaleX: t.scaleX,
      surface: t.zone === 'left-wall' || t.zone === 'right-wall' ? t.zone : 'floor',
      kind: getDecorationPlacementKind(t.stickerId, t.zone),
      zIndex: t.zIndex,
    }))
  );
  const endlessZById = new Map(depthSortedEndless.map((d) => [d.targetId, d.zIndex]));

  return {
    levelNumber: safeNum,
    title: `${adj} ${preset.name}`,
    subtitle: `Endless Level ${safeNum} • Decorate all ${targets.length} items!`,
    worldCategory: preset.worldCategory,
    themeId: preset.themeId,
    customization,
    difficulty: endlessDifficulty,
    silhouetteMode: 'sparkle',
    snapRadius: Math.max(48, 58 - Math.min(10, Math.floor((safeNum - 15) / 4))),
    timeLimitSeconds: computeLevelTimeLimit(endlessDifficulty, targets.length),
    rewardStars: 30 + Math.min(40, Math.floor((safeNum - 15) * 2)),
    targets: targets.map((t) => ({ ...t, zIndex: endlessZById.get(t.targetId) ?? t.zIndex })),
    isProcedural: true,
  };
}

export function getDifficultyBadge(diff: LevelDifficulty): {
  label: string;
  bg: string;
  emoji: string;
} {
  switch (diff) {
    case 'easy':
      return { label: 'Easy', bg: '#BBF7D0', emoji: '🌱' };
    case 'medium':
      return { label: 'Medium', bg: '#FEF08A', emoji: '🌸' };
    case 'hard':
      return { label: 'Hard', bg: '#FBCFE8', emoji: '🔥' };
    case 'master':
      return { label: 'Master', bg: '#DDD6FE', emoji: '👑' };
  }
}

export function getWorldCategoryBadge(cat: WorldCategory = 'house'): {
  label: string;
  bg: string;
  emoji: string;
} {
  switch (cat) {
    case 'playground':
      return { label: 'Playground', bg: '#BBF7D0', emoji: '🛝' };
    case 'city':
      return { label: 'City', bg: '#BAE6FD', emoji: '🏙️' };
    case 'shop':
      return { label: 'Shop', bg: '#FBCFE8', emoji: '🏪' };
    case 'outdoor':
      return { label: 'Outdoor', bg: '#FEF08A', emoji: '🏖️' };
    case 'fantasy':
      return { label: 'Fantasy', bg: '#DDD6FE', emoji: '✨' };
    case 'house':
    default:
      return { label: 'House', bg: '#FED7AA', emoji: '🏠' };
  }
}

const WALL_STICKER_IDS = new Set([
  'wall-clock',
  'cork-board',
  'wall-shelf',
  'polaroid-photo',
  'wall-guitar',
  'open-sign',
  'hanging-ivy',
  'kite-banner',
  'pastel-rainbow',
  'happy-cloud',
  'crescent-moon',
  'twinkle-star',
  'pastel-ufo',
  'flutter-butterfly',
  'fairy-wand',
  'fusion-rainbow-cloud',
  'fusion-candy-cloud',
]);

const RUG_STICKER_IDS = new Set(['fluffy-rug', 'picnic-blanket']);

const TABLETOP_STICKER_IDS = new Set([
  'cozy-lamp',
  'berry-cupcake',
  'boba-tea',
  'sprinkled-donut',
  'cozy-teacup',
  'cash-register',
  'espresso-machine',
  'starlight-potion',
  'crystal-gem',
  'bath-ducky',
  'heart-sunglasses',
  'ribbon-gift',
  'vinyl-player',
  'fusion-crystal-crown',
  'fusion-cosmic-cupcake',
]);

const SURFACE_FURNITURE_IDS = new Set([
  'cozy-desk',
  'dining-table',
  'bakery-counter',
  'pastry-case',
  'cloud-bed',
  'cozy-sofa',
  'bubble-bathtub',
  'kitchen-stove',
  'tv-console',
  'lavender-armchair',
  'park-bench',
  'cafe-umbrella',
  'mini-bookshelf',
  'cozy-fireplace',
  'vanity-table',
  'kitchen-island',
  'grand-piano',
]);

/** Authoritative surface kind for any decoration so players can place it accurately on walls or floor. */
export function getDecorationPlacementKind(
  stickerId: string,
  fallbackZone?: LevelStickerTarget['zone']
): DecorationPlacementKind {
  if (RUG_STICKER_IDS.has(stickerId) || fallbackZone === 'rug') return 'rug';
  if (
    WALL_STICKER_IDS.has(stickerId) ||
    fallbackZone === 'left-wall' ||
    fallbackZone === 'right-wall' ||
    fallbackZone === 'ceiling'
  ) {
    return 'wall';
  }
  if (TABLETOP_STICKER_IDS.has(stickerId)) return 'tabletop';
  return 'floor';
}

/**
 * Computes accurate isometric painter's-algorithm zIndex for every decoration:
 * - Walls render behind all floor objects
 * - Rugs render flat on the floor beneath standing items
 * - Standing floor items sort back-to-front by their floor base/feet Y
 * - Tabletop props placed on top of a desk/table/counter/case automatically layer cleanly on top of it!
 */
export function computeDecorationsWithDepth(
  items: PlacedLevelDecoration[]
): PlacedLevelDecoration[] {
  const baseZ = items.map((item) => {
    if (item.kind === 'wall') return { ...item, zIndex: 10 };
    if (item.kind === 'rug') return { ...item, zIndex: 20 };
    const footY = item.y + item.height * 0.36;
    return { ...item, zIndex: 100 + Math.round(footY) };
  });

  const furniture = baseZ.filter(
    (item) => item.kind === 'floor' && SURFACE_FURNITURE_IDS.has(item.stickerId)
  );

  return baseZ.map((item) => {
    if (item.kind !== 'tabletop') return item;
    let z = item.zIndex;
    for (const f of furniture) {
      const withinX = Math.abs(item.x - f.x) <= f.width * 0.52;
      const withinY = item.y >= f.y - f.height * 0.6 && item.y <= f.y + f.height * 0.38;
      if (withinX && withinY) {
        z = Math.max(z, f.zIndex + 16 + Math.max(0, Math.round((item.y - (f.y - f.height * 0.5)) * 0.1)));
      }
    }
    return { ...item, zIndex: z };
  });
}
