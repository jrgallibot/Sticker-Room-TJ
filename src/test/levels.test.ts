import { describe, expect, it } from 'vitest';
import { BUILTIN_STICKERS_BY_ID } from '@/assets/stickers';
import {
  computeDecorationsWithDepth,
  computeLevelTimeLimit,
  getDecorationPlacementKind,
  getLevelDefinition,
} from '@/engine/levels/levelEngine';
import {
  floorPoint,
  floorUV,
  leftPoint,
  leftUV,
  placeDecorationAccurately,
  rightPoint,
  rightUV,
  stickerFrameStyle,
} from '@/engine/room/roomSpace';
import { getWallObstacles, validateDecorationPlacement } from '@/engine/room/placementValidator';
import { useGameStore } from '@/stores/useGameStore';

describe('Multi-World Isometric Level Progression Engine', () => {
  it('progresses cleanly with rich decoration counts across Easy -> Medium -> Hard -> Master', () => {
    const lv1 = getLevelDefinition(1);
    const lv4 = getLevelDefinition(4);
    const lv8 = getLevelDefinition(8);
    const lv15 = getLevelDefinition(15);

    expect(lv1.difficulty).toBe('easy');
    expect(lv1.targets.length).toBeGreaterThanOrEqual(17);
    expect(lv1.snapRadius).toBeGreaterThan(lv8.snapRadius);

    expect(lv4.difficulty).toBe('medium');
    expect(lv4.targets.length).toBeGreaterThan(lv1.targets.length);

    expect(lv8.difficulty).toBe('hard');
    expect(lv8.targets.length).toBeGreaterThanOrEqual(19);

    expect(lv15.difficulty).toBe('master');
    expect(lv15.targets.length).toBeGreaterThanOrEqual(21);

    // Difficulty-scaled timer gives strictly less time per sticker as difficulty rises
    const easyTime = computeLevelTimeLimit('easy', 20);
    const medTime = computeLevelTimeLimit('medium', 20);
    const hardTime = computeLevelTimeLimit('hard', 20);
    const masterTime = computeLevelTimeLimit('master', 20);
    expect(easyTime).toBeGreaterThan(medTime);
    expect(medTime).toBeGreaterThan(hardTime);
    expect(hardTime).toBeGreaterThan(masterTime);
    expect(lv1.timeLimitSeconds).toBeGreaterThan(0);
    expect(lv15.timeLimitSeconds).toBeGreaterThan(0);
  });

  it('deterministically generates endless multi-world procedural levels beyond Level 15', () => {
    const lv16a = getLevelDefinition(16);
    const lv16b = getLevelDefinition(16);
    const lv50 = getLevelDefinition(50);

    expect(lv16a.isProcedural).toBe(true);
    expect(lv16a.title).toBe(lv16b.title);
    expect(lv16a.targets.map((t) => t.stickerId)).toEqual(lv16b.targets.map((t) => t.stickerId));

    expect(lv50.isProcedural).toBe(true);
    expect(lv50.levelNumber).toBe(50);
    expect(lv50.targets.length).toBeGreaterThanOrEqual(15);
  });

  it('spans houses, playgrounds, cities, shops, outdoor & fantasy worlds with unique architectures', () => {
    const campaignArchs = new Set<string>();
    const categories = new Set<string>();

    for (let lv = 1; lv <= 15; lv++) {
      const def = getLevelDefinition(lv);
      campaignArchs.add(def.customization.architecture ?? '');
      categories.add(def.worldCategory ?? 'house');
    }

    // All 15 handcrafted levels have 15 distinct architectural dioramas
    expect(campaignArchs.size).toBe(15);
    expect(categories.has('house')).toBe(true);
    expect(categories.has('playground')).toBe(true);
    expect(categories.has('city')).toBe(true);
    expect(categories.has('shop')).toBe(true);

    // Every consecutive pair of levels (1..35) switches to a different architectural style
    for (let lv = 2; lv <= 35; lv++) {
      const prev = getLevelDefinition(lv - 1);
      const curr = getLevelDefinition(lv);
      expect(curr.customization.architecture).not.toBe(prev.customization.architecture);
    }
  });

  it('uses valid stickers and keeps every wall target accurately inside isometric wall bounds', () => {
    for (let lv = 1; lv <= 30; lv++) {
      const def = getLevelDefinition(lv);
      for (const t of def.targets) {
        expect(BUILTIN_STICKERS_BY_ID[t.stickerId]).toBeDefined();

        const frame = stickerFrameStyle({
          x: t.x,
          y: t.y,
          width: t.width,
          height: t.height,
          rotation: t.rotation,
          zone: t.zone,
        });

        if (t.zone === 'left-wall') {
          const uv = leftUV(t.x, t.y);
          const halfU = (t.width * 0.5) / 382;
          const halfV = (t.height * 0.5) / 242;
          expect(uv.a - halfU).toBeGreaterThanOrEqual(0);
          expect(uv.a + halfU).toBeLessThanOrEqual(1);
          expect(uv.b - halfV).toBeGreaterThanOrEqual(0);
          expect(uv.b + halfV).toBeLessThanOrEqual(1);
          expect(frame.transform).toContain('skewY(-');
        } else if (t.zone === 'right-wall') {
          const uv = rightUV(t.x, t.y);
          const halfU = (t.width * 0.5) / 382;
          const halfV = (t.height * 0.5) / 242;
          expect(uv.a - halfU).toBeGreaterThanOrEqual(0);
          expect(uv.a + halfU).toBeLessThanOrEqual(1);
          expect(uv.b - halfV).toBeGreaterThanOrEqual(0);
          expect(uv.b + halfV).toBeLessThanOrEqual(1);
          expect(frame.transform).toContain('skewY(');
          expect(frame.transform).not.toContain('skewY(-');
        } else {
          expect(frame.transform).not.toContain('skewY');
        }
      }
    }
  });

  it('enforces clean visual composition across all 30 levels (zero floor-item pileups, zero rim overhang, zero window/door overlap)', () => {
    const violations: string[] = [];

    for (let lv = 1; lv <= 30; lv++) {
      const def = getLevelDefinition(lv);
      const arch = def.customization.architecture;

      // 1. Wall targets: clear of windows/doors/fences and non-overlapping on same wall
      for (const wall of ['left-wall', 'right-wall'] as const) {
        const obstacles = getWallObstacles(arch, wall);
        const wallItems = def.targets.filter((t) => t.zone === wall);
        const boxes = wallItems.map((t) => {
          const uv = wall === 'left-wall' ? leftUV(t.x, t.y) : rightUV(t.x, t.y);
          const halfU = (t.width * 0.43) / 382;
          const halfV = (t.height * 0.43) / 242;
          return {
            id: `Lv${lv}:${t.stickerId}`,
            a0: uv.a - halfU,
            a1: uv.a + halfU,
            b0: uv.b - halfV,
            b1: uv.b + halfV,
          };
        });

        for (const box of boxes) {
          for (const obs of obstacles) {
            const overlaps =
              box.a0 < obs.a1 - 0.005 &&
              box.a1 > obs.a0 + 0.005 &&
              box.b0 < obs.b1 - 0.005 &&
              box.b1 > obs.b0 + 0.005;
            if (overlaps) violations.push(`Wall obstacle: ${box.id} on ${wall}`);
          }
        }

        for (let i = 0; i < boxes.length; i++) {
          for (let j = i + 1; j < boxes.length; j++) {
            const a = boxes[i];
            const b = boxes[j];
            const overlaps =
              a.a0 < b.a1 - 0.005 &&
              a.a1 > b.a0 + 0.005 &&
              a.b0 < b.b1 - 0.005 &&
              a.b1 > b.b0 + 0.005;
            if (overlaps) violations.push(`Wall overlap: ${a.id} & ${b.id} on ${wall}`);
          }
        }
      }

      // 2. Standing floor items: strictly inside room floor margin & well separated
      const floorItems = def.targets.filter(
        (t) => getDecorationPlacementKind(t.stickerId, t.zone) === 'floor'
      );
      for (const item of floorItems) {
        const footY = item.y + item.height * 0.36;
        const uv = floorUV(item.x, footY);
        if (uv.a < 0.14 || uv.a > 0.86 || uv.b < 0.14 || uv.b > 0.86) {
          violations.push(`Floor margin: Lv${lv} ${item.stickerId} s=${uv.a.toFixed(2)} t=${uv.b.toFixed(2)}`);
        }
      }

      for (let i = 0; i < floorItems.length; i++) {
        for (let j = i + 1; j < floorItems.length; j++) {
          const a = floorItems[i];
          const b = floorItems[j];
          const aFootY = a.y + a.height * 0.36;
          const bFootY = b.y + b.height * 0.36;
          const dist = Math.hypot(a.x - b.x, aFootY - bFootY);
          if (dist < 62) {
            violations.push(`Floor close: Lv${lv} ${a.stickerId} & ${b.stickerId} (${dist.toFixed(1)}px)`);
          }
        }
      }

      // 3. Tabletop props: realistic compact scale and never stacked on top of each other
      const tabletopItems = def.targets.filter(
        (t) => getDecorationPlacementKind(t.stickerId, t.zone) === 'tabletop'
      );
      for (const prop of tabletopItems) {
        if (prop.width > 68 || prop.height > 68) {
          violations.push(`Tabletop scale: Lv${lv} ${prop.stickerId} ${prop.width}x${prop.height}`);
        }
      }
      for (let i = 0; i < tabletopItems.length; i++) {
        for (let j = i + 1; j < tabletopItems.length; j++) {
          const a = tabletopItems[i];
          const b = tabletopItems[j];
          const dist = Math.hypot(a.x - b.x, a.y - b.y);
          if (dist < 24) {
            violations.push(`Tabletop overlap: Lv${lv} ${a.stickerId} & ${b.stickerId} (${dist.toFixed(1)}px)`);
          }
        }
      }
    }

    expect(violations).toEqual([]);
  });

  it('unlocks next level and awards 1-3 stars cleanly', () => {
    const lv1 = getLevelDefinition(1);
    useGameStore.getState().startLevel(1);
    expect(useGameStore.getState().currentScreen).toBe('level-play');

    const res = useGameStore.getState().completeLevel(lv1, 0);
    expect(res.starsEarned).toBe(3);
    expect(useGameStore.getState().highestUnlockedLevel).toBeGreaterThanOrEqual(2);
    expect(useGameStore.getState().levelCompletions[1]?.starsEarned).toBe(3);
  });

  it('accurately places wall items on either wall, foot-anchors floor furniture, and layers tabletop props', () => {
    // Wall clock dropped on left side sticks flush inside left wall above baseboard
    const leftClock = placeDecorationAccurately(260, 260, 72, 72, 'wall');
    expect(leftClock.surface).toBe('left-wall');
    const luv = leftUV(leftClock.x, leftClock.y);
    expect(luv.a).toBeGreaterThan(0);
    expect(luv.b).toBeLessThan(0.92);

    // Wall clock dropped on right side sticks flush inside right wall
    const rightClock = placeDecorationAccurately(700, 260, 72, 72, 'wall');
    expect(rightClock.surface).toBe('right-wall');

    // Tall wardrobe pushed up against back wall keeps feet strictly inside floor diamond
    const wardrobe = placeDecorationAccurately(500, 290, 112, 142, 'floor');
    expect(wardrobe.surface).toBe('floor');
    const foot = floorUV(wardrobe.x, wardrobe.y + 142 * 0.36);
    expect(foot.a).toBeGreaterThanOrEqual(0.05);
    expect(foot.b).toBeGreaterThanOrEqual(0.05);

    // Tabletop lamp placed on top of a desk automatically layers above the desk
    expect(getDecorationPlacementKind('cozy-lamp')).toBe('tabletop');
    const layered = computeDecorationsWithDepth([
      {
        targetId: 't_desk',
        stickerId: 'cozy-desk',
        x: 380,
        y: 420,
        width: 140,
        height: 112,
        rotation: 0,
        scaleX: 1,
        surface: 'floor',
        kind: 'floor',
        zIndex: 0,
      },
      {
        targetId: 't_lamp',
        stickerId: 'cozy-lamp',
        x: 380,
        y: 385,
        width: 68,
        height: 84,
        rotation: 0,
        scaleX: 1,
        surface: 'floor',
        kind: 'tabletop',
        zIndex: 0,
      },
    ]);
    const deskZ = layered.find((d) => d.targetId === 't_desk')!.zIndex;
    const lampZ = layered.find((d) => d.targetId === 't_lamp')!.zIndex;
    expect(lampZ).toBeGreaterThan(deskZ);
  });

  it('strictly rejects invalid spots (wrong surface, windows/doors, overlapping furniture) and accepts accurate ones', () => {
    // 1. Wall clock on the floor -> REJECTED!
    const clockOnFloor = validateDecorationPlacement({
      targetId: 't_clock',
      stickerId: 'wall-clock',
      roomX: 500,
      roomY: 500,
      width: 68,
      height: 68,
      scaleX: 1,
      kind: 'wall',
      architecture: 'multi-zone-apt',
      existingItems: [],
    });
    expect(clockOnFloor.valid).toBe(false);
    expect(clockOnFloor.reason).toBe('wrong-surface');

    // 2. Wall clock right over the apartment left-wall window -> REJECTED!
    const winCenter = leftPoint(0.72, 0.38);
    const clockOnWindow = validateDecorationPlacement({
      targetId: 't_clock',
      stickerId: 'wall-clock',
      roomX: winCenter.x,
      roomY: winCenter.y,
      width: 68,
      height: 68,
      scaleX: 1,
      kind: 'wall',
      architecture: 'multi-zone-apt',
      existingItems: [],
    });
    expect(clockOnWindow.valid).toBe(false);
    expect(clockOnWindow.reason).toBe('blocks-window-or-door');

    // 3. Wall clock on an open spot on the left wall -> ACCEPTED!
    const openWall = leftPoint(0.25, 0.38);
    const clockValid = validateDecorationPlacement({
      targetId: 't_clock',
      stickerId: 'wall-clock',
      roomX: openWall.x,
      roomY: openWall.y,
      width: 68,
      height: 68,
      scaleX: 1,
      kind: 'wall',
      architecture: 'multi-zone-apt',
      existingItems: [],
    });
    expect(clockValid.valid).toBe(true);
    expect(clockValid.surface).toBe('left-wall');

    // 4. Floor bed on the wall -> REJECTED!
    const bedOnWall = validateDecorationPlacement({
      targetId: 't_bed',
      stickerId: 'cloud-bed',
      roomX: openWall.x,
      roomY: openWall.y,
      width: 174,
      height: 140,
      scaleX: 1,
      kind: 'floor',
      architecture: 'multi-zone-apt',
      existingItems: [],
    });
    expect(bedOnWall.valid).toBe(false);

    // 5. Floor furniture overlapping an already-placed bed -> REJECTED!
    const floorSpot = floorPoint(0.5, 0.5);
    const bedPlaced = validateDecorationPlacement({
      targetId: 't_bed',
      stickerId: 'cloud-bed',
      roomX: floorSpot.x,
      roomY: floorSpot.y - 50,
      width: 174,
      height: 140,
      scaleX: 1,
      kind: 'floor',
      architecture: 'multi-zone-apt',
      existingItems: [],
    });
    expect(bedPlaced.valid).toBe(true);

    const sofaOverlap = validateDecorationPlacement({
      targetId: 't_sofa',
      stickerId: 'cozy-sofa',
      roomX: bedPlaced.x,
      roomY: bedPlaced.y,
      width: 170,
      height: 126,
      scaleX: 1,
      kind: 'floor',
      architecture: 'multi-zone-apt',
      existingItems: [
        {
          targetId: 't_bed',
          stickerId: 'cloud-bed',
          x: bedPlaced.x,
          y: bedPlaced.y,
          width: 174,
          height: 140,
          rotation: 0,
          scaleX: 1,
          surface: 'floor',
          kind: 'floor',
          zIndex: 200,
        },
      ],
    });
    expect(sofaOverlap.valid).toBe(false);
    expect(sofaOverlap.reason).toBe('overlaps-item');

    // 6. Wall clock on right wall entry door -> REJECTED!
    const doorPt = rightPoint(0.81, 0.55);
    const clockOnDoor = validateDecorationPlacement({
      targetId: 't_clock2',
      stickerId: 'wall-clock',
      roomX: doorPt.x,
      roomY: doorPt.y,
      width: 68,
      height: 68,
      scaleX: 1,
      kind: 'wall',
      architecture: 'multi-zone-apt',
      existingItems: [],
    });
    expect(clockOnDoor.valid).toBe(false);
    expect(clockOnDoor.reason).toBe('blocks-window-or-door');
  });

  it('supports multi-user Enter Name login, New Game reset, and Log Out session flow', async () => {
    await useGameStore.getState().loginWithPlayerName('TJ', 'mochi-cat');
    expect(useGameStore.getState().profile.displayName).toBe('TJ');
    expect(useGameStore.getState().activeSessionId).toBe('sess_tj');
    expect(useGameStore.getState().currentScreen).toBe('home');

    const lv1 = getLevelDefinition(1);
    useGameStore.getState().completeLevel(lv1, 0);
    expect(useGameStore.getState().highestUnlockedLevel).toBe(2);

    useGameStore.getState().startNewGame();
    expect(useGameStore.getState().highestUnlockedLevel).toBe(1);
    expect(useGameStore.getState().currentScreen).toBe('level-play');

    await useGameStore.getState().logoutPlayer();
    expect(useGameStore.getState().activeSessionId).toBeNull();
    expect(useGameStore.getState().currentScreen).toBe('player-login');
  });

  it('retains placed stickers and remaining paused timer on accidental exit and clears them on completion or restart', () => {
    const lv1 = getLevelDefinition(1);
    const samplePlaced = lv1.targets.slice(0, 5).map((t) => t.targetId);

    useGameStore.getState().startLevel(1);
    useGameStore.getState().saveLevelProgress(
      {
        levelNumber: 1,
        placedIds: samplePlaced,
        secondsLeft: 94,
        hintsUsed: 1,
        wrongAttempts: { [lv1.targets[5].targetId]: 2 },
      },
      true
    );

    // Simulating accidental exit to Home / Worlds keeps the stickers and paused time intact
    useGameStore.getState().setScreen('home');
    const retained = useGameStore.getState().levelProgress[1];
    expect(retained).toBeDefined();
    expect(retained.placedIds).toEqual(samplePlaced);
    expect(retained.secondsLeft).toBe(94);
    expect(retained.hintsUsed).toBe(1);

    // Explicit Restart clears saved progress for that level
    useGameStore.getState().clearLevelProgress(1);
    expect(useGameStore.getState().levelProgress[1]).toBeUndefined();

    // Completing a level also clears its in-progress snapshot
    useGameStore.getState().saveLevelProgress(
      {
        levelNumber: 1,
        placedIds: samplePlaced,
        secondsLeft: 80,
        hintsUsed: 0,
      },
      false
    );
    expect(useGameStore.getState().levelProgress[1]).toBeDefined();
    useGameStore.getState().completeLevel(lv1, 0);
    expect(useGameStore.getState().levelProgress[1]).toBeUndefined();
  });
});
