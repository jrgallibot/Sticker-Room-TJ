import type { StickerCategory, StickerDefinition } from '@/types';
import { INK, isoBox, isoFloorOval, isoLine, isoPoly, isoPt } from './isoSvg';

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
    description: 'A 3D isometric sunny playground slide with pastel steps.',
    category: 'furniture',
    w: 158,
    h: 138,
    emoji: '🛝',
    text: 'Wheee~!',
    svgInner: `
      ${isoBox(-24, -14, 0, 20, 28, 42, { top: '#FEF08A', left: '#FDE047', right: '#FBBF24' }, 64, 94)}
      ${isoLine([-24, -12, 12], [-24, 12, 12], { stroke: INK, strokeWidth: 2.5, ox: 64, oy: 94 })}
      ${isoLine([-24, -12, 24], [-24, 12, 24], { stroke: INK, strokeWidth: 2.5, ox: 64, oy: 94 })}
      ${isoLine([-24, -12, 34], [-24, 12, 34], { stroke: INK, strokeWidth: 2.5, ox: 64, oy: 94 })}
      ${isoPoly([[-4, -12, 42], [32, -12, 4], [32, 12, 4], [-4, 12, 42]], '#F9A8D4', { ox: 64, oy: 94, strokeWidth: 2.6 })}
      ${isoPoly([[-4, 12, 42], [32, 12, 4], [32, 12, 11], [-4, 12, 49]], '#F472B6', { ox: 64, oy: 94, strokeWidth: 2.4 })}
      ${isoPoly([[-4, -12, 42], [32, -12, 4], [32, -12, 11], [-4, -12, 49]], '#F472B6', { ox: 64, oy: 94, strokeWidth: 2.4 })}
      ${isoBox(-24, -14, 42, 20, 4, 12, { top: '#BAE6FD', left: '#7DD3FC', right: '#38BDF8' }, 64, 94)}
      ${isoBox(-24, 10, 42, 20, 4, 12, { top: '#BAE6FD', left: '#7DD3FC', right: '#38BDF8' }, 64, 94)}
    `,
  }),
  makeSticker({
    id: 'swing-set',
    name: 'Pastel Swing Set',
    description: 'A 3D isometric wooden double swing set.',
    category: 'furniture',
    w: 162,
    h: 138,
    emoji: '🌳',
    text: 'Swing high!',
    svgInner: `
      ${isoLine([-16, -28, 0], [0, -28, 64], { stroke: '#D9944C', strokeWidth: 5, ox: 64, oy: 96 })}
      ${isoLine([16, -28, 0], [0, -28, 64], { stroke: '#B87B4C', strokeWidth: 5, ox: 64, oy: 96 })}
      ${isoLine([-16, 28, 0], [0, 28, 64], { stroke: '#D9944C', strokeWidth: 5, ox: 64, oy: 96 })}
      ${isoLine([16, 28, 0], [0, 28, 64], { stroke: '#B87B4C', strokeWidth: 5, ox: 64, oy: 96 })}
      ${isoLine([0, -30, 64], [0, 30, 64], { stroke: '#C98C5B', strokeWidth: 6, ox: 64, oy: 96 })}
      ${isoLine([0, -16, 62], [0, -16, 22], { stroke: INK, strokeWidth: 2, ox: 64, oy: 96 })}
      ${isoLine([0, -6, 62], [0, -6, 22], { stroke: INK, strokeWidth: 2, ox: 64, oy: 96 })}
      ${isoBox(-7, -18, 18, 14, 14, 4, { top: '#7DD3FC', left: '#38BDF8', right: '#0284C7' }, 64, 96)}
      ${isoLine([0, 6, 62], [0, 6, 26], { stroke: INK, strokeWidth: 2, ox: 64, oy: 96 })}
      ${isoLine([0, 16, 62], [0, 16, 26], { stroke: INK, strokeWidth: 2, ox: 64, oy: 96 })}
      ${isoBox(-7, 4, 22, 14, 14, 4, { top: '#F9A8D4', left: '#F472B6', right: '#DB2777' }, 64, 96)}
    `,
  }),
  makeSticker({
    id: 'park-bench',
    name: 'Cozy Park Bench',
    description: 'A 3D isometric wooden park bench with dark iron legs.',
    category: 'furniture',
    w: 144,
    h: 112,
    emoji: '🪑',
    text: 'Rest a bit!',
    svgInner: `
      ${isoBox(-18, -28, 0, 6, 6, 18, { top: '#64748B', left: '#475569', right: '#334155' }, 64, 92)}
      ${isoBox(12, -28, 0, 6, 6, 18, { top: '#64748B', left: '#475569', right: '#334155' }, 64, 92)}
      ${isoBox(-18, 22, 0, 6, 6, 18, { top: '#64748B', left: '#475569', right: '#334155' }, 64, 92)}
      ${isoBox(12, 22, 0, 6, 6, 18, { top: '#64748B', left: '#475569', right: '#334155' }, 64, 92)}
      ${isoBox(-20, -30, 16, 38, 60, 6, { top: '#FDE2B8', left: '#F5B971', right: '#D9944C' }, 64, 92)}
      ${isoBox(-20, -30, 22, 8, 60, 24, { top: '#FDE2B8', left: '#F5B971', right: '#D9944C' }, 64, 92)}
    `,
  }),
  makeSticker({
    id: 'seesaw',
    name: 'Sunny Seesaw',
    description: 'A 3D isometric pastel mint & yellow teeter-totter.',
    category: 'furniture',
    w: 142,
    h: 98,
    emoji: '⚖️',
    text: 'Up and down!',
    svgInner: `
      ${isoBox(-8, -8, 0, 16, 16, 18, { top: '#FEF08A', left: '#FDE047', right: '#EAB308' }, 64, 90)}
      ${isoPoly([[-38, -7, 8], [38, -7, 30], [38, 7, 30], [-38, 7, 8]], '#6EE7B7', { ox: 64, oy: 90, strokeWidth: 2.5 })}
      ${isoPoly([[-38, 7, 8], [38, 7, 30], [38, 7, 24], [-38, 7, 2]], '#34D399', { ox: 64, oy: 90, strokeWidth: 2.4 })}
      ${isoBox(-36, -6, 8, 12, 12, 5, { top: '#FBCFE8', left: '#F9A8D4', right: '#F472B6' }, 64, 90)}
      ${isoBox(24, -6, 26, 12, 12, 5, { top: '#BAE6FD', left: '#7DD3FC', right: '#38BDF8' }, 64, 90)}
    `,
  }),
  makeSticker({
    id: 'sandbox-castle',
    name: 'Sandcastle Pit',
    description: 'A 3D isometric wooden sandbox with a crowned sandcastle inside.',
    category: 'nature',
    w: 148,
    h: 112,
    emoji: '🏖️',
    text: 'Build castles!',
    svgInner: `
      ${isoBox(-32, -32, 0, 64, 64, 12, { top: '#FDE68A', left: '#E5B07E', right: '#C98C5B' }, 64, 92)}
      ${isoPoly([[-26, -26, 12.5], [26, -26, 12.5], [26, 26, 12.5], [-26, 26, 12.5]], '#FCD34D', { ox: 64, oy: 92, strokeWidth: 2 })}
      ${isoBox(-14, -14, 12, 28, 28, 20, { top: '#FDE68A', left: '#FBBF24', right: '#F59E0B' }, 64, 92)}
      ${isoBox(-16, -16, 26, 10, 10, 14, { top: '#FEF08A', left: '#FBBF24', right: '#D97706' }, 64, 92)}
      ${isoBox(6, 6, 26, 10, 10, 14, { top: '#FEF08A', left: '#FBBF24', right: '#D97706' }, 64, 92)}
      ${isoLine([0, 0, 32], [0, 0, 52], { stroke: INK, strokeWidth: 2.4, ox: 64, oy: 92 })}
      ${isoPoly([[0, 0, 52], [0, 14, 47], [0, 0, 42]], '#F472B6', { ox: 64, oy: 92, strokeWidth: 2 })}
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
    description: 'A flat isometric checkered picnic mat for outdoor parks & beaches.',
    category: 'furniture',
    w: 204,
    h: 118,
    emoji: '🧺',
    text: 'Picnic time!',
    svgInner: `
      ${isoPoly([[-44, -44, 0], [44, -44, 0], [44, 44, 0], [-44, 44, 0]], '#FBCFE8', { ox: 64, oy: 66, strokeWidth: 2.8 })}
      ${isoPoly([[-44, -14, 0], [44, -14, 0], [44, 14, 0], [-44, 14, 0]], '#FFFDF7', { ox: 64, oy: 66, strokeWidth: 1.4, opacity: 0.75 })}
      ${isoPoly([[-14, -44, 0], [14, -44, 0], [14, 44, 0], [-14, 44, 0]], '#FFFDF7', { ox: 64, oy: 66, strokeWidth: 1.4, opacity: 0.75 })}
      ${isoPoly([[-14, -14, 0], [14, -14, 0], [14, 14, 0], [-14, 14, 0]], '#F9A8D4', { ox: 64, oy: 66, strokeWidth: 1.6 })}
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
    description: 'A 3D isometric pastel city shuttle cruising down the street.',
    category: 'furniture',
    w: 168,
    h: 126,
    emoji: '🚌',
    text: 'Beep beep!',
    svgInner: `
      ${isoBox(-22, -32, 6, 44, 66, 38, { top: '#FEF08A', left: '#FDE047', right: '#FBBF24' }, 64, 92)}
      ${isoPoly([[22, -26, 22], [22, -10, 22], [22, -10, 38], [22, -26, 38]], '#BAE6FD', { ox: 64, oy: 92, strokeWidth: 2 })}
      ${isoPoly([[22, -6, 22], [22, 10, 22], [22, 10, 38], [22, -6, 38]], '#BAE6FD', { ox: 64, oy: 92, strokeWidth: 2 })}
      ${isoPoly([[22, 14, 22], [22, 28, 22], [22, 28, 38], [22, 14, 38]], '#BAE6FD', { ox: 64, oy: 92, strokeWidth: 2 })}
      ${isoPoly([[-16, 34, 22], [16, 34, 22], [16, 34, 38], [-16, 34, 38]], '#E0F2FE', { ox: 64, oy: 92, strokeWidth: 2 })}
      ${isoPoly([[22, -32, 13], [22, 34, 13], [22, 34, 19], [22, -32, 19]], '#FB923C', { ox: 64, oy: 92, strokeWidth: 1.8 })}
      <circle cx="${isoPt(22, -16, 6, 64, 92).x}" cy="${isoPt(22, -16, 6, 64, 92).y}" r="8" fill="#475569" stroke="${INK}" stroke-width="2.4"/>
      <circle cx="${isoPt(22, 18, 6, 64, 92).x}" cy="${isoPt(22, 18, 6, 64, 92).y}" r="8" fill="#475569" stroke="${INK}" stroke-width="2.4"/>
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
    description: 'A 3D isometric Japanese pastel street vending machine.',
    category: 'furniture',
    w: 116,
    h: 146,
    emoji: '🥤',
    text: 'Clunk! Fresh drink!',
    svgInner: `
      ${isoBox(-16, -20, 0, 32, 40, 74, { top: '#BAE6FD', left: '#7DD3FC', right: '#38BDF8' }, 64, 100)}
      ${isoPoly([[16, -15, 34], [16, 15, 34], [16, 15, 66], [16, -15, 66]], '#F0F9FF', { ox: 64, oy: 100, strokeWidth: 2 })}
      ${isoPoly([[16, -12, 52], [16, -4, 52], [16, -4, 62], [16, -12, 62]], '#F472B6', { ox: 64, oy: 100, strokeWidth: 1.5 })}
      ${isoPoly([[16, -2, 52], [16, 6, 52], [16, 6, 62], [16, -2, 62]], '#FDE047', { ox: 64, oy: 100, strokeWidth: 1.5 })}
      ${isoPoly([[16, 8, 52], [16, 14, 52], [16, 14, 62], [16, 8, 62]], '#6EE7B7', { ox: 64, oy: 100, strokeWidth: 1.5 })}
      ${isoPoly([[16, -12, 37], [16, -4, 37], [16, -4, 47], [16, -12, 47]], '#C4B5FD', { ox: 64, oy: 100, strokeWidth: 1.5 })}
      ${isoPoly([[16, -2, 37], [16, 6, 37], [16, 6, 47], [16, -2, 47]], '#FB923C', { ox: 64, oy: 100, strokeWidth: 1.5 })}
      ${isoPoly([[16, -14, 8], [16, 10, 8], [16, 10, 24], [16, -14, 24]], '#334155', { ox: 64, oy: 100, strokeWidth: 2 })}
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
    description: 'A 3D isometric pastel shop counter with glass pastry display.',
    category: 'furniture',
    w: 168,
    h: 128,
    emoji: '🥐',
    text: 'Fresh baked!',
    svgInner: `
      ${isoBox(-20, -32, 0, 40, 64, 34, { top: '#FFFDF7', left: '#FBCFE8', right: '#F9A8D4' }, 64, 92)}
      ${isoBox(-22, -34, 34, 44, 68, 6, { top: '#FFFDF7', left: '#FDE68A', right: '#FDBA74' }, 64, 92)}
      ${isoBox(-16, -24, 40, 30, 32, 16, { top: '#E0F2FE', left: '#BAE6FD', right: '#7DD3FC' }, 64, 92)}
    `,
  }),
  makeSticker({
    id: 'cash-register',
    name: 'Pastel Cash Register',
    description: 'A cute 3D isometric mint shop register for counters.',
    category: 'decor',
    w: 58,
    h: 58,
    emoji: '🛎️',
    text: 'Cha-ching!',
    svgInner: `
      ${isoBox(-20, -22, 0, 40, 44, 18, { top: '#A7F3D0', left: '#6EE7B7', right: '#34D399' }, 64, 92)}
      ${isoBox(-18, -18, 18, 28, 36, 16, { top: '#D1FAE5', left: '#A7F3D0', right: '#6EE7B7' }, 64, 92)}
      ${isoBox(-12, -12, 34, 12, 24, 14, { top: '#FEF08A', left: '#FDE047', right: '#FBBF24' }, 64, 92)}
      ${isoPoly([[10, -14, 22], [10, 14, 22], [10, 14, 30], [10, -14, 30]], '#FFFDF7', { ox: 64, oy: 92, strokeWidth: 2 })}
    `,
  }),
  makeSticker({
    id: 'espresso-machine',
    name: 'Cozy Espresso Bar',
    description: 'A 3D isometric pastel-pink espresso maker for café counters.',
    category: 'decor',
    w: 62,
    h: 66,
    emoji: '☕',
    text: 'Fresh latte!',
    svgInner: `
      ${isoBox(-18, -20, 0, 36, 40, 10, { top: '#E2E8F0', left: '#CBD5E1', right: '#94A3B8' }, 64, 94)}
      ${isoBox(-18, -20, 10, 22, 40, 42, { top: '#FCE7F3', left: '#F9A8D4', right: '#F472B6' }, 64, 94)}
      ${isoBox(4, -20, 36, 14, 40, 16, { top: '#FBCFE8', left: '#F9A8D4', right: '#F472B6' }, 64, 94)}
      ${isoBox(6, -8, 10, 10, 14, 14, { top: '#FFFDF7', left: '#FDE68A', right: '#F5B971' }, 64, 94)}
    `,
  }),
  makeSticker({
    id: 'pastry-case',
    name: 'Cake Display Showcase',
    description: 'A 3D isometric glass bakery showcase filled with pastel cakes.',
    category: 'furniture',
    w: 152,
    h: 132,
    emoji: '🍰',
    text: 'Yummy cakes!',
    svgInner: `
      ${isoBox(-18, -28, 0, 36, 56, 26, { top: '#FFFDF7', left: '#FDE68A', right: '#F5B971' }, 64, 94)}
      ${isoBox(-16, -26, 26, 32, 52, 34, { top: '#E0F2FE', left: '#BAE6FD', right: '#93C5FD' }, 64, 94)}
      ${isoBox(-8, -18, 28, 14, 14, 10, { top: '#F9A8D4', left: '#F472B6', right: '#DB2777' }, 64, 94)}
      ${isoBox(-8, 4, 28, 14, 14, 10, { top: '#FEF08A', left: '#FDE047', right: '#FBBF24' }, 64, 94)}
      ${isoBox(-8, -10, 44, 14, 18, 9, { top: '#DDD6FE', left: '#C4B5FD', right: '#A78BFA' }, 64, 94)}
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
    description: 'A 3D isometric tiered wooden florist stand bursting with bouquets.',
    category: 'furniture',
    w: 148,
    h: 132,
    emoji: '💐',
    text: 'Fresh blooms!',
    svgInner: `
      ${isoBox(-20, -28, 0, 22, 56, 36, { top: '#FDE2B8', left: '#E5B07E', right: '#C98C5B' }, 64, 94)}
      ${isoBox(2, -28, 0, 20, 56, 18, { top: '#FDE2B8', left: '#E5B07E', right: '#C98C5B' }, 64, 94)}
      <circle cx="${isoPt(-10, -16, 44, 64, 94).x}" cy="${isoPt(-10, -16, 44, 64, 94).y}" r="10" fill="#F472B6" stroke="${INK}" stroke-width="2.4"/>
      <circle cx="${isoPt(-10, 0, 46, 64, 94).x}" cy="${isoPt(-10, 0, 46, 64, 94).y}" r="11" fill="#FDE047" stroke="${INK}" stroke-width="2.4"/>
      <circle cx="${isoPt(-10, 16, 44, 64, 94).x}" cy="${isoPt(-10, 16, 44, 64, 94).y}" r="10" fill="#C4B5FD" stroke="${INK}" stroke-width="2.4"/>
      <circle cx="${isoPt(12, -14, 26, 64, 94).x}" cy="${isoPt(12, -14, 26, 64, 94).y}" r="10" fill="#6EE7B7" stroke="${INK}" stroke-width="2.4"/>
      <circle cx="${isoPt(12, 2, 26, 64, 94).x}" cy="${isoPt(12, 2, 26, 64, 94).y}" r="10" fill="#FB7185" stroke="${INK}" stroke-width="2.4"/>
      <circle cx="${isoPt(12, 16, 26, 64, 94).x}" cy="${isoPt(12, 16, 26, 64, 94).y}" r="10" fill="#7DD3FC" stroke="${INK}" stroke-width="2.4"/>
    `,
  }),
  makeSticker({
    id: 'arcade-machine',
    name: 'Retro Arcade Cabinet',
    description: 'A 3D isometric pastel arcade cabinet with glowing screen & joystick.',
    category: 'furniture',
    w: 118,
    h: 146,
    emoji: '🕹️',
    text: 'High score!',
    svgInner: `
      ${isoBox(-16, -20, 0, 34, 40, 36, { top: '#DDD6FE', left: '#C4B5FD', right: '#A78BFA' }, 64, 100)}
      ${isoBox(-16, -20, 36, 24, 40, 40, { top: '#EDE9FE', left: '#C4B5FD', right: '#A78BFA' }, 64, 100)}
      ${isoPoly([[8, -14, 42], [8, 14, 42], [8, 14, 68], [8, -14, 68]], '#1E1B4B', { ox: 64, oy: 100, strokeWidth: 2.2 })}
      ${isoBox(10, -14, 36, 8, 28, 4, { top: '#F9A8D4', left: '#F472B6', right: '#DB2777' }, 64, 100)}
      <circle cx="${isoPt(14, -4, 44, 64, 100).x}" cy="${isoPt(14, -4, 44, 64, 100).y}" r="4.5" fill="#FDE047" stroke="${INK}" stroke-width="1.8"/>
    `,
  }),
  makeSticker({
    id: 'vinyl-player',
    name: 'Vinyl Turntable Deck',
    description: 'A 3D isometric warm wood record player.',
    category: 'decor',
    w: 72,
    h: 62,
    emoji: '🎵',
    text: 'Lo-fi groove!',
    svgInner: `
      ${isoBox(-24, -24, 0, 48, 48, 16, { top: '#FDE2B8', left: '#E5B07E', right: '#C98C5B' }, 64, 88)}
      ${isoFloorOval(-2, -2, 18, 18, '#334155', { ox: 64, oy: 88, z: 16.5, strokeWidth: 2 })}
      ${isoFloorOval(-2, -2, 7, 7, '#F472B6', { ox: 64, oy: 88, z: 17, strokeWidth: 1.5 })}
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
    description: 'A 3D isometric marshmallow couch with colorful throw pillows.',
    category: 'furniture',
    w: 176,
    h: 132,
    emoji: '🛋️',
    text: 'So comfy!',
    svgInner: `
      ${isoBox(-20, -34, 0, 8, 8, 7, { top: '#925E3B', left: '#7C4A2D', right: '#633720' }, 64, 90)}
      ${isoBox(12, -34, 0, 8, 8, 7, { top: '#925E3B', left: '#7C4A2D', right: '#633720' }, 64, 90)}
      ${isoBox(-20, 26, 0, 8, 8, 7, { top: '#925E3B', left: '#7C4A2D', right: '#633720' }, 64, 90)}
      ${isoBox(12, 26, 0, 8, 8, 7, { top: '#925E3B', left: '#7C4A2D', right: '#633720' }, 64, 90)}
      ${isoBox(-22, -36, 7, 12, 72, 38, { top: '#F9A8D4', left: '#F472B6', right: '#EC4899' }, 64, 90)}
      ${isoBox(-22, -36, 7, 42, 12, 25, { top: '#F9A8D4', left: '#F472B6', right: '#EC4899' }, 64, 90)}
      ${isoBox(-10, -24, 7, 32, 48, 17, { top: '#FBCFE8', left: '#F9A8D4', right: '#F472B6' }, 64, 90)}
      ${isoBox(-22, 24, 7, 42, 12, 25, { top: '#F9A8D4', left: '#F472B6', right: '#EC4899' }, 64, 90)}
      ${isoBox(-9, -20, 23, 11, 15, 14, { top: '#FEF9C3', left: '#FDE047', right: '#FBBF24' }, 64, 90)}
      ${isoBox(-9, 6, 23, 11, 15, 14, { top: '#BAE6FD', left: '#7DD3FC', right: '#38BDF8' }, 64, 90)}
    `,
  }),
  makeSticker({
    id: 'kitchen-stove',
    name: 'Pastel Kitchen Stove',
    description: 'A 3D isometric mint oven & stovetop with simmering pot.',
    category: 'furniture',
    w: 138,
    h: 140,
    emoji: '🍳',
    text: 'Cooking time!',
    svgInner: `
      ${isoBox(-20, -22, 0, 40, 44, 48, { top: '#FFFDF7', left: '#A7F3D0', right: '#6EE7B7' }, 64, 96)}
      ${isoPoly([[20, -16, 10], [20, 16, 10], [20, 16, 36], [20, -16, 36]], '#334155', { ox: 64, oy: 96, strokeWidth: 2.2 })}
      ${isoLine([20, -12, 41], [20, 12, 41], { stroke: INK, strokeWidth: 2.6, ox: 64, oy: 96 })}
      ${isoFloorOval(-4, -8, 10, 10, '#475569', { ox: 64, oy: 96, z: 48, strokeWidth: 1.8 })}
      ${isoFloorOval(6, 8, 10, 10, '#475569', { ox: 64, oy: 96, z: 48, strokeWidth: 1.8 })}
      ${isoBox(-12, -16, 48, 18, 18, 12, { top: '#FDBA74', left: '#FB923C', right: '#EA580C' }, 64, 96)}
    `,
  }),
  makeSticker({
    id: 'pastel-fridge',
    name: 'Retro Mint Fridge',
    description: 'A tall 3D isometric retro refrigerator with pastel handles.',
    category: 'furniture',
    w: 122,
    h: 158,
    emoji: '🧊',
    text: 'Snack stash!',
    svgInner: `
      ${isoBox(-18, -20, 0, 36, 40, 82, { top: '#E0F2FE', left: '#BAE6FD', right: '#7DD3FC' }, 64, 100)}
      ${isoLine([18, -20, 50], [18, 20, 50], { stroke: INK, strokeWidth: 2.4, ox: 64, oy: 100 })}
      ${isoLine([18, 12, 58], [18, 12, 72], { stroke: '#FFFDF7', strokeWidth: 3.5, ox: 64, oy: 100 })}
      ${isoLine([18, 12, 24], [18, 12, 42], { stroke: '#FFFDF7', strokeWidth: 3.5, ox: 64, oy: 100 })}
      ${isoPoly([[18, -12, 60], [18, -4, 60], [18, -4, 68], [18, -12, 68]], '#FEF08A', { ox: 64, oy: 100, strokeWidth: 1.6 })}
    `,
  }),
  makeSticker({
    id: 'dining-table',
    name: 'Warm Wood Table',
    description: 'A 3D isometric wooden table with pastel table runner.',
    category: 'furniture',
    w: 158,
    h: 120,
    emoji: '🍽️',
    text: 'Dinner is ready!',
    svgInner: `
      ${isoBox(-20, -26, 0, 6, 6, 30, { top: '#D49A6A', left: '#B87B4C', right: '#925E3B' }, 64, 92)}
      ${isoBox(16, -26, 0, 6, 6, 30, { top: '#D49A6A', left: '#B87B4C', right: '#925E3B' }, 64, 92)}
      ${isoBox(-20, 22, 0, 6, 6, 30, { top: '#D49A6A', left: '#B87B4C', right: '#925E3B' }, 64, 92)}
      ${isoBox(16, 22, 0, 6, 6, 30, { top: '#D49A6A', left: '#B87B4C', right: '#925E3B' }, 64, 92)}
      ${isoBox(-24, -30, 30, 50, 62, 7, { top: '#FDE2B8', left: '#E5B07E', right: '#C98C5B' }, 64, 92)}
      ${isoPoly([[-10, -30, 37.5], [12, -30, 37.5], [12, 32, 37.5], [-10, 32, 37.5]], '#FCE7F3', { ox: 64, oy: 92, strokeWidth: 1.8 })}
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
    name: 'Cozy TV Console',
    description: 'A 3D isometric wood media bench with cute retro pastel TV.',
    category: 'furniture',
    w: 152,
    h: 130,
    emoji: '📺',
    text: 'Movie night!',
    svgInner: `
      ${isoBox(-18, -32, 0, 36, 64, 22, { top: '#FDE2B8', left: '#E5B07E', right: '#C98C5B' }, 64, 94)}
      ${isoBox(-10, -20, 22, 22, 40, 34, { top: '#F9A8D4', left: '#F472B6', right: '#DB2777' }, 64, 94)}
      ${isoPoly([[12, -16, 26], [12, 16, 26], [12, 16, 52], [12, -16, 52]], '#BAE6FD', { ox: 64, oy: 94, strokeWidth: 2.2 })}
    `,
  }),
  makeSticker({
    id: 'cozy-fireplace',
    name: 'Warm Hearth Fireplace',
    description: 'A 3D isometric stone hearth with glowing golden embers.',
    category: 'furniture',
    w: 146,
    h: 138,
    emoji: '🔥',
    text: 'Toasty warm!',
    svgInner: `
      ${isoBox(-16, -28, 0, 32, 56, 56, { top: '#FFFDF7', left: '#E2E8F0', right: '#CBD5E1' }, 64, 96)}
      ${isoBox(-18, -31, 56, 36, 62, 7, { top: '#FDE2B8', left: '#E5B07E', right: '#C98C5B' }, 64, 96)}
      ${isoPoly([[16, -18, 2], [16, 18, 2], [16, 18, 36], [16, -18, 36]], '#334155', { ox: 64, oy: 96, strokeWidth: 2.2 })}
      ${isoPoly([[16, -10, 4], [16, 10, 4], [16, 0, 26]], '#FB923C', { ox: 64, oy: 96, strokeWidth: 2 })}
      ${isoPoly([[16, -5, 4], [16, 5, 4], [16, 0, 18]], '#FDE047', { ox: 64, oy: 96, strokeWidth: 1.5 })}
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
      <g stroke="#5C4346" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round">
        <polygon points="34,82 94,82 86,108 42,108" fill="#94A3B8"/>
        <path d="M64,82 Q52,64 68,52 Q76,46 66,36" fill="none" stroke="#92400E" stroke-width="10"/>
        <circle cx="48" cy="48" r="18" fill="#F9A8D4"/>
        <circle cx="78" cy="44" r="18" fill="#FBCFE8"/>
        <circle cx="64" cy="30" r="18" fill="#F9A8D4"/>
      </g>
    `,
  }),

  // ================= SIGNATURE COZY HOUSE PIECES (FROM REFERENCE DESIGNS) =================
  makeSticker({
    id: 'clothing-rack',
    name: 'Boutique Clothing Rack',
    description: 'A 3D isometric wooden clothes stand with hanging pastel outfits & tote bag.',
    category: 'furniture',
    w: 136,
    h: 148,
    emoji: '🧥',
    text: 'Cute outfits!',
    svgInner: `
      ${isoLine([-14, -26, 0], [0, -26, 68], { stroke: '#C98C5B', strokeWidth: 5, ox: 64, oy: 98 })}
      ${isoLine([14, -26, 0], [0, -26, 68], { stroke: '#C98C5B', strokeWidth: 5, ox: 64, oy: 98 })}
      ${isoLine([-14, 26, 0], [0, 26, 68], { stroke: '#C98C5B', strokeWidth: 5, ox: 64, oy: 98 })}
      ${isoLine([14, 26, 0], [0, 26, 68], { stroke: '#C98C5B', strokeWidth: 5, ox: 64, oy: 98 })}
      ${isoLine([0, -28, 68], [0, 28, 68], { stroke: '#B87B4C', strokeWidth: 5, ox: 64, oy: 98 })}
      ${isoBox(-6, -20, 32, 12, 14, 30, { top: '#BAE6FD', left: '#7DD3FC', right: '#38BDF8' }, 64, 98)}
      ${isoBox(-6, -4, 34, 12, 14, 28, { top: '#FEF08A', left: '#FDE047', right: '#FBBF24' }, 64, 98)}
      ${isoBox(-6, 12, 30, 12, 14, 32, { top: '#FBCFE8', left: '#F9A8D4', right: '#F472B6' }, 64, 98)}
      ${isoBox(-12, -24, 6, 24, 48, 5, { top: '#FDE2B8', left: '#E5B07E', right: '#C98C5B' }, 64, 98)}
    `,
  }),
  makeSticker({
    id: 'vanity-table',
    name: 'Pastel Vanity Desk',
    description: 'A 3D isometric dressing table with mirror, stool & perfume bottles.',
    category: 'furniture',
    w: 156,
    h: 142,
    emoji: '🪞',
    text: 'Sparkle ready!',
    svgInner: `
      ${isoBox(-18, -28, 0, 36, 18, 32, { top: '#FCE7F3', left: '#FBCFE8', right: '#F9A8D4' }, 64, 96)}
      ${isoBox(-18, 20, 0, 7, 7, 32, { top: '#F5CCA0', left: '#E5B07E', right: '#C98C5B' }, 64, 96)}
      ${isoBox(11, 20, 0, 7, 7, 32, { top: '#F5CCA0', left: '#E5B07E', right: '#C98C5B' }, 64, 96)}
      ${isoBox(-20, -30, 32, 40, 60, 7, { top: '#FFFDF7', left: '#FBCFE8', right: '#F9A8D4' }, 64, 96)}
      ${isoBox(-18, -14, 39, 6, 28, 32, { top: '#E0F2FE', left: '#BAE6FD', right: '#E0F2FE' }, 64, 96)}
      ${isoBox(2, -16, 39, 8, 8, 12, { top: '#7DD3FC', left: '#38BDF8', right: '#0284C7' }, 64, 96)}
      ${isoBox(4, 6, 39, 8, 8, 10, { top: '#F472B6', left: '#EC4899', right: '#DB2777' }, 64, 96)}
    `,
  }),
  makeSticker({
    id: 'kitchen-island',
    name: 'Kitchen Island & Stools',
    description: 'A 3D isometric kitchen island bar with matching wooden stools.',
    category: 'furniture',
    w: 174,
    h: 132,
    emoji: '🧁',
    text: 'Snack bar!',
    svgInner: `
      ${isoBox(-18, -32, 0, 32, 64, 34, { top: '#DDD6FE', left: '#C4B5FD', right: '#A78BFA' }, 64, 92)}
      ${isoBox(-21, -35, 34, 38, 70, 6, { top: '#FFFDF7', left: '#F1F5F9', right: '#E2E8F0' }, 64, 92)}
      ${isoBox(22, -24, 0, 14, 14, 20, { top: '#FDE2B8', left: '#E5B07E', right: '#C98C5B' }, 64, 92)}
      ${isoBox(22, 6, 0, 14, 14, 20, { top: '#FDE2B8', left: '#E5B07E', right: '#C98C5B' }, 64, 92)}
    `,
  }),
  makeSticker({
    id: 'standing-mirror',
    name: 'Full Standing Mirror',
    description: 'A tall 3D isometric bedroom mirror with warm white trim.',
    category: 'furniture',
    w: 96,
    h: 148,
    emoji: '✨',
    text: 'Looking great!',
    svgInner: `
      ${isoBox(-10, -16, 0, 16, 32, 74, { top: '#FFFDF7', left: '#E2E8F0', right: '#CBD5E1' }, 64, 100)}
      ${isoPoly([[6, -12, 6], [6, 12, 6], [6, 12, 68], [6, -12, 68]], '#E0F2FE', { ox: 64, oy: 100, strokeWidth: 2.2 })}
      ${isoLine([6, -8, 46], [6, 8, 60], { stroke: '#FFFFFF', strokeWidth: 3.5, ox: 64, oy: 100 })}
      ${isoLine([6, -6, 34], [6, 6, 44], { stroke: '#FFFFFF', strokeWidth: 2.5, ox: 64, oy: 100 })}
    `,
  }),
  makeSticker({
    id: 'grand-piano',
    name: 'Cozy Mini Grand Piano',
    description: 'A charming 3D isometric grand piano with ivory keyboard & bench.',
    category: 'furniture',
    w: 152,
    h: 138,
    emoji: '🎹',
    text: 'Sweet melody!',
    svgInner: `
      ${isoBox(-20, -24, 0, 7, 7, 28, { top: '#475569', left: '#334155', right: '#1E293B' }, 64, 94)}
      ${isoBox(16, -24, 0, 7, 7, 28, { top: '#475569', left: '#334155', right: '#1E293B' }, 64, 94)}
      ${isoBox(-20, 20, 0, 7, 7, 28, { top: '#475569', left: '#334155', right: '#1E293B' }, 64, 94)}
      ${isoBox(-22, -26, 26, 44, 52, 16, { top: '#475569', left: '#334155', right: '#1E293B' }, 64, 94)}
      ${isoBox(14, -22, 28, 12, 44, 6, { top: '#FFFDF7', left: '#E2E8F0', right: '#CBD5E1' }, 64, 94)}
      ${isoPoly([[-20, -24, 42], [18, -24, 42], [8, 22, 62], [-20, 22, 62]], '#64748B', { ox: 64, oy: 94, strokeWidth: 2.4 })}
    `,
  }),
  // ================= CITY PARKING & VEHICLES (TRUE 3D ISOMETRIC) =================
  makeSticker({
    id: 'pastel-car',
    name: 'Sky Compact Car',
    description: 'A cute 3D isometric pastel-blue city car ready to park in a bay.',
    category: 'furniture',
    w: 138,
    h: 104,
    emoji: '🚗',
    text: 'Honk honk!',
    svgInner: `
      ${isoBox(-20, -32, 6, 40, 64, 16, { top: '#BAE6FD', left: '#7DD3FC', right: '#38BDF8' }, 64, 92)}
      ${isoBox(-16, -16, 22, 32, 34, 15, { top: '#E0F2FE', left: '#BAE6FD', right: '#7DD3FC' }, 64, 92)}
      ${isoPoly([[16, -12, 23], [16, 12, 23], [16, 12, 34], [16, -12, 34]], '#F0F9FF', { ox: 64, oy: 92, strokeWidth: 2 })}
      ${isoPoly([[-14, 18, 23], [14, 18, 23], [14, 18, 34], [-14, 18, 34]], '#E0F2FE', { ox: 64, oy: 92, strokeWidth: 2 })}
      ${isoBox(-14, 28, 10, 8, 5, 6, { top: '#FEF08A', left: '#FDE047', right: '#FBBF24' }, 64, 92)}
      ${isoBox(6, 28, 10, 8, 5, 6, { top: '#FEF08A', left: '#FDE047', right: '#FBBF24' }, 64, 92)}
      <circle cx="${isoPt(20, -18, 6, 64, 92).x}" cy="${isoPt(20, -18, 6, 64, 92).y}" r="8" fill="#475569" stroke="${INK}" stroke-width="2.4"/>
      <circle cx="${isoPt(20, -18, 6, 64, 92).x}" cy="${isoPt(20, -18, 6, 64, 92).y}" r="3.5" fill="#E2E8F0"/>
      <circle cx="${isoPt(20, 16, 6, 64, 92).x}" cy="${isoPt(20, 16, 6, 64, 92).y}" r="8" fill="#475569" stroke="${INK}" stroke-width="2.4"/>
      <circle cx="${isoPt(20, 16, 6, 64, 92).x}" cy="${isoPt(20, 16, 6, 64, 92).y}" r="3.5" fill="#E2E8F0"/>
    `,
  }),
  makeSticker({
    id: 'delivery-van',
    name: 'Mint Bakery Van',
    description: 'A charming 3D isometric pastel mint delivery van for city streets.',
    category: 'furniture',
    w: 146,
    h: 112,
    emoji: '🚐',
    text: 'Fresh delivery!',
    svgInner: `
      ${isoBox(-20, -34, 6, 40, 68, 34, { top: '#D1FAE5', left: '#6EE7B7', right: '#34D399' }, 64, 94)}
      ${isoBox(-20, 16, 6, 40, 20, 24, { top: '#FFFDF7', left: '#FEF3C7', right: '#FDE68A' }, 64, 94)}
      ${isoPoly([[-16, 36, 16], [16, 36, 16], [16, 36, 28], [-16, 36, 28]], '#BAE6FD', { ox: 64, oy: 94, strokeWidth: 2 })}
      ${isoPoly([[20, -24, 20], [20, 10, 20], [20, 10, 34], [20, -24, 34]], '#FFFDF7', { ox: 64, oy: 94, strokeWidth: 2 })}
      <circle cx="${isoPt(20, -18, 6, 64, 94).x}" cy="${isoPt(20, -18, 6, 64, 94).y}" r="8" fill="#475569" stroke="${INK}" stroke-width="2.4"/>
      <circle cx="${isoPt(20, -18, 6, 64, 94).x}" cy="${isoPt(20, -18, 6, 64, 94).y}" r="3.5" fill="#E2E8F0"/>
      <circle cx="${isoPt(20, 20, 6, 64, 94).x}" cy="${isoPt(20, 20, 6, 64, 94).y}" r="8" fill="#475569" stroke="${INK}" stroke-width="2.4"/>
      <circle cx="${isoPt(20, 20, 6, 64, 94).x}" cy="${isoPt(20, 20, 6, 64, 94).y}" r="3.5" fill="#E2E8F0"/>
    `,
  }),
  makeSticker({
    id: 'parking-sign',
    name: 'City Parking Sign',
    description: 'A blue P parking zone sign & ticket meter for the city lot.',
    category: 'decor',
    w: 76,
    h: 112,
    emoji: '🅿️',
    text: 'Park right here!',
    svgInner: `
      <g stroke="${INK}" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round">
        <ellipse cx="64" cy="112" rx="18" ry="7" fill="#CBD5E1"/>
        <rect x="60" y="54" width="8" height="58" rx="3" fill="#94A3B8"/>
        <rect x="34" y="14" width="60" height="46" rx="10" fill="#3B82F6"/>
        <rect x="40" y="20" width="48" height="34" rx="6" fill="none" stroke="#FFFFFF" stroke-width="3"/>
        <path d="M54,48 L54,26 L68,26 C75,26 75,38 68,38 L54,38" fill="none" stroke="#FFFFFF" stroke-width="5.5"/>
      </g>
    `,
  }),
  makeSticker({
    id: 'traffic-cone',
    name: 'Safety Traffic Cones',
    description: 'Bright orange-and-white striped street cones.',
    category: 'decor',
    w: 74,
    h: 72,
    emoji: '🚧',
    text: 'Safety first!',
    svgInner: `
      <g stroke="${INK}" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round">
        <polygon points="44,104 88,104 78,90 54,90" fill="#FB923C"/>
        <polygon points="56,94 76,94 69,48 63,48" fill="#FB923C"/>
        <polygon points="59,78 73,78 71,66 61,66" fill="#FFFFFF" stroke="none"/>
        <polygon points="22,110 62,110 53,98 31,98" fill="#F97316"/>
        <polygon points="33,102 51,102 45,62 39,62" fill="#F97316"/>
        <polygon points="36,88 48,88 47,78 37,78" fill="#FFFFFF" stroke="none"/>
      </g>
    `,
  }),
];
