import type {
  PlacedLevelDecoration,
  RoomArchitectureStyle,
  RoomSurface,
} from '@/types';
import {
  floorPoint,
  floorUV,
  leftPoint,
  leftUV,
  rightPoint,
  rightUV,
  type DecorationPlacementKind,
  type RoomPoint,
} from '@/engine/room/roomSpace';

export type PlacementRejectionReason =
  | 'wrong-surface'
  | 'out-of-bounds'
  | 'blocks-window-or-door'
  | 'overlaps-item';

export interface PlacementValidationResult {
  valid: boolean;
  reason?: PlacementRejectionReason;
  /** Snapped accurate room coordinates (used for live preview & committing when valid) */
  x: number;
  y: number;
  surface: RoomSurface;
  /** Isometric polygon corners in 1000×700 room space for drawing the live green/red footprint */
  footprintPoints: RoomPoint[];
  /** True when a tabletop prop is accurately resting on top of a table/desk/counter */
  onFurniture?: boolean;
}

interface Box2D {
  a0: number;
  b0: number;
  a1: number;
  b1: number;
}

const FLOOR_GRID = 16; // 16×16 isometric floor tile grid
const WALL_GRID_U = 16;
const WALL_GRID_V = 12;

const SURFACE_FURNITURE_IDS = new Set([
  'cozy-desk',
  'dining-table',
  'bakery-counter',
  'kitchen-island',
  'vanity-table',
  'tv-console',
  'cloud-bed',
  'cozy-sofa',
  'bubble-bathtub',
  'kitchen-stove',
  'park-bench',
  'cafe-umbrella',
  'cozy-fireplace',
]);

/** Physically accurate isometric floor footprint spans (spanS along right-wall axis, spanT along left-wall axis) */
const FLOOR_FOOTPRINT_OVERRIDES: Record<string, [number, number]> = {
  'cloud-bed': [0.24, 0.2],
  'cozy-sofa': [0.16, 0.26],
  'cozy-desk': [0.16, 0.22],
  'dining-table': [0.18, 0.22],
  'bakery-counter': [0.16, 0.24],
  'kitchen-island': [0.2, 0.25],
  'vanity-table': [0.16, 0.22],
  'pastel-wardrobe': [0.14, 0.19],
  'mini-bookshelf': [0.13, 0.18],
  'pastel-fridge': [0.15, 0.16],
  'kitchen-stove': [0.16, 0.17],
  'bubble-bathtub': [0.22, 0.17],
  'tv-console': [0.14, 0.24],
  'cozy-fireplace': [0.14, 0.22],
  'clothing-rack': [0.14, 0.21],
  'standing-mirror': [0.1, 0.13],
  'grand-piano': [0.19, 0.21],
  'lavender-armchair': [0.17, 0.17],
  'park-bench': [0.15, 0.22],
  'park-slide': [0.22, 0.2],
  'swing-set': [0.22, 0.22],
  'seesaw': [0.2, 0.16],
  'sandbox-castle': [0.2, 0.2],
  'park-fountain': [0.18, 0.18],
  'oak-tree': [0.16, 0.16],
  'mini-bus': [0.18, 0.26],
  'pastel-car': [0.16, 0.22],
  'delivery-van': [0.16, 0.24],
  'parking-sign': [0.09, 0.09],
  'traffic-cone': [0.09, 0.09],
  'ice-cream-cart': [0.17, 0.18],
  'vending-machine': [0.14, 0.16],
  'arcade-machine': [0.14, 0.16],
  'flower-stall': [0.18, 0.2],
  'pastry-case': [0.15, 0.16],
  'cafe-umbrella': [0.18, 0.18],
  'fluffy-rug': [0.34, 0.34],
  'picnic-blanket': [0.34, 0.34],
};

function snapStep(value: number, steps: number): number {
  return Math.round(value * steps) / steps;
}

function boxesOverlap(a: Box2D, b: Box2D, pad = 0.004): boolean {
  return a.a0 < b.a1 - pad && a.a1 > b.a0 + pad && a.b0 < b.b1 - pad && a.b1 > b.b0 + pad;
}

