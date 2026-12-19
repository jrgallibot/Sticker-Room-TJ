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

  // Guarantee wall stickers sit 100% flush inside their isometric wall bounds (never clipping edges or baseboard)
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
 * Handcrafted Progressive Campaign Levels (Levels 1 - 12):
 * EVERY SINGLE LEVEL features a completely distinct room theme & architectural design!
 * Smoothly progresses from Easy (5 stickers, ghost silhouettes) → Medium (outline) → Hard/Master (sparkle).
 */
const HANDCRAFTED_LEVELS: Array<{
  title: string;
  subtitle: string;
  themeId: RoomThemeId;
  difficulty: LevelDifficulty;
  silhouetteMode: SilhouetteMode;
  snapRadius: number;
  rewardStars: number;
  customizationPatch?: Partial<RoomCustomization>;
  slots: SlotTemplate[];
}> = [
  // LEVEL 1 — Super Easy (5 stickers) — Pastel Bedroom (inspired by cozy pink bedroom)
  {
    title: 'Mochi’s Pastel Bedroom',
    subtitle: 'Drag each sticker onto its matching shadow in the room!',
    themeId: 'dream-bedroom',
    difficulty: 'easy',
    silhouetteMode: 'ghost',
    snapRadius: 88,
    rewardStars: 10,
    slots: [
      { stickerId: 'fluffy-rug', ...fl(0.5, 0.54), width: 205, height: 118, zIndex: 1, zone: 'rug' },
      { stickerId: 'polaroid-photo', ...lw(0.32, 0.44), width: 88, height: 96, zIndex: 2, zone: 'left-wall' },
      { stickerId: 'lavender-armchair', ...fl(0.24, 0.56), width: 136, height: 124, zIndex: 4, zone: 'floor' },
      { stickerId: 'potted-monstera', ...fl(0.68, 0.28), width: 92, height: 110, zIndex: 5, zone: 'floor' },
      { stickerId: 'mochi-cat', ...fl(0.52, 0.48), width: 112, height: 112, zIndex: 6, zone: 'floor' },
    ],
  },
  // LEVEL 2 — Easy (6 stickers) — Tiled Bubble Bath Spa (completely new room!)
  {
    title: 'Bubble Bath Spa',
    subtitle: 'Decorate the sparkling ceramic-tiled bathroom!',
    themeId: 'underwater-kingdom',
    difficulty: 'easy',
    silhouetteMode: 'ghost',
    snapRadius: 84,
    rewardStars: 12,
    slots: [
      { stickerId: 'fluffy-rug', ...fl(0.56, 0.56), width: 186, height: 106, zIndex: 1, zone: 'rug' },
      { stickerId: 'hanging-ivy', ...lw(0.28, 0.42), width: 86, height: 106, zIndex: 2, zone: 'left-wall' },
      { stickerId: 'happy-cloud', ...lw(0.68, 0.38), width: 104, height: 82, zIndex: 3, zone: 'left-wall' },
      { stickerId: 'bubble-bathtub', ...fl(0.28, 0.5), width: 162, height: 126, zIndex: 4, zone: 'floor' },
      { stickerId: 'mini-bookshelf', ...fl(0.64, 0.24), width: 108, height: 124, zIndex: 5, zone: 'floor' },
      { stickerId: 'bath-ducky', ...fl(0.54, 0.54), width: 88, height: 88, zIndex: 6, zone: 'floor' },
    ],
  },
  // LEVEL 3 — Easy (7 stickers) — Sweet Candy Café (striped awning & bakery floor!)
  {
    title: 'Sweet Candy Café',
    subtitle: 'Arrange cupcakes, boba & sweet bakery friends!',
    themeId: 'candy-world',
    difficulty: 'easy',
    silhouetteMode: 'ghost',
    snapRadius: 80,
    rewardStars: 14,
    slots: [
      { stickerId: 'fluffy-rug', ...fl(0.52, 0.54), width: 190, height: 110, zIndex: 1, zone: 'rug' },
      { stickerId: 'pastel-rainbow', ...lw(0.46, 0.42), width: 126, height: 88, zIndex: 2, zone: 'left-wall' },
      { stickerId: 'cozy-desk', ...fl(0.24, 0.52), width: 146, height: 116, zIndex: 3, zone: 'floor' },
      { stickerId: 'berry-cupcake', ...fl(0.18, 0.46), width: 72, height: 80, zIndex: 5, zone: 'floor' },
      { stickerId: 'boba-tea', ...fl(0.32, 0.38), width: 68, height: 90, zIndex: 6, zone: 'floor' },
      { stickerId: 'sprinkled-donut', ...fl(0.7, 0.42), width: 84, height: 84, zIndex: 7, zone: 'floor' },
      { stickerId: 'shiba-pup', ...fl(0.52, 0.5), width: 108, height: 104, zIndex: 8, zone: 'floor' },
    ],
  },
  // LEVEL 4 — Medium (8 stickers, outline silhouettes) — Botanical Fairy Sunroom!
  {
    title: 'Botanical Fairy Sunroom',
    subtitle: 'Now match stickers using their room outlines!',
    themeId: 'magical-forest',
    difficulty: 'medium',
    silhouetteMode: 'outline',
    snapRadius: 74,
    rewardStars: 16,
    slots: [
      { stickerId: 'fluffy-rug', ...fl(0.5, 0.54), width: 190, height: 108, zIndex: 1, zone: 'rug' },
      { stickerId: 'hanging-ivy', ...lw(0.26, 0.44), width: 86, height: 108, zIndex: 2, zone: 'left-wall' },
      { stickerId: 'flutter-butterfly', ...lw(0.68, 0.38), width: 86, height: 82, zIndex: 3, zone: 'left-wall' },
      { stickerId: 'fairy-wand', ...rw(0.24, 0.44), width: 78, height: 90, zIndex: 4, zone: 'right-wall' },
      { stickerId: 'lavender-armchair', ...fl(0.26, 0.52), width: 128, height: 118, zIndex: 5, zone: 'floor' },
      { stickerId: 'magic-mushroom', ...fl(0.2, 0.72), width: 88, height: 92, zIndex: 6, zone: 'floor' },
      { stickerId: 'blooming-flower', ...fl(0.74, 0.36), width: 86, height: 100, zIndex: 7, zone: 'floor' },
      { stickerId: 'marshmallow-bunny', ...fl(0.52, 0.5), width: 104, height: 112, zIndex: 8, zone: 'floor' },
    ],
  },
  // LEVEL 5 — Medium (9 stickers) — Starlight Space Deck!
  {
    title: 'Starlight Space Deck',
    subtitle: 'Build a neon cosmic observatory in outer space!',
    themeId: 'space-adventure',
    difficulty: 'medium',
    silhouetteMode: 'outline',
    snapRadius: 72,
    rewardStars: 18,
    slots: [
      { stickerId: 'pastel-ufo', ...lw(0.38, 0.42), width: 118, height: 84, zIndex: 1, zone: 'left-wall' },
      { stickerId: 'crescent-moon', ...lw(0.76, 0.36), width: 82, height: 82, zIndex: 2, zone: 'left-wall' },
      { stickerId: 'twinkle-star', ...rw(0.24, 0.42), width: 72, height: 72, zIndex: 3, zone: 'right-wall' },
      { stickerId: 'cozy-desk', ...fl(0.26, 0.5), width: 144, height: 114, zIndex: 4, zone: 'floor' },
      { stickerId: 'retro-rocket', ...fl(0.7, 0.32), width: 104, height: 124, zIndex: 5, zone: 'floor' },
      { stickerId: 'starlight-potion', ...fl(0.24, 0.34), width: 70, height: 86, zIndex: 6, zone: 'floor' },
      { stickerId: 'pastel-boombox', ...fl(0.64, 0.64), width: 102, height: 78, zIndex: 7, zone: 'floor' },
      { stickerId: 'beep-robot', ...fl(0.48, 0.48), width: 104, height: 114, zIndex: 8, zone: 'floor' },
      { stickerId: 'fusion-space-cat', ...fl(0.42, 0.72), width: 104, height: 108, zIndex: 9, zone: 'floor' },
    ],
  },
  // LEVEL 6 — Medium (10 stickers) — Sunny Dino Terrace!
  {
    title: 'Sunny Dino Terrace',
    subtitle: 'Create a warm prehistoric hangout for Minty Dino!',
    themeId: 'dinosaur-island',
    difficulty: 'medium',
    silhouetteMode: 'outline',
    snapRadius: 70,
    rewardStars: 20,
    slots: [
      { stickerId: 'fluffy-rug', ...fl(0.5, 0.56), width: 185, height: 105, zIndex: 1, zone: 'rug' },
      { stickerId: 'hanging-ivy', ...lw(0.28, 0.42), width: 86, height: 106, zIndex: 2, zone: 'left-wall' },
      { stickerId: 'happy-cloud', ...lw(0.7, 0.38), width: 104, height: 82, zIndex: 3, zone: 'left-wall' },
      { stickerId: 'flutter-butterfly', ...rw(0.24, 0.44), width: 78, height: 74, zIndex: 4, zone: 'right-wall' },
      { stickerId: 'cloud-bed', ...fl(0.24, 0.52), width: 154, height: 122, zIndex: 5, zone: 'floor' },
      { stickerId: 'treasure-chest', ...fl(0.66, 0.28), width: 112, height: 96, zIndex: 6, zone: 'floor' },
      { stickerId: 'potted-monstera', ...fl(0.2, 0.74), width: 90, height: 108, zIndex: 7, zone: 'floor' },
      { stickerId: 'magic-mushroom', ...fl(0.76, 0.46), width: 84, height: 88, zIndex: 8, zone: 'floor' },
      { stickerId: 'ribbon-gift', ...fl(0.42, 0.76), width: 78, height: 80, zIndex: 9, zone: 'floor' },
      { stickerId: 'baby-dino', ...fl(0.5, 0.5), width: 116, height: 112, zIndex: 10, zone: 'floor' },
    ],
  },
  // LEVEL 7 — Medium (11 stickers) — Lagoon Beach Cabana!
  {
    title: 'Lagoon Beach Cabana',
    subtitle: 'Style a breezy seaside cabana with summer treats!',
    themeId: 'ocean-paradise',
    difficulty: 'medium',
    silhouetteMode: 'outline',
    snapRadius: 68,
    rewardStars: 22,
    slots: [
      { stickerId: 'fluffy-rug', ...fl(0.5, 0.54), width: 188, height: 106, zIndex: 1, zone: 'rug' },
      { stickerId: 'pastel-rainbow', ...lw(0.36, 0.4), width: 118, height: 82, zIndex: 2, zone: 'left-wall' },
      { stickerId: 'polaroid-photo', ...lw(0.76, 0.44), width: 82, height: 90, zIndex: 3, zone: 'left-wall' },
      { stickerId: 'twinkle-star', ...rw(0.24, 0.42), width: 72, height: 72, zIndex: 4, zone: 'right-wall' },
      { stickerId: 'lavender-armchair', ...fl(0.26, 0.5), width: 126, height: 116, zIndex: 5, zone: 'floor' },
      { stickerId: 'bubble-bathtub', ...fl(0.62, 0.26), width: 146, height: 114, zIndex: 6, zone: 'floor' },
      { stickerId: 'potted-monstera', ...fl(0.2, 0.74), width: 86, height: 102, zIndex: 7, zone: 'floor' },
      { stickerId: 'boba-tea', ...fl(0.72, 0.54), width: 70, height: 92, zIndex: 8, zone: 'floor' },
      { stickerId: 'heart-sunglasses', ...fl(0.48, 0.78), width: 92, height: 60, zIndex: 9, zone: 'floor' },
      { stickerId: 'bath-ducky', ...fl(0.62, 0.22), width: 74, height: 74, zIndex: 10, zone: 'floor' },
      { stickerId: 'shiba-pup', ...fl(0.48, 0.52), width: 106, height: 102, zIndex: 11, zone: 'floor' },
    ],
  },
  // LEVEL 8 — Hard (12 stickers, subtle sparkle clues!) — Toy City Playroom Loft!
  {
    title: 'Toy City Playroom',
    subtitle: 'Hard Mode: Follow the gentle sparkles or tap the Loupe Hint!',
    themeId: 'toy-city',
    difficulty: 'hard',
    silhouetteMode: 'sparkle',
    snapRadius: 62,
    rewardStars: 26,
    slots: [
      { stickerId: 'fluffy-rug', ...fl(0.5, 0.54), width: 192, height: 110, zIndex: 1, zone: 'rug' },
      { stickerId: 'polaroid-photo', ...lw(0.26, 0.44), width: 80, height: 88, zIndex: 2, zone: 'left-wall' },
      { stickerId: 'pastel-rainbow', ...lw(0.68, 0.38), width: 118, height: 82, zIndex: 3, zone: 'left-wall' },
      { stickerId: 'cozy-desk', ...fl(0.22, 0.52), width: 140, height: 110, zIndex: 4, zone: 'floor' },
      { stickerId: 'mini-bookshelf', ...fl(0.42, 0.22), width: 100, height: 112, zIndex: 5, zone: 'floor' },
      { stickerId: 'pastel-wardrobe', ...fl(0.68, 0.24), width: 108, height: 136, zIndex: 6, zone: 'floor' },
      { stickerId: 'mint-skateboard', ...fl(0.2, 0.76), width: 80, height: 102, zIndex: 7, zone: 'floor' },
      { stickerId: 'pastel-boombox', ...fl(0.76, 0.48), width: 104, height: 80, zIndex: 8, zone: 'floor' },
      { stickerId: 'ribbon-gift', ...fl(0.42, 0.76), width: 80, height: 82, zIndex: 9, zone: 'floor' },
      { stickerId: 'cozy-lamp', ...fl(0.2, 0.36), width: 68, height: 86, zIndex: 10, zone: 'floor' },
      { stickerId: 'honey-bear', ...fl(0.6, 0.62), width: 96, height: 102, zIndex: 11, zone: 'floor' },
      { stickerId: 'shiba-pup', ...fl(0.46, 0.48), width: 102, height: 98, zIndex: 12, zone: 'floor' },
    ],
  },
  // LEVEL 9 — Hard (12 stickers) — Royal Pastel Castle Tower!
  {
    title: 'Royal Pastel Castle',
    subtitle: 'Decorate Starlight Princess’s arched royal tower!',
    themeId: 'fantasy-castle',
    difficulty: 'hard',
    silhouetteMode: 'sparkle',
    snapRadius: 60,
    rewardStars: 28,
    slots: [
      { stickerId: 'fluffy-rug', ...fl(0.5, 0.54), width: 196, height: 112, zIndex: 1, zone: 'rug' },
      { stickerId: 'twinkle-star', ...lw(0.26, 0.44), width: 76, height: 76, zIndex: 2, zone: 'left-wall' },
      { stickerId: 'crescent-moon', ...lw(0.68, 0.38), width: 82, height: 82, zIndex: 3, zone: 'left-wall' },
      { stickerId: 'fairy-wand', ...rw(0.24, 0.44), width: 78, height: 90, zIndex: 4, zone: 'right-wall' },
      { stickerId: 'cloud-bed', ...fl(0.24, 0.5), width: 154, height: 122, zIndex: 5, zone: 'floor' },
      { stickerId: 'treasure-chest', ...fl(0.46, 0.22), width: 104, height: 90, zIndex: 6, zone: 'floor' },
      { stickerId: 'lavender-armchair', ...fl(0.7, 0.34), width: 124, height: 114, zIndex: 7, zone: 'floor' },
      { stickerId: 'crystal-gem', ...fl(0.22, 0.74), width: 76, height: 76, zIndex: 8, zone: 'floor' },
      { stickerId: 'cozy-teacup', ...fl(0.7, 0.62), width: 74, height: 74, zIndex: 9, zone: 'floor' },
      { stickerId: 'berry-cupcake', ...fl(0.38, 0.76), width: 74, height: 82, zIndex: 10, zone: 'floor' },
      { stickerId: 'fusion-crystal-crown', ...fl(0.54, 0.8), width: 86, height: 70, zIndex: 11, zone: 'floor' },
      { stickerId: 'star-princess', ...fl(0.5, 0.48), width: 106, height: 114, zIndex: 12, zone: 'floor' },
    ],
  },
  // LEVEL 10 — Hard (13 stickers) — Sparkle Robot Cyber Lab!
  {
    title: 'Sparkle Robot Lab',
    subtitle: 'Organize gadgets, potions, and dancing bots!',
    themeId: 'robot-laboratory',
    difficulty: 'hard',
    silhouetteMode: 'sparkle',
    snapRadius: 58,
    rewardStars: 30,
    slots: [
      { stickerId: 'fluffy-rug', ...fl(0.5, 0.56), width: 184, height: 104, zIndex: 1, zone: 'rug' },
      { stickerId: 'pastel-ufo', ...lw(0.36, 0.42), width: 116, height: 84, zIndex: 2, zone: 'left-wall' },
      { stickerId: 'twinkle-star', ...lw(0.78, 0.36), width: 72, height: 72, zIndex: 3, zone: 'left-wall' },
      { stickerId: 'cozy-desk', ...fl(0.24, 0.48), width: 142, height: 112, zIndex: 4, zone: 'floor' },
      { stickerId: 'mini-bookshelf', ...fl(0.68, 0.26), width: 108, height: 124, zIndex: 5, zone: 'floor' },
      { stickerId: 'retro-rocket', ...fl(0.18, 0.72), width: 94, height: 112, zIndex: 6, zone: 'floor' },
      { stickerId: 'starlight-potion', ...fl(0.2, 0.34), width: 70, height: 86, zIndex: 7, zone: 'floor' },
      { stickerId: 'cozy-lamp', ...fl(0.32, 0.36), width: 66, height: 84, zIndex: 8, zone: 'floor' },
      { stickerId: 'pastel-boombox', ...fl(0.76, 0.5), width: 102, height: 78, zIndex: 9, zone: 'floor' },
      { stickerId: 'crystal-gem', ...fl(0.48, 0.24), width: 74, height: 74, zIndex: 10, zone: 'floor' },
      { stickerId: 'beep-robot', ...fl(0.46, 0.48), width: 102, height: 112, zIndex: 11, zone: 'floor' },
      { stickerId: 'fusion-cyber-bunny', ...fl(0.62, 0.62), width: 98, height: 104, zIndex: 12, zone: 'floor' },
      { stickerId: 'fusion-robo-bloom', ...fl(0.36, 0.74), width: 94, height: 100, zIndex: 13, zone: 'floor' },
    ],
  },
  // LEVEL 11 — Hard (14 stickers) — Winter Cocoa Frost Cabin!
  {
    title: 'Winter Cocoa Cabin',
    subtitle: 'Make a warm, twinkling frost retreat!',
    themeId: 'winter-wonderland',
    difficulty: 'hard',
    silhouetteMode: 'sparkle',
    snapRadius: 56,
    rewardStars: 32,
    slots: [
      { stickerId: 'fluffy-rug', ...fl(0.5, 0.54), width: 196, height: 112, zIndex: 1, zone: 'rug' },
      { stickerId: 'happy-cloud', ...lw(0.3, 0.42), width: 104, height: 82, zIndex: 2, zone: 'left-wall' },
      { stickerId: 'crescent-moon', ...lw(0.72, 0.38), width: 80, height: 80, zIndex: 3, zone: 'left-wall' },
      { stickerId: 'twinkle-star', ...rw(0.24, 0.44), width: 72, height: 72, zIndex: 4, zone: 'right-wall' },
      { stickerId: 'fusion-rainbow-cloud', x: 500, y: 146, width: 108, height: 88, zIndex: 5, zone: 'ceiling' },
      { stickerId: 'cloud-bed', ...fl(0.24, 0.48), width: 152, height: 120, zIndex: 6, zone: 'floor' },
      { stickerId: 'pastel-wardrobe', ...fl(0.46, 0.18), width: 100, height: 126, zIndex: 7, zone: 'floor' },
      { stickerId: 'lavender-armchair', ...fl(0.7, 0.34), width: 124, height: 114, zIndex: 8, zone: 'floor' },
      { stickerId: 'ribbon-gift', ...fl(0.2, 0.74), width: 80, height: 82, zIndex: 9, zone: 'floor' },
      { stickerId: 'cozy-teacup', ...fl(0.38, 0.76), width: 74, height: 74, zIndex: 10, zone: 'floor' },
      { stickerId: 'cozy-lamp', ...fl(0.76, 0.52), width: 72, height: 90, zIndex: 11, zone: 'floor' },
      { stickerId: 'sprinkled-donut', ...fl(0.64, 0.72), width: 76, height: 76, zIndex: 12, zone: 'floor' },
      { stickerId: 'honey-bear', ...fl(0.44, 0.48), width: 98, height: 104, zIndex: 13, zone: 'floor' },
      { stickerId: 'mochi-cat', ...fl(0.58, 0.54), width: 96, height: 96, zIndex: 14, zone: 'floor' },
    ],
  },
  // LEVEL 12 — Master Finale of Campaign 1 (15 stickers) — Jungle Treehouse Fiesta!
  {
    title: 'Jungle Treehouse Fiesta',
    subtitle: 'Master Room! Complete to enter Endless Sticktopia!',
    themeId: 'jungle-adventure',
    difficulty: 'master',
    silhouetteMode: 'sparkle',
    snapRadius: 54,
    rewardStars: 40,
    slots: [
      { stickerId: 'fluffy-rug', ...fl(0.5, 0.54), width: 196, height: 112, zIndex: 1, zone: 'rug' },
      { stickerId: 'hanging-ivy', ...lw(0.24, 0.44), width: 84, height: 106, zIndex: 2, zone: 'left-wall' },
      { stickerId: 'pastel-rainbow', ...lw(0.68, 0.38), width: 118, height: 84, zIndex: 3, zone: 'left-wall' },
      { stickerId: 'flutter-butterfly', ...rw(0.24, 0.44), width: 78, height: 74, zIndex: 4, zone: 'right-wall' },
      { stickerId: 'lavender-armchair', ...fl(0.22, 0.52), width: 126, height: 116, zIndex: 5, zone: 'floor' },
      { stickerId: 'bubble-bathtub', ...fl(0.46, 0.24), width: 134, height: 106, zIndex: 6, zone: 'floor' },
      { stickerId: 'mini-bookshelf', ...fl(0.7, 0.24), width: 108, height: 122, zIndex: 7, zone: 'floor' },
      { stickerId: 'potted-monstera', ...fl(0.18, 0.74), width: 86, height: 102, zIndex: 8, zone: 'floor' },
      { stickerId: 'blooming-flower', ...fl(0.78, 0.44), width: 82, height: 96, zIndex: 9, zone: 'floor' },
      { stickerId: 'magic-mushroom', ...fl(0.36, 0.76), width: 82, height: 86, zIndex: 10, zone: 'floor' },
      { stickerId: 'boba-tea', ...fl(0.68, 0.68), width: 70, height: 92, zIndex: 11, zone: 'floor' },
      { stickerId: 'heart-sunglasses', ...fl(0.52, 0.82), width: 90, height: 58, zIndex: 12, zone: 'floor' },
      { stickerId: 'bath-ducky', ...fl(0.46, 0.18), width: 70, height: 70, zIndex: 13, zone: 'floor' },
      { stickerId: 'baby-dino', ...fl(0.44, 0.48), width: 106, height: 102, zIndex: 14, zone: 'floor' },
      { stickerId: 'fusion-dreamy-unicorn', ...fl(0.6, 0.52), width: 106, height: 106, zIndex: 15, zone: 'floor' },
    ],
  },
];

