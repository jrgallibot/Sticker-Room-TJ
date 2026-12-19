import { describe, expect, it } from 'vitest';
import { useGameStore } from '@/stores/useGameStore';

describe('TJ Sticktopia Game Store Core Gameplay Loop', () => {
  it('creates rooms, places stickers, supports undo/redo, copy/paste, lock, group, and fusion', () => {
    const store = useGameStore.getState();

    // 1. Create a fresh empty room
    const room = store.createRoom('Test Candy Loft', 'candy-world', true);
    expect(useGameStore.getState().activeRoomId).toBe(room.id);
    expect(useGameStore.getState().getActiveRoom().objects).toHaveLength(0);

    // 2. Place two stickers
    const objA = useGameStore.getState().addStickerToRoom('mochi-cat', 300, 400);
    const objB = useGameStore.getState().addStickerToRoom('berry-cupcake', 520, 440);
    expect(objA).not.toBeNull();
    expect(objB).not.toBeNull();
    expect(useGameStore.getState().getActiveRoom().objects).toHaveLength(2);

    // 3. Undo removes the second sticker, Redo brings it back
    useGameStore.getState().undo();
    expect(useGameStore.getState().getActiveRoom().objects).toHaveLength(1);
    useGameStore.getState().redo();
    expect(useGameStore.getState().getActiveRoom().objects).toHaveLength(2);

    // 4. Multi-select & group
    useGameStore.getState().selectObject(objA!.id, false);
    useGameStore.getState().selectObject(objB!.id, true);
    useGameStore.getState().groupSelectedObjects();
    const grouped = useGameStore.getState().getActiveRoom().objects;
    expect(grouped[0].groupId).toBeTruthy();
    expect(grouped[0].groupId).toBe(grouped[1].groupId);

    // 5. Copy & Paste increases object count
    useGameStore.getState().copySelectedObjects();
    useGameStore.getState().pasteClipboard();
    expect(useGameStore.getState().getActiveRoom().objects).toHaveLength(4);

    // 6. Lock prevents deletion
    useGameStore.getState().selectObject(objA!.id, false);
    useGameStore.getState().toggleLockObject(objA!.id);
    useGameStore.getState().deleteObjectById(objA!.id);
    expect(useGameStore.getState().getActiveRoom().objects.some((o) => o.id === objA!.id)).toBe(true);

    // 7. Fusion Lab discovers Space Cat and unlocks it
    const starsBefore = useGameStore.getState().profile.stars;
    const outcome = useGameStore.getState().performFusion('mochi-cat', 'retro-rocket');
    expect(outcome.matched).toBe(true);
    expect(outcome.resultStickerId).toBe('fusion-space-cat');
    expect(useGameStore.getState().unlockedStickerIds).toContain('fusion-space-cat');
    expect(useGameStore.getState().profile.stars).toBeGreaterThan(starsBefore);
  });
});
