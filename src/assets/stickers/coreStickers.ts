import type { StickerDefinition } from '@/types';

/** Helper wraps inner kawaii SVG art with a crisp 128x128 viewBox */
const svg = (inner: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">${inner}</svg>`;

export const CORE_STICKERS: StickerDefinition[] = [
  // ================= CHARACTERS =================
  {
    id: 'mochi-cat',
    name: 'Mochi Cat',
    description: 'A chubby orange-and-cream kitty who loves cozy armchairs and naps.',
    category: 'characters',
    rarity: 'common',
    defaultWidth: 112,
    defaultHeight: 112,
    unlockRequirement: { type: 'starter' },
    animation: { defaultAnimation: 'bounce', speed: 1, amplitude: 1 },
    interaction: {
      tapReaction: 'purr',
      reactionEmoji: '💖',
      reactionText: 'Purrr~!',
      reactsToCategories: ['furniture', 'sweets'],
      nearbyReactionEmoji: '😻',
    },
    fusionTags: ['cat', 'pet', 'cute', 'animal'],
    themeCompatibility: ['dream-bedroom', 'candy-world', 'fantasy-castle'],
    svgContent: svg(`
      <g stroke="#5B425E" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <path d="M92,82 Q112,72 106,56" fill="none" stroke="#FDBA74" stroke-width="11"/>
        <path d="M92,82 Q112,72 106,56" fill="none" stroke="#5B425E" stroke-width="3.5"/>
        <ellipse cx="64" cy="86" rx="34" ry="26" fill="#FFFBF4"/>
        <path d="M36,78 Q64,96 92,78 L96,98 Q64,114 32,98 Z" fill="#C4B5FD"/>
        <path d="M34,42 L32,16 L54,28 Q64,25 74,28 L96,16 L94,42 C104,54 100,82 64,84 C28,82 24,54 34,42 Z" fill="#FDBA74"/>
        <ellipse cx="64" cy="64" rx="28" ry="18" fill="#FFFBF4" stroke="none"/>
        <path d="M38,24 L40,36 L50,31 Z" fill="#F9A8D4" stroke="none"/>
        <path d="M90,24 L88,36 L78,31 Z" fill="#F9A8D4" stroke="none"/>
        <circle cx="48" cy="54" r="5.5" fill="#3B2354" stroke="none"/>
        <circle cx="46.5" cy="52" r="2" fill="#FFFFFF" stroke="none"/>
        <path d="M74,54 Q80,47 86,54" fill="none" stroke="#3B2354" stroke-width="3.5"/>
        <ellipse cx="38" cy="63" rx="6" ry="3.5" fill="#F472B6" opacity="0.55" stroke="none"/>
        <ellipse cx="90" cy="63" rx="6" ry="3.5" fill="#F472B6" opacity="0.55" stroke="none"/>
        <path d="M58,61 Q64,67 70,61" fill="none" stroke="#5B425E" stroke-width="3"/>
        <ellipse cx="46" cy="108" rx="9" ry="6" fill="#FFFBF4"/>
        <ellipse cx="82" cy="108" rx="9" ry="6" fill="#FFFBF4"/>
      </g>
    `),
  },
  {
    id: 'marshmallow-bunny',
    name: 'Marshmallow Bunny',
    description: 'A soft snowy bunny with floppy pastel ears and a pink ribbon.',
    category: 'characters',
    rarity: 'common',
    defaultWidth: 108,
    defaultHeight: 116,
    unlockRequirement: { type: 'starter' },
    animation: { defaultAnimation: 'hop', speed: 1, amplitude: 1 },
    interaction: {
      tapReaction: 'giggle',
      reactionEmoji: '🌸',
      reactionText: 'Hop hop!',
      reactsToCategories: ['nature', 'sweets'],
      nearbyReactionEmoji: '🥰',
    },
    fusionTags: ['bunny', 'pet', 'cute', 'animal'],
    themeCompatibility: ['dream-bedroom', 'candy-world', 'magical-forest'],
    svgContent: svg(`
      <g stroke="#5B425E" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <ellipse cx="46" cy="30" rx="11" ry="24" transform="rotate(-10 46 30)" fill="#FFFBF4"/>
        <ellipse cx="46" cy="30" rx="5.5" ry="16" transform="rotate(-10 46 30)" fill="#F9A8D4" stroke="none"/>
        <ellipse cx="82" cy="30" rx="11" ry="24" transform="rotate(10 82 30)" fill="#FFFBF4"/>
        <ellipse cx="82" cy="30" rx="5.5" ry="16" transform="rotate(10 82 30)" fill="#F9A8D4" stroke="none"/>
        <ellipse cx="64" cy="92" rx="28" ry="22" fill="#FBCFE8"/>
        <ellipse cx="64" cy="64" rx="34" ry="28" fill="#FFFBF4"/>
        <circle cx="51" cy="62" r="4.8" fill="#3B2354" stroke="none"/>
        <circle cx="49.5" cy="60.5" r="1.8" fill="#FFFFFF" stroke="none"/>
        <circle cx="77" cy="62" r="4.8" fill="#3B2354" stroke="none"/>
        <circle cx="75.5" cy="60.5" r="1.8" fill="#FFFFFF" stroke="none"/>
        <ellipse cx="40" cy="69" rx="6" ry="3.5" fill="#F9A8D4" opacity="0.7" stroke="none"/>
        <ellipse cx="88" cy="69" rx="6" ry="3.5" fill="#F9A8D4" opacity="0.7" stroke="none"/>
        <path d="M59,68 Q64,73 69,68" fill="none" stroke="#5B425E" stroke-width="3"/>
        <circle cx="64" cy="66" r="2.5" fill="#F472B6" stroke="none"/>
        <path d="M52,85 L64,91 L76,85 L73,96 L64,92 L55,96 Z" fill="#F472B6"/>
      </g>
    `),
  },
  {
    id: 'shiba-pup',
    name: 'Shiba Pup',
    description: 'A round happy puppy who wags its curly tail at every friend.',
    category: 'characters',
    rarity: 'common',
    defaultWidth: 112,
    defaultHeight: 108,
    unlockRequirement: { type: 'starter' },
    animation: { defaultAnimation: 'wiggle', speed: 1, amplitude: 1 },
    interaction: {
      tapReaction: 'giggle',
      reactionEmoji: '🐾',
      reactionText: 'Woof~!',
      reactsToCategories: ['characters', 'sweets'],
      nearbyReactionEmoji: '💛',
    },
    fusionTags: ['dog', 'pet', 'cute', 'animal'],
    themeCompatibility: ['dream-bedroom', 'toy-city', 'ocean-paradise'],
    svgContent: svg(`
      <g stroke="#5B425E" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <path d="M36,42 L30,18 L54,30 Z" fill="#FB923C"/>
        <path d="M92,42 L98,18 L74,30 Z" fill="#FB923C"/>
        <ellipse cx="64" cy="68" rx="42" ry="36" fill="#FDBA74"/>
        <path d="M26,74 Q42,60 64,66 Q86,60 102,74 C98,96 82,104 64,104 C46,104 30,96 26,74 Z" fill="#FFFBF4" stroke="none"/>
        <ellipse cx="64" cy="68" rx="42" ry="36" fill="none" stroke="#5B425E" stroke-width="4"/>
        <circle cx="49" cy="58" r="5" fill="#3B2354" stroke="none"/>
        <circle cx="47.5" cy="56.5" r="1.8" fill="#FFFFFF" stroke="none"/>
        <circle cx="79" cy="58" r="5" fill="#3B2354" stroke="none"/>
        <circle cx="77.5" cy="56.5" r="1.8" fill="#FFFFFF" stroke="none"/>
        <ellipse cx="49" cy="48" rx="4.5" ry="3" fill="#FFFBF4" stroke="none"/>
        <ellipse cx="79" cy="48" rx="4.5" ry="3" fill="#FFFBF4" stroke="none"/>
        <ellipse cx="64" cy="67" rx="5.5" ry="4" fill="#3B2354" stroke="none"/>
        <path d="M56,74 Q64,81 72,74" fill="none" stroke="#5B425E" stroke-width="3"/>
        <ellipse cx="38" cy="69" rx="6" ry="3.5" fill="#F472B6" opacity="0.55" stroke="none"/>
        <ellipse cx="90" cy="69" rx="6" ry="3.5" fill="#F472B6" opacity="0.55" stroke="none"/>
        <ellipse cx="46" cy="105" rx="9" ry="6" fill="#FFFBF4"/>
        <ellipse cx="82" cy="105" rx="9" ry="6" fill="#FFFBF4"/>
      </g>
    `),
  },
  {
    id: 'baby-dino',
    name: 'Minty Dino',
    description: 'A friendly little dinosaur who lets out squeaky pastel roars.',
    category: 'characters',
    rarity: 'common',
    defaultWidth: 118,
    defaultHeight: 114,
    unlockRequirement: { type: 'starter' },
    animation: { defaultAnimation: 'roar', speed: 1, amplitude: 1 },
    interaction: {
      tapReaction: 'roar',
      reactionEmoji: '🦕',
      reactionText: 'Rawr~!',
      reactsToCategories: ['nature', 'magic'],
      nearbyReactionEmoji: '✨',
    },
    fusionTags: ['dino', 'animal', 'prehistoric'],
    themeCompatibility: ['dinosaur-island', 'jungle-adventure', 'magical-forest'],
    svgContent: svg(`
      <g stroke="#5B425E" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <circle cx="48" cy="24" r="7" fill="#FDE047"/>
        <circle cx="34" cy="38" r="7" fill="#F9A8D4"/>
        <circle cx="28" cy="56" r="7" fill="#7DD3FC"/>
        <path d="M24,84 Q10,80 14,68 Q22,74 34,74" fill="#6EE7B7"/>
        <path d="M36,42 C36,24 54,18 72,22 C92,26 102,42 96,58 C92,68 82,70 76,74 C88,82 90,104 72,108 L44,108 C28,108 26,86 36,74 Z" fill="#6EE7B7"/>
        <path d="M62,62 C78,66 80,96 64,104 L52,104 C44,96 46,66 62,62 Z" fill="#FEF9C3" stroke="none"/>
        <circle cx="76" cy="42" r="5" fill="#3B2354" stroke="none"/>
        <circle cx="74.5" cy="40.5" r="1.8" fill="#FFFFFF" stroke="none"/>
        <ellipse cx="66" cy="50" rx="6" ry="3.5" fill="#F472B6" opacity="0.55" stroke="none"/>
        <path d="M78,52 Q86,58 92,52" fill="none" stroke="#5B425E" stroke-width="3"/>
        <ellipse cx="48" cy="108" rx="10" ry="6" fill="#34D399"/>
        <ellipse cx="74" cy="108" rx="10" ry="6" fill="#34D399"/>
      </g>
    `),
  },
  {
    id: 'beep-robot',
    name: 'Beep-Boop Bot',
    description: 'A cheerful pastel robot who loves to dance and invent gadgets.',
    category: 'characters',
    rarity: 'common',
    defaultWidth: 108,
    defaultHeight: 118,
    unlockRequirement: { type: 'starter' },
    animation: { defaultAnimation: 'dance', speed: 1, amplitude: 1 },
    interaction: {
      tapReaction: 'beep',
      reactionEmoji: '🎵',
      reactionText: 'Beep boop!',
      reactsToCategories: ['magic', 'decor'],
      nearbyReactionEmoji: '⚡',
    },
    fusionTags: ['robot', 'tech', 'space'],
    themeCompatibility: ['robot-laboratory', 'space-adventure', 'toy-city'],
    svgContent: svg(`
      <g stroke="#5B425E" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <line x1="64" y1="26" x2="64" y2="14" stroke-width="4"/>
        <circle cx="64" cy="12" r="7" fill="#FDE047"/>
        <rect x="28" y="26" width="72" height="46" rx="18" fill="#7DD3FC"/>
        <rect x="38" y="36" width="52" height="26" rx="10" fill="#3B2354"/>
        <circle cx="52" cy="49" r="5" fill="#6EE7B7" stroke="none"/>
        <circle cx="76" cy="49" r="5" fill="#6EE7B7" stroke="none"/>
        <path d="M58,54 Q64,59 70,54" fill="none" stroke="#F9A8D4" stroke-width="3"/>
        <rect x="38" y="74" width="52" height="34" rx="12" fill="#C4B5FD"/>
        <path d="M58,86 L64,92 L70,86 Q72,82 67,82 Q64,82 64,85 Q64,82 61,82 Q56,82 58,86 Z" fill="#F472B6" stroke="none"/>
        <rect x="22" y="78" width="14" height="22" rx="7" fill="#FDE047"/>
        <rect x="92" y="78" width="14" height="22" rx="7" fill="#FDE047"/>
        <rect x="44" y="108" width="14" height="10" rx="5" fill="#7DD3FC"/>
        <rect x="70" y="108" width="14" height="10" rx="5" fill="#7DD3FC"/>
      </g>
    `),
  },
  {
    id: 'star-princess',
    name: 'Starlight Princess',
    description: 'A kind royal dreamer wearing a golden star crown.',
    category: 'characters',
    rarity: 'uncommon',
    defaultWidth: 110,
    defaultHeight: 118,
    unlockRequirement: { type: 'starter' },
    animation: { defaultAnimation: 'float', speed: 1, amplitude: 1 },
    interaction: {
      tapReaction: 'sparkle',
      reactionEmoji: '👑',
      reactionText: 'So magical!',
      reactsToCategories: ['magic', 'furniture'],
      nearbyReactionEmoji: '🌟',
    },
    fusionTags: ['princess', 'royal', 'magic', 'character'],
    themeCompatibility: ['fantasy-castle', 'dream-bedroom', 'underwater-kingdom'],
    svgContent: svg(`
      <g stroke="#5B425E" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <path d="M40,80 L88,80 L98,114 L30,114 Z" fill="#F9A8D4"/>
        <path d="M48,80 L80,80 L84,114 L44,114 Z" fill="#FBCFE8" stroke="none"/>
        <circle cx="64" cy="54" r="30" fill="#FDE68A"/>
        <circle cx="64" cy="58" r="24" fill="#FFF1E6"/>
        <path d="M36,48 Q64,22 92,48 Q84,32 64,34 Q44,32 36,48 Z" fill="#FDE68A"/>
        <polygon points="48,28 54,14 64,24 74,14 80,28" fill="#FDE047"/>
        <circle cx="54" cy="58" r="4.2" fill="#3B2354" stroke="none"/>
        <circle cx="74" cy="58" r="4.2" fill="#3B2354" stroke="none"/>
        <ellipse cx="46" cy="64" rx="5" ry="3" fill="#F472B6" opacity="0.55" stroke="none"/>
        <ellipse cx="82" cy="64" rx="5" ry="3" fill="#F472B6" opacity="0.55" stroke="none"/>
        <path d="M59,66 Q64,71 69,66" fill="none" stroke="#5B425E" stroke-width="2.8"/>
      </g>
    `),
  },
  {
    id: 'honey-bear',
    name: 'Honey Bear',
    description: 'A snuggly teddy bear with a lavender bow tie.',
    category: 'characters',
    rarity: 'common',
    defaultWidth: 106,
    defaultHeight: 112,
    unlockRequirement: { type: 'starter' },
    animation: { defaultAnimation: 'sleep', speed: 1, amplitude: 1 },
    interaction: {
      tapReaction: 'purr',
      reactionEmoji: '🧸',
      reactionText: 'Big hug!',
      reactsToCategories: ['furniture', 'sweets'],
      nearbyReactionEmoji: '💕',
    },
    fusionTags: ['bear', 'plush', 'cute', 'animal'],
    themeCompatibility: ['dream-bedroom', 'toy-city', 'winter-wonderland'],
    svgContent: svg(`
      <g stroke="#5B425E" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <circle cx="38" cy="30" r="13" fill="#D99B66"/>
        <circle cx="38" cy="30" r="6" fill="#FDE68A" stroke="none"/>
        <circle cx="90" cy="30" r="13" fill="#D99B66"/>
        <circle cx="90" cy="30" r="6" fill="#FDE68A" stroke="none"/>
        <ellipse cx="64" cy="90" rx="28" ry="24" fill="#D99B66"/>
        <ellipse cx="64" cy="92" rx="16" ry="14" fill="#FEF3C7" stroke="none"/>
        <circle cx="64" cy="54" r="30" fill="#D99B66"/>
        <ellipse cx="64" cy="62" rx="13" ry="10" fill="#FEF3C7" stroke="none"/>
        <circle cx="52" cy="50" r="4.5" fill="#3B2354" stroke="none"/>
        <circle cx="76" cy="50" r="4.5" fill="#3B2354" stroke="none"/>
        <ellipse cx="64" cy="58" rx="4.5" ry="3.2" fill="#5B425E" stroke="none"/>
        <path d="M58,64 Q64,69 70,64" fill="none" stroke="#5B425E" stroke-width="2.8"/>
        <polygon points="50,76 64,83 50,90" fill="#C4B5FD"/>
        <polygon points="78,76 64,83 78,90" fill="#C4B5FD"/>
        <circle cx="64" cy="83" r="4.5" fill="#9F7AEA"/>
      </g>
    `),
  },
  {
    id: 'bath-ducky',
    name: 'Splash Ducky',
    description: 'A cheerful yellow ducky who loves bubble baths and sea adventures.',
    category: 'characters',
    rarity: 'common',
    defaultWidth: 96,
    defaultHeight: 96,
    unlockRequirement: { type: 'starter' },
    animation: { defaultAnimation: 'wiggle', speed: 1, amplitude: 1 },
    interaction: {
      tapReaction: 'pop',
      reactionEmoji: '🫧',
      reactionText: 'Quack!',
      reactsToCategories: ['furniture', 'nature'],
      nearbyReactionEmoji: '💧',
    },
    fusionTags: ['duck', 'water', 'animal'],
    themeCompatibility: ['underwater-kingdom', 'ocean-paradise', 'dream-bedroom'],
    svgContent: svg(`
      <g stroke="#5B425E" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <path d="M24,74 C24,56 44,54 64,58 C88,58 104,64 102,84 C100,104 76,108 58,108 C34,108 24,94 24,74 Z" fill="#FDE047"/>
        <circle cx="54" cy="48" r="24" fill="#FDE047"/>
        <path d="M62,74 Q82,70 86,84 Q72,92 60,84 Z" fill="#FEF08A"/>
        <ellipse cx="32" cy="52" rx="12" ry="7" fill="#FB923C"/>
        <circle cx="48" cy="44" r="4.5" fill="#3B2354" stroke="none"/>
        <circle cx="46.5" cy="42.5" r="1.5" fill="#FFFFFF" stroke="none"/>
        <ellipse cx="56" cy="54" rx="5" ry="3" fill="#F472B6" opacity="0.5" stroke="none"/>
      </g>
    `),
  },

  // ================= FURNITURE =================
  {
    id: 'lavender-armchair',
    name: 'Lavender Armchair',
    description: 'A plush purple sofa chair with a sunshine star cushion.',
    category: 'furniture',
    rarity: 'common',
    defaultWidth: 132,
    defaultHeight: 122,
    unlockRequirement: { type: 'starter' },
    animation: { defaultAnimation: 'none', speed: 1, amplitude: 1 },
    interaction: { tapReaction: 'pop', reactionEmoji: '🛋️', reactionText: 'So comfy!' },
    fusionTags: ['furniture', 'cozy', 'purple'],
    themeCompatibility: ['dream-bedroom', 'fantasy-castle', 'candy-world'],
    svgContent: svg(`
      <g stroke="#5B425E" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <rect x="30" y="96" width="12" height="18" rx="4" fill="#A78BFA"/>
        <rect x="86" y="96" width="12" height="18" rx="4" fill="#A78BFA"/>
        <path d="M24,48 C24,24 44,18 64,22 C84,18 104,24 104,48 L104,94 L24,94 Z" fill="#C4B5FD"/>
        <rect x="14" y="54" width="22" height="44" rx="11" fill="#A78BFA"/>
        <rect x="92" y="54" width="22" height="44" rx="11" fill="#A78BFA"/>
        <rect x="28" y="68" width="72" height="32" rx="12" fill="#DDD6FE"/>
        <path d="M64,34 L69,46 L82,48 L72,56 L75,68 L64,62 L53,68 L56,56 L46,48 L59,46 Z" fill="#FDE047"/>
        <circle cx="64" cy="53" r="4" fill="#F9A8D4" stroke="none"/>
      </g>
    `),
  },
  {
    id: 'cloud-bed',
    name: 'Dreamy Cloud Bed',
    description: 'A fluffy pink-and-lavender bed for sweet starry dreams.',
    category: 'furniture',
    rarity: 'common',
    defaultWidth: 158,
    defaultHeight: 126,
    unlockRequirement: { type: 'starter' },
    animation: { defaultAnimation: 'none', speed: 1, amplitude: 1 },
    interaction: { tapReaction: 'purr', reactionEmoji: '💤', reactionText: 'Sweet dreams~' },
    fusionTags: ['bed', 'furniture', 'cozy'],
    themeCompatibility: ['dream-bedroom', 'candy-world', 'fantasy-castle'],
    svgContent: svg(`
      <g stroke="#5B425E" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <path d="M18,52 C18,34 36,28 46,36 C54,24 74,24 82,36 C92,28 110,34 110,52 L110,74 L18,74 Z" fill="#FFFBF4"/>
        <rect x="14" y="60" width="100" height="44" rx="14" fill="#F9A8D4"/>
        <rect x="24" y="52" width="34" height="20" rx="9" fill="#E9D5FF"/>
        <rect x="66" y="52" width="34" height="20" rx="9" fill="#FEF08A"/>
        <path d="M14,76 Q38,88 64,76 Q90,88 114,76 L114,96 Q64,108 14,96 Z" fill="#F472B6"/>
        <rect x="20" y="102" width="12" height="14" rx="4" fill="#C4B5FD"/>
        <rect x="96" y="102" width="12" height="14" rx="4" fill="#C4B5FD"/>
      </g>
    `),
  },
  {
    id: 'cozy-desk',
    name: 'Crafty Study Desk',
    description: 'A sunny pastel desk ready for drawing stickers and writing stories.',
    category: 'furniture',
    rarity: 'common',
    defaultWidth: 142,
    defaultHeight: 112,
    unlockRequirement: { type: 'starter' },
    animation: { defaultAnimation: 'none', speed: 1, amplitude: 1 },
    interaction: { tapReaction: 'pop', reactionEmoji: '✏️', reactionText: 'Time to create!' },
    fusionTags: ['desk', 'furniture', 'craft'],
    themeCompatibility: ['dream-bedroom', 'toy-city', 'robot-laboratory'],
    svgContent: svg(`
      <g stroke="#5B425E" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <rect x="20" y="52" width="14" height="60" rx="5" fill="#7DD3FC"/>
        <rect x="94" y="52" width="14" height="60" rx="5" fill="#7DD3FC"/>
        <rect x="74" y="54" width="34" height="44" rx="6" fill="#BAE6FD"/>
        <line x1="84" y1="70" x2="98" y2="70" stroke-width="3.5"/>
        <line x1="84" y1="86" x2="98" y2="86" stroke-width="3.5"/>
        <rect x="12" y="42" width="104" height="18" rx="8" fill="#FDBA74"/>
        <rect x="28" y="22" width="20" height="20" rx="4" fill="#F9A8D4"/>
        <line x1="34" y1="14" x2="34" y2="22" stroke="#FDE047" stroke-width="4"/>
        <line x1="42" y1="12" x2="42" y2="22" stroke="#6EE7B7" stroke-width="4"/>
      </g>
    `),
  },
  {
    id: 'pastel-wardrobe',
    name: 'Pastel Wardrobe',
    description: 'A sky-blue closet with sunny drawers for cute outfits.',
    category: 'furniture',
    rarity: 'common',
    defaultWidth: 112,
    defaultHeight: 142,
    unlockRequirement: { type: 'starter' },
    animation: { defaultAnimation: 'none', speed: 1, amplitude: 1 },
    interaction: { tapReaction: 'pop', reactionEmoji: '👗', reactionText: 'Dress-up time!' },
    fusionTags: ['furniture', 'closet'],
    themeCompatibility: ['dream-bedroom', 'toy-city', 'fantasy-castle'],
    svgContent: svg(`
      <g stroke="#5B425E" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <rect x="24" y="16" width="80" height="96" rx="14" fill="#BAE6FD"/>
        <rect x="32" y="26" width="30" height="54" rx="6" fill="#FDBA74"/>
        <rect x="66" y="26" width="30" height="54" rx="6" fill="#FDBA74"/>
        <circle cx="56" cy="54" r="3.5" fill="#FFFBF4"/>
        <circle cx="72" cy="54" r="3.5" fill="#FFFBF4"/>
        <rect x="32" y="86" width="64" height="18" rx="5" fill="#FDE047"/>
        <line x1="56" y1="95" x2="72" y2="95" stroke-width="3.5"/>
        <rect x="30" y="112" width="12" height="8" rx="3" fill="#7DD3FC"/>
        <rect x="86" y="112" width="12" height="8" rx="3" fill="#7DD3FC"/>
      </g>
    `),
  },
  {
    id: 'mini-bookshelf',
    name: 'Story Bookshelf',
    description: 'Packed with pastel storybooks and a tiny potted sprout.',
    category: 'furniture',
    rarity: 'common',
    defaultWidth: 118,
    defaultHeight: 132,
    unlockRequirement: { type: 'starter' },
    animation: { defaultAnimation: 'none', speed: 1, amplitude: 1 },
    interaction: { tapReaction: 'sparkle', reactionEmoji: '📚', reactionText: 'Story time!' },
    fusionTags: ['furniture', 'book', 'story'],
    themeCompatibility: ['dream-bedroom', 'magical-forest', 'fantasy-castle'],
    svgContent: svg(`
      <g stroke="#5B425E" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <rect x="22" y="20" width="84" height="96" rx="12" fill="#FEF3C7"/>
        <line x1="22" y1="54" x2="106" y2="54" stroke-width="4"/>
        <line x1="22" y1="86" x2="106" y2="86" stroke-width="4"/>
        <rect x="30" y="28" width="12" height="26" rx="3" fill="#F9A8D4"/>
        <rect x="44" y="32" width="12" height="22" rx="3" fill="#7DD3FC"/>
        <rect x="58" y="26" width="12" height="28" rx="3" fill="#C4B5FD"/>
        <rect x="74" y="34" width="12" height="20" rx="3" fill="#6EE7B7"/>
        <rect x="34" y="60" width="14" height="26" rx="3" fill="#FDE047"/>
        <rect x="50" y="62" width="14" height="24" rx="3" fill="#FDBA74"/>
        <rect x="72" y="64" width="24" height="22" rx="4" fill="#DDD6FE"/>
        <rect x="30" y="92" width="32" height="18" rx="4" fill="#FBCFE8"/>
        <rect x="66" y="92" width="32" height="18" rx="4" fill="#BAE6FD"/>
      </g>
    `),
  },
  {
    id: 'bubble-bathtub',
    name: 'Bubble Bathtub',
    description: 'A clawfoot pastel tub overflowing with shimmery bubbles.',
    category: 'furniture',
    rarity: 'uncommon',
    defaultWidth: 148,
    defaultHeight: 118,
    unlockRequirement: { type: 'starter' },
    animation: { defaultAnimation: 'sparkle', speed: 1, amplitude: 1 },
    interaction: { tapReaction: 'pop', reactionEmoji: '🫧', reactionText: 'Splish splash!' },
    fusionTags: ['water', 'bath', 'furniture', 'bubbles'],
    themeCompatibility: ['dream-bedroom', 'underwater-kingdom', 'ocean-paradise'],
    svgContent: svg(`
      <g stroke="#5B425E" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <circle cx="42" cy="48" r="14" fill="#E0F2FE"/>
        <circle cx="62" cy="42" r="16" fill="#FFFFFF"/>
        <circle cx="84" cy="48" r="14" fill="#BAE6FD"/>
        <circle cx="72" cy="24" r="6" fill="#E0F2FE"/>
        <circle cx="52" cy="22" r="5" fill="#FFFFFF"/>
        <path d="M16,58 L112,58 L104,92 C100,104 86,108 64,108 C42,108 28,104 24,92 Z" fill="#FFFBF4"/>
        <rect x="12" y="52" width="104" height="12" rx="6" fill="#DDD6FE"/>
        <circle cx="34" cy="112" r="6" fill="#FDE047"/>
        <circle cx="94" cy="112" r="6" fill="#FDE047"/>
      </g>
    `),
  },
  {
    id: 'fluffy-rug',
    name: 'Fluffy Cloud Rug',
    description: 'A soft scalloped lavender rug with a cute heart in the center.',
    category: 'furniture',
    rarity: 'common',
    defaultWidth: 164,
    defaultHeight: 96,
    unlockRequirement: { type: 'starter' },
    animation: { defaultAnimation: 'none', speed: 1, amplitude: 1 },
    interaction: { tapReaction: 'pop', reactionEmoji: '💜', reactionText: 'So soft!' },
    fusionTags: ['rug', 'furniture', 'cozy'],
    themeCompatibility: ['dream-bedroom', 'candy-world', 'toy-city'],
    svgContent: svg(`
      <g stroke="#5B425E" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <ellipse cx="64" cy="68" rx="54" ry="30" fill="#E9D5FF"/>
        <ellipse cx="64" cy="68" rx="40" ry="20" fill="#FBCFE8" stroke-dasharray="6 4"/>
        <path d="M64,78 C52,68 48,60 56,57 C61,55 64,60 64,62 C64,60 67,55 72,57 C80,60 76,68 64,78 Z" fill="#F472B6"/>
      </g>
    `),
  },

  // ================= NATURE & SKY =================
  {
    id: 'happy-cloud',
    name: 'Happy Cloud',
    description: 'A squishy smiling cloud that sprinkles gentle rainbow drops.',
    category: 'nature',
    rarity: 'common',
    defaultWidth: 122,
    defaultHeight: 98,
    unlockRequirement: { type: 'starter' },
    animation: { defaultAnimation: 'rain', speed: 1, amplitude: 1 },
    interaction: { tapReaction: 'rain', reactionEmoji: '💧', reactionText: 'Pitter patter!' },
    fusionTags: ['cloud', 'sky', 'water', 'weather'],
    themeCompatibility: ['dream-bedroom', 'candy-world', 'winter-wonderland'],
    svgContent: svg(`
      <g stroke="#5B425E" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <path d="M32,82 C16,82 12,62 26,54 C26,36 46,28 58,38 C68,24 94,30 94,50 C110,54 110,82 92,82 Z" fill="#FFFFFF"/>
        <circle cx="50" cy="60" r="4.2" fill="#3B2354" stroke="none"/>
        <circle cx="76" cy="60" r="4.2" fill="#3B2354" stroke="none"/>
        <ellipse cx="42" cy="66" rx="5" ry="3" fill="#F9A8D4" opacity="0.65" stroke="none"/>
        <ellipse cx="84" cy="66" rx="5" ry="3" fill="#F9A8D4" opacity="0.65" stroke="none"/>
        <path d="M58,66 Q63,71 68,66" fill="none" stroke="#5B425E" stroke-width="3"/>
        <path d="M44,94 Q44,104 40,104 Q36,104 36,94 Q40,86 44,94 Z" fill="#7DD3FC"/>
        <path d="M68,96 Q68,106 64,106 Q60,106 60,96 Q64,88 68,96 Z" fill="#7DD3FC"/>
        <path d="M90,94 Q90,104 86,104 Q82,104 82,94 Q86,86 90,94 Z" fill="#7DD3FC"/>
      </g>
    `),
  },
  {
    id: 'pastel-rainbow',
    name: 'Pastel Rainbow',
    description: 'An arc of pink, sunshine yellow, mint, and sky-blue magic.',
    category: 'nature',
    rarity: 'common',
    defaultWidth: 136,
    defaultHeight: 96,
    unlockRequirement: { type: 'starter' },
    animation: { defaultAnimation: 'float', speed: 1, amplitude: 1 },
    interaction: { tapReaction: 'sparkle', reactionEmoji: '🌈', reactionText: 'Shimmer!' },
    fusionTags: ['rainbow', 'sky', 'magic', 'color'],
    themeCompatibility: ['dream-bedroom', 'candy-world', 'ocean-paradise'],
    svgContent: svg(`
      <g stroke="#5B425E" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">
        <path d="M16,94 A48,48 0 0,1 112,94" fill="none" stroke="#F9A8D4" stroke-width="14"/>
        <path d="M26,94 A38,38 0 0,1 102,94" fill="none" stroke="#FDE047" stroke-width="12"/>
        <path d="M36,94 A28,28 0 0,1 92,94" fill="none" stroke="#6EE7B7" stroke-width="11"/>
        <path d="M46,94 A18,18 0 0,1 82,94" fill="none" stroke="#7DD3FC" stroke-width="10"/>
        <circle cx="22" cy="94" r="12" fill="#FFFFFF"/>
        <circle cx="106" cy="94" r="12" fill="#FFFFFF"/>
      </g>
    `),
  },
  {
    id: 'blooming-flower',
    name: 'Blooming Daisy',
    description: 'A happy blossom whose petals wiggle and bloom when tapped.',
    category: 'nature',
    rarity: 'common',
    defaultWidth: 96,
    defaultHeight: 112,
    unlockRequirement: { type: 'starter' },
    animation: { defaultAnimation: 'bloom', speed: 1, amplitude: 1 },
    interaction: { tapReaction: 'bloom', reactionEmoji: '🌼', reactionText: 'Bloom~!' },
    fusionTags: ['flower', 'nature', 'plant'],
    themeCompatibility: ['magical-forest', 'dream-bedroom', 'jungle-adventure'],
    svgContent: svg(`
      <g stroke="#5B425E" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <path d="M64,66 L64,112" stroke="#34D399" stroke-width="7"/>
        <ellipse cx="48" cy="94" rx="14" ry="7" transform="rotate(-24 48 94)" fill="#6EE7B7"/>
        <ellipse cx="80" cy="90" rx="14" ry="7" transform="rotate(24 80 90)" fill="#6EE7B7"/>
        <circle cx="64" cy="24" r="14" fill="#F9A8D4"/>
        <circle cx="88" cy="38" r="14" fill="#F9A8D4"/>
        <circle cx="84" cy="64" r="14" fill="#F9A8D4"/>
        <circle cx="44" cy="64" r="14" fill="#F9A8D4"/>
        <circle cx="40" cy="38" r="14" fill="#F9A8D4"/>
        <circle cx="64" cy="48" r="18" fill="#FDE047"/>
        <circle cx="58" cy="46" r="3" fill="#3B2354" stroke="none"/>
        <circle cx="70" cy="46" r="3" fill="#3B2354" stroke="none"/>
        <path d="M60,52 Q64,56 68,52" fill="none" stroke="#5B425E" stroke-width="2.5"/>
      </g>
    `),
  },
  {
    id: 'flutter-butterfly',
    name: 'Flutter Butterfly',
    description: 'A sparkling lavender-and-sky butterfly looking for flowers.',
    category: 'nature',
    rarity: 'common',
    defaultWidth: 96,
    defaultHeight: 92,
    unlockRequirement: { type: 'starter' },
    animation: { defaultAnimation: 'float', speed: 1.2, amplitude: 1 },
    interaction: { tapReaction: 'sparkle', reactionEmoji: '🦋', reactionText: 'Flutter!' },
    fusionTags: ['butterfly', 'nature', 'flying'],
    themeCompatibility: ['magical-forest', 'jungle-adventure', 'dream-bedroom'],
    svgContent: svg(`
      <g stroke="#5B425E" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <ellipse cx="38" cy="48" rx="24" ry="20" transform="rotate(-20 38 48)" fill="#C4B5FD"/>
        <ellipse cx="90" cy="48" rx="24" ry="20" transform="rotate(20 90 48)" fill="#C4B5FD"/>
        <ellipse cx="42" cy="78" rx="18" ry="15" transform="rotate(15 42 78)" fill="#7DD3FC"/>
        <ellipse cx="86" cy="78" rx="18" ry="15" transform="rotate(-15 86 78)" fill="#7DD3FC"/>
        <circle cx="34" cy="46" r="7" fill="#FEF08A" stroke="none"/>
        <circle cx="94" cy="46" r="7" fill="#FEF08A" stroke="none"/>
        <rect x="57" y="34" width="14" height="58" rx="7" fill="#F9A8D4"/>
        <path d="M60,34 Q52,18 46,20" fill="none" stroke-width="3"/>
        <path d="M68,34 Q76,18 82,20" fill="none" stroke-width="3"/>
      </g>
    `),
  },
  {
    id: 'potted-monstera',
    name: 'Heart Pot Plant',
    description: 'A cozy green houseplant in a lavender heart pot.',
    category: 'nature',
    rarity: 'common',
    defaultWidth: 92,
    defaultHeight: 110,
    unlockRequirement: { type: 'starter' },
    animation: { defaultAnimation: 'sway', speed: 1, amplitude: 1 },
    interaction: { tapReaction: 'bloom', reactionEmoji: '🌱', reactionText: 'Fresh & green!' },
    fusionTags: ['plant', 'nature', 'decor'],
    themeCompatibility: ['dream-bedroom', 'jungle-adventure', 'dinosaur-island'],
    svgContent: svg(`
      <g stroke="#5B425E" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <ellipse cx="44" cy="48" rx="16" ry="26" transform="rotate(-28 44 48)" fill="#34D399"/>
        <ellipse cx="84" cy="48" rx="16" ry="26" transform="rotate(28 84 48)" fill="#34D399"/>
        <ellipse cx="64" cy="40" rx="16" ry="28" fill="#6EE7B7"/>
        <path d="M34,68 L94,68 L86,112 L42,112 Z" fill="#C4B5FD"/>
        <rect x="28" y="62" width="72" height="12" rx="6" fill="#DDD6FE"/>
        <path d="M64,100 C54,92 52,85 58,83 C62,82 64,86 64,88 C64,86 66,82 70,83 C76,85 74,92 64,100 Z" fill="#FFFBF4" stroke="none"/>
      </g>
    `),
  },
  {
    id: 'hanging-ivy',
    name: 'Hanging Ivy Basket',
    description: 'Trailing pastel-green leaves with tiny fairy lights.',
    category: 'nature',
    rarity: 'uncommon',
    defaultWidth: 94,
    defaultHeight: 120,
    unlockRequirement: { type: 'starter' },
    animation: { defaultAnimation: 'sway', speed: 1, amplitude: 1 },
    interaction: { tapReaction: 'sparkle', reactionEmoji: '🍃', reactionText: 'Breezy!' },
    fusionTags: ['plant', 'nature', 'hanging'],
    themeCompatibility: ['dream-bedroom', 'jungle-adventure', 'magical-forest'],
    svgContent: svg(`
      <g stroke="#5B425E" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">
        <line x1="64" y1="10" x2="36" y2="42" />
        <line x1="64" y1="10" x2="92" y2="42" />
        <path d="M32,42 L96,42 L86,70 L42,70 Z" fill="#FDBA74"/>
        <circle cx="42" cy="54" r="12" fill="#34D399"/>
        <circle cx="64" cy="48" r="14" fill="#6EE7B7"/>
        <circle cx="86" cy="54" r="12" fill="#34D399"/>
        <circle cx="46" cy="76" r="10" fill="#6EE7B7"/>
        <circle cx="64" cy="86" r="11" fill="#34D399"/>
        <circle cx="80" cy="74" r="10" fill="#6EE7B7"/>
        <circle cx="52" cy="100" r="8" fill="#6EE7B7"/>
        <circle cx="72" cy="104" r="7" fill="#FEF08A"/>
      </g>
    `),
  },
  {
    id: 'twinkle-star',
    name: 'Twinkle Star',
    description: 'A beaming golden star that lights up every room corner.',
    category: 'nature',
    rarity: 'common',
    defaultWidth: 88,
    defaultHeight: 88,
    unlockRequirement: { type: 'starter' },
    animation: { defaultAnimation: 'sparkle', speed: 1, amplitude: 1 },
    interaction: { tapReaction: 'sparkle', reactionEmoji: '⭐', reactionText: 'Twinkle!' },
    fusionTags: ['star', 'space', 'magic', 'sky'],
    themeCompatibility: ['space-adventure', 'dream-bedroom', 'fantasy-castle'],
    svgContent: svg(`
      <g stroke="#5B425E" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <path d="M64,14 L78,44 L112,48 L86,70 L94,104 L64,86 L34,104 L42,70 L16,48 L50,44 Z" fill="#FDE047"/>
        <circle cx="54" cy="60" r="4" fill="#3B2354" stroke="none"/>
        <circle cx="74" cy="60" r="4" fill="#3B2354" stroke="none"/>
        <ellipse cx="47" cy="66" rx="4.5" ry="2.8" fill="#F472B6" opacity="0.6" stroke="none"/>
        <ellipse cx="81" cy="66" rx="4.5" ry="2.8" fill="#F472B6" opacity="0.6" stroke="none"/>
        <path d="M60,66 Q64,71 68,66" fill="none" stroke="#5B425E" stroke-width="2.8"/>
      </g>
    `),
  },
  {
    id: 'crescent-moon',
    name: 'Sleepy Moon',
    description: 'A dreamy pastel crescent moon for nighttime rooms.',
    category: 'nature',
    rarity: 'common',
    defaultWidth: 96,
    defaultHeight: 96,
    unlockRequirement: { type: 'starter' },
    animation: { defaultAnimation: 'float', speed: 1, amplitude: 1 },
    interaction: { tapReaction: 'sparkle', reactionEmoji: '🌙', reactionText: 'Goodnight~' },
    fusionTags: ['moon', 'space', 'sky', 'magic'],
    themeCompatibility: ['space-adventure', 'dream-bedroom', 'winter-wonderland'],
    svgContent: svg(`
      <g stroke="#5B425E" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <path d="M84,22 C50,18 22,42 22,72 C22,98 48,114 78,108 C92,105 102,96 108,86 C86,92 64,78 62,56 C60,40 70,28 84,22 Z" fill="#FEF08A"/>
        <path d="M40,68 Q45,73 50,68" fill="none" stroke="#3B2354" stroke-width="3"/>
        <ellipse cx="40" cy="78" rx="5" ry="3" fill="#F9A8D4" opacity="0.7" stroke="none"/>
      </g>
    `),
  },
  {
    id: 'magic-mushroom',
    name: 'Polka Mushroom',
    description: 'A bouncy fairy-tale toadstool from the enchanted forest.',
    category: 'nature',
    rarity: 'common',
    defaultWidth: 98,
    defaultHeight: 102,
    unlockRequirement: { type: 'starter' },
    animation: { defaultAnimation: 'bounce', speed: 1, amplitude: 1 },
    interaction: { tapReaction: 'pop', reactionEmoji: '🍄', reactionText: 'Boing!' },
    fusionTags: ['mushroom', 'nature', 'forest', 'magic'],
    themeCompatibility: ['magical-forest', 'dinosaur-island', 'jungle-adventure'],
    svgContent: svg(`
      <g stroke="#5B425E" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <rect x="44" y="64" width="40" height="44" rx="14" fill="#FFFBF4"/>
        <path d="M16,70 C16,32 42,18 64,18 C86,18 112,32 112,70 Z" fill="#F472B6"/>
        <circle cx="44" cy="44" r="9" fill="#FFFBF4" stroke="none"/>
        <circle cx="76" cy="36" r="10" fill="#FFFBF4" stroke="none"/>
        <circle cx="94" cy="54" r="6" fill="#FFFBF4" stroke="none"/>
        <circle cx="56" cy="84" r="3.5" fill="#3B2354" stroke="none"/>
        <circle cx="72" cy="84" r="3.5" fill="#3B2354" stroke="none"/>
        <path d="M60,90 Q64,94 68,90" fill="none" stroke="#5B425E" stroke-width="2.5"/>
      </g>
    `),
  },

  // ================= MAGIC & SPACE =================
  {
    id: 'retro-rocket',
    name: 'Pastel Rocket',
    description: 'Ready for blastoff to sticker planets far away!',
    category: 'magic',
    rarity: 'common',
    defaultWidth: 104,
    defaultHeight: 122,
    unlockRequirement: { type: 'starter' },
    animation: { defaultAnimation: 'float', speed: 1.2, amplitude: 1 },
    interaction: { tapReaction: 'sparkle', reactionEmoji: '🚀', reactionText: '3, 2, 1, Blastoff!' },
    fusionTags: ['rocket', 'space', 'tech'],
    themeCompatibility: ['space-adventure', 'robot-laboratory', 'toy-city'],
    svgContent: svg(`
      <g stroke="#5B425E" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <path d="M52,98 L64,120 L76,98 Z" fill="#FDE047"/>
        <path d="M36,78 L18,98 L38,94 Z" fill="#F472B6"/>
        <path d="M92,78 L110,98 L90,94 Z" fill="#F472B6"/>
        <path d="M64,12 C84,26 92,54 88,96 L40,96 C36,54 44,26 64,12 Z" fill="#FFFBF4"/>
        <path d="M64,12 C74,20 80,30 82,40 L46,40 C48,30 54,20 64,12 Z" fill="#F472B6"/>
        <circle cx="64" cy="62" r="14" fill="#7DD3FC"/>
        <circle cx="60" cy="58" r="4" fill="#FFFFFF" stroke="none"/>
      </g>
    `),
  },
  {
    id: 'pastel-ufo',
    name: 'Rainbow UFO',
    description: 'A friendly little saucer visiting from Sticktopia Galaxy.',
    category: 'magic',
    rarity: 'uncommon',
    defaultWidth: 124,
    defaultHeight: 92,
    unlockRequirement: { type: 'starter' },
    animation: { defaultAnimation: 'float', speed: 1.1, amplitude: 1 },
    interaction: { tapReaction: 'beep', reactionEmoji: '🛸', reactionText: 'Zzzip~!' },
    fusionTags: ['ufo', 'space', 'magic'],
    themeCompatibility: ['space-adventure', 'robot-laboratory'],
    svgContent: svg(`
      <g stroke="#5B425E" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <path d="M40,54 C40,26 88,26 88,54 Z" fill="#6EE7B7"/>
        <ellipse cx="64" cy="64" rx="50" ry="20" fill="#C4B5FD"/>
        <ellipse cx="64" cy="60" rx="38" ry="12" fill="#F9A8D4" stroke="none"/>
        <circle cx="34" cy="64" r="5" fill="#FDE047"/>
        <circle cx="64" cy="70" r="5" fill="#7DD3FC"/>
        <circle cx="94" cy="64" r="5" fill="#FDE047"/>
      </g>
    `),
  },
  {
    id: 'crystal-gem',
    name: 'Sparkle Crystal',
    description: 'A gleaming pink diamond full of creative starlight.',
    category: 'magic',
    rarity: 'uncommon',
    defaultWidth: 92,
    defaultHeight: 92,
    unlockRequirement: { type: 'starter' },
    animation: { defaultAnimation: 'sparkle', speed: 1, amplitude: 1 },
    interaction: { tapReaction: 'sparkle', reactionEmoji: '💎', reactionText: 'Dazzling!' },
    fusionTags: ['gem', 'crystal', 'magic', 'royal'],
    themeCompatibility: ['fantasy-castle', 'underwater-kingdom', 'space-adventure'],
    svgContent: svg(`
      <g stroke="#5B425E" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <polygon points="36,22 92,22 112,50 64,110 16,50" fill="#F472B6"/>
        <polygon points="36,22 64,50 16,50" fill="#FBCFE8" stroke="none"/>
        <polygon points="92,22 112,50 64,50" fill="#F9A8D4" stroke="none"/>
        <line x1="16" y1="50" x2="112" y2="50"/>
        <line x1="36" y1="22" x2="64" y2="110"/>
        <line x1="92" y1="22" x2="64" y2="110"/>
      </g>
    `),
  },
  {
    id: 'fairy-wand',
    name: 'Starlight Wand',
    description: 'Wave it to bring stickers and rooms to life!',
    category: 'magic',
    rarity: 'common',
    defaultWidth: 94,
    defaultHeight: 110,
    unlockRequirement: { type: 'starter' },
    animation: { defaultAnimation: 'wiggle', speed: 1, amplitude: 1 },
    interaction: { tapReaction: 'sparkle', reactionEmoji: '🪄', reactionText: 'Abracadabra!' },
    fusionTags: ['wand', 'magic', 'star'],
    themeCompatibility: ['fantasy-castle', 'magical-forest', 'dream-bedroom'],
    svgContent: svg(`
      <g stroke="#5B425E" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <line x1="24" y1="108" x2="72" y2="56" stroke="#F9A8D4" stroke-width="10"/>
        <line x1="24" y1="108" x2="72" y2="56" stroke="#5B425E" stroke-width="3.5"/>
        <path d="M80,14 L88,34 L110,36 L94,50 L98,72 L80,60 L62,72 L66,50 L50,36 L72,34 Z" fill="#FDE047"/>
        <circle cx="80" cy="46" r="7" fill="#F472B6" stroke="none"/>
      </g>
    `),
  },
  {
    id: 'starlight-potion',
    name: 'Glow Potion',
    description: 'Bubbly lavender-and-mint sparkles sealed with a cork.',
    category: 'magic',
    rarity: 'uncommon',
    defaultWidth: 88,
    defaultHeight: 108,
    unlockRequirement: { type: 'stars', cost: 10, hint: 'Earn 10 stars to unlock!' },
    animation: { defaultAnimation: 'sparkle', speed: 1, amplitude: 1 },
    interaction: { tapReaction: 'pop', reactionEmoji: '🧪', reactionText: 'Fizz pop!' },
    fusionTags: ['potion', 'magic', 'science'],
    themeCompatibility: ['robot-laboratory', 'fantasy-castle', 'magical-forest'],
    svgContent: svg(`
      <g stroke="#5B425E" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <rect x="52" y="14" width="24" height="16" rx="5" fill="#FDBA74"/>
        <rect x="46" y="28" width="36" height="10" rx="5" fill="#E0F2FE"/>
        <path d="M52,38 L76,38 L100,82 C104,96 94,112 64,112 C34,112 24,96 28,82 Z" fill="#E0F2FE"/>
        <path d="M36,78 L92,78 C98,94 90,106 64,106 C38,106 30,94 36,78 Z" fill="#C4B5FD" stroke="none"/>
        <circle cx="56" cy="92" r="5" fill="#FEF08A" stroke="none"/>
        <circle cx="72" cy="86" r="4" fill="#6EE7B7" stroke="none"/>
      </g>
    `),
  },
  {
    id: 'treasure-chest',
    name: 'Treasure Chest',
    description: 'Bursting with golden coins and rainbow jewels.',
    category: 'magic',
    rarity: 'rare',
    defaultWidth: 118,
    defaultHeight: 102,
    unlockRequirement: { type: 'stars', cost: 15, hint: 'Earn 15 stars to unlock!' },
    animation: { defaultAnimation: 'sparkle', speed: 1, amplitude: 1 },
    interaction: { tapReaction: 'sparkle', reactionEmoji: '🪙', reactionText: 'Treasure found!' },
    fusionTags: ['treasure', 'royal', 'magic'],
    themeCompatibility: ['dinosaur-island', 'underwater-kingdom', 'fantasy-castle'],
    svgContent: svg(`
      <g stroke="#5B425E" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <path d="M22,52 C22,28 42,22 64,22 C86,22 106,28 106,52 Z" fill="#FDBA74"/>
        <rect x="20" y="52" width="88" height="54" rx="10" fill="#FB923C"/>
        <rect x="20" y="48" width="88" height="12" rx="4" fill="#FDE047"/>
        <rect x="54" y="46" width="20" height="24" rx="5" fill="#FEF08A"/>
        <circle cx="64" cy="58" r="4" fill="#5B425E" stroke="none"/>
      </g>
    `),
  },

  // ================= SWEETS & FUN =================
  {
    id: 'berry-cupcake',
    name: 'Berry Cupcake',
    description: 'Swirly strawberry frosting topped with a sweet blueberry.',
    category: 'sweets',
    rarity: 'common',
    defaultWidth: 88,
    defaultHeight: 98,
    unlockRequirement: { type: 'starter' },
    animation: { defaultAnimation: 'bounce', speed: 1, amplitude: 1 },
    interaction: { tapReaction: 'giggle', reactionEmoji: '🧁', reactionText: 'Yummy~!' },
    fusionTags: ['cupcake', 'sweet', 'candy', 'food'],
    themeCompatibility: ['candy-world', 'dream-bedroom', 'toy-city'],
    svgContent: svg(`
      <g stroke="#5B425E" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <path d="M30,68 L98,68 L88,110 L40,110 Z" fill="#FDE68A"/>
        <line x1="48" y1="68" x2="52" y2="110" stroke-width="2.5"/>
        <line x1="64" y1="68" x2="64" y2="110" stroke-width="2.5"/>
        <line x1="80" y1="68" x2="76" y2="110" stroke-width="2.5"/>
        <path d="M22,70 C20,48 40,42 46,44 C48,26 80,26 82,44 C88,42 108,48 106,70 Z" fill="#F9A8D4"/>
        <circle cx="64" cy="24" r="11" fill="#818CF8"/>
        <circle cx="60" cy="21" r="3" fill="#FFFFFF" stroke="none"/>
      </g>
    `),
  },
  {
    id: 'boba-tea',
    name: 'Boba Milk Tea',
    description: 'A happy cup of strawberry boba with chewy pearls.',
    category: 'sweets',
    rarity: 'common',
    defaultWidth: 86,
    defaultHeight: 112,
    unlockRequirement: { type: 'starter' },
    animation: { defaultAnimation: 'wiggle', speed: 1, amplitude: 1 },
    interaction: { tapReaction: 'pop', reactionEmoji: '🧋', reactionText: 'Slurp!' },
    fusionTags: ['boba', 'sweet', 'drink', 'food'],
    themeCompatibility: ['candy-world', 'ocean-paradise', 'dream-bedroom'],
    svgContent: svg(`
      <g stroke="#5B425E" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <rect x="66" y="10" width="12" height="32" rx="4" transform="rotate(14 72 26)" fill="#6EE7B7"/>
        <path d="M32,42 L96,42 L86,112 L42,112 Z" fill="#FBCFE8"/>
        <rect x="26" y="34" width="76" height="12" rx="6" fill="#FFFFFF"/>
        <circle cx="50" cy="96" r="6" fill="#5B425E" stroke="none"/>
        <circle cx="64" cy="100" r="6" fill="#5B425E" stroke="none"/>
        <circle cx="78" cy="95" r="6" fill="#5B425E" stroke="none"/>
        <circle cx="54" cy="68" r="3.5" fill="#3B2354" stroke="none"/>
        <circle cx="74" cy="68" r="3.5" fill="#3B2354" stroke="none"/>
        <path d="M60,74 Q64,78 68,74" fill="none" stroke="#5B425E" stroke-width="2.5"/>
      </g>
    `),
  },
  {
    id: 'sprinkled-donut',
    name: 'Sprinkle Donut',
    description: 'Glazed with lavender frosting and rainbow sprinkles.',
    category: 'sweets',
    rarity: 'common',
    defaultWidth: 94,
    defaultHeight: 94,
    unlockRequirement: { type: 'starter' },
    animation: { defaultAnimation: 'wiggle', speed: 1, amplitude: 1 },
    interaction: { tapReaction: 'giggle', reactionEmoji: '🍩', reactionText: 'Sweet!' },
    fusionTags: ['donut', 'sweet', 'candy', 'food'],
    themeCompatibility: ['candy-world', 'dream-bedroom'],
    svgContent: svg(`
      <g stroke="#5B425E" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <circle cx="64" cy="64" r="44" fill="#FDE68A"/>
        <path d="M24,64 C24,38 44,20 64,20 C84,20 104,38 104,64 C96,72 86,62 78,68 C70,74 58,74 50,68 C42,62 32,72 24,64 Z" fill="#C4B5FD"/>
        <circle cx="64" cy="64" r="15" fill="#FFFBF4"/>
        <line x1="42" y1="36" x2="48" y2="40" stroke="#F472B6" stroke-width="4"/>
        <line x1="82" y1="36" x2="88" y2="42" stroke="#FDE047" stroke-width="4"/>
        <line x1="64" y1="30" x2="66" y2="38" stroke="#6EE7B7" stroke-width="4"/>
      </g>
    `),
  },
  {
    id: 'cozy-teacup',
    name: 'Heart Teacup',
    description: 'Warm chamomile tea in a sky-blue mug with a heart.',
    category: 'sweets',
    rarity: 'common',
    defaultWidth: 86,
    defaultHeight: 86,
    unlockRequirement: { type: 'starter' },
    animation: { defaultAnimation: 'none', speed: 1, amplitude: 1 },
    interaction: { tapReaction: 'pop', reactionEmoji: '☕', reactionText: 'Warm & cozy!' },
    fusionTags: ['tea', 'cozy', 'drink'],
    themeCompatibility: ['dream-bedroom', 'winter-wonderland', 'fantasy-castle'],
    svgContent: svg(`
      <g stroke="#5B425E" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <path d="M88,54 C106,54 108,82 88,82" fill="none" stroke-width="8" stroke="#7DD3FC"/>
        <path d="M88,54 C106,54 108,82 88,82" fill="none" stroke-width="3.5"/>
        <path d="M26,44 L90,44 L86,88 C84,102 72,108 58,108 C44,108 32,102 30,88 Z" fill="#7DD3FC"/>
        <ellipse cx="58" cy="44" rx="32" ry="10" fill="#FDBA74"/>
        <path d="M58,86 C48,78 46,71 52,69 C56,68 58,72 58,74 C58,72 60,68 64,69 C70,71 68,78 58,86 Z" fill="#F9A8D4"/>
      </g>
    `),
  },

  // ================= DECOR & FUN =================
  {
    id: 'mint-skateboard',
    name: 'Mint Skateboard',
    description: 'A pastel mint cruiser deck with rosy wheels.',
    category: 'decor',
    rarity: 'common',
    defaultWidth: 88,
    defaultHeight: 112,
    unlockRequirement: { type: 'starter' },
    animation: { defaultAnimation: 'wiggle', speed: 1, amplitude: 1 },
    interaction: { tapReaction: 'pop', reactionEmoji: '🛹', reactionText: 'Zoom!' },
    fusionTags: ['toy', 'sport', 'decor'],
    themeCompatibility: ['toy-city', 'dream-bedroom'],
    svgContent: svg(`
      <g stroke="#5B425E" stroke-width="4" stroke-linejoin="round" stroke-linecap="round" transform="rotate(24 64 64)">
        <rect x="44" y="14" width="40" height="100" rx="20" fill="#6EE7B7"/>
        <circle cx="64" cy="36" r="4" fill="#FDE047" stroke="none"/>
        <circle cx="64" cy="92" r="4" fill="#FDE047" stroke="none"/>
        <path d="M64,54 L68,62 L76,64 L70,70 L72,78 L64,74 L56,78 L58,70 L52,64 L60,62 Z" fill="#FEF08A"/>
      </g>
    `),
  },
  {
    id: 'polaroid-photo',
    name: 'Teddy Polaroid',
    description: 'A taped instant memory snap of a teddy and flowers.',
    category: 'decor',
    rarity: 'common',
    defaultWidth: 96,
    defaultHeight: 108,
    unlockRequirement: { type: 'starter' },
    animation: { defaultAnimation: 'none', speed: 1, amplitude: 1 },
    interaction: { tapReaction: 'sparkle', reactionEmoji: '📸', reactionText: 'Cheese!' },
    fusionTags: ['photo', 'decor', 'wall'],
    themeCompatibility: ['dream-bedroom', 'toy-city'],
    svgContent: svg(`
      <g stroke="#5B425E" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <rect x="22" y="20" width="84" height="96" rx="8" fill="#FFFFFF"/>
        <rect x="32" y="30" width="64" height="58" rx="4" fill="#BAE6FD"/>
        <circle cx="64" cy="58" r="14" fill="#D99B66"/>
        <circle cx="54" cy="46" r="6" fill="#D99B66"/>
        <circle cx="74" cy="46" r="6" fill="#D99B66"/>
        <circle cx="59" cy="56" r="2.5" fill="#3B2354" stroke="none"/>
        <circle cx="69" cy="56" r="2.5" fill="#3B2354" stroke="none"/>
        <rect x="46" y="10" width="36" height="14" rx="3" fill="#FDE047" opacity="0.9"/>
      </g>
    `),
  },
  {
    id: 'heart-sunglasses',
    name: 'Heart Shades',
    description: 'Sparkly pink heart sunglasses for sunny rooms.',
    category: 'decor',
    rarity: 'common',
    defaultWidth: 112,
    defaultHeight: 74,
    unlockRequirement: { type: 'starter' },
    animation: { defaultAnimation: 'sparkle', speed: 1, amplitude: 1 },
    interaction: { tapReaction: 'sparkle', reactionEmoji: '😎', reactionText: 'So cool!' },
    fusionTags: ['fashion', 'heart', 'decor'],
    themeCompatibility: ['ocean-paradise', 'candy-world', 'dream-bedroom'],
    svgContent: svg(`
      <g stroke="#5B425E" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <path d="M40,86 C20,72 14,50 28,42 C36,38 42,46 44,50 C46,46 52,38 60,42 C70,48 60,72 40,86 Z" fill="#F9A8D4"/>
        <path d="M88,86 C68,72 58,48 68,42 C76,38 82,46 84,50 C86,46 92,38 100,42 C114,50 108,72 88,86 Z" fill="#F9A8D4"/>
        <line x1="58" y1="54" x2="70" y2="54" stroke-width="5"/>
      </g>
    `),
  },
  {
    id: 'ribbon-gift',
    name: 'Surprise Gift Box',
    description: 'A pastel orange gift box tied with a starry ribbon.',
    category: 'decor',
    rarity: 'common',
    defaultWidth: 94,
    defaultHeight: 96,
    unlockRequirement: { type: 'starter' },
    animation: { defaultAnimation: 'bounce', speed: 1, amplitude: 1 },
    interaction: { tapReaction: 'sparkle', reactionEmoji: '🎁', reactionText: 'Surprise!' },
    fusionTags: ['gift', 'party', 'decor'],
    themeCompatibility: ['dream-bedroom', 'winter-wonderland', 'toy-city'],
    svgContent: svg(`
      <g stroke="#5B425E" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <rect x="24" y="48" width="80" height="62" rx="10" fill="#FDBA74"/>
        <rect x="18" y="34" width="92" height="18" rx="7" fill="#F9A8D4"/>
        <rect x="56" y="34" width="16" height="76" fill="#FDE047"/>
        <ellipse cx="50" cy="26" rx="14" ry="9" transform="rotate(-18 50 26)" fill="#FDE047"/>
        <ellipse cx="78" cy="26" rx="14" ry="9" transform="rotate(18 78 26)" fill="#FDE047"/>
      </g>
    `),
  },
  {
    id: 'pastel-boombox',
    name: 'Pop Boombox',
    description: 'Plays bouncy pastel beats whenever you tap it.',
    category: 'decor',
    rarity: 'uncommon',
    defaultWidth: 120,
    defaultHeight: 92,
    unlockRequirement: { type: 'starter' },
    animation: { defaultAnimation: 'dance', speed: 1, amplitude: 1 },
    interaction: { tapReaction: 'music', reactionEmoji: '🎶', reactionText: 'Dance party!' },
    fusionTags: ['music', 'tech', 'party', 'decor'],
    themeCompatibility: ['toy-city', 'robot-laboratory', 'dream-bedroom'],
    svgContent: svg(`
      <g stroke="#5B425E" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <path d="M36,42 L36,24 L92,24 L92,42" fill="none" stroke-width="6"/>
        <rect x="14" y="40" width="100" height="62" rx="14" fill="#C4B5FD"/>
        <circle cx="38" cy="72" r="16" fill="#3B2354"/>
        <circle cx="38" cy="72" r="7" fill="#F9A8D4"/>
        <circle cx="90" cy="72" r="16" fill="#3B2354"/>
        <circle cx="90" cy="72" r="7" fill="#7DD3FC"/>
        <rect x="56" y="54" width="16" height="14" rx="3" fill="#FDE047"/>
      </g>
    `),
  },
  {
    id: 'cozy-lamp',
    name: 'Starry Table Lamp',
    description: 'A warm glowing desk lamp that casts gentle light.',
    category: 'decor',
    rarity: 'common',
    defaultWidth: 88,
    defaultHeight: 110,
    unlockRequirement: { type: 'stars', cost: 8, hint: 'Earn 8 stars to unlock!' },
    animation: { defaultAnimation: 'sparkle', speed: 1, amplitude: 1 },
    interaction: { tapReaction: 'sparkle', reactionEmoji: '💡', reactionText: 'Glow on!' },
    fusionTags: ['lamp', 'light', 'decor'],
    themeCompatibility: ['dream-bedroom', 'fantasy-castle', 'winter-wonderland'],
    svgContent: svg(`
      <g stroke="#5B425E" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <rect x="56" y="66" width="16" height="36" rx="6" fill="#C4B5FD"/>
        <ellipse cx="64" cy="106" rx="26" ry="10" fill="#DDD6FE"/>
        <path d="M24,68 L40,22 L88,22 L104,68 Z" fill="#FEF08A"/>
        <path d="M64,36 L67,43 L74,45 L67,47 L64,54 L61,47 L54,45 L61,43 Z" fill="#F472B6" stroke="none"/>
      </g>
    `),
  },
];
