export type ScreenId =
  | 'front-page'
  | 'splash'
  | 'player-login'
  | 'onboarding'
  | 'home'
  | 'level-play'
  | 'level-map'
  | 'my-rooms'
  | 'room-create'
  | 'room-editor'
  | 'sticker-library'
  | 'drawing-studio'
  | 'fusion-lab'
  | 'collections'
  | 'challenges'
  | 'story-builder'
  | 'themes'
  | 'achievements'
  | 'profile'
  | 'settings'
  | 'save-export';

export type LevelDifficulty = 'easy' | 'medium' | 'hard' | 'master';

export type SilhouetteMode = 'ghost' | 'outline' | 'sparkle';

export interface LevelStickerTarget {
  targetId: string;
  stickerId: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  scaleX: number;
  zIndex: number;
  zone: 'floor' | 'left-wall' | 'right-wall' | 'rug' | 'ceiling';
}

export type WorldCategory =
  | 'house'
  | 'playground'
  | 'city'
  | 'shop'
  | 'outdoor'
  | 'fantasy';

export interface RoomLevelDefinition {
  levelNumber: number;
  title: string;
  subtitle: string;
  worldCategory?: WorldCategory;
  themeId: RoomThemeId;
  customization: RoomCustomization;
  difficulty: LevelDifficulty;
  silhouetteMode: SilhouetteMode;
  snapRadius: number;
  /** Difficulty-scaled countdown timer in seconds for this level */
  timeLimitSeconds: number;
  rewardStars: number;
  targets: LevelStickerTarget[];
  isProcedural?: boolean;
}

export interface PlacedLevelDecoration {
  targetId: string;
  stickerId: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  scaleX: number;
  surface: RoomSurface;
  kind: 'wall' | 'rug' | 'floor' | 'tabletop';
  zIndex: number;
}

export interface LevelCompletionRecord {
  levelNumber: number;
  starsEarned: number; // 1..3
  completedAt: string;
  hintsUsed: number;
  /** The player's exact custom decoration layout for this completed level */
  placedDecorations?: PlacedLevelDecoration[];
}

export interface LevelInProgressRecord {
  levelNumber: number;
  placedIds: string[];
  secondsLeft: number;
  hintsUsed: number;
  wrongAttempts?: Record<string, number>;
  updatedAt: string;
}

export type StickerCategory =
  | 'characters'
  | 'furniture'
  | 'nature'
  | 'magic'
  | 'sweets'
  | 'decor'
  | 'fusion'
  | 'custom';

export type StickerRarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';

export type LivingAnimationType =
  | 'none'
  | 'float'
  | 'bounce'
  | 'wiggle'
  | 'sparkle'
  | 'bloom'
  | 'dance'
  | 'rain'
  | 'sway'
  | 'hop'
  | 'sleep'
  | 'roar';

export type StickerReactionType =
  | 'purr'
  | 'sparkle'
  | 'giggle'
  | 'rain'
  | 'roar'
  | 'bloom'
  | 'beep'
  | 'pop'
  | 'music';

export interface AnimationConfig {
  defaultAnimation: LivingAnimationType;
  speed: number; // 0.5 - 2
  amplitude: number; // 0.5 - 2
}

export interface InteractionConfig {
  tapReaction: StickerReactionType;
  reactionEmoji: string;
  reactionText: string;
  reactsToCategories?: StickerCategory[];
  nearbyReactionEmoji?: string;
}

export interface StickerDefinition {
  id: string;
  name: string;
  description: string;
  category: StickerCategory;
  rarity: StickerRarity;
  /** Inline SVG markup or data URL (PNG/WebP/SVG) for custom/imported stickers */
  svgContent?: string;
  assetUrl?: string;
  thumbnailUrl?: string;
  defaultWidth: number;
  defaultHeight: number;
  unlockRequirement?: {
    type: 'starter' | 'stars' | 'fusion' | 'challenge' | 'custom';
    cost?: number;
    hint?: string;
  };
  animation: AnimationConfig;
  interaction: InteractionConfig;
  fusionTags: string[];
  themeCompatibility: RoomThemeId[];
  isCustom?: boolean;
  createdAt?: string;
}

export type RoomSurface = 'left-wall' | 'right-wall' | 'floor';

export type RoomArchitectureStyle =
  | 'pastel-bedroom'
  | 'multi-zone-apt'
  | 'two-story-loft'
  | 'beauty-salon-loft'
  | 'tiled-spa'
  | 'sweet-cafe'
  | 'cozy-kitchen'
  | 'sunny-playground'
  | 'mini-city'
  | 'flower-shop'
  | 'music-studio'
  | 'toy-arcade-shop'
  | 'zen-garden'
  | 'space-deck'
  | 'fairy-sunroom'
  | 'dino-terrace'
  | 'playroom-loft'
  | 'royal-tower'
  | 'cyber-lab'
  | 'frost-cabin'
  | 'jungle-treehouse'
  | 'vintage-library'
  | 'beach-cabana';

export type WallPattern =
  | 'dots'
  | 'stripes'
  | 'tiles'
  | 'panels'
  | 'grid'
  | 'stars'
  | 'slats'
  | 'plain';

