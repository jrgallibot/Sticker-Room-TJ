import type {
  FloorPattern,
  LevelDifficulty,
  LevelStickerTarget,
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
import { clampStickerToSurface, floorPoint, wallPoint } from '@/engine/room/roomSpace';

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

/** Parametric right-wall helper (open inner bay u: 0.14..0.40 avoids the right-wall window). */
function rw(u: number, v: number) {
  return wallPoint('right-wall', u, v);
}

/** Parametric isometric floor helper (s: along right wall, t: along left wall). */
function fl(s: number, t: number) {
  const p = floorPoint(s, t);
  return { x: Math.round(p.x), y: Math.round(p.y) };
}

function toTarget(levelNumber: number, idx: number, slot: SlotTemplate): LevelStickerTarget {
  const def = BUILTIN_STICKERS_BY_ID[slot.stickerId];
  const width = slot.width ?? def?.defaultWidth ?? 108;
  const height = slot.height ?? def?.defaultHeight ?? 108;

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

/**
 * 15 Handcrafted Progressive Diorama Levels spanning Houses, Playgrounds, Shops, Cities & Fantasy Worlds!
 * Every single level changes to a completely different style, architecture & scene,
 * packed with 12–22 accurate decorations for players to predict & decorate.
 */
const HANDCRAFTED_LEVELS: Array<{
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
}> = [
  // LEVEL 1 — House: Pastel Dream Bedroom (12 decorations)
  {
    title: 'Pastel Dream Bedroom',
    subtitle: 'Predict where each bedroom decoration belongs & snap it into place!',
    worldCategory: 'house',
    themeId: 'dream-bedroom',
    difficulty: 'easy',
    silhouetteMode: 'ghost',
    snapRadius: 88,
    rewardStars: 12,
    slots: [
      { stickerId: 'fluffy-rug', ...fl(0.52, 0.54), width: 210, height: 120, zIndex: 1, zone: 'rug' },
      { stickerId: 'cork-board', ...lw(0.24, 0.42), width: 102, height: 84, zIndex: 2, zone: 'left-wall' },
      { stickerId: 'wall-shelf', ...lw(0.66, 0.34), width: 104, height: 72, zIndex: 3, zone: 'left-wall' },
      { stickerId: 'polaroid-photo', ...lw(0.66, 0.64), width: 70, height: 78, zIndex: 4, zone: 'left-wall' },
      { stickerId: 'wall-clock', ...rw(0.24, 0.42), width: 70, height: 70, zIndex: 5, zone: 'right-wall' },
      { stickerId: 'cloud-bed', ...fl(0.36, 0.32), width: 164, height: 130, zIndex: 6, zone: 'floor' },
      { stickerId: 'pastel-wardrobe', ...fl(0.76, 0.24), width: 112, height: 142, zIndex: 7, zone: 'floor' },
      { stickerId: 'cozy-desk', ...fl(0.18, 0.56), width: 140, height: 112, zIndex: 8, zone: 'floor' },
      { stickerId: 'cozy-lamp', ...fl(0.16, 0.44), width: 64, height: 80, zIndex: 9, zone: 'floor' },
      { stickerId: 'potted-monstera', ...fl(0.8, 0.54), width: 88, height: 106, zIndex: 10, zone: 'floor' },
      { stickerId: 'mint-skateboard', ...fl(0.34, 0.8), width: 74, height: 94, zIndex: 11, zone: 'floor' },
      { stickerId: 'mochi-cat', ...fl(0.54, 0.58), width: 108, height: 108, zIndex: 12, zone: 'floor' },
    ],
  },

  // LEVEL 2 — Playground: Sunny Park Playground (14 decorations!)
  {
    title: 'Sunny Park Playground',
    subtitle: 'Design a lively outdoor park with slides, swings & trees!',
    worldCategory: 'playground',
    themeId: 'magical-forest',
    difficulty: 'easy',
    silhouetteMode: 'ghost',
    snapRadius: 84,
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
      { stickerId: 'picnic-blanket', ...fl(0.68, 0.62), width: 174, height: 100, zIndex: 1, zone: 'rug' },
      { stickerId: 'kite-banner', ...lw(0.32, 0.28), width: 124, height: 72, zIndex: 2, zone: 'left-wall' },
      { stickerId: 'happy-cloud', ...lw(0.76, 0.26), width: 100, height: 78, zIndex: 3, zone: 'left-wall' },
      { stickerId: 'pastel-rainbow', ...rw(0.26, 0.26), width: 112, height: 78, zIndex: 4, zone: 'right-wall' },
      { stickerId: 'oak-tree', ...fl(0.16, 0.22), width: 118, height: 136, zIndex: 5, zone: 'floor' },
      { stickerId: 'swing-set', ...fl(0.52, 0.18), width: 148, height: 122, zIndex: 6, zone: 'floor' },
      { stickerId: 'park-slide', ...fl(0.22, 0.5), width: 144, height: 124, zIndex: 7, zone: 'floor' },
      { stickerId: 'park-fountain', ...fl(0.78, 0.28), width: 116, height: 112, zIndex: 8, zone: 'floor' },
      { stickerId: 'sandbox-castle', ...fl(0.28, 0.78), width: 132, height: 94, zIndex: 9, zone: 'floor' },
      { stickerId: 'seesaw', ...fl(0.54, 0.52), width: 130, height: 86, zIndex: 10, zone: 'floor' },
      { stickerId: 'park-bench', ...fl(0.8, 0.56), width: 118, height: 88, zIndex: 11, zone: 'floor' },
      { stickerId: 'balloon-bunch', ...fl(0.86, 0.42), width: 84, height: 106, zIndex: 12, zone: 'floor' },
      { stickerId: 'blooming-flower', ...fl(0.14, 0.8), width: 76, height: 88, zIndex: 13, zone: 'floor' },
      { stickerId: 'shiba-pup', ...fl(0.66, 0.68), width: 100, height: 96, zIndex: 14, zone: 'floor' },
    ],
  },

  // LEVEL 3 — Shop: Sweet Bakery & Café Shop (15 decorations!)
  {
    title: 'Sweet Bakery & Café',
    subtitle: 'Set up the counters, espresso bar & delicious pastries!',
    worldCategory: 'shop',
    themeId: 'candy-world',
    difficulty: 'easy',
    silhouetteMode: 'ghost',
    snapRadius: 80,
    rewardStars: 16,
    slots: [
      { stickerId: 'fluffy-rug', ...fl(0.56, 0.6), width: 190, height: 110, zIndex: 1, zone: 'rug' },
      { stickerId: 'open-sign', ...lw(0.22, 0.38), width: 90, height: 70, zIndex: 2, zone: 'left-wall' },
      { stickerId: 'pastel-rainbow', ...lw(0.58, 0.34), width: 118, height: 82, zIndex: 3, zone: 'left-wall' },
      { stickerId: 'wall-clock', ...rw(0.24, 0.38), width: 70, height: 70, zIndex: 4, zone: 'right-wall' },
      { stickerId: 'bakery-counter', ...fl(0.26, 0.36), width: 156, height: 116, zIndex: 5, zone: 'floor' },
      { stickerId: 'pastry-case', ...fl(0.64, 0.24), width: 110, height: 116, zIndex: 6, zone: 'floor' },
      { stickerId: 'espresso-machine', ...fl(0.22, 0.24), width: 78, height: 84, zIndex: 7, zone: 'floor' },
      { stickerId: 'cash-register', ...fl(0.36, 0.32), width: 74, height: 72, zIndex: 8, zone: 'floor' },
      { stickerId: 'dining-table', ...fl(0.28, 0.72), width: 142, height: 102, zIndex: 9, zone: 'floor' },
      { stickerId: 'berry-cupcake', ...fl(0.24, 0.64), width: 66, height: 74, zIndex: 10, zone: 'floor' },
      { stickerId: 'boba-tea', ...fl(0.34, 0.66), width: 64, height: 84, zIndex: 11, zone: 'floor' },
      { stickerId: 'sprinkled-donut', ...fl(0.76, 0.56), width: 78, height: 78, zIndex: 12, zone: 'floor' },
      { stickerId: 'cozy-teacup', ...fl(0.68, 0.74), width: 68, height: 68, zIndex: 13, zone: 'floor' },
      { stickerId: 'ribbon-gift', ...fl(0.84, 0.44), width: 74, height: 76, zIndex: 14, zone: 'floor' },
      { stickerId: 'marshmallow-bunny', ...fl(0.54, 0.56), width: 102, height: 110, zIndex: 15, zone: 'floor' },
    ],
  },

  // LEVEL 4 — City: Mini Toy City Street (16 decorations!)
  {
    title: 'Mini Toy City Street',
    subtitle: 'Bring the bustling city corner to life with buses, lamps & carts!',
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
      accentColor: '#FB7185',
      trimColor: '#FFFDF7',
    },
    slots: [
      { stickerId: 'open-sign', ...lw(0.24, 0.36), width: 88, height: 68, zIndex: 1, zone: 'left-wall' },
      { stickerId: 'cork-board', ...lw(0.64, 0.36), width: 96, height: 80, zIndex: 2, zone: 'left-wall' },
      { stickerId: 'wall-clock', ...rw(0.24, 0.36), width: 68, height: 68, zIndex: 3, zone: 'right-wall' },
      { stickerId: 'vending-machine', ...fl(0.16, 0.36), width: 96, height: 124, zIndex: 4, zone: 'floor' },
      { stickerId: 'street-lamp', ...fl(0.42, 0.16), width: 74, height: 126, zIndex: 5, zone: 'floor' },
      { stickerId: 'cafe-umbrella', ...fl(0.68, 0.18), width: 118, height: 122, zIndex: 6, zone: 'floor' },
      { stickerId: 'park-bench', ...fl(0.16, 0.66), width: 112, height: 84, zIndex: 7, zone: 'floor' },
      { stickerId: 'post-mailbox', ...fl(0.32, 0.24), width: 68, height: 98, zIndex: 8, zone: 'floor' },
      { stickerId: 'city-signpost', ...fl(0.86, 0.26), width: 82, height: 108, zIndex: 9, zone: 'floor' },
      { stickerId: 'bicycle-stand', ...fl(0.18, 0.84), width: 106, height: 82, zIndex: 10, zone: 'floor' },
      { stickerId: 'ice-cream-cart', ...fl(0.82, 0.52), width: 116, height: 112, zIndex: 11, zone: 'floor' },
      { stickerId: 'traffic-light', ...fl(0.46, 0.42), width: 68, height: 118, zIndex: 12, zone: 'floor' },
      { stickerId: 'fire-hydrant', ...fl(0.34, 0.54), width: 58, height: 80, zIndex: 13, zone: 'floor' },
      { stickerId: 'mini-bus', ...fl(0.64, 0.68), width: 152, height: 112, zIndex: 14, zone: 'floor' },
      { stickerId: 'balloon-bunch', ...fl(0.86, 0.7), width: 80, height: 100, zIndex: 15, zone: 'floor' },
      { stickerId: 'shiba-pup', ...fl(0.44, 0.78), width: 96, height: 92, zIndex: 16, zone: 'floor' },
    ],
  },

  // LEVEL 5 — House: Bubble Bath Spa (14 decorations)
  {
    title: 'Bubble Bath Spa House',
    subtitle: 'Decorate the sparkling ceramic-tiled spa bathroom!',
    worldCategory: 'house',
    themeId: 'underwater-kingdom',
    difficulty: 'medium',
    silhouetteMode: 'outline',
    snapRadius: 72,
    rewardStars: 18,
    slots: [
      { stickerId: 'fluffy-rug', ...fl(0.56, 0.6), width: 186, height: 106, zIndex: 1, zone: 'rug' },
      { stickerId: 'hanging-ivy', ...lw(0.22, 0.36), width: 82, height: 102, zIndex: 2, zone: 'left-wall' },
      { stickerId: 'wall-shelf', ...lw(0.6, 0.36), width: 104, height: 72, zIndex: 3, zone: 'left-wall' },
      { stickerId: 'happy-cloud', ...rw(0.24, 0.36), width: 92, height: 72, zIndex: 4, zone: 'right-wall' },
      { stickerId: 'bubble-bathtub', ...fl(0.28, 0.42), width: 164, height: 128, zIndex: 5, zone: 'floor' },
      { stickerId: 'pastel-wardrobe', ...fl(0.72, 0.24), width: 106, height: 134, zIndex: 6, zone: 'floor' },
      { stickerId: 'mini-bookshelf', ...fl(0.48, 0.2), width: 100, height: 114, zIndex: 7, zone: 'floor' },
      { stickerId: 'potted-monstera', ...fl(0.18, 0.72), width: 88, height: 106, zIndex: 8, zone: 'floor' },
      { stickerId: 'cozy-lamp', ...fl(0.78, 0.54), width: 70, height: 88, zIndex: 9, zone: 'floor' },
      { stickerId: 'crystal-gem', ...fl(0.36, 0.78), width: 74, height: 74, zIndex: 10, zone: 'floor' },
      { stickerId: 'cozy-teacup', ...fl(0.68, 0.76), width: 68, height: 68, zIndex: 11, zone: 'floor' },
      { stickerId: 'bath-ducky', ...fl(0.28, 0.34), width: 82, height: 82, zIndex: 12, zone: 'floor' },
      { stickerId: 'starlight-potion', ...fl(0.5, 0.76), width: 68, height: 84, zIndex: 13, zone: 'floor' },
      { stickerId: 'star-princess', ...fl(0.56, 0.54), width: 104, height: 112, zIndex: 14, zone: 'floor' },
    ],
  },

  // LEVEL 6 — House: Sunlit Home Kitchen (16 decorations!)
  {
    title: 'Sunlit Home Kitchen',
    subtitle: 'Place the retro fridge, stove, dining table & tasty treats!',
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
      { stickerId: 'fluffy-rug', ...fl(0.54, 0.62), width: 184, height: 104, zIndex: 1, zone: 'rug' },
      { stickerId: 'wall-clock', ...lw(0.24, 0.36), width: 70, height: 70, zIndex: 2, zone: 'left-wall' },
      { stickerId: 'wall-shelf', ...lw(0.64, 0.36), width: 104, height: 72, zIndex: 3, zone: 'left-wall' },
      { stickerId: 'hanging-ivy', ...rw(0.24, 0.36), width: 80, height: 98, zIndex: 4, zone: 'right-wall' },
      { stickerId: 'pastel-fridge', ...fl(0.2, 0.34), width: 106, height: 142, zIndex: 5, zone: 'floor' },
      { stickerId: 'kitchen-stove', ...fl(0.74, 0.24), width: 124, height: 126, zIndex: 6, zone: 'floor' },
      { stickerId: 'bakery-counter', ...fl(0.46, 0.24), width: 142, height: 108, zIndex: 7, zone: 'floor' },
      { stickerId: 'espresso-machine', ...fl(0.44, 0.16), width: 76, height: 82, zIndex: 8, zone: 'floor' },
      { stickerId: 'dining-table', ...fl(0.52, 0.58), width: 148, height: 106, zIndex: 9, zone: 'floor' },
      { stickerId: 'berry-cupcake', ...fl(0.46, 0.5), width: 64, height: 72, zIndex: 10, zone: 'floor' },
      { stickerId: 'sprinkled-donut', ...fl(0.58, 0.54), width: 70, height: 70, zIndex: 11, zone: 'floor' },
      { stickerId: 'cozy-teacup', ...fl(0.32, 0.78), width: 68, height: 68, zIndex: 12, zone: 'floor' },
      { stickerId: 'boba-tea', ...fl(0.72, 0.72), width: 66, height: 86, zIndex: 13, zone: 'floor' },
      { stickerId: 'potted-monstera', ...fl(0.16, 0.72), width: 86, height: 104, zIndex: 14, zone: 'floor' },
      { stickerId: 'ribbon-gift', ...fl(0.84, 0.52), width: 72, height: 74, zIndex: 15, zone: 'floor' },
      { stickerId: 'mochi-cat', ...fl(0.3, 0.6), width: 100, height: 100, zIndex: 16, zone: 'floor' },
    ],
  },

  // LEVEL 7 — Shop: Blooming Florist Boutique (16 decorations!)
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
      { stickerId: 'picnic-blanket', ...fl(0.54, 0.6), width: 184, height: 106, zIndex: 1, zone: 'rug' },
      { stickerId: 'open-sign', ...lw(0.24, 0.36), width: 88, height: 68, zIndex: 2, zone: 'left-wall' },
      { stickerId: 'hanging-ivy', ...lw(0.58, 0.36), width: 84, height: 104, zIndex: 3, zone: 'left-wall' },
      { stickerId: 'flutter-butterfly', ...rw(0.24, 0.36), width: 78, height: 74, zIndex: 4, zone: 'right-wall' },
      { stickerId: 'flower-stall', ...fl(0.26, 0.36), width: 132, height: 124, zIndex: 5, zone: 'floor' },
      { stickerId: 'oak-tree', ...fl(0.76, 0.24), width: 112, height: 130, zIndex: 6, zone: 'floor' },
      { stickerId: 'bakery-counter', ...fl(0.5, 0.26), width: 138, height: 106, zIndex: 7, zone: 'floor' },
      { stickerId: 'cash-register', ...fl(0.5, 0.18), width: 72, height: 70, zIndex: 8, zone: 'floor' },
      { stickerId: 'bonsai-pot', ...fl(0.18, 0.66), width: 96, height: 106, zIndex: 9, zone: 'floor' },
      { stickerId: 'potted-monstera', ...fl(0.82, 0.54), width: 88, height: 106, zIndex: 10, zone: 'floor' },
      { stickerId: 'park-bench', ...fl(0.32, 0.8), width: 114, height: 86, zIndex: 11, zone: 'floor' },
      { stickerId: 'blooming-flower', ...fl(0.68, 0.74), width: 82, height: 96, zIndex: 12, zone: 'floor' },
      { stickerId: 'magic-mushroom', ...fl(0.78, 0.68), width: 80, height: 84, zIndex: 13, zone: 'floor' },
      { stickerId: 'fairy-wand', ...lw(0.82, 0.54), width: 70, height: 84, zIndex: 14, zone: 'left-wall' },
      { stickerId: 'ribbon-gift', ...fl(0.52, 0.8), width: 74, height: 76, zIndex: 15, zone: 'floor' },
      { stickerId: 'marshmallow-bunny', ...fl(0.54, 0.54), width: 102, height: 110, zIndex: 16, zone: 'floor' },
    ],
  },

  // LEVEL 8 — Shop: Cozy Vinyl & Music Studio (16 decorations!)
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
      { stickerId: 'fluffy-rug', ...fl(0.52, 0.56), width: 196, height: 112, zIndex: 1, zone: 'rug' },
      { stickerId: 'wall-guitar', ...lw(0.24, 0.44), width: 78, height: 108, zIndex: 2, zone: 'left-wall' },
      { stickerId: 'cork-board', ...lw(0.58, 0.38), width: 96, height: 80, zIndex: 3, zone: 'left-wall' },
      { stickerId: 'polaroid-photo', ...lw(0.84, 0.46), width: 72, height: 80, zIndex: 4, zone: 'left-wall' },
      { stickerId: 'wall-clock', ...rw(0.24, 0.38), width: 70, height: 70, zIndex: 5, zone: 'right-wall' },
      { stickerId: 'cozy-sofa', ...fl(0.3, 0.38), width: 158, height: 108, zIndex: 6, zone: 'floor' },
      { stickerId: 'tv-console', ...fl(0.7, 0.24), width: 132, height: 114, zIndex: 7, zone: 'floor' },
      { stickerId: 'mini-bookshelf', ...fl(0.16, 0.64), width: 102, height: 116, zIndex: 8, zone: 'floor' },
      { stickerId: 'vinyl-player', ...fl(0.76, 0.56), width: 106, height: 88, zIndex: 9, zone: 'floor' },
      { stickerId: 'studio-mic', ...fl(0.42, 0.62), width: 72, height: 112, zIndex: 10, zone: 'floor' },
      { stickerId: 'pastel-boombox', ...fl(0.32, 0.8), width: 102, height: 78, zIndex: 11, zone: 'floor' },
      { stickerId: 'cozy-lamp', ...fl(0.86, 0.42), width: 68, height: 86, zIndex: 12, zone: 'floor' },
      { stickerId: 'boba-tea', ...fl(0.66, 0.78), width: 66, height: 86, zIndex: 13, zone: 'floor' },
      { stickerId: 'potted-monstera', ...fl(0.16, 0.84), width: 82, height: 98, zIndex: 14, zone: 'floor' },
      { stickerId: 'honey-bear', ...fl(0.58, 0.52), width: 96, height: 102, zIndex: 15, zone: 'floor' },
      { stickerId: 'fusion-disco-robot', ...fl(0.5, 0.74), width: 100, height: 106, zIndex: 16, zone: 'floor' },
    ],
  },

  // LEVEL 9 — Outdoor: Seaside Boardwalk Pier (17 decorations!)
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
      { stickerId: 'picnic-blanket', ...fl(0.52, 0.58), width: 188, height: 108, zIndex: 1, zone: 'rug' },
      { stickerId: 'pastel-rainbow', ...lw(0.34, 0.36), width: 118, height: 82, zIndex: 2, zone: 'left-wall' },
      { stickerId: 'open-sign', ...lw(0.74, 0.4), width: 86, height: 66, zIndex: 3, zone: 'left-wall' },
      { stickerId: 'twinkle-star', ...rw(0.24, 0.38), width: 70, height: 70, zIndex: 4, zone: 'right-wall' },
      { stickerId: 'cafe-umbrella', ...fl(0.24, 0.36), width: 126, height: 130, zIndex: 5, zone: 'floor' },
      { stickerId: 'ice-cream-cart', ...fl(0.68, 0.24), width: 122, height: 118, zIndex: 6, zone: 'floor' },
      { stickerId: 'street-lamp', ...fl(0.46, 0.18), width: 74, height: 126, zIndex: 7, zone: 'floor' },
      { stickerId: 'park-bench', ...fl(0.18, 0.68), width: 114, height: 86, zIndex: 8, zone: 'floor' },
      { stickerId: 'sandbox-castle', ...fl(0.74, 0.58), width: 128, height: 92, zIndex: 9, zone: 'floor' },
      { stickerId: 'bicycle-stand', ...fl(0.84, 0.4), width: 108, height: 84, zIndex: 10, zone: 'floor' },
      { stickerId: 'balloon-bunch', ...fl(0.14, 0.48), width: 82, height: 104, zIndex: 11, zone: 'floor' },
      { stickerId: 'potted-monstera', ...fl(0.84, 0.66), width: 82, height: 98, zIndex: 12, zone: 'floor' },
      { stickerId: 'boba-tea', ...fl(0.32, 0.8), width: 66, height: 86, zIndex: 13, zone: 'floor' },
      { stickerId: 'heart-sunglasses', ...fl(0.54, 0.82), width: 88, height: 58, zIndex: 14, zone: 'floor' },
      { stickerId: 'bath-ducky', ...fl(0.66, 0.74), width: 76, height: 76, zIndex: 15, zone: 'floor' },
      { stickerId: 'mint-skateboard', ...fl(0.4, 0.72), width: 74, height: 94, zIndex: 16, zone: 'floor' },
      { stickerId: 'shiba-pup', ...fl(0.5, 0.52), width: 102, height: 98, zIndex: 17, zone: 'floor' },
    ],
  },

  // LEVEL 10 — House: Japanese Zen Tea House (17 decorations!)
  {
    title: 'Japanese Zen Tea House',
    subtitle: 'Arrange tatami cushions, bonsai trees, lanterns & tea sets!',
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
      { stickerId: 'fluffy-rug', ...fl(0.52, 0.58), width: 192, height: 110, zIndex: 1, zone: 'rug' },
      { stickerId: 'hanging-ivy', ...lw(0.24, 0.36), width: 82, height: 102, zIndex: 2, zone: 'left-wall' },
      { stickerId: 'wall-shelf', ...lw(0.62, 0.38), width: 104, height: 72, zIndex: 3, zone: 'left-wall' },
      { stickerId: 'crescent-moon', ...rw(0.24, 0.36), width: 76, height: 76, zIndex: 4, zone: 'right-wall' },
      { stickerId: 'oak-tree', ...fl(0.18, 0.32), width: 114, height: 132, zIndex: 5, zone: 'floor' },
      { stickerId: 'cozy-fireplace', ...fl(0.48, 0.2), width: 120, height: 114, zIndex: 6, zone: 'floor' },
      { stickerId: 'park-fountain', ...fl(0.76, 0.28), width: 116, height: 112, zIndex: 7, zone: 'floor' },
      { stickerId: 'bonsai-pot', ...fl(0.2, 0.66), width: 96, height: 106, zIndex: 8, zone: 'floor' },
      { stickerId: 'dining-table', ...fl(0.52, 0.54), width: 144, height: 102, zIndex: 9, zone: 'floor' },
      { stickerId: 'cozy-teacup', ...fl(0.52, 0.48), width: 68, height: 68, zIndex: 10, zone: 'floor' },
      { stickerId: 'potted-monstera', ...fl(0.84, 0.54), width: 84, height: 100, zIndex: 11, zone: 'floor' },
      { stickerId: 'blooming-flower', ...fl(0.32, 0.8), width: 78, height: 90, zIndex: 12, zone: 'floor' },
      { stickerId: 'magic-mushroom', ...fl(0.74, 0.72), width: 78, height: 82, zIndex: 13, zone: 'floor' },
      { stickerId: 'flutter-butterfly', ...lw(0.82, 0.54), width: 72, height: 68, zIndex: 14, zone: 'left-wall' },
      { stickerId: 'cozy-lamp', ...fl(0.16, 0.82), width: 66, height: 82, zIndex: 15, zone: 'floor' },
      { stickerId: 'mochi-cat', ...fl(0.42, 0.68), width: 98, height: 98, zIndex: 16, zone: 'floor' },
      { stickerId: 'baby-dino', ...fl(0.64, 0.62), width: 106, height: 102, zIndex: 17, zone: 'floor' },
    ],
  },

  // LEVEL 11 — Shop: Toy & Arcade Boutique (18 decorations!)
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
      { stickerId: 'fluffy-rug', ...fl(0.52, 0.58), width: 192, height: 110, zIndex: 1, zone: 'rug' },
      { stickerId: 'kite-banner', ...lw(0.32, 0.32), width: 120, height: 70, zIndex: 2, zone: 'left-wall' },
      { stickerId: 'open-sign', ...lw(0.72, 0.38), width: 86, height: 66, zIndex: 3, zone: 'left-wall' },
      { stickerId: 'wall-clock', ...rw(0.24, 0.38), width: 68, height: 68, zIndex: 4, zone: 'right-wall' },
      { stickerId: 'arcade-machine', ...fl(0.2, 0.34), width: 102, height: 132, zIndex: 5, zone: 'floor' },
      { stickerId: 'vending-machine', ...fl(0.42, 0.2), width: 96, height: 124, zIndex: 6, zone: 'floor' },
      { stickerId: 'tv-console', ...fl(0.7, 0.24), width: 130, height: 112, zIndex: 7, zone: 'floor' },
      { stickerId: 'bakery-counter', ...fl(0.22, 0.66), width: 138, height: 104, zIndex: 8, zone: 'floor' },
      { stickerId: 'cash-register', ...fl(0.22, 0.56), width: 72, height: 70, zIndex: 9, zone: 'floor' },
      { stickerId: 'balloon-bunch', ...fl(0.86, 0.38), width: 82, height: 104, zIndex: 10, zone: 'floor' },
      { stickerId: 'pastel-boombox', ...fl(0.78, 0.6), width: 98, height: 76, zIndex: 11, zone: 'floor' },
      { stickerId: 'mint-skateboard', ...fl(0.36, 0.82), width: 74, height: 94, zIndex: 12, zone: 'floor' },
      { stickerId: 'ribbon-gift', ...fl(0.66, 0.78), width: 76, height: 78, zIndex: 13, zone: 'floor' },
      { stickerId: 'cozy-lamp', ...fl(0.14, 0.84), width: 66, height: 82, zIndex: 14, zone: 'floor' },
      { stickerId: 'retro-rocket', ...fl(0.84, 0.72), width: 88, height: 106, zIndex: 15, zone: 'floor' },
      { stickerId: 'boba-tea', ...fl(0.5, 0.82), width: 64, height: 84, zIndex: 16, zone: 'floor' },
      { stickerId: 'honey-bear', ...fl(0.46, 0.54), width: 96, height: 102, zIndex: 17, zone: 'floor' },
      { stickerId: 'beep-robot', ...fl(0.62, 0.54), width: 98, height: 108, zIndex: 18, zone: 'floor' },
    ],
  },

  // LEVEL 12 — Fantasy: Starlight Space Station (18 decorations!)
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
      { stickerId: 'fluffy-rug', ...fl(0.52, 0.58), width: 196, height: 112, zIndex: 1, zone: 'rug' },
      { stickerId: 'pastel-ufo', ...lw(0.32, 0.38), width: 116, height: 84, zIndex: 2, zone: 'left-wall' },
      { stickerId: 'crescent-moon', ...lw(0.74, 0.36), width: 80, height: 80, zIndex: 3, zone: 'left-wall' },
      { stickerId: 'twinkle-star', ...rw(0.24, 0.38), width: 70, height: 70, zIndex: 4, zone: 'right-wall' },
      { stickerId: 'fusion-rainbow-cloud', x: 500, y: 146, width: 104, height: 86, zIndex: 5, zone: 'ceiling' },
      { stickerId: 'tv-console', ...fl(0.24, 0.38), width: 134, height: 116, zIndex: 6, zone: 'floor' },
      { stickerId: 'arcade-machine', ...fl(0.48, 0.2), width: 100, height: 128, zIndex: 7, zone: 'floor' },
      { stickerId: 'retro-rocket', ...fl(0.74, 0.26), width: 104, height: 124, zIndex: 8, zone: 'floor' },
      { stickerId: 'cozy-desk', ...fl(0.2, 0.68), width: 136, height: 108, zIndex: 9, zone: 'floor' },
      { stickerId: 'starlight-potion', ...fl(0.2, 0.58), width: 68, height: 84, zIndex: 10, zone: 'floor' },
      { stickerId: 'vending-machine', ...fl(0.84, 0.48), width: 92, height: 118, zIndex: 11, zone: 'floor' },
      { stickerId: 'pastel-boombox', ...fl(0.74, 0.72), width: 98, height: 76, zIndex: 12, zone: 'floor' },
      { stickerId: 'crystal-gem', ...fl(0.36, 0.82), width: 72, height: 72, zIndex: 13, zone: 'floor' },
      { stickerId: 'cozy-lamp', ...fl(0.56, 0.82), width: 66, height: 82, zIndex: 14, zone: 'floor' },
      { stickerId: 'beep-robot', ...fl(0.42, 0.54), width: 98, height: 108, zIndex: 15, zone: 'floor' },
      { stickerId: 'fusion-space-cat', ...fl(0.58, 0.52), width: 100, height: 104, zIndex: 16, zone: 'floor' },
      { stickerId: 'fusion-cyber-bunny', ...fl(0.48, 0.68), width: 96, height: 102, zIndex: 17, zone: 'floor' },
      { stickerId: 'fusion-astro-dino', ...fl(0.66, 0.62), width: 102, height: 100, zIndex: 18, zone: 'floor' },
    ],
  },

  // LEVEL 13 — Shop: Vintage Bookshop & Library (19 decorations!)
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
      { stickerId: 'fluffy-rug', ...fl(0.52, 0.58), width: 198, height: 114, zIndex: 1, zone: 'rug' },
      { stickerId: 'wall-shelf', ...lw(0.24, 0.36), width: 104, height: 72, zIndex: 2, zone: 'left-wall' },
      { stickerId: 'cork-board', ...lw(0.64, 0.38), width: 96, height: 80, zIndex: 3, zone: 'left-wall' },
      { stickerId: 'wall-clock', ...rw(0.24, 0.38), width: 68, height: 68, zIndex: 4, zone: 'right-wall' },
      { stickerId: 'mini-bookshelf', ...fl(0.2, 0.34), width: 112, height: 128, zIndex: 5, zone: 'floor' },
      { stickerId: 'cozy-fireplace', ...fl(0.46, 0.2), width: 124, height: 118, zIndex: 6, zone: 'floor' },
      { stickerId: 'pastel-wardrobe', ...fl(0.74, 0.24), width: 104, height: 132, zIndex: 7, zone: 'floor' },
      { stickerId: 'cozy-sofa', ...fl(0.24, 0.64), width: 152, height: 104, zIndex: 8, zone: 'floor' },
      { stickerId: 'cozy-desk', ...fl(0.76, 0.52), width: 132, height: 104, zIndex: 9, zone: 'floor' },
      { stickerId: 'cozy-lamp', ...fl(0.76, 0.42), width: 66, height: 82, zIndex: 10, zone: 'floor' },
      { stickerId: 'dining-table', ...fl(0.52, 0.56), width: 136, height: 98, zIndex: 11, zone: 'floor' },
      { stickerId: 'cozy-teacup', ...fl(0.52, 0.5), width: 64, height: 64, zIndex: 12, zone: 'floor' },
      { stickerId: 'bonsai-pot', ...fl(0.16, 0.84), width: 88, height: 98, zIndex: 13, zone: 'floor' },
      { stickerId: 'treasure-chest', ...fl(0.36, 0.82), width: 96, height: 84, zIndex: 14, zone: 'floor' },
      { stickerId: 'vinyl-player', ...fl(0.72, 0.76), width: 98, height: 82, zIndex: 15, zone: 'floor' },
      { stickerId: 'ribbon-gift', ...fl(0.54, 0.82), width: 72, height: 74, zIndex: 16, zone: 'floor' },
      { stickerId: 'polaroid-photo', ...lw(0.84, 0.58), width: 68, height: 76, zIndex: 17, zone: 'left-wall' },
      { stickerId: 'honey-bear', ...fl(0.4, 0.66), width: 94, height: 100, zIndex: 18, zone: 'floor' },
      { stickerId: 'star-princess', ...fl(0.62, 0.64), width: 98, height: 106, zIndex: 19, zone: 'floor' },
    ],
  },

  // LEVEL 14 — Outdoor: Winter Snow Village Lodge (20 decorations!)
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
      { stickerId: 'fluffy-rug', ...fl(0.52, 0.58), width: 198, height: 114, zIndex: 1, zone: 'rug' },
      { stickerId: 'happy-cloud', ...lw(0.26, 0.36), width: 98, height: 78, zIndex: 2, zone: 'left-wall' },
      { stickerId: 'kite-banner', ...lw(0.66, 0.32), width: 118, height: 68, zIndex: 3, zone: 'left-wall' },
      { stickerId: 'crescent-moon', ...rw(0.24, 0.36), width: 76, height: 76, zIndex: 4, zone: 'right-wall' },
      { stickerId: 'fusion-rainbow-cloud', x: 500, y: 144, width: 104, height: 84, zIndex: 5, zone: 'ceiling' },
      { stickerId: 'cozy-fireplace', ...fl(0.48, 0.2), width: 126, height: 120, zIndex: 6, zone: 'floor' },
      { stickerId: 'cloud-bed', ...fl(0.22, 0.38), width: 148, height: 118, zIndex: 7, zone: 'floor' },
      { stickerId: 'oak-tree', ...fl(0.76, 0.24), width: 112, height: 130, zIndex: 8, zone: 'floor' },
      { stickerId: 'cozy-sofa', ...fl(0.74, 0.52), width: 144, height: 98, zIndex: 9, zone: 'floor' },
      { stickerId: 'dining-table', ...fl(0.26, 0.68), width: 138, height: 98, zIndex: 10, zone: 'floor' },
      { stickerId: 'street-lamp', ...fl(0.86, 0.38), width: 70, height: 120, zIndex: 11, zone: 'floor' },
      { stickerId: 'park-bench', ...fl(0.16, 0.84), width: 108, height: 82, zIndex: 12, zone: 'floor' },
      { stickerId: 'cozy-teacup', ...fl(0.24, 0.6), width: 64, height: 64, zIndex: 13, zone: 'floor' },
      { stickerId: 'sprinkled-donut', ...fl(0.32, 0.64), width: 68, height: 68, zIndex: 14, zone: 'floor' },
      { stickerId: 'berry-cupcake', ...fl(0.68, 0.78), width: 66, height: 74, zIndex: 15, zone: 'floor' },
      { stickerId: 'ribbon-gift', ...fl(0.4, 0.82), width: 74, height: 76, zIndex: 16, zone: 'floor' },
      { stickerId: 'cozy-lamp', ...fl(0.82, 0.7), width: 66, height: 82, zIndex: 17, zone: 'floor' },
      { stickerId: 'twinkle-star', ...lw(0.82, 0.56), width: 66, height: 66, zIndex: 18, zone: 'left-wall' },
      { stickerId: 'honey-bear', ...fl(0.48, 0.56), width: 96, height: 102, zIndex: 19, zone: 'floor' },
      { stickerId: 'mochi-cat', ...fl(0.6, 0.64), width: 96, height: 96, zIndex: 20, zone: 'floor' },
    ],
  },

  // LEVEL 15 — Fantasy: Royal Castle Grand Plaza (22 decorations!)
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
      { stickerId: 'fluffy-rug', ...fl(0.52, 0.58), width: 206, height: 118, zIndex: 1, zone: 'rug' },
      { stickerId: 'kite-banner', ...lw(0.28, 0.3), width: 118, height: 68, zIndex: 2, zone: 'left-wall' },
      { stickerId: 'crescent-moon', ...lw(0.68, 0.36), width: 78, height: 78, zIndex: 3, zone: 'left-wall' },
      { stickerId: 'fairy-wand', ...rw(0.24, 0.4), width: 74, height: 86, zIndex: 4, zone: 'right-wall' },
      { stickerId: 'twinkle-star', ...lw(0.86, 0.52), width: 66, height: 66, zIndex: 5, zone: 'left-wall' },
      { stickerId: 'cloud-bed', ...fl(0.22, 0.36), width: 150, height: 120, zIndex: 6, zone: 'floor' },
      { stickerId: 'park-fountain', ...fl(0.48, 0.22), width: 114, height: 110, zIndex: 7, zone: 'floor' },
      { stickerId: 'oak-tree', ...fl(0.76, 0.22), width: 110, height: 128, zIndex: 8, zone: 'floor' },
      { stickerId: 'cozy-sofa', ...fl(0.74, 0.52), width: 146, height: 100, zIndex: 9, zone: 'floor' },
      { stickerId: 'dining-table', ...fl(0.22, 0.68), width: 136, height: 96, zIndex: 10, zone: 'floor' },
      { stickerId: 'treasure-chest', ...fl(0.36, 0.46), width: 96, height: 84, zIndex: 11, zone: 'floor' },
      { stickerId: 'street-lamp', ...fl(0.86, 0.38), width: 70, height: 120, zIndex: 12, zone: 'floor' },
      { stickerId: 'balloon-bunch', ...fl(0.14, 0.52), width: 80, height: 100, zIndex: 13, zone: 'floor' },
      { stickerId: 'crystal-gem', ...fl(0.18, 0.84), width: 72, height: 72, zIndex: 14, zone: 'floor' },
      { stickerId: 'cozy-teacup', ...fl(0.22, 0.6), width: 64, height: 64, zIndex: 15, zone: 'floor' },
      { stickerId: 'berry-cupcake', ...fl(0.36, 0.82), width: 66, height: 74, zIndex: 16, zone: 'floor' },
      { stickerId: 'ribbon-gift', ...fl(0.7, 0.78), width: 74, height: 76, zIndex: 17, zone: 'floor' },
      { stickerId: 'blooming-flower', ...fl(0.84, 0.68), width: 78, height: 90, zIndex: 18, zone: 'floor' },
      { stickerId: 'fusion-crystal-crown', ...fl(0.54, 0.84), width: 84, height: 68, zIndex: 19, zone: 'floor' },
      { stickerId: 'star-princess', ...fl(0.46, 0.54), width: 102, height: 110, zIndex: 20, zone: 'floor' },
      { stickerId: 'fusion-dreamy-unicorn', ...fl(0.62, 0.58), width: 102, height: 102, zIndex: 21, zone: 'floor' },
      { stickerId: 'marshmallow-bunny', ...fl(0.52, 0.68), width: 94, height: 102, zIndex: 22, zone: 'floor' },
    ],
  },
];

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
  largePool: string[];
  smallPool: string[];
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
    largePool: ['park-slide', 'swing-set', 'seesaw', 'sandbox-castle', 'park-fountain', 'oak-tree', 'park-bench'],
    smallPool: ['balloon-bunch', 'blooming-flower', 'magic-mushroom', 'street-lamp', 'boba-tea', 'shiba-pup', 'mochi-cat'],
    wallPool: ['kite-banner', 'happy-cloud', 'pastel-rainbow', 'flutter-butterfly'],
  },
  {
    name: 'City Corner Plaza',
    worldCategory: 'city',
    themeId: 'toy-city',
    architecture: 'mini-city',
    wallLeftColor: '#FEF3C7',
    wallRightColor: '#FCE7F3',
    floorColor: '#FDE68A',
    floorPattern: 'solid',
    wallPattern: 'panels',
    accentColor: '#FB7185',
    largePool: ['mini-bus', 'ice-cream-cart', 'vending-machine', 'cafe-umbrella', 'park-bench', 'bicycle-stand'],
    smallPool: ['street-lamp', 'traffic-light', 'post-mailbox', 'fire-hydrant', 'city-signpost', 'balloon-bunch', 'shiba-pup'],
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
    largePool: ['bakery-counter', 'pastry-case', 'dining-table', 'cozy-sofa', 'pastel-fridge'],
    smallPool: ['espresso-machine', 'cash-register', 'berry-cupcake', 'sprinkled-donut', 'boba-tea', 'cozy-teacup', 'marshmallow-bunny'],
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
    largePool: ['pastel-fridge', 'kitchen-stove', 'bakery-counter', 'dining-table', 'mini-bookshelf'],
    smallPool: ['espresso-machine', 'berry-cupcake', 'sprinkled-donut', 'cozy-teacup', 'boba-tea', 'potted-monstera', 'mochi-cat'],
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
    largePool: ['flower-stall', 'oak-tree', 'bakery-counter', 'park-bench', 'park-fountain'],
    smallPool: ['bonsai-pot', 'potted-monstera', 'blooming-flower', 'magic-mushroom', 'cash-register', 'ribbon-gift', 'marshmallow-bunny'],
    wallPool: ['open-sign', 'hanging-ivy', 'flutter-butterfly', 'fairy-wand'],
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
    largePool: ['cozy-sofa', 'tv-console', 'mini-bookshelf', 'cozy-desk', 'arcade-machine'],
    smallPool: ['vinyl-player', 'studio-mic', 'pastel-boombox', 'cozy-lamp', 'boba-tea', 'honey-bear', 'fusion-disco-robot'],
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
    largePool: ['oak-tree', 'cozy-fireplace', 'park-fountain', 'dining-table', 'mini-bookshelf'],
    smallPool: ['bonsai-pot', 'cozy-teacup', 'potted-monstera', 'blooming-flower', 'magic-mushroom', 'mochi-cat', 'baby-dino'],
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
    largePool: ['arcade-machine', 'vending-machine', 'tv-console', 'bakery-counter', 'cozy-desk'],
    smallPool: ['cash-register', 'balloon-bunch', 'pastel-boombox', 'mint-skateboard', 'ribbon-gift', 'honey-bear', 'beep-robot'],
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
    largePool: ['cafe-umbrella', 'ice-cream-cart', 'park-bench', 'sandbox-castle', 'bicycle-stand'],
    smallPool: ['street-lamp', 'balloon-bunch', 'boba-tea', 'heart-sunglasses', 'bath-ducky', 'shiba-pup'],
    wallPool: ['pastel-rainbow', 'open-sign', 'polaroid-photo', 'twinkle-star'],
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
    largePool: ['mini-bookshelf', 'cozy-fireplace', 'cozy-sofa', 'cozy-desk', 'dining-table'],
    smallPool: ['bonsai-pot', 'cozy-lamp', 'cozy-teacup', 'vinyl-player', 'treasure-chest', 'honey-bear', 'star-princess'],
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
    largePool: ['bubble-bathtub', 'pastel-wardrobe', 'mini-bookshelf', 'lavender-armchair'],
    smallPool: ['bath-ducky', 'potted-monstera', 'crystal-gem', 'cozy-lamp', 'starlight-potion', 'star-princess'],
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
    largePool: ['tv-console', 'arcade-machine', 'retro-rocket', 'cozy-desk', 'vending-machine'],
    smallPool: ['starlight-potion', 'pastel-boombox', 'crystal-gem', 'beep-robot', 'fusion-space-cat', 'fusion-cyber-bunny'],
    wallPool: ['pastel-ufo', 'crescent-moon', 'twinkle-star', 'wall-clock'],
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
    largePool: ['cozy-fireplace', 'cloud-bed', 'oak-tree', 'cozy-sofa', 'dining-table', 'park-bench'],
    smallPool: ['street-lamp', 'cozy-teacup', 'sprinkled-donut', 'ribbon-gift', 'cozy-lamp', 'honey-bear', 'mochi-cat'],
    wallPool: ['happy-cloud', 'kite-banner', 'crescent-moon', 'twinkle-star'],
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
    largePool: ['cloud-bed', 'pastel-wardrobe', 'cozy-sofa', 'cozy-desk', 'tv-console'],
    smallPool: ['cozy-lamp', 'potted-monstera', 'mint-skateboard', 'ribbon-gift', 'boba-tea', 'mochi-cat', 'marshmallow-bunny'],
    wallPool: ['cork-board', 'wall-shelf', 'polaroid-photo', 'wall-clock'],
  },
];