/** Architectural windows, doors & park fences where wall decorations cannot be placed */
export function getWallObstacles(
  arch: RoomArchitectureStyle | undefined,
  wall: 'left-wall' | 'right-wall'
): Box2D[] {
  switch (arch) {
    case 'multi-zone-apt':
      return wall === 'left-wall'
        ? [{ a0: 0.56, b0: 0.16, a1: 0.88, b1: 0.61 }] // Wood window
        : [{ a0: 0.69, b0: 0.23, a1: 0.93, b1: 0.97 }]; // Wooden entry door

    case 'sunny-playground':
      // Keep park sky stickers above the white picket fence & hedges
      return [{ a0: 0, b0: 0.54, a1: 1, b1: 1 }];

    case 'mini-city':
      return wall === 'right-wall'
        ? [
            { a0: 0.49, b0: 0.13, a1: 0.89, b1: 0.39 }, // Upper apartment windows
            { a0: 0.46, b0: 0.46, a1: 0.9, b1: 0.94 }, // Boutique awning & window
          ]
        : [];

    case 'two-story-loft':
    case 'beauty-salon-loft':
      return wall === 'right-wall'
        ? [{ a0: 0.46, b0: 0.12, a1: 0.91, b1: 0.95 }]
        : [];

    default:
      // All standard architectural rooms have their feature window/shoji/porthole on right wall u ∈ [0.47, 0.88]
      return wall === 'right-wall'
        ? [{ a0: 0.47, b0: 0.13, a1: 0.88, b1: 0.66 }]
        : [];
  }
}

export function getFloorSpan(
  stickerId: string,
  width: number,
  height: number,
  scaleX: number,
  kind: DecorationPlacementKind
): { spanS: number; spanT: number } {
  const override = FLOOR_FOOTPRINT_OVERRIDES[stickerId];
  let spanS: number;
  let spanT: number;

  if (override) {
    [spanS, spanT] = override;
  } else if (kind === 'rug') {
    spanS = Math.min(0.4, Math.max(0.24, (width / 382) * 0.66));
    spanT = Math.min(0.4, Math.max(0.24, (height / 162) * 0.48));
  } else if (kind === 'tabletop') {
    spanS = 0.09;
    spanT = 0.09;
  } else {
    const base = Math.min(0.2, Math.max(0.11, (width / 382) * 0.44));
    spanS = base;
    spanT = base;
  }

  // Mirroring across X (scaleX = -1) rotates the 3D isometric furniture 90°, swapping its S & T spans!
  return scaleX < 0 ? { spanS: spanT, spanT: spanS } : { spanS, spanT };
}

function getFloorBox(
  item: {
    stickerId: string;
    x: number;
    y: number;
    width: number;
    height: number;
    scaleX: number;
    kind: DecorationPlacementKind;
  }
): Box2D {
  const footY = item.kind === 'rug' ? item.y : item.y + item.height * 0.36;
  const fuv = floorUV(item.x, footY);
  const { spanS, spanT } = getFloorSpan(
    item.stickerId,
    item.width,
    item.height,
    item.scaleX,
    item.kind
  );
  return {
    a0: fuv.a - spanS / 2,
    a1: fuv.a + spanS / 2,
    b0: fuv.b - spanT / 2,
    b1: fuv.b + spanT / 2,
  };
}

function getWallBox(
  wall: 'left-wall' | 'right-wall',
  x: number,
  y: number,
  width: number,
  height: number
): Box2D {
  const uv = wall === 'left-wall' ? leftUV(x, y) : rightUV(x, y);
  const halfU = Math.min(0.4, (width * 0.43) / 382);
  const halfV = Math.min(0.38, (height * 0.43) / 242);
  return {
    a0: uv.a - halfU,
    a1: uv.a + halfU,
    b0: uv.b - halfV,
    b1: uv.b + halfV,
  };
}

function floorBoxPoints(box: Box2D): RoomPoint[] {
  return [
    floorPoint(box.a0, box.b0),
    floorPoint(box.a1, box.b0),
    floorPoint(box.a1, box.b1),
    floorPoint(box.a0, box.b1),
  ];
}

function wallBoxPoints(wall: 'left-wall' | 'right-wall', box: Box2D): RoomPoint[] {
  const pt = wall === 'left-wall' ? leftPoint : rightPoint;
  return [pt(box.a0, box.b0), pt(box.a1, box.b0), pt(box.a1, box.b1), pt(box.a0, box.b1)];
}

