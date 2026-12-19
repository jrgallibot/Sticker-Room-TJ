import { describe, expect, it } from 'vitest';
import { BUILTIN_STICKERS_BY_ID } from '@/assets/stickers';
import { getLevelDefinition } from '@/engine/levels/levelEngine';
import { leftUV, rightUV, stickerFrameStyle } from '@/engine/room/roomSpace';
import { useGameStore } from '@/stores/useGameStore';

describe('Multi-World Isometric Level Progression Engine', () => {
  it('progresses cleanly with rich decoration counts across Easy -> Medium -> Hard -> Master', () => {
    const lv1 = getLevelDefinition(1);
    const lv4 = getLevelDefinition(4);
    const lv8 = getLevelDefinition(8);
    const lv15 = getLevelDefinition(15);

    expect(lv1.difficulty).toBe('easy');
    expect(lv1.targets.length).toBeGreaterThanOrEqual(12);
    expect(lv1.snapRadius).toBeGreaterThan(lv8.snapRadius);

    expect(lv4.difficulty).toBe('medium');
    expect(lv4.targets.length).toBeGreaterThan(lv1.targets.length);

    expect(lv8.difficulty).toBe('hard');
    expect(lv8.targets.length).toBeGreaterThanOrEqual(16);

    expect(lv15.difficulty).toBe('master');
    expect(lv15.targets.length).toBeGreaterThanOrEqual(22);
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

  it('unlocks next level and awards 1-3 stars cleanly', () => {
    const lv1 = getLevelDefinition(1);
    useGameStore.getState().startLevel(1);
    expect(useGameStore.getState().currentScreen).toBe('level-play');

    const res = useGameStore.getState().completeLevel(lv1, 0);
    expect(res.starsEarned).toBe(3);
    expect(useGameStore.getState().highestUnlockedLevel).toBeGreaterThanOrEqual(2);
    expect(useGameStore.getState().levelCompletions[1]?.starsEarned).toBe(3);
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
});
