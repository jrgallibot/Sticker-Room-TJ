import type { FusionRecipe, FusionTagRule, StickerDefinition } from '@/types';

export const FUSION_RECIPES: FusionRecipe[] = [
  {
    id: 'recipe-rainbow-cloud',
    ingredients: ['happy-cloud', 'pastel-rainbow'],
    resultStickerId: 'fusion-rainbow-cloud',
    title: 'Rainbow Cloud',
    sparkleColor: '#F9A8D4',
    rewardStars: 10,
  },
  {
    id: 'recipe-space-cat',
    ingredients: ['mochi-cat', 'retro-rocket'],
    resultStickerId: 'fusion-space-cat',
    title: 'Space Cat',
    sparkleColor: '#7DD3FC',
    rewardStars: 15,
  },
  {
    id: 'recipe-magical-garden',
    ingredients: ['blooming-flower', 'flutter-butterfly'],
    resultStickerId: 'fusion-magical-garden',
    title: 'Magical Garden',
    sparkleColor: '#6EE7B7',
    rewardStars: 10,
  },
  {
    id: 'recipe-robo-bloom',
    ingredients: ['beep-robot', 'blooming-flower'],
    resultStickerId: 'fusion-robo-bloom',
    title: 'Robo-Bloom',
    sparkleColor: '#6EE7B7',
    rewardStars: 15,
  },
  {
    id: 'recipe-astro-dino',
    ingredients: ['baby-dino', 'retro-rocket'],
    resultStickerId: 'fusion-astro-dino',
    title: 'Astro Dino',
    sparkleColor: '#C4B5FD',
    rewardStars: 15,
  },
  {
    id: 'recipe-candy-cloud',
    ingredients: ['happy-cloud', 'berry-cupcake'],
    resultStickerId: 'fusion-candy-cloud',
    title: 'Cotton Candy Cloud',
    sparkleColor: '#F9A8D4',
    rewardStars: 10,
  },
  {
    id: 'recipe-starlight-castle',
    ingredients: ['star-princess', 'twinkle-star'],
    resultStickerId: 'fusion-starlight-castle',
    title: 'Starlight Castle',
    sparkleColor: '#FDE047',
    rewardStars: 20,
  },
  {
    id: 'recipe-cosmic-cupcake',
    ingredients: ['berry-cupcake', 'twinkle-star'],
    resultStickerId: 'fusion-cosmic-cupcake',
    title: 'Galaxy Cupcake',
    sparkleColor: '#A78BFA',
    rewardStars: 10,
  },
  {
    id: 'recipe-crystal-crown',
    ingredients: ['crystal-gem', 'star-princess'],
    resultStickerId: 'fusion-crystal-crown',
    title: 'Crystal Crown',
    sparkleColor: '#FDE047',
    rewardStars: 15,
  },
  {
    id: 'recipe-dreamy-unicorn',
    ingredients: ['marshmallow-bunny', 'pastel-rainbow'],
    resultStickerId: 'fusion-dreamy-unicorn',
    title: 'Dreamy Unicorn',
    sparkleColor: '#F9A8D4',
    rewardStars: 25,
  },
  {
    id: 'recipe-cyber-bunny',
    ingredients: ['marshmallow-bunny', 'beep-robot'],
    resultStickerId: 'fusion-cyber-bunny',
    title: 'Cyber Bunny',
    sparkleColor: '#7DD3FC',
    rewardStars: 15,
  },
  {
    id: 'recipe-disco-robot',
    ingredients: ['beep-robot', 'pastel-boombox'],
    resultStickerId: 'fusion-disco-robot',
    title: 'Disco Bot',
    sparkleColor: '#F472B6',
    rewardStars: 12,
  },
];

/**
 * Configurable Tag-Based Rules Engine:
 * Allows combining any two stickers with compatible fusion tags — even custom or future pack stickers!
 */
