import type { AchievementDefinition, ChallengeItem, RoomThemeId, StickerCategory } from '@/types';
import { todayDateKey } from '@/utils/id';

const MISSION_POOL: Array<{
  title: string;
  description: string;
  iconEmoji: string;
  requirement: ChallengeItem['requirement'];
  rewardStars: number;
}> = [
  {
    title: 'Cozy Decorator',
    description: 'Place 5 stickers in any room to bring it to life!',
    iconEmoji: '✨',
    requirement: { kind: 'place_stickers', count: 5 },
    rewardStars: 10,
  },
  {
    title: 'Pet Playdate',
    description: 'Add 3 cute animal or character friends to a room.',
    iconEmoji: '🐱',
    requirement: { kind: 'use_category', category: 'characters', count: 3 },
    rewardStars: 12,
  },
  {
    title: 'Sweet Treat Party',
    description: 'Place 3 sweet food stickers in your room.',
    iconEmoji: '🧁',
    requirement: { kind: 'use_category', category: 'sweets', count: 3 },
    rewardStars: 10,
  },
  {
    title: 'Indoor Garden',
    description: 'Decorate with 3 nature & flower stickers.',
    iconEmoji: '🌸',
    requirement: { kind: 'use_category', category: 'nature', count: 3 },
    rewardStars: 12,
  },
  {
    title: 'Dreamy Furnishings',
    description: 'Arrange 3 cozy furniture stickers in your room.',
    iconEmoji: '🛋️',
    requirement: { kind: 'use_category', category: 'furniture', count: 3 },
    rewardStars: 10,
  },
  {
    title: 'Fusion Scientist',
    description: 'Discover 1 new sticker in the Fusion Lab!',
    iconEmoji: '🔮',
    requirement: { kind: 'fuse_stickers', count: 1 },
    rewardStars: 15,
  },
  {
    title: 'Original Artist',
    description: 'Draw and save 1 custom sticker in the Drawing Studio.',
    iconEmoji: '🎨',
    requirement: { kind: 'draw_sticker', count: 1 },
    rewardStars: 15,
  },
  {
    title: 'Storyteller Spark',
    description: 'Create or play a Story Mode scene!',
    iconEmoji: '📖',
    requirement: { kind: 'create_story', count: 1 },
    rewardStars: 15,
  },
  {
    title: 'Blastoff Builder',
    description: 'Create or decorate a Space Adventure room.',
    iconEmoji: '🚀',
    requirement: { kind: 'use_theme', themeId: 'space-adventure' },
    rewardStars: 12,
  },
  {
    title: 'Candy Architect',
    description: 'Create or decorate a Candy World room.',
    iconEmoji: '🍭',
    requirement: { kind: 'use_theme', themeId: 'candy-world' },
    rewardStars: 12,
  },
];

export const PROCEDURAL_ROOM_PROMPTS: Array<{
  title: string;
  prompt: string;
  themeId: RoomThemeId;
  suggestedCategories: StickerCategory[];
}> = [
  {
    title: 'Space Cat Café',
    prompt: 'Build a starry bakery in outer space where cats serve galaxy cupcakes!',
    themeId: 'space-adventure',
    suggestedCategories: ['characters', 'sweets', 'magic'],
  },
  {
    title: 'Bubble Bath Spa',
    prompt: 'Design an underwater spa with rubber duckies, bubbles, and crystals.',
    themeId: 'underwater-kingdom',
    suggestedCategories: ['furniture', 'characters', 'nature'],
  },
  {
    title: 'Fairy Tea Party',
    prompt: 'Arrange a sunlit woodland glade with mushrooms, butterflies, and teacups.',
    themeId: 'magical-forest',
    suggestedCategories: ['nature', 'sweets', 'magic'],
  },
  {
    title: 'Cotton Candy Sleepover',
    prompt: 'Create the sweetest pastel bedroom for a bunny and bear slumber party!',
    themeId: 'candy-world',
    suggestedCategories: ['furniture', 'characters', 'sweets'],
  },
  {
    title: 'Dino Disco Loft',
    prompt: 'Throw a dance party with friendly dinosaurs, boomboxes, and fairy lights!',
    themeId: 'dinosaur-island',
    suggestedCategories: ['characters', 'decor', 'nature'],
  },
  {
    title: 'Royal Starlight Lounge',
    prompt: 'Decorate a pastel castle tower with lavender armchairs and treasures.',
    themeId: 'fantasy-castle',
    suggestedCategories: ['furniture', 'magic', 'characters'],
  },
];

