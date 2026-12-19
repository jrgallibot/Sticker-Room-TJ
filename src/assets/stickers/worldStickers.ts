import type { StickerCategory, StickerDefinition } from '@/types';

const svg = (inner: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">${inner}</svg>`;

function makeSticker(cfg: {
  id: string;
  name: string;
  description: string;
  category: StickerCategory;
  w: number;
  h: number;
  emoji: string;
  text: string;
  svgInner: string;
}): StickerDefinition {
  return {
    id: cfg.id,
    name: cfg.name,
    description: cfg.description,
    category: cfg.category,
    rarity: 'common',
    defaultWidth: cfg.w,
    defaultHeight: cfg.h,
    unlockRequirement: { type: 'starter' },
    animation: { defaultAnimation: 'none', speed: 1, amplitude: 0.6 },
    interaction: {
      tapReaction: 'pop',
      reactionEmoji: cfg.emoji,
      reactionText: cfg.text,
    },
    fusionTags: [cfg.category],
    themeCompatibility: ['dream-bedroom', 'toy-city', 'candy-world', 'magical-forest'],
    svgContent: svg(cfg.svgInner),
  };
}

export const WORLD_STICKERS: StickerDefinition[] = [
  // ================= PLAYGROUND & PARK =================
  makeSticker({
    id: 'park-slide',
    name: 'Rainbow Slide',
    description: 'A cheerful sunny playground slide with sturdy pastel steps.',
    category: 'furniture',
    w: 148,
    h: 128,
    emoji: '🛝',
    text: 'Wheee~!',
    svgInner: `
      <g stroke="#533C56" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <line x1="28" y1="36" x2="28" y2="108" stroke-width="6"/>
        <line x1="48" y1="42" x2="48" y2="108" stroke-width="6"/>
        <line x1="28" y1="56" x2="48" y2="60"/>
        <line x1="28" y1="74" x2="48" y2="78"/>
        <line x1="28" y1="92" x2="48" y2="96"/>
        <rect x="24" y="28" width="32" height="16" rx="6" fill="#FDE047"/>
        <path d="M52,36 Q78,42 92,76 Q100,94 114,96 L108,108 Q86,106 76,82 Q64,54 46,48 Z" fill="#F472B6"/>
        <path d="M54,40 Q74,46 86,74 Q94,92 106,96" fill="none" stroke="#FBCFE8" stroke-width="4"/>
        <path d="M24,28 Q40,14 56,28" fill="none" stroke="#38BDF8" stroke-width="5"/>
      </g>
    `,
  }),
  makeSticker({
    id: 'swing-set',
    name: 'Pastel Swing Set',
    description: 'A cozy wooden double swing set for sunny park afternoons.',
    category: 'furniture',
    w: 150,
    h: 124,
    emoji: '🌳',
    text: 'Swing high!',
    svgInner: `
      <g stroke="#533C56" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <line x1="22" y1="108" x2="36" y2="26" stroke="#F59E0B" stroke-width="7"/>
        <line x1="22" y1="108" x2="36" y2="26" stroke-width="3.5"/>
        <line x1="106" y1="108" x2="92" y2="26" stroke="#F59E0B" stroke-width="7"/>
        <line x1="106" y1="108" x2="92" y2="26" stroke-width="3.5"/>
        <line x1="28" y1="26" x2="100" y2="26" stroke="#FB923C" stroke-width="8"/>
        <line x1="28" y1="26" x2="100" y2="26" stroke-width="3.5"/>
        <line x1="50" y1="30" x2="48" y2="78" stroke-width="2.5"/>
        <line x1="60" y1="30" x2="62" y2="78" stroke-width="2.5"/>
        <rect x="42" y="76" width="26" height="10" rx="5" fill="#7DD3FC"/>
        <line x1="76" y1="30" x2="74" y2="72" stroke-width="2.5"/>
        <line x1="86" y1="30" x2="88" y2="72" stroke-width="2.5"/>
        <rect x="68" y="70" width="26" height="10" rx="5" fill="#F9A8D4"/>
      </g>
    `,
  }),
  makeSticker({
    id: 'park-bench',
    name: 'Cozy Park Bench',
    description: 'A warm slatted wooden bench with cute wrought-iron armrests.',
    category: 'furniture',
    w: 132,
    h: 98,
    emoji: '🪑',
    text: 'Rest a bit!',
    svgInner: `
      <g stroke="#533C56" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <rect x="20" y="38" width="88" height="14" rx="5" fill="#FDBA74"/>
        <rect x="20" y="54" width="88" height="14" rx="5" fill="#FB923C"/>
        <rect x="16" y="70" width="96" height="14" rx="5" fill="#FDBA74"/>
        <line x1="26" y1="68" x2="26" y2="104" stroke-width="6"/>
        <line x1="102" y1="68" x2="102" y2="104" stroke-width="6"/>
        <path d="M18,64 Q14,52 24,52" fill="none" stroke-width="4"/>
        <path d="M110,64 Q114,52 104,52" fill="none" stroke-width="4"/>
      </g>
    `,
  }),
  makeSticker({
    id: 'seesaw',
    name: 'Sunny Seesaw',
    description: 'A playful pastel mint & yellow teeter-totter.',
    category: 'furniture',
    w: 138,
    h: 92,
    emoji: '⚖️',
    text: 'Up and down!',
    svgInner: `
      <g stroke="#533C56" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <polygon points="64,62 46,104 82,104" fill="#FDE047"/>
        <g transform="rotate(-14 64 64)">
          <rect x="12" y="56" width="104" height="14" rx="7" fill="#6EE7B7"/>
          <rect x="18" y="46" width="16" height="10" rx="4" fill="#F472B6"/>
          <rect x="94" y="46" width="16" height="10" rx="4" fill="#7DD3FC"/>
          <line x1="36" y1="56" x2="36" y2="42"/>
          <line x1="92" y1="56" x2="92" y2="42"/>
        </g>
        <circle cx="64" cy="64" r="6" fill="#FFFFFF"/>
      </g>
    `,
  }),
  makeSticker({
    id: 'sandbox-castle',
    name: 'Sandcastle Pit',
    description: 'A sunny wooden sandbox with a tiny crowned sandcastle inside.',
    category: 'nature',
    w: 138,
    h: 100,
    emoji: '🏖️',
    text: 'Build castles!',
    svgInner: `
      <g stroke="#533C56" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <polygon points="64,46 116,72 64,104 12,72" fill="#FDE68A"/>
        <polygon points="64,54 106,74 64,96 22,74" fill="#FCD34D" stroke="none"/>
        <rect x="46" y="46" width="36" height="28" rx="4" fill="#FBBF24"/>
        <rect x="42" y="34" width="12" height="14" rx="2" fill="#FBBF24"/>
        <rect x="74" y="34" width="12" height="14" rx="2" fill="#FBBF24"/>
        <rect x="58" y="30" width="12" height="18" rx="2" fill="#F59E0B"/>
        <path d="M58,74 Q64,60 70,74 Z" fill="#92400E" stroke="none"/>
        <polygon points="64,16 78,22 64,28" fill="#F472B6"/>
        <line x1="64" y1="16" x2="64" y2="30"/>
      </g>
    `,
  }),
  makeSticker({
    id: 'park-fountain',
    name: 'Sparkle Fountain',
    description: 'A tiered stone park fountain splashing bright aqua water.',
    category: 'decor',
    w: 126,
    h: 122,
    emoji: '⛲',
    text: 'Splashy!',
    svgInner: `
      <g stroke="#533C56" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <ellipse cx="64" cy="96" rx="44" ry="18" fill="#E2E8F0"/>
        <ellipse cx="64" cy="92" rx="36" ry="12" fill="#7DD3FC"/>
        <rect x="54" y="58" width="20" height="34" rx="6" fill="#F1F5F9"/>
        <ellipse cx="64" cy="58" rx="24" ry="10" fill="#E2E8F0"/>
        <ellipse cx="64" cy="56" rx="18" ry="6" fill="#BAE6FD" stroke="none"/>
        <path d="M64,24 Q48,30 44,54" fill="none" stroke="#38BDF8" stroke-width="5"/>
        <path d="M64,24 Q80,30 84,54" fill="none" stroke="#38BDF8" stroke-width="5"/>
        <path d="M64,54 L64,22" fill="none" stroke="#BAE6FD" stroke-width="6"/>
        <circle cx="64" cy="20" r="6" fill="#E0F2FE"/>
      </g>
    `,
  }),
  makeSticker({
    id: 'oak-tree',
    name: 'Fluffy Park Tree',
    description: 'A round leafy green tree dotted with tiny blossoms.',
    category: 'nature',
    w: 118,
    h: 136,
    emoji: '🌳',
    text: 'Breezy shade!',
    svgInner: `
      <g stroke="#533C56" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <path d="M56,74 L52,114 L76,114 L72,74 Z" fill="#B45309"/>
        <circle cx="44" cy="56" r="24" fill="#4ADE80"/>
        <circle cx="84" cy="56" r="24" fill="#4ADE80"/>
        <circle cx="64" cy="36" r="26" fill="#86EFAC"/>
        <circle cx="64" cy="56" r="22" fill="#4ADE80" stroke="none"/>
        <circle cx="50" cy="40" r="5" fill="#F9A8D4" stroke="none"/>
        <circle cx="78" cy="48" r="5" fill="#FEF08A" stroke="none"/>
        <circle cx="62" cy="64" r="4.5" fill="#F9A8D4" stroke="none"/>
      </g>
    `,
  }),
  makeSticker({
    id: 'picnic-blanket',
    name: 'Gingham Picnic Mat',
    description: 'A cozy pink checkered picnic blanket for snacks in the sun.',
    category: 'furniture',
    w: 196,
    h: 112,
    emoji: '🧺',
    text: 'Picnic time!',
    svgInner: `
      <g stroke="#533C56" stroke-width="3.5" stroke-linejoin="round">
        <polygon points="64,22 118,64 64,106 10,64" fill="#FBCFE8"/>
        <polygon points="64,34 104,64 64,94 24,64" fill="#FFFBF4" opacity="0.7" stroke="none"/>
        <line x1="37" y1="43" x2="91" y2="85" stroke="#F472B6" stroke-width="5" opacity="0.55"/>
        <line x1="91" y1="43" x2="37" y2="85" stroke="#F472B6" stroke-width="5" opacity="0.55"/>
      </g>
    `,
  }),
  makeSticker({
    id: 'kite-banner',
    name: 'Park Flag Bunting',
    description: 'Colorful triangle flags fluttering across the sunny park.',
    category: 'decor',
    w: 126,
    h: 74,
    emoji: '🎏',
    text: 'Party breeze!',
    svgInner: `
      <g stroke="#533C56" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">
        <path d="M10,36 Q64,62 118,36" fill="none" stroke-width="4"/>
        <polygon points="20,42 40,48 26,72" fill="#F472B6"/>
        <polygon points="44,49 64,52 54,78" fill="#FDE047"/>
        <polygon points="68,52 88,49 78,78" fill="#7DD3FC"/>
        <polygon points="92,48 110,41 104,70" fill="#6EE7B7"/>
      </g>
    `,
  }),
  makeSticker({
    id: 'balloon-bunch',
    name: 'Pastel Balloons',
    description: 'A floating trio of glossy pastel balloons.',
    category: 'decor',
    w: 94,
    h: 118,
    emoji: '🎈',
    text: 'Pop & float!',
    svgInner: `
      <g stroke="#533C56" stroke-width="3.8" stroke-linejoin="round" stroke-linecap="round">
        <path d="M44,68 Q54,94 64,114" fill="none" stroke-width="2.5"/>
        <path d="M84,68 Q74,94 64,114" fill="none" stroke-width="2.5"/>
        <path d="M64,58 L64,114" fill="none" stroke-width="2.5"/>
        <ellipse cx="42" cy="48" rx="18" ry="22" fill="#F9A8D4"/>
        <ellipse cx="86" cy="48" rx="18" ry="22" fill="#7DD3FC"/>
        <ellipse cx="64" cy="36" rx="20" ry="24" fill="#FDE047"/>
        <ellipse cx="57" cy="28" rx="4" ry="7" fill="#FFFFFF" opacity="0.7" stroke="none"/>
      </g>
    `,
  }),

  // ================= CITY & STREETS =================
  makeSticker({
    id: 'street-lamp',
    name: 'Cozy Street Lamp',
    description: 'A charming glowing vintage lamp post for city streets and parks.',
    category: 'decor',
    w: 80,
    h: 136,
    emoji: '💡',
    text: 'Warm glow!',
    svgInner: `
      <g stroke="#533C56" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <rect x="52" y="106" width="24" height="10" rx="4" fill="#64748B"/>
        <rect x="59" y="42" width="10" height="66" rx="4" fill="#475569"/>
        <circle cx="64" cy="30" r="18" fill="#FEF08A"/>
        <path d="M48,20 Q64,8 80,20 Z" fill="#475569"/>
        <circle cx="58" cy="27" r="4" fill="#FFFFFF" stroke="none"/>
      </g>
    `,
  }),
  makeSticker({
    id: 'mini-bus',
    name: 'Pastel City Bus',
    description: 'A cheerful double-window pastel shuttle cruising down the street.',
    category: 'furniture',
    w: 152,
    h: 112,
    emoji: '🚌',
    text: 'Beep beep!',
    svgInner: `
      <g stroke="#533C56" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <rect x="14" y="34" width="100" height="58" rx="14" fill="#FDE047"/>
        <rect x="14" y="64" width="100" height="12" fill="#FB923C" stroke="none"/>
        <rect x="14" y="34" width="100" height="58" rx="14" fill="none"/>
        <rect x="24" y="44" width="22" height="20" rx="4" fill="#BAE6FD"/>
        <rect x="52" y="44" width="22" height="20" rx="4" fill="#BAE6FD"/>
        <rect x="80" y="44" width="24" height="20" rx="4" fill="#BAE6FD"/>
        <circle cx="36" cy="94" r="12" fill="#475569"/>
        <circle cx="36" cy="94" r="5" fill="#E2E8F0"/>
        <circle cx="92" cy="94" r="12" fill="#475569"/>
        <circle cx="92" cy="94" r="5" fill="#E2E8F0"/>
        <circle cx="106" cy="76" r="4" fill="#FFFFFF"/>
      </g>
    `,
  }),
  makeSticker({
    id: 'ice-cream-cart',
    name: 'Ice Cream Cart',
    description: 'A cute striped street cart serving strawberry & mint scoops.',
    category: 'sweets',
    w: 126,
    h: 122,
    emoji: '🍦',
    text: 'Sweet scoop!',
    svgInner: `
      <g stroke="#533C56" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <rect x="28" y="60" width="72" height="36" rx="8" fill="#FFFBF4"/>
        <rect x="28" y="60" width="72" height="14" rx="4" fill="#FBCFE8"/>
        <line x1="34" y1="30" x2="34" y2="60"/>
        <line x1="94" y1="30" x2="94" y2="60"/>
        <path d="M22,34 Q64,10 106,34 Z" fill="#F472B6"/>
        <path d="M44,34 Q64,16 84,34 Z" fill="#FFFBF4"/>
        <circle cx="46" cy="98" r="12" fill="#7DD3FC"/>
        <circle cx="82" cy="98" r="12" fill="#7DD3FC"/>
        <circle cx="64" cy="48" r="9" fill="#6EE7B7"/>
      </g>
    `,
  }),
  makeSticker({
    id: 'traffic-light',
    name: 'City Traffic Light',
    description: 'A friendly glowing red-yellow-green intersection signal.',
    category: 'decor',
    w: 76,
    h: 132,
    emoji: '🚦',
    text: 'Green means go!',
    svgInner: `
      <g stroke="#533C56" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <rect x="59" y="76" width="10" height="40" rx="4" fill="#64748B"/>
        <rect x="46" y="110" width="36" height="8" rx="4" fill="#475569"/>
        <rect x="44" y="16" width="40" height="66" rx="10" fill="#475569"/>
        <circle cx="64" cy="31" r="8" fill="#F87171"/>
        <circle cx="64" cy="49" r="8" fill="#FDE047"/>
        <circle cx="64" cy="67" r="8" fill="#4ADE80"/>
      </g>
    `,
  }),
  makeSticker({
    id: 'vending-machine',
    name: 'Drink Vending Machine',
    description: 'A Japanese-style pastel soda & milk tea street vending machine.',
    category: 'furniture',
    w: 102,
    h: 132,
    emoji: '🥤',
    text: 'Clunk! Fresh drink!',
    svgInner: `
      <g stroke="#533C56" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <rect x="24" y="14" width="80" height="102" rx="12" fill="#7DD3FC"/>
        <rect x="34" y="24" width="60" height="46" rx="6" fill="#E0F2FE"/>
        <rect x="40" y="34" width="10" height="14" rx="2" fill="#F472B6"/>
        <rect x="55" y="34" width="10" height="14" rx="2" fill="#FDE047"/>
        <rect x="70" y="34" width="10" height="14" rx="2" fill="#6EE7B7"/>
        <rect x="40" y="52" width="10" height="12" rx="2" fill="#C4B5FD"/>
        <rect x="55" y="52" width="10" height="12" rx="2" fill="#FB923C"/>
        <rect x="70" y="52" width="10" height="12" rx="2" fill="#F472B6"/>
        <rect x="34" y="82" width="42" height="22" rx="5" fill="#334155"/>
        <circle cx="86" cy="86" r="5" fill="#FDE047"/>
      </g>
    `,
  }),
  makeSticker({
    id: 'post-mailbox',
    name: 'Cute Red Postbox',
    description: 'A cheerful neighborhood letterbox waiting for postcards.',
    category: 'decor',
    w: 78,
    h: 112,
    emoji: '📮',
    text: 'You got mail!',
    svgInner: `
      <g stroke="#533C56" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <rect x="58" y="68" width="12" height="46" rx="4" fill="#64748B"/>
        <path d="M36,42 Q36,18 64,18 Q92,18 92,42 L92,76 L36,76 Z" fill="#FB7185"/>
        <rect x="46" y="42" width="36" height="8" rx="4" fill="#FFFBF4"/>
        <rect x="50" y="58" width="28" height="10" rx="3" fill="#FECDD3"/>
      </g>
    `,
  }),
  makeSticker({
    id: 'fire-hydrant',
    name: 'Mini Hydrant',
    description: 'A tiny sunny-red sidewalk hydrant.',
    category: 'decor',
    w: 66,
    h: 90,
    emoji: '🚒',
    text: 'City safe!',
    svgInner: `
      <g stroke="#533C56" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <rect x="42" y="98" width="44" height="12" rx="5" fill="#F87171"/>
        <rect x="48" y="46" width="32" height="54" rx="8" fill="#EF4444"/>
        <rect x="34" y="58" width="14" height="14" rx="4" fill="#FCA5A5"/>
        <rect x="80" y="58" width="14" height="14" rx="4" fill="#FCA5A5"/>
        <path d="M44,46 Q64,22 84,46 Z" fill="#F87171"/>
        <circle cx="64" cy="24" r="6" fill="#FDE047"/>
      </g>
    `,
  }),
  makeSticker({
    id: 'city-signpost',
    name: 'Town Street Sign',
    description: 'A pastel directional street sign pointing to the park & bakery.',
    category: 'decor',
    w: 94,
    h: 122,
    emoji: '🪧',
    text: 'This way!',
    svgInner: `
      <g stroke="#533C56" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <rect x="59" y="24" width="10" height="90" rx="4" fill="#CBD5E1"/>
        <polygon points="24,34 94,34 106,44 94,54 24,54" fill="#6EE7B7"/>
        <polygon points="104,60 34,60 22,70 34,80 104,80" fill="#FBCFE8"/>
      </g>
    `,
  }),
  makeSticker({
    id: 'bicycle-stand',
    name: 'Mint City Bike',
    description: 'A pastel mint cruiser bicycle with a tiny woven front basket.',
    category: 'decor',
    w: 118,
    h: 92,
    emoji: '🚲',
    text: 'Ring ring!',
    svgInner: `
      <g stroke="#533C56" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <circle cx="34" cy="86" r="18" fill="none" stroke="#533C56" stroke-width="5"/>
        <circle cx="94" cy="86" r="18" fill="none" stroke="#533C56" stroke-width="5"/>
        <path d="M34,86 L56,56 L86,56 L94,86 M56,56 L64,86 L34,86" fill="none" stroke="#34D399" stroke-width="5"/>
        <rect x="46" y="48" width="18" height="8" rx="4" fill="#F472B6"/>
        <rect x="86" y="40" width="22" height="16" rx="4" fill="#FDBA74"/>
      </g>
    `,
  }),
  makeSticker({
    id: 'cafe-umbrella',
    name: 'Patio Parasol Table',
    description: 'A cheerful striped outdoor café table & shade umbrella.',
    category: 'furniture',
    w: 128,
    h: 132,
    emoji: '⛱️',
    text: 'Sunny patio!',
    svgInner: `
      <g stroke="#533C56" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <line x1="64" y1="36" x2="64" y2="112" stroke-width="5"/>
        <ellipse cx="64" cy="86" rx="28" ry="12" fill="#FFFBF4"/>
        <path d="M14,50 Q64,6 114,50 Z" fill="#7DD3FC"/>
        <path d="M40,50 Q64,12 88,50 Z" fill="#FFFBF4"/>
        <ellipse cx="64" cy="112" rx="16" ry="6" fill="#94A3B8"/>
      </g>
    `,
  }),

  // ================= SHOPS, CAFÉS, FLORIST & MUSIC STUDIO =================
  makeSticker({
    id: 'bakery-counter',
    name: 'Bakery Shop Counter',
    description: 'A pastel wooden counter with a glass pastry dome.',
    category: 'furniture',
    w: 156,
    h: 118,
    emoji: '🥐',
    text: 'Fresh baked!',
    svgInner: `
      <g stroke="#533C56" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <rect x="16" y="54" width="96" height="54" rx="10" fill="#FBCFE8"/>
        <rect x="12" y="46" width="104" height="14" rx="6" fill="#FFFBF4"/>
        <path d="M26,46 Q26,22 50,22 Q74,22 74,46 Z" fill="#E0F2FE" opacity="0.85"/>
        <circle cx="42" cy="40" r="7" fill="#FDBA74"/>
        <circle cx="58" cy="40" r="7" fill="#F472B6"/>
        <rect x="26" y="68" width="76" height="28" rx="6" fill="#FCE7F3"/>
      </g>
    `,
  }),
  makeSticker({
    id: 'cash-register',
    name: 'Pastel Cash Register',
    description: 'A retro mint shop till that chimes when customers check out!',
    category: 'decor',
    w: 84,
    h: 82,
    emoji: '🛎️',
    text: 'Cha-ching!',
    svgInner: `
      <g stroke="#533C56" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <rect x="22" y="72" width="84" height="28" rx="6" fill="#6EE7B7"/>
        <polygon points="30,72 40,42 88,42 98,72" fill="#A7F3D0"/>
        <rect x="44" y="22" width="40" height="18" rx="4" fill="#FEF08A"/>
        <circle cx="46" cy="58" r="4" fill="#FFFFFF"/>
        <circle cx="64" cy="58" r="4" fill="#FFFFFF"/>
        <circle cx="82" cy="58" r="4" fill="#FFFFFF"/>
        <circle cx="64" cy="86" r="4" fill="#FDE047"/>
      </g>
    `,
  }),
  makeSticker({
    id: 'espresso-machine',
    name: 'Cozy Espresso Bar',
    description: 'A sleek pastel-pink coffee maker steaming up frothy lattes.',
    category: 'decor',
    w: 86,
    h: 92,
    emoji: '☕',
    text: 'Fresh latte!',
    svgInner: `
      <g stroke="#533C56" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <rect x="28" y="24" width="72" height="84" rx="10" fill="#F9A8D4"/>
        <rect x="38" y="52" width="52" height="44" rx="6" fill="#334155"/>
        <circle cx="48" cy="38" r="6" fill="#FEF08A"/>
        <circle cx="78" cy="38" r="6" fill="#BAE6FD"/>
        <rect x="52" y="72" width="24" height="20" rx="4" fill="#FFFBF4"/>
        <path d="M58,64 Q64,56 70,64" fill="none" stroke="#FFFFFF" stroke-width="3"/>
      </g>
    `,
  }),
  makeSticker({
    id: 'pastry-case',
    name: 'Cake Display Stand',
    description: 'A tiered glass stand piled with strawberry shortcakes.',
    category: 'sweets',
    w: 112,
    h: 118,
    emoji: '🍰',
    text: 'Yummy cakes!',
    svgInner: `
      <g stroke="#533C56" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <rect x="22" y="26" width="84" height="78" rx="10" fill="#E0F2FE"/>
        <line x1="22" y1="64" x2="106" y2="64"/>
        <rect x="34" y="42" width="24" height="18" rx="4" fill="#F9A8D4"/>
        <rect x="68" y="42" width="24" height="18" rx="4" fill="#FDE047"/>
        <rect x="36" y="78" width="56" height="20" rx="5" fill="#FDBA74"/>
        <circle cx="46" cy="40" r="4" fill="#EF4444" stroke="none"/>
        <circle cx="80" cy="40" r="4" fill="#EF4444" stroke="none"/>
      </g>
    `,
  }),
  makeSticker({
    id: 'open-sign',
    name: 'Shop Open Sign',
    description: 'A cute hanging wooden OPEN board for storefronts and cafés.',
    category: 'decor',
    w: 94,
    h: 72,
    emoji: '🏪',
    text: 'We are OPEN!',
    svgInner: `
      <g stroke="#533C56" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <path d="M40,42 L64,18 L88,42" fill="none" stroke-width="3.5"/>
        <rect x="18" y="40" width="92" height="50" rx="12" fill="#FEF08A"/>
        <rect x="26" y="48" width="76" height="34" rx="8" fill="#F472B6"/>
        <circle cx="42" cy="65" r="5" fill="#FFFFFF" stroke="none"/>
        <circle cx="56" cy="65" r="5" fill="#FFFFFF" stroke="none"/>
        <circle cx="72" cy="65" r="5" fill="#FFFFFF" stroke="none"/>
        <circle cx="86" cy="65" r="5" fill="#FFFFFF" stroke="none"/>
      </g>
    `,
  }),
  makeSticker({
    id: 'flower-stall',
    name: 'Florist Bucket Stand',
    description: 'A tiered wooden florist shelf bursting with bouquets.',
    category: 'nature',
    w: 132,
    h: 124,
    emoji: '💐',
    text: 'Fresh blooms!',
    svgInner: `
      <g stroke="#533C56" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <rect x="20" y="72" width="88" height="38" rx="6" fill="#FDBA74"/>
        <rect x="28" y="46" width="72" height="26" rx="6" fill="#FED7AA"/>
        <circle cx="42" cy="38" r="12" fill="#F472B6"/>
        <circle cx="64" cy="34" r="13" fill="#FDE047"/>
        <circle cx="86" cy="38" r="12" fill="#C4B5FD"/>
        <circle cx="38" cy="66" r="11" fill="#6EE7B7"/>
        <circle cx="64" cy="66" r="11" fill="#FB7185"/>
        <circle cx="90" cy="66" r="11" fill="#7DD3FC"/>
      </g>
    `,
  }),
  makeSticker({
    id: 'arcade-machine',
    name: 'Retro Arcade Cabinet',
    description: 'A pastel pixel-game arcade cabinet with glowing joystick.',
    category: 'furniture',
    w: 106,
    h: 136,
    emoji: '🕹️',
    text: 'High score!',
    svgInner: `
      <g stroke="#533C56" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <path d="M30,16 L98,16 L98,58 L108,74 L104,114 L24,114 L20,74 L30,58 Z" fill="#C4B5FD"/>
        <rect x="38" y="24" width="52" height="32" rx="6" fill="#1E1B4B"/>
        <circle cx="56" cy="40" r="6" fill="#FDE047" stroke="none"/>
        <circle cx="74" cy="40" r="5" fill="#F472B6" stroke="none"/>
        <line x1="46" y1="74" x2="46" y2="62" stroke-width="4"/>
        <circle cx="46" cy="60" r="6" fill="#F472B6"/>
        <circle cx="72" cy="70" r="4" fill="#6EE7B7"/>
        <circle cx="84" cy="70" r="4" fill="#FDE047"/>
      </g>
    `,
  }),
  makeSticker({
    id: 'vinyl-player',
    name: 'Vinyl Turntable Deck',
    description: 'A warm wood record player spinning pastel lo-fi beats.',
    category: 'decor',
    w: 112,
    h: 92,
    emoji: '🎵',
    text: 'Lo-fi groove!',
    svgInner: `
      <g stroke="#533C56" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <rect x="18" y="34" width="92" height="62" rx="12" fill="#FDBA74"/>
        <circle cx="56" cy="65" r="22" fill="#334155"/>
        <circle cx="56" cy="65" r="8" fill="#F472B6"/>
        <circle cx="56" cy="65" r="2.5" fill="#FFFFFF" stroke="none"/>
        <line x1="92" y1="46" x2="76" y2="68" stroke-width="4"/>
        <circle cx="92" cy="46" r="5" fill="#E2E8F0"/>
        <circle cx="94" cy="82" r="5" fill="#FDE047"/>
      </g>
    `,
  }),
  makeSticker({
    id: 'wall-guitar',
    name: 'Acoustic Wall Guitar',
    description: 'A sunny coral electric-acoustic guitar hung on the studio wall.',
    category: 'decor',
    w: 84,
    h: 116,
    emoji: '🎸',
    text: 'Strum strum!',
    svgInner: `
      <g stroke="#533C56" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <rect x="59" y="14" width="10" height="50" rx="3" fill="#FDE68A"/>
        <rect x="54" y="10" width="20" height="12" rx="3" fill="#FB923C"/>
        <circle cx="64" cy="86" r="26" fill="#FB7185"/>
        <circle cx="64" cy="64" r="18" fill="#FB7185"/>
        <circle cx="64" cy="78" r="9" fill="#3B2354"/>
      </g>
    `,
  }),
  makeSticker({
    id: 'studio-mic',
    name: 'Pop Studio Mic',
    description: 'A tall condenser microphone ready for karaoke & recording.',
    category: 'decor',
    w: 76,
    h: 120,
    emoji: '🎤',
    text: 'La la la~!',
    svgInner: `
      <g stroke="#533C56" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <line x1="64" y1="56" x2="64" y2="108" stroke-width="5"/>
        <ellipse cx="64" cy="110" rx="22" ry="8" fill="#64748B"/>
        <rect x="50" y="20" width="28" height="38" rx="14" fill="#CBD5E1"/>
        <line x1="52" y1="34" x2="76" y2="34"/>
        <line x1="52" y1="44" x2="76" y2="44"/>
      </g>
    `,
  }),

  // ================= HOUSES, KITCHENS & INTERIOR DECOR =================
  makeSticker({
    id: 'cozy-sofa',
    name: 'Plush Pastel Sofa',
    description: 'A wide marshmallow couch with puffy throw pillows.',
    category: 'furniture',
    w: 164,
    h: 112,
    emoji: '🛋️',
    text: 'So comfy!',
    svgInner: `
      <g stroke="#533C56" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <rect x="18" y="34" width="92" height="44" rx="16" fill="#C4B5FD"/>
        <rect x="10" y="54" width="22" height="44" rx="10" fill="#A78BFA"/>
        <rect x="96" y="54" width="22" height="44" rx="10" fill="#A78BFA"/>
        <rect x="24" y="64" width="80" height="32" rx="10" fill="#DDD6FE"/>
        <rect x="30" y="48" width="20" height="18" rx="6" fill="#F9A8D4"/>
        <rect x="78" y="48" width="20" height="18" rx="6" fill="#FDE047"/>
      </g>
    `,
  }),
  makeSticker({
    id: 'kitchen-stove',
    name: 'Pastel Kitchen Stove',
    description: 'A cozy mint oven & stove simmering warm soup.',
    category: 'furniture',
    w: 126,
    h: 128,
    emoji: '🍳',
    text: 'Cooking time!',
    svgInner: `
      <g stroke="#533C56" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <rect x="22" y="36" width="84" height="78" rx="10" fill="#A7F3D0"/>
        <rect x="22" y="36" width="84" height="16" rx="6" fill="#FFFBF4"/>
        <rect x="34" y="66" width="60" height="36" rx="6" fill="#334155"/>
        <line x1="42" y1="60" x2="86" y2="60" stroke-width="4"/>
        <circle cx="42" cy="44" r="5" fill="#F472B6"/>
        <circle cx="64" cy="44" r="5" fill="#FDE047"/>
        <circle cx="86" cy="44" r="5" fill="#7DD3FC"/>
        <rect x="44" y="18" width="40" height="18" rx="6" fill="#FDBA74"/>
      </g>
    `,
  }),
  makeSticker({
    id: 'pastel-fridge',
    name: 'Retro Mint Fridge',
    description: 'A curvy vintage refrigerator decorated with star magnets.',
    category: 'furniture',
    w: 108,
    h: 146,
    emoji: '🧊',
    text: 'Snack stash!',
    svgInner: `
      <g stroke="#533C56" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <rect x="26" y="12" width="76" height="106" rx="16" fill="#BAE6FD"/>
        <line x1="26" y1="54" x2="102" y2="54"/>
        <line x1="88" y1="28" x2="88" y2="44" stroke-width="5"/>
        <line x1="88" y1="64" x2="88" y2="86" stroke-width="5"/>
        <circle cx="48" cy="34" r="6" fill="#FDE047"/>
        <circle cx="64" cy="74" r="6" fill="#F9A8D4"/>
      </g>
    `,
  }),
  makeSticker({
    id: 'dining-table',
    name: 'Warm Wood Table',
    description: 'A cozy dining table with a pastel runner for sharing meals.',
    category: 'furniture',
    w: 152,
    h: 108,
    emoji: '🍽️',
    text: 'Dinner is ready!',
    svgInner: `
      <g stroke="#533C56" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <rect x="24" y="64" width="10" height="44" rx="4" fill="#B45309"/>
        <rect x="94" y="64" width="10" height="44" rx="4" fill="#B45309"/>
        <ellipse cx="64" cy="54" rx="52" ry="22" fill="#FDBA74"/>
        <ellipse cx="64" cy="54" rx="28" ry="11" fill="#FFFBF4" stroke="none"/>
      </g>
    `,
  }),
  makeSticker({
    id: 'wall-clock',
    name: 'Pastel Wall Clock',
    description: 'A round kawaii wall clock ticking gently.',
    category: 'decor',
    w: 76,
    h: 76,
    emoji: '⏰',
    text: 'Tick tock!',
    svgInner: `
      <g stroke="#533C56" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <circle cx="64" cy="64" r="42" fill="#FDE047"/>
        <circle cx="64" cy="64" r="33" fill="#FFFBF4"/>
        <line x1="64" y1="64" x2="64" y2="42" stroke-width="4.5"/>
        <line x1="64" y1="64" x2="82" y2="68" stroke-width="4.5"/>
        <circle cx="64" cy="64" r="4.5" fill="#F472B6"/>
      </g>
    `,
  }),
  makeSticker({
    id: 'cork-board',
    name: 'Memo Corkboard',
    description: 'A wooden pinboard full of cute sticky notes & snapshots.',
    category: 'decor',
    w: 112,
    h: 92,
    emoji: '📌',
    text: 'So organized!',
    svgInner: `
      <g stroke="#533C56" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <rect x="14" y="22" width="100" height="82" rx="10" fill="#D97706"/>
        <rect x="22" y="30" width="84" height="66" rx="5" fill="#FDE68A"/>
        <rect x="30" y="38" width="26" height="26" rx="3" fill="#FBCFE8"/>
        <rect x="64" y="42" width="32" height="22" rx="3" fill="#BAE6FD"/>
        <rect x="44" y="68" width="30" height="20" rx="3" fill="#FFFBF4"/>
        <circle cx="43" cy="40" r="3.5" fill="#EF4444" stroke="none"/>
        <circle cx="80" cy="44" r="3.5" fill="#3B82F6" stroke="none"/>
      </g>
    `,
  }),
  makeSticker({
    id: 'wall-shelf',
    name: 'Floating Book Shelf',
    description: 'A pastel floating wall ledge holding colorful storybooks & a tiny cactus.',
    category: 'decor',
    w: 114,
    h: 78,
    emoji: '📚',
    text: 'Cozy reads!',
    svgInner: `
      <g stroke="#533C56" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <rect x="14" y="76" width="100" height="14" rx="6" fill="#FFFBF4"/>
        <rect x="24" y="38" width="14" height="38" rx="3" fill="#F472B6"/>
        <rect x="40" y="44" width="14" height="32" rx="3" fill="#7DD3FC"/>
        <rect x="56" y="40" width="14" height="36" rx="3" fill="#FDE047"/>
        <rect x="82" y="58" width="20" height="18" rx="4" fill="#FDBA74"/>
        <ellipse cx="92" cy="48" rx="8" ry="12" fill="#4ADE80"/>
      </g>
    `,
  }),
  makeSticker({
    id: 'tv-console',
    name: 'Gaming TV Console',
    description: 'A cute glowing monitor & media stand for cozy game nights.',
    category: 'furniture',
    w: 138,
    h: 118,
    emoji: '🎮',
    text: 'Game night!',
    svgInner: `
      <g stroke="#533C56" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <rect x="16" y="76" width="96" height="32" rx="8" fill="#FFFBF4"/>
        <rect x="28" y="22" width="72" height="48" rx="10" fill="#475569"/>
        <rect x="35" y="29" width="58" height="34" rx="5" fill="#7DD3FC"/>
        <rect x="56" y="70" width="16" height="8" fill="#64748B"/>
        <circle cx="54" cy="46" r="6" fill="#FEF08A" stroke="none"/>
        <circle cx="74" cy="46" r="6" fill="#F472B6" stroke="none"/>
      </g>
    `,
  }),
  makeSticker({
    id: 'cozy-fireplace',
    name: 'Warm Hearth Fireplace',
    description: 'A crackling pastel-stone fireplace for winter cabins & studies.',
    category: 'furniture',
    w: 132,
    h: 126,
    emoji: '🔥',
    text: 'Toasty warm!',
    svgInner: `
      <g stroke="#533C56" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <rect x="18" y="34" width="92" height="80" rx="8" fill="#E2E8F0"/>
        <rect x="12" y="26" width="104" height="14" rx="6" fill="#FDBA74"/>
        <path d="M40,114 L40,70 Q64,52 88,70 L88,114 Z" fill="#334155"/>
        <path d="M52,110 Q50,84 64,74 Q78,84 76,110 Z" fill="#FB923C"/>
        <path d="M58,110 Q58,94 64,88 Q70,94 70,110 Z" fill="#FDE047" stroke="none"/>
      </g>
    `,
  }),
  makeSticker({
    id: 'bonsai-pot',
    name: 'Zen Bonsai Tree',
    description: 'A serene miniature cherry-blossom bonsai in a ceramic pot.',
    category: 'nature',
    w: 102,
    h: 112,
    emoji: '🪴',
    text: 'Peaceful zen~',
    svgInner: `
      <g stroke="#533C56" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        <polygon points="34,82 94,82 86,108 42,108" fill="#94A3B8"/>
        <path d="M64,82 Q52,64 68,52 Q76,46 66,36" fill="none" stroke="#92400E" stroke-width="10"/>
        <circle cx="48" cy="48" r="18" fill="#F9A8D4"/>
        <circle cx="78" cy="44" r="18" fill="#FBCFE8"/>
        <circle cx="64" cy="30" r="18" fill="#F9A8D4"/>
      </g>
    `,
  }),
];