/**
 * Strictly validates whether a decoration can be accurately placed at (roomX, roomY)
 * on the isometric grid — checking surface type, room/wall boundaries, windows/doors,
 * and non-overlapping footprints with already-placed decorations!
 */
export function validateDecorationPlacement(params: {
  targetId: string;
  stickerId: string;
  roomX: number;
  roomY: number;
  width: number;
  height: number;
  scaleX: number;
  kind: DecorationPlacementKind;
  architecture?: RoomArchitectureStyle;
  existingItems: PlacedLevelDecoration[];
}): PlacementValidationResult {
  const {
    targetId,
    stickerId,
    roomX,
    roomY,
    width,
    height,
    scaleX,
    kind,
    architecture,
    existingItems,
  } = params;

  const others = existingItems.filter((item) => item.targetId !== targetId);

  // =========================================================================
  // 1. WALL DECORATIONS — Must be placed strictly on Left Wall or Right Wall,
  //    above the baseboard, clear of windows/doors, and clear of other wall items!
  // =========================================================================
  if (kind === 'wall') {
    const l = leftUV(roomX, roomY);
    const r = rightUV(roomX, roomY);
    const inLeft = l.a >= 0 && l.a <= 1 && l.b >= 0 && l.b <= 1;
    const inRight = r.a >= 0 && r.a <= 1 && r.b >= 0 && r.b <= 1;

    if (!inLeft && !inRight) {
      // Dropped on the floor or outside the walls → INVALID!
      const fallbackWall: 'left-wall' | 'right-wall' = roomX < 500 ? 'left-wall' : 'right-wall';
      const box = getWallBox(fallbackWall, roomX, roomY, width, height);
      return {
        valid: false,
        reason: 'wrong-surface',
        x: Math.round(roomX),
        y: Math.round(roomY),
        surface: fallbackWall,
        footprintPoints: wallBoxPoints(fallbackWall, box),
      };
    }

    const wall: 'left-wall' | 'right-wall' = inLeft && (!inRight || roomX < 500) ? 'left-wall' : 'right-wall';
    const rawUV = wall === 'left-wall' ? l : r;
    const snappedU = snapStep(rawUV.a, WALL_GRID_U);
    const snappedV = snapStep(rawUV.b, WALL_GRID_V);
    const snappedPt = wall === 'left-wall' ? leftPoint(snappedU, snappedV) : rightPoint(snappedU, snappedV);

    const box = getWallBox(wall, snappedPt.x, snappedPt.y, width, height);
    const footprintPoints = wallBoxPoints(wall, box);

    // Must remain strictly inside wall edges & above baseboard molding (v <= 0.90)
    if (box.a0 < 0.015 || box.a1 > 0.985 || box.b0 < 0.03 || box.b1 > 0.905) {
      return {
        valid: false,
        reason: 'out-of-bounds',
        x: Math.round(snappedPt.x),
        y: Math.round(snappedPt.y),
        surface: wall,
        footprintPoints,
      };
    }

    // Cannot cover architectural windows, doors, or playground fences
    const obstacles = getWallObstacles(architecture, wall);
    if (obstacles.some((obs) => boxesOverlap(box, obs, 0.01))) {
      return {
        valid: false,
        reason: 'blocks-window-or-door',
        x: Math.round(snappedPt.x),
        y: Math.round(snappedPt.y),
        surface: wall,
        footprintPoints,
      };
    }

    // Cannot overlap another wall sticker on the same wall
    const wallPeers = others.filter((o) => o.surface === wall);
    for (const peer of wallPeers) {
      const peerBox = getWallBox(wall, peer.x, peer.y, peer.width, peer.height);
      if (boxesOverlap(box, peerBox, 0.015)) {
        return {
          valid: false,
          reason: 'overlaps-item',
          x: Math.round(snappedPt.x),
          y: Math.round(snappedPt.y),
          surface: wall,
          footprintPoints,
        };
      }
    }

    return {
      valid: true,
      x: Math.round(snappedPt.x),
      y: Math.round(snappedPt.y),
      surface: wall,
      footprintPoints,
    };
  }

  // =========================================================================
  // 2. TABLETOP PROPS — Can sit accurately ON TOP OF placed surface furniture
  //    (desks, tables, counters, islands, vanities, beds, tubs) OR on open floor!
  // =========================================================================
  if (kind === 'tabletop') {
    const surfacePeers = others.filter(
      (o) => o.kind === 'floor' && SURFACE_FURNITURE_IDS.has(o.stickerId)
    );

    const supportingFurniture = surfacePeers.find(
      (f) =>
        Math.abs(roomX - f.x) <= f.width * 0.44 &&
        roomY >= f.y - f.height * 0.52 &&
        roomY <= f.y + f.height * 0.28
    );

    if (supportingFurniture) {
      // Check collision with other tabletop props already sitting on this table
      const tabletopPeers = others.filter((o) => o.kind === 'tabletop');
      const collidesTabletop = tabletopPeers.some(
        (peer) => Math.hypot(peer.x - roomX, peer.y - roomY) < 34
      );
      const smallFoot = getFloorBox({
        stickerId,
        x: roomX,
        y: roomY,
        width,
        height,
        scaleX,
        kind: 'tabletop',
      });
      return {
        valid: !collidesTabletop,
        reason: collidesTabletop ? 'overlaps-item' : undefined,
        x: Math.round(roomX),
        y: Math.round(roomY),
        surface: 'floor',
        footprintPoints: floorBoxPoints(smallFoot),
        onFurniture: true,
      };
    }
  }

  // =========================================================================
  // 3. FLOOR FURNITURE, RUGS & OPEN-FLOOR PROPS — Must sit strictly inside
  //    the isometric floor diamond on snapped tiles with ZERO overlap!
  // =========================================================================
  const footOffsetY = kind === 'rug' ? 0 : height * 0.36;
  const rawFootY = roomY + footOffsetY;
  const rawFUV = floorUV(roomX, rawFootY);
  const snappedS = snapStep(rawFUV.a, FLOOR_GRID);
  const snappedT = snapStep(rawFUV.b, FLOOR_GRID);
  const snappedFoot = floorPoint(snappedS, snappedT);
  const snappedX = Math.round(snappedFoot.x);
  const snappedY = Math.round(snappedFoot.y - footOffsetY);

  const box = getFloorBox({
    stickerId,
    x: snappedX,
    y: snappedY,
    width,
    height,
    scaleX,
    kind,
  });
  const footprintPoints = floorBoxPoints(box);

  // Must actually be on the floor (not up on the walls or outside the room!)
  if (rawFUV.a < -0.02 || rawFUV.a > 1.02 || rawFUV.b < -0.02 || rawFUV.b > 1.02) {
    return {
      valid: false,
      reason: 'wrong-surface',
      x: snappedX,
      y: snappedY,
      surface: 'floor',
      footprintPoints,
    };
  }

  // Entire isometric footprint must stay cleanly inside the floor diamond!
  const minEdge = kind === 'rug' ? 0.02 : 0.005;
  const maxEdge = kind === 'rug' ? 0.98 : 0.995;
  if (box.a0 < minEdge || box.a1 > maxEdge || box.b0 < minEdge || box.b1 > maxEdge) {
    return {
      valid: false,
      reason: 'out-of-bounds',
      x: snappedX,
      y: snappedY,
      surface: 'floor',
      footprintPoints,
    };
  }

  // Collision checks:
  // - Rugs only collide with other Rugs (furniture & characters CAN stand on top of rugs!)
  // - Standing floor items collide with other standing floor items
  const blockingPeers =
    kind === 'rug'
      ? others.filter((o) => o.kind === 'rug')
      : others.filter((o) => o.kind === 'floor' || (kind === 'tabletop' && o.kind === 'tabletop'));

  for (const peer of blockingPeers) {
    const peerBox = getFloorBox(peer);
    if (boxesOverlap(box, peerBox, 0.014)) {
      return {
        valid: false,
        reason: 'overlaps-item',
        x: snappedX,
        y: snappedY,
        surface: 'floor',
        footprintPoints,
      };
    }
  }

  return {
    valid: true,
    x: snappedX,
    y: snappedY,
    surface: 'floor',
    footprintPoints,
  };
}
