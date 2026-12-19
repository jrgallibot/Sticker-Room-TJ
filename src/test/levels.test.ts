import { describe, expect, it } from 'vitest';
import { getLevelDefinition } from '@/engine/levels/levelEngine';
import { leftUV, rightUV, stickerFrameStyle } from '@/engine/room/roomSpace';
import { useGameStore } from '@/stores/useGameStore';

describe('Endless Level Progression Engine (My Sticker Room / Dreamy Room)', () => {
  it('progresses cleanly from Easy (ghost silhouettes) -> Medium (outline) -> Hard/Master (sparkle)', () => {
    const lv1 = getLevelDefinition(1);
    const lv4 = getLevelDefinition(4);
    const lv8 = getLevelDefinition(8);
    const lv12 = getLevelDefinition(12);

    expect(lv1.difficulty).toBe('easy');
    expect(lv1.silhouetteMode).toBe('ghost');
    expect(lv1.targets.length).toBe(5);
    expect(lv1.snapRadius).toBeGreaterThan(lv8.snapRadius);

    expect(lv4.difficulty).toBe('medium');
    expect(lv4.silhouetteMode).toBe('outline');
    expect(lv4.targets.length).toBeGreaterThan(lv1.targets.length);

    expect(lv8.difficulty).toBe('hard');
    expect(lv8.silhouetteMode).toBe('sparkle');
    expect(lv8.targets.length).toBeGreaterThan(lv4.targets.length);

    expect(lv12.difficulty).toBe('master');
    expect(lv12.targets.length).toBe(15);
  });

  it('deterministically generates endless procedural levels beyond Level 12', () => {
    const lv13a = getLevelDefinition(13);
    const lv13b = getLevelDefinition(13);
    const lv50 = getLevelDefinition(50);

    expect(lv13a.isProcedural).toBe(true);
    expect(lv13a.title).toBe(lv13b.title);
    expect(lv13a.targets.map((t) => t.stickerId)).toEqual(lv13b.targets.map((t) => t.stickerId));

    expect(lv50.isProcedural).toBe(true);
    expect(lv50.levelNumber).toBe(50);
    expect(lv50.targets.length).toBeGreaterThanOrEqual(11);
  });

  it('changes to a distinct room theme & architecture in every single level', () => {
    const campaignThemes = new Set<string>();
    const campaignArchs = new Set<string>();

    for (let lv = 1; lv <= 12; lv++) {
      const def = getLevelDefinition(lv);
      campaignThemes.add(def.themeId);
      campaignArchs.add(def.customization.architecture ?? '');
    }

    // All 12 campaign levels must have 12 completely distinct room themes & architectures
    expect(campaignThemes.size).toBe(12);
    expect(campaignArchs.size).toBe(12);

    // Consecutive levels across Campaign + Endless (1..30) must always switch rooms
    for (let lv = 2; lv <= 30; lv++) {
      const prev = getLevelDefinition(lv - 1);
      const curr = getLevelDefinition(lv);
      expect(curr.themeId).not.toBe(prev.themeId);
      expect(curr.customization.architecture).not.toBe(prev.customization.architecture);
    }
  });

  it('keeps every wall sticker target accurately inside its isometric wall bounds with matching skew', () => {
    for (let lv = 1; lv <= 25; lv++) {
      const def = getLevelDefinition(lv);
      for (const t of def.targets) {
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
          // Floor, rug, and ceiling stickers must stay upright (never accidentally wall-skewed)
          expect(frame.transform).not.toContain('skewY');
        }
      }
    }
  });

  it('unlocks next level, awards 1-3 stars, and saves completed level into My Rooms', () => {
    const lv1 = getLevelDefinition(1);
    useGameStore.getState().startLevel(1);
    expect(useGameStore.getState().currentScreen).toBe('level-play');

    const res = useGameStore.getState().completeLevel(lv1, 0);
    expect(res.starsEarned).toBe(3);
    expect(useGameStore.getState().highestUnlockedLevel).toBeGreaterThanOrEqual(2);
    expect(useGameStore.getState().levelCompletions[1]?.starsEarned).toBe(3);

    const savedRoom = useGameStore.getState().saveCompletedLevelAsFreeRoom(lv1);
    expect(savedRoom.objects.length).toBe(lv1.targets.length);
    expect(useGameStore.getState().currentScreen).toBe('room-editor');
  });

  it('supports multi-user Enter Name login, New Game reset, and Log Out session flow', async () => {
    await useGameStore.getState().loginWithPlayerName('TJ', 'mochi-cat');
    expect(useGameStore.getState().profile.displayName).toBe('TJ');
    expect(useGameStore.getState().activeSessionId).toBe('sess_tj');
    expect(useGameStore.getState().currentScreen).toBe('home');

    // Advance to Level 2 then test New Game resets cleanly to Level 1
    const lv1 = getLevelDefinition(1);
    useGameStore.getState().completeLevel(lv1, 0);
    expect(useGameStore.getState().highestUnlockedLevel).toBe(2);

    useGameStore.getState().startNewGame();
    expect(useGameStore.getState().highestUnlockedLevel).toBe(1);
    expect(useGameStore.getState().currentScreen).toBe('level-play');

    // Log out returns cleanly to Enter Name screen
    await useGameStore.getState().logoutPlayer();
    expect(useGameStore.getState().activeSessionId).toBeNull();
    expect(useGameStore.getState().currentScreen).toBe('player-login');
  });
});