export const FUSION_TAG_RULES: FusionTagRule[] = [
  { id: 'tag-cloud-rainbow', tagA: 'cloud', tagB: 'rainbow', resultStickerId: 'fusion-rainbow-cloud', priority: 10 },
  { id: 'tag-cat-space', tagA: 'cat', tagB: 'space', resultStickerId: 'fusion-space-cat', priority: 10 },
  { id: 'tag-flower-butterfly', tagA: 'flower', tagB: 'butterfly', resultStickerId: 'fusion-magical-garden', priority: 10 },
  { id: 'tag-robot-plant', tagA: 'robot', tagB: 'plant', resultStickerId: 'fusion-robo-bloom', priority: 9 },
  { id: 'tag-dino-space', tagA: 'dino', tagB: 'space', resultStickerId: 'fusion-astro-dino', priority: 10 },
  { id: 'tag-cloud-sweet', tagA: 'cloud', tagB: 'sweet', resultStickerId: 'fusion-candy-cloud', priority: 9 },
  { id: 'tag-royal-star', tagA: 'royal', tagB: 'star', resultStickerId: 'fusion-starlight-castle', priority: 9 },
  { id: 'tag-sweet-space', tagA: 'sweet', tagB: 'space', resultStickerId: 'fusion-cosmic-cupcake', priority: 8 },
  { id: 'tag-gem-magic', tagA: 'gem', tagB: 'magic', resultStickerId: 'fusion-crystal-crown', priority: 8 },
  { id: 'tag-bunny-magic', tagA: 'bunny', tagB: 'magic', resultStickerId: 'fusion-dreamy-unicorn', priority: 8 },
  { id: 'tag-bunny-tech', tagA: 'bunny', tagB: 'tech', resultStickerId: 'fusion-cyber-bunny', priority: 8 },
  { id: 'tag-robot-music', tagA: 'robot', tagB: 'music', resultStickerId: 'fusion-disco-robot', priority: 9 },
];

export interface FusionOutcome {
  matched: boolean;
  matchType: 'exact-recipe' | 'tag-rule' | 'surprise-discovery' | 'no-match';
  recipeId: string;
  resultStickerId?: string;
  rewardStars: number;
  message: string;
}

export function evaluateFusion(
  stickerA: StickerDefinition,
  stickerB: StickerDefinition,
  discoveredResultIds: string[],
  allFusionStickerIds: string[]
): FusionOutcome {
  if (stickerA.id === stickerB.id) {
    return {
      matched: false,
      matchType: 'no-match',
      recipeId: 'same-sticker',
      rewardStars: 0,
      message: 'Try mixing two DIFFERENT stickers for magical results!',
    };
  }

  // 1. Exact recipe match (order-independent)
  const exact = FUSION_RECIPES.find(
    (r) =>
      (r.ingredients[0] === stickerA.id && r.ingredients[1] === stickerB.id) ||
      (r.ingredients[0] === stickerB.id && r.ingredients[1] === stickerA.id)
  );

  if (exact) {
    return {
      matched: true,
      matchType: 'exact-recipe',
      recipeId: exact.id,
      resultStickerId: exact.resultStickerId,
      rewardStars: exact.rewardStars,
      message: `Magical Match! You discovered ${exact.title}!`,
    };
  }

  // 2. Configurable Tag Rules Engine
  const tagsA = new Set(stickerA.fusionTags);
  const tagsB = new Set(stickerB.fusionTags);
  const sortedRules = [...FUSION_TAG_RULES].sort((a, b) => b.priority - a.priority);

  for (const rule of sortedRules) {
    const forward = tagsA.has(rule.tagA) && tagsB.has(rule.tagB);
    const reverse = tagsA.has(rule.tagB) && tagsB.has(rule.tagA);
    if (forward || reverse) {
      return {
        matched: true,
        matchType: 'tag-rule',
        recipeId: rule.id,
        resultStickerId: rule.resultStickerId,
        rewardStars: 10,
        message: 'Sparkling Element Fusion! Your combo unlocked a rare sticker!',
      };
    }
  }

  // 3. Random / Procedural Surprise Discovery (rewards experimentation!)
  const undiscovered = allFusionStickerIds.filter((id) => !discoveredResultIds.includes(id));
  const hash = (stickerA.id + stickerB.id)
    .split('')
    .reduce((acc, ch) => acc + ch.charCodeAt(0), 0);

  if (undiscovered.length > 0 && hash % 4 === 0) {
    const pick = undiscovered[hash % undiscovered.length];
    return {
      matched: true,
      matchType: 'surprise-discovery',
      recipeId: `surprise-${stickerA.id}-${stickerB.id}`,
      resultStickerId: pick,
      rewardStars: 8,
      message: 'Lucky Surprise Discovery! Your creative experiment sparked something rare!',
    };
  }

  return {
    matched: false,
    matchType: 'no-match',
    recipeId: 'sparkle-dust',
    rewardStars: 2,
    message: 'Poof! Stardust sparkles (+2 ⭐)! Try mixing Pets + Space, Nature + Robots, or Clouds + Rainbows!',
  };
}
