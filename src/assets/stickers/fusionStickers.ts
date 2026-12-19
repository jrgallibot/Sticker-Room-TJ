import type { StickerDefinition } from '@/types';

const svg = (inner: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">${inner}</svg>`;

export const FUSION_STICKERS: StickerDefinition[] = [
  {
    id: 'fusion-rainbow-cloud',
    name: 'Rainbow Cloud',
    description: 'Discovered by fusing a Cloud and a Rainbow! Radiates pastel joy.',
    category: 'fusion',
    rarity: 'rare',
    defaultWidth: 136,
    defaultHeight: 112,
    unlockRequirement: { type: 'fusion', hint: 'Fuse Happy Cloud + Pastel Rainbow' },
    animation: { defaultAnimation: 'float', speed: 1, amplitude: 1.2 },
    interaction: { tapReaction: 'sparkle', reactionEmoji: '🌈', reactionText: 'Rainbow mist!' },
    fusionTags: ['cloud', 'rainbow', 'magic'],
    themeCompatibility: ['dream-bedroom', 'candy-world', 'ocean-paradise'],
    svgContent: svg(`
      <g stroke="#5B425E" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <path d="M24,78 A40,40 0 0,1 104,78" fill="none" stroke="#F9A8D4" stroke-width="11"/>
        <path d="M32,78 A32,32 0 0,1 96,78" fill="none" stroke="#FDE047" stroke-width="9"/>
        <path d="M40,78 A24,24 0 0,1 88,78" fill="none" stroke="#6EE7B7" stroke-width="8"/>
        <path d="M26,96 C12,96 10,76 24,70 C26,54 44,48 56,56 C66,42 90,48 92,66 C108,70 108,96 90,96 Z" fill="#FFFFFF"/>
        <circle cx="50" cy="76" r="4" fill="#3B2354" stroke="none"/>
        <circle cx="74" cy="76" r="4" fill="#3B2354" stroke="none"/>
        <path d="M58,82 Q62,87 66,82" fill="none" stroke="#5B425E" stroke-width="2.8"/>
      </g>
    `),
  },
  {
    id: 'fusion-space-cat',
    name: 'Space Cat',
    description: 'Mochi Cat in a shimmering bubble helmet exploring the stars!',
    category: 'fusion',
    rarity: 'epic',
    defaultWidth: 118,
    defaultHeight: 122,
    unlockRequirement: { type: 'fusion', hint: 'Fuse Mochi Cat + Pastel Rocket' },
    animation: { defaultAnimation: 'float', speed: 0.9, amplitude: 1.3 },
    interaction: { tapReaction: 'purr', reactionEmoji: '🚀', reactionText: 'Astro meow~!' },
    fusionTags: ['cat', 'space', 'magic'],
    themeCompatibility: ['space-adventure', 'dream-bedroom', 'robot-laboratory'],
    svgContent: svg(`
      <g stroke="#5B425E" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <rect x="40" y="76" width="48" height="36" rx="14" fill="#E0F2FE"/>
        <rect x="54" y="84" width="20" height="14" rx="4" fill="#FDE047"/>
        <circle cx="64" cy="52" r="36" fill="#BAE6FD" fill-opacity="0.55"/>
        <path d="M42,46 L40,26 L56,36 L72,36 L88,26 L86,46 C92,56 88,74 64,76 C40,74 36,56 42,46 Z" fill="#FDBA74"/>
        <circle cx="54" cy="54" r="4" fill="#3B2354" stroke="none"/>
        <circle cx="74" cy="54" r="4" fill="#3B2354" stroke="none"/>
        <path d="M60,60 Q64,64 68,60" fill="none" stroke="#5B425E" stroke-width="2.5"/>
        <path d="M98,20 L102,26 L108,28 L102,30 L98,36 L94,30 L88,28 L94,26 Z" fill="#FEF08A"/>
      </g>
    `),
  },
  {
    id: 'fusion-magical-garden',
    name: 'Magical Garden',
    description: 'Blooming rainbow flowers visited by sparkling fairy butterflies.',
    category: 'fusion',
    rarity: 'rare',
    defaultWidth: 132,
    defaultHeight: 112,
    unlockRequirement: { type: 'fusion', hint: 'Fuse Blooming Daisy + Flutter Butterfly' },
    animation: { defaultAnimation: 'bloom', speed: 1, amplitude: 1.2 },
    interaction: { tapReaction: 'bloom', reactionEmoji: '🌺', reactionText: 'Enchanted bloom!' },
    fusionTags: ['flower', 'butterfly', 'nature', 'magic'],
    themeCompatibility: ['magical-forest', 'jungle-adventure', 'fantasy-castle'],
    svgContent: svg(`
      <g stroke="#5B425E" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">
        <ellipse cx="64" cy="100" rx="48" ry="16" fill="#6EE7B7"/>
        <line x1="42" y1="64" x2="42" y2="96" stroke="#10B981" stroke-width="6"/>
        <line x1="84" y1="68" x2="84" y2="96" stroke="#10B981" stroke-width="6"/>
        <circle cx="42" cy="58" r="18" fill="#F9A8D4"/>
        <circle cx="42" cy="58" r="8" fill="#FDE047"/>
        <circle cx="84" cy="64" r="16" fill="#C4B5FD"/>
        <circle cx="84" cy="64" r="7" fill="#FEF08A"/>
        <ellipse cx="56" cy="28" rx="12" ry="9" fill="#7DD3FC"/>
        <ellipse cx="74" cy="28" rx="12" ry="9" fill="#7DD3FC"/>
        <rect x="62" y="20" width="6" height="18" rx="3" fill="#F472B6"/>
      </g>
    `),
  },
  {
    id: 'fusion-robo-bloom',
    name: 'Robo-Bloom',
    description: 'A gentle solar-powered flower robot who waters every plant.',
    category: 'fusion',
    rarity: 'epic',
    defaultWidth: 114,
    defaultHeight: 120,
    unlockRequirement: { type: 'fusion', hint: 'Fuse Beep-Boop Bot + Blooming Daisy' },
    animation: { defaultAnimation: 'dance', speed: 1, amplitude: 1 },
    interaction: { tapReaction: 'beep', reactionEmoji: '🌸', reactionText: 'Bloom-boop!' },
    fusionTags: ['robot', 'flower', 'nature'],
    themeCompatibility: ['robot-laboratory', 'magical-forest', 'jungle-adventure'],
    svgContent: svg(`
      <g stroke="#5B425E" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <circle cx="64" cy="20" r="10" fill="#F9A8D4"/>
        <circle cx="52" cy="28" r="10" fill="#F9A8D4"/>
        <circle cx="76" cy="28" r="10" fill="#F9A8D4"/>
        <circle cx="64" cy="28" r="8" fill="#FDE047"/>
        <rect x="30" y="38" width="68" height="40" rx="16" fill="#6EE7B7"/>
        <rect x="40" y="46" width="48" height="24" rx="8" fill="#3B2354"/>
        <circle cx="54" cy="58" r="4.5" fill="#FEF08A" stroke="none"/>
        <circle cx="74" cy="58" r="4.5" fill="#FEF08A" stroke="none"/>
        <rect x="40" y="80" width="48" height="32" rx="12" fill="#A7F3D0"/>
      </g>
    `),
  },
  {
    id: 'fusion-astro-dino',
    name: 'Astro Dino',
    description: 'A cosmic dinosaur zooming through pastel starfields.',
    category: 'fusion',
    rarity: 'epic',
    defaultWidth: 120,
    defaultHeight: 118,
    unlockRequirement: { type: 'fusion', hint: 'Fuse Minty Dino + Pastel Rocket or UFO' },
    animation: { defaultAnimation: 'float', speed: 1, amplitude: 1.2 },
    interaction: { tapReaction: 'roar', reactionEmoji: '🌟', reactionText: 'Cosmic rawr!' },
    fusionTags: ['dino', 'space'],
    themeCompatibility: ['space-adventure', 'dinosaur-island'],
    svgContent: svg(`
      <g stroke="#5B425E" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <circle cx="64" cy="48" r="34" fill="#DDD6FE" fill-opacity="0.55"/>
        <path d="M38,44 C38,28 54,22 72,26 C88,30 94,44 88,58 C82,68 74,70 72,76 C84,86 84,106 68,110 L44,110 C32,110 30,88 38,76 Z" fill="#6EE7B7"/>
        <circle cx="72" cy="44" r="4.5" fill="#3B2354" stroke="none"/>
        <path d="M74,52 Q80,56 85,52" fill="none" stroke="#5B425E" stroke-width="2.5"/>
        <path d="M98,74 L104,84 L114,86 L104,88 L98,98 L92,88 L82,86 L92,84 Z" fill="#FDE047"/>
      </g>
    `),
  },
  {
    id: 'fusion-candy-cloud',
    name: 'Cotton Candy Cloud',
    description: 'A pink-and-lavender swirl cloud topped with sprinkles!',
    category: 'fusion',
    rarity: 'rare',
    defaultWidth: 126,
    defaultHeight: 100,
    unlockRequirement: { type: 'fusion', hint: 'Fuse Happy Cloud + Berry Cupcake or Donut' },
    animation: { defaultAnimation: 'float', speed: 1, amplitude: 1 },
    interaction: { tapReaction: 'giggle', reactionEmoji: '🍭', reactionText: 'So fluffy sweet!' },
    fusionTags: ['cloud', 'sweet', 'candy'],
    themeCompatibility: ['candy-world', 'dream-bedroom'],
    svgContent: svg(`
      <g stroke="#5B425E" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <path d="M28,88 C12,88 10,64 26,56 C28,34 50,24 64,36 C76,22 102,32 98,54 C114,60 112,88 94,88 Z" fill="#F9A8D4"/>
        <circle cx="52" cy="64" r="4" fill="#3B2354" stroke="none"/>
        <circle cx="76" cy="64" r="4" fill="#3B2354" stroke="none"/>
        <path d="M60,70 Q64,75 68,70" fill="none" stroke="#5B425E" stroke-width="2.8"/>
        <line x1="42" y1="44" x2="48" y2="48" stroke="#FDE047" stroke-width="4"/>
        <line x1="80" y1="44" x2="86" y2="48" stroke="#7DD3FC" stroke-width="4"/>
      </g>
    `),
  },
  {
    id: 'fusion-starlight-castle',
    name: 'Starlight Castle',
    description: 'A miniature floating fairy palace glowing with stars.',
    category: 'fusion',
    rarity: 'legendary',
    defaultWidth: 136,
    defaultHeight: 136,
    unlockRequirement: { type: 'fusion', hint: 'Fuse Starlight Princess + Twinkle Star' },
    animation: { defaultAnimation: 'sparkle', speed: 0.9, amplitude: 1 },
    interaction: { tapReaction: 'sparkle', reactionEmoji: '🏰', reactionText: 'Royal magic!' },
    fusionTags: ['castle', 'royal', 'magic'],
    themeCompatibility: ['fantasy-castle', 'dream-bedroom'],
    svgContent: svg(`
      <g stroke="#5B425E" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">
        <rect x="22" y="54" width="22" height="58" rx="4" fill="#DDD6FE"/>
        <rect x="84" y="54" width="22" height="58" rx="4" fill="#DDD6FE"/>
        <polygon points="18,54 33,24 48,54" fill="#F9A8D4"/>
        <polygon points="80,54 95,24 110,54" fill="#F9A8D4"/>
        <rect x="44" y="46" width="40" height="66" rx="4" fill="#FFFBF4"/>
        <polygon points="40,46 64,12 88,46" fill="#C4B5FD"/>
        <path d="M54,112 L54,84 A10,10 0 0,1 74,84 L74,112 Z" fill="#FDE047"/>
      </g>
    `),
  },
  {
    id: 'fusion-cosmic-cupcake',
    name: 'Galaxy Cupcake',
    description: 'Swirled with midnight violet frosting and edible golden stars.',
    category: 'fusion',
    rarity: 'rare',
    defaultWidth: 94,
    defaultHeight: 102,
    unlockRequirement: { type: 'fusion', hint: 'Fuse Berry Cupcake + Twinkle Star' },
    animation: { defaultAnimation: 'sparkle', speed: 1, amplitude: 1 },
    interaction: { tapReaction: 'sparkle', reactionEmoji: '🌌', reactionText: 'Starry sweet!' },
    fusionTags: ['cupcake', 'space', 'sweet'],
    themeCompatibility: ['space-adventure', 'candy-world'],
    svgContent: svg(`
      <g stroke="#5B425E" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <path d="M30,68 L98,68 L88,110 L40,110 Z" fill="#7DD3FC"/>
        <path d="M22,70 C20,46 42,40 48,42 C50,24 78,24 80,42 C86,40 108,46 106,70 Z" fill="#9F7AEA"/>
        <path d="M64,14 L68,24 L78,26 L70,32 L72,42 L64,37 L56,42 L58,32 L50,26 L60,24 Z" fill="#FDE047"/>
      </g>
    `),
  },
  {
    id: 'fusion-crystal-crown',
    name: 'Crystal Crown',
    description: 'A sparkling tiara encrusted with pastel gems.',
    category: 'fusion',
    rarity: 'epic',
    defaultWidth: 108,
    defaultHeight: 88,
    unlockRequirement: { type: 'fusion', hint: 'Fuse Sparkle Crystal + Starlight Princess or Wand' },
    animation: { defaultAnimation: 'sparkle', speed: 1, amplitude: 1 },
    interaction: { tapReaction: 'sparkle', reactionEmoji: '👑', reactionText: 'Royalty!' },
    fusionTags: ['crown', 'royal', 'crystal', 'magic'],
    themeCompatibility: ['fantasy-castle', 'dream-bedroom'],
    svgContent: svg(`
      <g stroke="#5B425E" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <polygon points="18,92 14,38 42,58 64,22 86,58 114,38 110,92" fill="#FDE047"/>
        <circle cx="64" cy="64" r="10" fill="#F472B6"/>
        <circle cx="36" cy="72" r="7" fill="#7DD3FC"/>
        <circle cx="92" cy="72" r="7" fill="#C4B5FD"/>
      </g>
    `),
  },
  {
    id: 'fusion-dreamy-unicorn',
    name: 'Dreamy Unicorn',
    description: 'A legendary rainbow-maned unicorn who grants creative wishes.',
    category: 'fusion',
    rarity: 'legendary',
    defaultWidth: 122,
    defaultHeight: 122,
    unlockRequirement: { type: 'fusion', hint: 'Fuse Marshmallow Bunny + Pastel Rainbow' },
    animation: { defaultAnimation: 'hop', speed: 1, amplitude: 1.2 },
    interaction: { tapReaction: 'sparkle', reactionEmoji: '🦄', reactionText: 'Wish granted!' },
    fusionTags: ['unicorn', 'magic', 'rainbow', 'animal'],
    themeCompatibility: ['fantasy-castle', 'candy-world', 'dream-bedroom'],
    svgContent: svg(`
      <g stroke="#5B425E" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <polygon points="64,8 55,36 73,36" fill="#FDE047"/>
        <ellipse cx="44" cy="40" rx="14" ry="18" fill="#F9A8D4"/>
        <ellipse cx="84" cy="40" rx="14" ry="18" fill="#7DD3FC"/>
        <ellipse cx="64" cy="92" rx="30" ry="22" fill="#FFFBF4"/>
        <circle cx="64" cy="60" r="28" fill="#FFFBF4"/>
        <circle cx="53" cy="58" r="4.5" fill="#3B2354" stroke="none"/>
        <circle cx="75" cy="58" r="4.5" fill="#3B2354" stroke="none"/>
        <ellipse cx="44" cy="65" rx="5.5" ry="3.2" fill="#F9A8D4" stroke="none"/>
        <ellipse cx="84" cy="65" rx="5.5" ry="3.2" fill="#F9A8D4" stroke="none"/>
        <path d="M59,66 Q64,71 69,66" fill="none" stroke="#5B425E" stroke-width="2.8"/>
      </g>
    `),
  },
  {
    id: 'fusion-cyber-bunny',
    name: 'Cyber Bunny',
    description: 'A futuristic neon-pastel bunny with glowing headphone ears!',
    category: 'fusion',
    rarity: 'epic',
    defaultWidth: 112,
    defaultHeight: 118,
    unlockRequirement: { type: 'fusion', hint: 'Fuse Marshmallow Bunny + Beep-Boop Bot' },
    animation: { defaultAnimation: 'dance', speed: 1.1, amplitude: 1 },
    interaction: { tapReaction: 'beep', reactionEmoji: '🎧', reactionText: 'Hop-tech!' },
    fusionTags: ['bunny', 'robot', 'tech'],
    themeCompatibility: ['robot-laboratory', 'space-adventure', 'toy-city'],
    svgContent: svg(`
      <g stroke="#5B425E" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <rect x="38" y="10" width="16" height="36" rx="8" fill="#7DD3FC"/>
        <rect x="74" y="10" width="16" height="36" rx="8" fill="#7DD3FC"/>
        <ellipse cx="64" cy="94" rx="26" ry="20" fill="#C4B5FD"/>
        <rect x="28" y="42" width="72" height="44" rx="20" fill="#FFFBF4"/>
        <rect x="38" y="50" width="52" height="24" rx="10" fill="#3B2354"/>
        <circle cx="52" cy="62" r="4.5" fill="#F9A8D4" stroke="none"/>
        <circle cx="76" cy="62" r="4.5" fill="#F9A8D4" stroke="none"/>
        <path d="M59,67 Q64,71 69,67" fill="none" stroke="#6EE7B7" stroke-width="2.5"/>
      </g>
    `),
  },
  {
    id: 'fusion-disco-robot',
    name: 'Disco Bot',
    description: 'A shimmering party robot who turns every room into a dance floor!',
    category: 'fusion',
    rarity: 'rare',
    defaultWidth: 112,
    defaultHeight: 120,
    unlockRequirement: { type: 'fusion', hint: 'Fuse Beep-Boop Bot + Pop Boombox' },
    animation: { defaultAnimation: 'dance', speed: 1.3, amplitude: 1.2 },
    interaction: { tapReaction: 'music', reactionEmoji: '🪩', reactionText: 'Boogie time!' },
    fusionTags: ['robot', 'music', 'party'],
    themeCompatibility: ['robot-laboratory', 'toy-city', 'space-adventure'],
    svgContent: svg(`
      <g stroke="#5B425E" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <circle cx="64" cy="46" r="28" fill="#F9A8D4"/>
        <line x1="36" y1="46" x2="92" y2="46" stroke="#FFFFFF" stroke-width="2.5"/>
        <line x1="64" y1="18" x2="64" y2="74" stroke="#FFFFFF" stroke-width="2.5"/>
        <rect x="44" y="38" width="40" height="16" rx="6" fill="#3B2354"/>
        <circle cx="54" cy="46" r="4" fill="#FDE047" stroke="none"/>
        <circle cx="74" cy="46" r="4" fill="#FDE047" stroke="none"/>
        <rect x="38" y="76" width="52" height="36" rx="12" fill="#7DD3FC"/>
      </g>
    `),
  },
];