// Deterministic PRNG for Endless Levels (Level 13 -> ∞)
function seededRand(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** Parametric room anchors guaranteeing 100% wall accuracy and clean floor depth in Endless mode. */
const ENDLESS_ANCHORS: Array<{
  pos: { x: number; y: number };
  zone: LevelStickerTarget['zone'];
  pool: string[];
  scale?: number;
}> = [
  { pos: fl(0.5, 0.54), zone: 'rug', pool: ['fluffy-rug'], scale: 1.15 },
  { pos: lw(0.28, 0.44), zone: 'left-wall', pool: ['hanging-ivy', 'polaroid-photo', 'twinkle-star', 'happy-cloud'] },
  { pos: lw(0.7, 0.38), zone: 'left-wall', pool: ['pastel-rainbow', 'pastel-ufo', 'crescent-moon', 'happy-cloud'] },
  { pos: rw(0.24, 0.44), zone: 'right-wall', pool: ['flutter-butterfly', 'fairy-wand', 'twinkle-star', 'crescent-moon'] },
  { pos: fl(0.24, 0.5), zone: 'floor', pool: ['cloud-bed', 'lavender-armchair', 'cozy-desk', 'bubble-bathtub'] },
  { pos: fl(0.68, 0.26), zone: 'floor', pool: ['pastel-wardrobe', 'mini-bookshelf', 'lavender-armchair', 'treasure-chest'] },
  { pos: fl(0.46, 0.24), zone: 'floor', pool: ['cozy-desk', 'treasure-chest', 'mini-bookshelf', 'bubble-bathtub'] },
  { pos: fl(0.2, 0.74), zone: 'floor', pool: ['potted-monstera', 'magic-mushroom', 'mint-skateboard', 'retro-rocket'] },
  { pos: fl(0.76, 0.48), zone: 'floor', pool: ['blooming-flower', 'pastel-boombox', 'cozy-lamp', 'potted-monstera'] },
  { pos: fl(0.38, 0.76), zone: 'floor', pool: ['ribbon-gift', 'berry-cupcake', 'sprinkled-donut', 'crystal-gem'] },
  { pos: fl(0.66, 0.68), zone: 'floor', pool: ['boba-tea', 'cozy-teacup', 'starlight-potion', 'ribbon-gift'] },
  { pos: fl(0.52, 0.82), zone: 'floor', pool: ['heart-sunglasses', 'fusion-crystal-crown', 'cozy-teacup', 'berry-cupcake'] },
  { pos: fl(0.44, 0.48), zone: 'floor', pool: ['mochi-cat', 'marshmallow-bunny', 'shiba-pup', 'baby-dino', 'beep-robot', 'star-princess', 'honey-bear'] },
  { pos: fl(0.6, 0.54), zone: 'floor', pool: ['fusion-space-cat', 'fusion-dreamy-unicorn', 'fusion-cyber-bunny', 'fusion-robo-bloom', 'fusion-astro-dino', 'fusion-disco-robot'] },
  { pos: fl(0.26, 0.34), zone: 'floor', pool: ['bath-ducky', 'starlight-potion', 'cozy-lamp', 'crystal-gem'] },
  { pos: { x: 500, y: 146 }, zone: 'ceiling', pool: ['fusion-rainbow-cloud', 'fusion-starlight-castle', 'fusion-candy-cloud'] },
  { pos: fl(0.44, 0.66), zone: 'floor', pool: ['fusion-cosmic-cupcake', 'fusion-magical-garden', 'sprinkled-donut'] },
  { pos: lw(0.5, 0.64), zone: 'left-wall', pool: ['polaroid-photo', 'twinkle-star', 'flutter-butterfly'] },
];

/** Curated distinct room presets for Endless Mode (includes Zen Garden & Vintage Library from Image 1!). */
const ENDLESS_ROOM_PRESETS: Array<{
  name: string;
  themeId: RoomThemeId;
  architecture: RoomArchitectureStyle;
  wallLeftColor: string;
  wallRightColor: string;
  floorColor: string;
  floorPattern: FloorPattern;
  wallPattern: WallPattern;
  accentColor: string;
}> = [
  {
    name: 'Zen Tea Garden',
    themeId: 'magical-forest',
    architecture: 'zen-garden',
    wallLeftColor: '#FEF3C7',
    wallRightColor: '#FDE68A',
    floorColor: '#D9F99D',
    floorPattern: 'tiles',
    wallPattern: 'slats',
    accentColor: '#84CC16',
  },
  {
    name: 'Vintage Book Study',
    themeId: 'fantasy-castle',
    architecture: 'vintage-library',
    wallLeftColor: '#FDE68A',
    wallRightColor: '#FED7AA',
    floorColor: '#FDBA74',
    floorPattern: 'planks',
    wallPattern: 'panels',
    accentColor: '#B45309',
  },
  {
    name: 'Pastel Bath Retreat',
    themeId: 'underwater-kingdom',
    architecture: 'tiled-spa',
    wallLeftColor: '#E0F2FE',
    wallRightColor: '#CCFBF1',
    floorColor: '#BAE6FD',
    floorPattern: 'tiles',
    wallPattern: 'tiles',
    accentColor: '#0EA5E9',
  },
  {
    name: 'Neon Cyber Bedroom',
    themeId: 'space-adventure',
    architecture: 'space-deck',
    wallLeftColor: '#3B0764',
    wallRightColor: '#312E81',
    floorColor: '#4C1D95',
    floorPattern: 'stars',
    wallPattern: 'grid',
    accentColor: '#EC4899',
  },
  {
    name: 'Strawberry Bakery',
    themeId: 'candy-world',
    architecture: 'sweet-cafe',
    wallLeftColor: '#FCE7F3',
    wallRightColor: '#FEF3C7',
    floorColor: '#FBCFE8',
    floorPattern: 'checkered',
    wallPattern: 'stripes',
    accentColor: '#F472B6',
  },
  {
    name: 'Botanical Balcony',
    themeId: 'jungle-adventure',
    architecture: 'fairy-sunroom',
    wallLeftColor: '#DCFCE7',
    wallRightColor: '#FEF9C3',
    floorColor: '#FEF3C7',
    floorPattern: 'tiles',
    wallPattern: 'panels',
    accentColor: '#22C55E',
  },
  {
    name: 'Glacier Cocoa Loft',
    themeId: 'winter-wonderland',
    architecture: 'frost-cabin',
    wallLeftColor: '#E0F2FE',
    wallRightColor: '#EDE9FE',
    floorColor: '#E2E8F0',
    floorPattern: 'planks',
    wallPattern: 'slats',
    accentColor: '#38BDF8',
  },
  {
    name: 'Sunlit Toy Studio',
    themeId: 'toy-city',
    architecture: 'playroom-loft',
    wallLeftColor: '#FEF9C3',
    wallRightColor: '#BAE6FD',
    floorColor: '#FED7AA',
    floorPattern: 'checkered',
    wallPattern: 'dots',
    accentColor: '#FB923C',
  },
  {
    name: 'Coral Lagoon Cabana',
    themeId: 'ocean-paradise',
    architecture: 'beach-cabana',
    wallLeftColor: '#CCFBF1',
    wallRightColor: '#E0F2FE',
    floorColor: '#FEF08A',
    floorPattern: 'waves',
    wallPattern: 'slats',
    accentColor: '#14B8A6',
  },
  {
    name: 'Hologram Bot Studio',
    themeId: 'robot-laboratory',
    architecture: 'cyber-lab',
    wallLeftColor: '#CFFAFE',
    wallRightColor: '#DBEAFE',
    floorColor: '#E2E8F0',
    floorPattern: 'tiles',
    wallPattern: 'grid',
    accentColor: '#06B6D4',
  },
  {
    name: 'Amber Canyon Terrace',
    themeId: 'dinosaur-island',
    architecture: 'dino-terrace',
    wallLeftColor: '#FFEDD5',
    wallRightColor: '#FEF08A',
    floorColor: '#FDBA74',
    floorPattern: 'tiles',
    wallPattern: 'panels',
    accentColor: '#EA580C',
  },
  {
    name: 'Cloud Nine Suite',
    themeId: 'dream-bedroom',
    architecture: 'pastel-bedroom',
    wallLeftColor: '#EDE9FE',
    wallRightColor: '#FCE7F3',
    floorColor: '#FEF3C7',
    floorPattern: 'planks',
    wallPattern: 'dots',
    accentColor: '#A855F7',
  },
];

const ENDLESS_ADJECTIVES = [
  'Dreamy', 'Sparkling', 'Cozy', 'Starlight', 'Pastel', 'Enchanted',
  'Sunny', 'Fluffy', 'Rainbow', 'Magical', 'Crystal', 'Wonder',
];

export function getLevelDefinition(levelNumber: number): RoomLevelDefinition {
  const safeNum = Math.max(1, Math.floor(levelNumber));

  // Handcrafted Campaign Levels 1..12 (every level has a unique room theme & architecture!)
  if (safeNum <= HANDCRAFTED_LEVELS.length) {
    const cfg = HANDCRAFTED_LEVELS[safeNum - 1];
    const theme = ROOM_THEMES_BY_ID[cfg.themeId];
    return {
      levelNumber: safeNum,
      title: cfg.title,
      subtitle: cfg.subtitle,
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

  // Endless Procedural Levels (Level 13 -> ∞!): Cycles through distinct room presets so EVERY level changes room!
  const rand = seededRand(safeNum * 9973 + 42);
  const preset = ENDLESS_ROOM_PRESETS[(safeNum - 13) % ENDLESS_ROOM_PRESETS.length];
  const theme = ROOM_THEMES_BY_ID[preset.themeId] ?? ROOM_THEMES[(safeNum - 1) % ROOM_THEMES.length];
  const adj = ENDLESS_ADJECTIVES[Math.floor(rand() * ENDLESS_ADJECTIVES.length)];

  const targetCount = Math.min(ENDLESS_ANCHORS.length, 11 + ((safeNum - 13) % 8));
  const usedStickerIds = new Set<string>();
  const targets: LevelStickerTarget[] = [];

  for (let i = 0; i < targetCount; i++) {
    const anchor = ENDLESS_ANCHORS[i];
    const candidates = anchor.pool.filter((id) => !usedStickerIds.has(id));
    const pool = candidates.length > 0 ? candidates : anchor.pool;
    const stickerId = pool[Math.floor(rand() * pool.length)];
    usedStickerIds.add(stickerId);
    const def = BUILTIN_STICKERS_BY_ID[stickerId];
    const scale = anchor.scale ?? 0.92;
    const width = Math.round((def?.defaultWidth ?? 104) * scale);
    const height = Math.round((def?.defaultHeight ?? 104) * scale);

    // Subtle jitter on floor, strict clamped projection on walls!
    const rawX = anchor.pos.x + (anchor.zone === 'floor' ? Math.round((rand() - 0.5) * 18) : 0);
    const rawY = anchor.pos.y + (anchor.zone === 'floor' ? Math.round((rand() - 0.5) * 14) : 0);
    const clamped =
      anchor.zone === 'left-wall' || anchor.zone === 'right-wall'
        ? clampStickerToSurface(rawX, rawY, width, height, anchor.zone, false)
        : { x: rawX, y: rawY };

    targets.push({
      targetId: `lvl_${safeNum}_t_${i}`,
      stickerId,
      x: clamped.x,
      y: clamped.y,
      width,
      height,
      rotation: 0,
      scaleX: rand() > 0.72 ? -1 : 1,
      zIndex: i + 1,
      zone: anchor.zone,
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
    subtitle: `Endless Level ${safeNum} • Place all ${targets.length} stickers!`,
    themeId: preset.themeId,
    customization,
    difficulty: safeNum % 3 === 0 ? 'master' : 'hard',
    silhouetteMode: safeNum % 2 === 0 ? 'sparkle' : 'outline',
    snapRadius: Math.max(48, 60 - Math.min(12, Math.floor((safeNum - 12) / 3))),
    rewardStars: 25 + Math.min(35, Math.floor((safeNum - 12) * 2)),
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