export interface RoomObject {
  id: string;
  stickerId: string;
  x: number; // 0..1000 logical room coordinate space
  y: number; // 0..700 logical room coordinate space
  width: number;
  height: number;
  rotation: number; // degrees
  scaleX: number; // 1 or -1 for flip
  scaleY: number; // 1 or -1
  zIndex: number;
  opacity: number;
  locked: boolean;
  hidden?: boolean;
  groupId?: string | null;
  animation: LivingAnimationType;
  tintColor?: string;
  label?: string;
  /** Explicit room plane ('left-wall' | 'right-wall' | 'floor' | 'ceiling') for accurate projection */
  surface?: RoomSurface | 'ceiling';
}

export type RoomThemeId =
  | 'dream-bedroom'
  | 'candy-world'
  | 'underwater-kingdom'
  | 'dinosaur-island'
  | 'space-adventure'
  | 'magical-forest'
  | 'toy-city'
  | 'ocean-paradise'
  | 'fantasy-castle'
  | 'robot-laboratory'
  | 'winter-wonderland'
  | 'jungle-adventure';

export type FloorPattern = 'solid' | 'checkered' | 'planks' | 'tiles' | 'stars' | 'waves';

export interface RoomCustomization {
  wallLeftColor: string;
  wallRightColor: string;
  floorColor: string;
  floorPattern: FloorPattern;
  accentColor: string;
  ambientGlow: boolean;
  decorativeVariant: number; // 0..3 procedural decorative variation
  architecture?: RoomArchitectureStyle;
  wallPattern?: WallPattern;
  trimColor?: string;
}

export interface RoomData {
  id: string;
  name: string;
  themeId: RoomThemeId;
  customization: RoomCustomization;
  objects: RoomObject[];
  createdAt: string;
  updatedAt: string;
  thumbnailDataUrl?: string;
  isFavorite?: boolean;
  syncStatus?: 'local' | 'synced' | 'pending';
}

export interface RoomThemeDefinition {
  id: RoomThemeId;
  name: string;
  tagline: string;
  description: string;
  iconEmoji: string;
  unlockStars: number;
  defaults: RoomCustomization;
  backdropGradient: [string, string];
  suggestedStickers: string[];
}

export interface FusionRecipe {
  id: string;
  ingredients: [string, string]; // sticker IDs (order-independent)
  resultStickerId: string;
  title: string;
  sparkleColor: string;
  rewardStars: number;
}

export interface FusionTagRule {
  id: string;
  tagA: string;
  tagB: string;
  resultStickerId: string;
  priority: number;
}

export interface FusionDiscovery {
  id: string;
  recipeId: string;
  ingredientA: string;
  ingredientB: string;
  resultStickerId: string;
  discoveredAt: string;
}

export type StoryActionType =
  | 'enter-pop'
  | 'walk-across'
  | 'bounce-joy'
  | 'float-magic'
  | 'spin-dance'
  | 'sparkle-wave';

export interface StoryCharacterCue {
  objectId: string;
  stickerId: string;
  action: StoryActionType;
  speechBubble?: string;
}

export interface StoryScene {
  id: string;
  title: string;
  narration: string;
  roomId: string;
  themeId: RoomThemeId;
  transition: 'fade' | 'slide' | 'sparkle' | 'zoom';
  durationMs: number;
  cues: StoryCharacterCue[];
}

export interface StoryBook {
  id: string;
  title: string;
  description: string;
  scenes: StoryScene[];
  createdAt: string;
  updatedAt: string;
}

export interface ChallengeItem {
  id: string;
  title: string;
  description: string;
  iconEmoji: string;
  type: 'daily' | 'mission' | 'discovery' | 'seasonal';
  requirement:
    | { kind: 'place_stickers'; count: number }
    | { kind: 'use_category'; category: StickerCategory; count: number }
    | { kind: 'use_theme'; themeId: RoomThemeId }
    | { kind: 'fuse_stickers'; count: number }
    | { kind: 'draw_sticker'; count: number }
    | { kind: 'create_story'; count: number }
    | { kind: 'save_room'; count: number };
  rewardStars: number;
  rewardStickerId?: string;
  dateKey?: string;
}

export interface ChallengeProgress {
  challengeId: string;
  current: number;
  target: number;
  completed: boolean;
  claimed: boolean;
}

export interface AchievementDefinition {
  id: string;
  title: string;
  description: string;
  iconEmoji: string;
  rewardStars: number;
  target: number;
  metric:
    | 'stickers_placed'
    | 'rooms_created'
    | 'fusions_discovered'
    | 'stickers_drawn'
    | 'stories_created'
    | 'challenges_completed'
    | 'stickers_unlocked';
}

export interface PlayerSettings {
  soundEnabled: boolean;
  soundVolume: number; // 0..1
  musicEnabled: boolean;
  musicVolume: number; // 0..1
  reducedMotion: boolean;
  snapToGridDefault: boolean;
  livingStickersEnabled: boolean;
  highContrastText: boolean;
  parentalControls: {
    allowExport: boolean;
    allowWebShare: boolean;
    allowImageImport: boolean;
    parentPin: string; // 4-digit optional pin (default '1234')
    pinEnabled: boolean;
  };
}

export interface PlayerProfile {
  id: string;
  displayName: string;
  avatarStickerId: string;
  stars: number;
  level: number;
  isGuest: boolean;
  email?: string;
  onboardingCompleted: boolean;
  stats: {
    stickersPlaced: number;
    roomsCreated: number;
    fusionsDiscovered: number;
    stickersDrawn: number;
    storiesCreated: number;
    challengesCompleted: number;
  };
}