export function generateDailyChallenges(dateKey = todayDateKey()): ChallengeItem[] {
  const seed = dateKey.split('').reduce((acc, c) => acc + c.charCodeAt(0) * 17, 0);
  const picked: ChallengeItem[] = [];
  const used = new Set<number>();

  for (let i = 0; i < 4; i++) {
    let idx = (seed + i * 3) % MISSION_POOL.length;
    while (used.has(idx)) {
      idx = (idx + 1) % MISSION_POOL.length;
    }
    used.add(idx);
    const tpl = MISSION_POOL[idx];
    picked.push({
      id: `daily_${dateKey}_${idx}`,
      title: tpl.title,
      description: tpl.description,
      iconEmoji: tpl.iconEmoji,
      type: i < 3 ? 'daily' : 'mission',
      requirement: tpl.requirement,
      rewardStars: tpl.rewardStars,
      dateKey,
    });
  }

  return picked;
}

export function generateBonusMission(nonce: number): ChallengeItem {
  const tpl = MISSION_POOL[nonce % MISSION_POOL.length];
  return {
    id: `mission_${Date.now()}_${nonce}`,
    title: `Bonus: ${tpl.title}`,
    description: tpl.description,
    iconEmoji: tpl.iconEmoji,
    type: 'mission',
    requirement: tpl.requirement,
    rewardStars: tpl.rewardStars + 3,
  };
}

export const ACHIEVEMENTS: AchievementDefinition[] = [
  {
    id: 'ach-first-sticker',
    title: 'First Peel!',
    description: 'Place your very first sticker in a room.',
    iconEmoji: '🌟',
    rewardStars: 5,
    target: 1,
    metric: 'stickers_placed',
  },
  {
    id: 'ach-sticker-pro',
    title: 'Sticker Designer',
    description: 'Place 25 stickers across your rooms.',
    iconEmoji: '🎨',
    rewardStars: 15,
    target: 25,
    metric: 'stickers_placed',
  },
  {
    id: 'ach-room-architect',
    title: 'Room Architect',
    description: 'Create 3 personalized Sticker Rooms.',
    iconEmoji: '🏠',
    rewardStars: 15,
    target: 3,
    metric: 'rooms_created',
  },
  {
    id: 'ach-fusion-spark',
    title: 'Fusion Spark',
    description: 'Discover your first rare Fusion Sticker.',
    iconEmoji: '🔮',
    rewardStars: 15,
    target: 1,
    metric: 'fusions_discovered',
  },
  {
    id: 'ach-fusion-master',
    title: 'Master Alchemist',
    description: 'Discover 5 rare Fusion Stickers in the Lab.',
    iconEmoji: '🦄',
    rewardStars: 30,
    target: 5,
    metric: 'fusions_discovered',
  },
  {
    id: 'ach-doodle-star',
    title: 'Doodle Star',
    description: 'Draw and save your own custom sticker!',
    iconEmoji: '✏️',
    rewardStars: 15,
    target: 1,
    metric: 'stickers_drawn',
  },
  {
    id: 'ach-story-dreamer',
    title: 'Story Dreamer',
    description: 'Build an interactive Story Mode adventure.',
    iconEmoji: '📖',
    rewardStars: 15,
    target: 1,
    metric: 'stories_created',
  },
  {
    id: 'ach-challenge-champ',
    title: 'Daily Star',
    description: 'Complete 3 creative challenges.',
    iconEmoji: '🏆',
    rewardStars: 20,
    target: 3,
    metric: 'challenges_completed',
  },
];