const ENDLESS_SLOTS: Array<{ pos: { x: number; y: number }; zone: LevelStickerTarget['zone']; kind: 'rug' | 'wall' | 'large' | 'small' }> = [
  { pos: fl(0.52, 0.58), zone: 'rug', kind: 'rug' },
  { pos: lw(0.24, 0.36), zone: 'left-wall', kind: 'wall' },
  { pos: lw(0.66, 0.36), zone: 'left-wall', kind: 'wall' },
  { pos: rw(0.24, 0.38), zone: 'right-wall', kind: 'wall' },
  { pos: fl(0.22, 0.36), zone: 'floor', kind: 'large' },
  { pos: fl(0.48, 0.2), zone: 'floor', kind: 'large' },
  { pos: fl(0.74, 0.24), zone: 'floor', kind: 'large' },
  { pos: fl(0.22, 0.66), zone: 'floor', kind: 'large' },
  { pos: fl(0.74, 0.54), zone: 'floor', kind: 'large' },
  { pos: fl(0.52, 0.52), zone: 'floor', kind: 'large' },
  { pos: fl(0.16, 0.84), zone: 'floor', kind: 'small' },
  { pos: fl(0.36, 0.82), zone: 'floor', kind: 'small' },
  { pos: fl(0.56, 0.82), zone: 'floor', kind: 'small' },
  { pos: fl(0.76, 0.74), zone: 'floor', kind: 'small' },
  { pos: fl(0.86, 0.4), zone: 'floor', kind: 'small' },
  { pos: fl(0.44, 0.64), zone: 'floor', kind: 'small' },
  { pos: fl(0.62, 0.62), zone: 'floor', kind: 'small' },
  { pos: lw(0.84, 0.56), zone: 'left-wall', kind: 'wall' },
  { pos: fl(0.32, 0.48), zone: 'floor', kind: 'small' },
  { pos: fl(0.66, 0.42), zone: 'floor', kind: 'small' },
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
      rewardStars: cfg.rewardStars,
      targets: cfg.slots.map((slot, idx) => toTarget(safeNum, idx, slot)),
      isProcedural: false,
    };
  }

  // Endless Multi-World Procedural Levels (Level 16 -> ∞!)
  const rand = seededRand(safeNum * 9973 + 42);
  const preset = ENDLESS_WORLD_PRESETS[(safeNum - HANDCRAFTED_LEVELS.length - 1) % ENDLESS_WORLD_PRESETS.length];
  const theme = ROOM_THEMES_BY_ID[preset.themeId] ?? ROOM_THEMES[(safeNum - 1) % ROOM_THEMES.length];
  const adj = ENDLESS_ADJECTIVES[Math.floor(rand() * ENDLESS_ADJECTIVES.length)];

  const targetCount = Math.min(ENDLESS_SLOTS.length, 15 + ((safeNum - 16) % 6));
  const usedStickerIds = new Set<string>();
  const targets: LevelStickerTarget[] = [];

  for (let i = 0; i < targetCount; i++) {
    const slot = ENDLESS_SLOTS[i];
    const basePool =
      slot.kind === 'rug'
        ? [preset.worldCategory === 'playground' || preset.worldCategory === 'outdoor' ? 'picnic-blanket' : 'fluffy-rug']
        : slot.kind === 'wall'
          ? preset.wallPool
          : slot.kind === 'large'
            ? preset.largePool
            : preset.smallPool;

    const fresh = basePool.filter((id) => !usedStickerIds.has(id));
    const pool = fresh.length > 0 ? fresh : basePool;
    const stickerId = pool[Math.floor(rand() * pool.length)];
    usedStickerIds.add(stickerId);

    const def = BUILTIN_STICKERS_BY_ID[stickerId];
    const scale = slot.kind === 'rug' ? 1.1 : slot.kind === 'wall' ? 0.9 : 0.94;
    const width = Math.round((def?.defaultWidth ?? 104) * scale);
    const height = Math.round((def?.defaultHeight ?? 104) * scale);

    const rawX = slot.pos.x + (slot.zone === 'floor' ? Math.round((rand() - 0.5) * 16) : 0);
    const rawY = slot.pos.y + (slot.zone === 'floor' ? Math.round((rand() - 0.5) * 12) : 0);
    const clamped =
      slot.zone === 'left-wall' || slot.zone === 'right-wall'
        ? clampStickerToSurface(rawX, rawY, width, height, slot.zone, false)
        : { x: rawX, y: rawY };

    targets.push({
      targetId: `lvl_${safeNum}_t_${i}`,
      stickerId,
      x: clamped.x,
      y: clamped.y,
      width,
      height,
      rotation: 0,
      scaleX: slot.kind === 'small' && rand() > 0.7 ? -1 : 1,
      zIndex: i + 1,
      zone: slot.zone,
    });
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

  return {
    levelNumber: safeNum,
    title: `${adj} ${preset.name}`,
    subtitle: `Endless Level ${safeNum} • Decorate all ${targets.length} items!`,
    worldCategory: preset.worldCategory,
    themeId: preset.themeId,
    customization,
    difficulty: safeNum % 3 === 0 ? 'master' : 'hard',
    silhouetteMode: 'sparkle',
    snapRadius: Math.max(48, 58 - Math.min(10, Math.floor((safeNum - 15) / 4))),
    rewardStars: 30 + Math.min(40, Math.floor((safeNum - 15) * 2)),
    targets,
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
