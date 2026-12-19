import type { StickerCategory, StickerDefinition } from '@/types';
import { CORE_STICKERS } from './coreStickers';
import { FUSION_STICKERS } from './fusionStickers';
import { WORLD_STICKERS } from './worldStickers';

export const BUILTIN_STICKERS: StickerDefinition[] = [
  ...CORE_STICKERS,
  ...FUSION_STICKERS,
  ...WORLD_STICKERS,
];

export const BUILTIN_STICKERS_BY_ID: Record<string, StickerDefinition> = BUILTIN_STICKERS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<string, StickerDefinition>
);

export const STARTER_STICKER_IDS: string[] = BUILTIN_STICKERS.filter(
  (s) => s.unlockRequirement?.type === 'starter'
).map((s) => s.id);

export const STICKER_CATEGORIES: Array<{
  id: StickerCategory | 'all';
  label: string;
  emoji: string;
  badgeColor: string;
}> = [
  { id: 'all', label: 'All', emoji: '✨', badgeColor: '#E9D5FF' },
  { id: 'characters', label: 'Friends', emoji: '🐱', badgeColor: '#FBCFE8' },
  { id: 'furniture', label: 'Furniture', emoji: '🛋️', badgeColor: '#DDD6FE' },
  { id: 'nature', label: 'Nature', emoji: '🌸', badgeColor: '#BBF7D0' },
  { id: 'magic', label: 'Space & Magic', emoji: '🚀', badgeColor: '#BAE6FD' },
  { id: 'sweets', label: 'Sweets', emoji: '🧁', badgeColor: '#FEF08A' },
  { id: 'decor', label: 'Decor', emoji: '🎁', badgeColor: '#FED7AA' },
  { id: 'fusion', label: 'Fusions', emoji: '🔮', badgeColor: '#F5D0FE' },
  { id: 'custom', label: 'My Drawings', emoji: '🎨', badgeColor: '#CCFBF1' },
];
