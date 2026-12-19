import React, { useMemo, useState } from 'react';
import { ArrowLeft, ChevronRight, Lock, Play, Star } from 'lucide-react';
import { useGameStore } from '@/stores/useGameStore';
import {
  getDifficultyBadge,
  getLevelDefinition,
  getWorldCategoryBadge,
} from '@/engine/levels/levelEngine';
import type { WorldCategory } from '@/types';
import { IsometricRoomBackdrop } from '@/components/IsometricRoomBackdrop';
import { RoomViewport } from '@/components/RoomViewport';
import { StickerRenderer } from '@/components/StickerRenderer';
import { stickerFrameStyle } from '@/engine/room/roomSpace';

export const LevelMapScreen: React.FC = () => {
  const store = useGameStore();
  // Always display at least 15 levels, plus 6 ahead of the player's current unlocked endless level!
  const [visibleCount, setVisibleCount] = useState(() =>
    Math.max(18, store.highestUnlockedLevel + 6)
  );
  const [categoryFilter, setCategoryFilter] = useState<WorldCategory | 'all'>('all');

  const levels = useMemo(
    () => Array.from({ length: visibleCount }, (_, idx) => getLevelDefinition(idx + 1)),
    [visibleCount]
  );

  const filteredLevels = useMemo(
    () =>
      categoryFilter === 'all'
        ? levels
        : levels.filter((l) => (l.worldCategory ?? 'house') === categoryFilter),
    [categoryFilter, levels]
  );

  const totalStarsEarned = Object.values(store.levelCompletions).reduce(
    (sum, rec) => sum + rec.starsEarned,
    0
  );

  return (
    <div className="room-studio flex min-h-[100dvh] flex-col">
      <header className="sticky top-0 z-20 flex items-center justify-between border-b-[2.5px] border-[#533C56] bg-[#FFFDF7]/95 px-4 py-3 backdrop-blur-sm">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => store.setScreen('home')}
            className="kawaii-btn flex h-10 items-center gap-1.5 bg-[#FEF08A] px-3 text-sm font-extrabold"
          >
            <ArrowLeft className="h-4 w-4" /> Home
          </button>
          <div>
            <h1 className="font-display text-2xl font-bold text-[#3B2354]">🗺️ Decoration Worlds</h1>
            <p className="text-xs font-bold text-[#7C5B82]">
              Houses • Playgrounds • Shops • Cities • Endless Isometric Levels ∞
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1 rounded-full border-2 border-[#533C56] bg-[#FEF08A] px-3 py-1 text-xs font-extrabold">
            <Star className="h-4 w-4 fill-[#FB923C] text-[#533C56]" /> {totalStarsEarned} Stars
          </span>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-5 p-4 sm:p-6">
        {/* World Category Filter Chips */}
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'all', label: 'All Worlds', emoji: '✨', bg: '#FFFDF7' },
              { id: 'house', ...getWorldCategoryBadge('house') },
              { id: 'playground', ...getWorldCategoryBadge('playground') },
              { id: 'shop', ...getWorldCategoryBadge('shop') },
              { id: 'city', ...getWorldCategoryBadge('city') },
              { id: 'outdoor', ...getWorldCategoryBadge('outdoor') },
              { id: 'fantasy', ...getWorldCategoryBadge('fantasy') },
            ] as const
          ).map((chip) => {
            const active = categoryFilter === chip.id;
            return (
              <button
                key={chip.id}
                type="button"
                onClick={() => setCategoryFilter(chip.id)}
                style={active ? { backgroundColor: chip.bg } : undefined}
                className={`kawaii-btn px-3 py-1.5 text-xs font-extrabold text-[#3B2354] ${
                  active ? 'ring-2 ring-[#533C56]' : 'bg-white/85'
                }`}
              >
                {chip.emoji} {chip.label}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredLevels.map((lvl) => {
            const unlocked = lvl.levelNumber <= store.highestUnlockedLevel;
            const isCurrent = lvl.levelNumber === store.highestUnlockedLevel;
            const rec = store.levelCompletions[lvl.levelNumber];
            const inProg = store.levelProgress[lvl.levelNumber];
            const inProgSet = inProg ? new Set(inProg.placedIds) : null;
            const wBadge = getWorldCategoryBadge(lvl.worldCategory);
            const badge = getDifficultyBadge(lvl.difficulty);

            return (
              <button
                key={lvl.levelNumber}
                type="button"
                disabled={!unlocked}
                onClick={() => store.startLevel(lvl.levelNumber)}
                className={`kawaii-btn relative flex flex-col items-start gap-2.5 overflow-hidden p-3.5 text-left ${
                  isCurrent
                    ? 'bg-gradient-to-br from-[#FFFDF7] via-[#FCE7F3]/50 to-[#FEF9C3]/80'
                    : unlocked
                      ? 'bg-[#FFFDF7]'
                      : 'bg-white/70 opacity-75'
                }`}
              >
                <div className="flex w-full items-center justify-between">
                  <span className="flex items-center gap-1.5 font-display text-base font-bold text-[#3B2354]">
                    <span className="flex h-7 w-7 items-center justify-center rounded-xl border-2 border-[#533C56] bg-[#FEF08A] text-xs">
                      {lvl.levelNumber}
                    </span>
                    <span>{wBadge.emoji}</span>
                    <span className="truncate max-w-[140px]">{lvl.title}</span>
                  </span>
                  <span
                    style={{ backgroundColor: wBadge.bg }}
                    className="shrink-0 rounded-full border border-[#533C56] px-2 py-0.5 text-[10px] font-extrabold text-[#3B2354]"
                  >
                    {wBadge.label} • {lvl.isProcedural ? '∞' : badge.label}
                  </span>
                </div>

                {/* Live Isometric Diorama Preview — shows the level's unique room (& its completed stickers!) */}
                <div className="relative w-full overflow-hidden rounded-2xl border-2 border-[#E7C9A9] bg-[#FFF8EC]">
                  <RoomViewport className={`w-full ${!unlocked ? 'grayscale-[35%] opacity-80' : ''}`}>
                    <IsometricRoomBackdrop
                      themeId={lvl.themeId}
                      customization={lvl.customization}
                      transparentBackdrop={true}
                    />
                    {(inProgSet
                      ? lvl.targets
                          .filter((t) => inProgSet.has(t.targetId))
                          .map((t) => ({
                            targetId: t.targetId,
                            stickerId: t.stickerId,
                            x: t.x,
                            y: t.y,
                            width: t.width,
                            height: t.height,
                            rotation: t.rotation,
                            scaleX: t.scaleX,
                            surface:
                              t.zone === 'left-wall' || t.zone === 'right-wall'
                                ? t.zone
                                : ('floor' as const),
                            zIndex: t.zIndex,
                          }))
                      : rec
                        ? (rec.placedDecorations ?? lvl.targets.map((t) => ({
                            targetId: t.targetId,
                            stickerId: t.stickerId,
                            x: t.x,
                            y: t.y,
                            width: t.width,
                            height: t.height,
                            rotation: t.rotation,
                            scaleX: t.scaleX,
                            surface:
                              t.zone === 'left-wall' || t.zone === 'right-wall'
                                ? t.zone
                                : ('floor' as const),
                            zIndex: t.zIndex,
                          })))
                        : []
                    ).map((item) => {
                        const def = store.getStickerById(item.stickerId);
                        if (!def) return null;
                        const isWall =
                          item.surface === 'left-wall' || item.surface === 'right-wall';
                        const frame = stickerFrameStyle({
                          x: item.x,
                          y: item.y,
                          width: item.width,
                          height: item.height,
                          rotation: item.rotation,
                          surface: item.surface,
                        });
                        return (
                          <div
                            key={item.targetId}
                            style={{ ...frame, zIndex: item.zIndex + 10 }}
                            className="pointer-events-none absolute"
                          >
                            <div
                              className="h-full w-full"
                              style={{ transform: `scaleX(${item.scaleX})` }}
                            >
                              <StickerRenderer
                                sticker={def}
                                animation="none"
                                livingEnabled={false}
                                dieCut={true}
                                flatOnWall={isWall}
                              />
                            </div>
                          </div>
                        );
                      })}
                  </RoomViewport>

                  {inProg && unlocked && (
                    <div className="pointer-events-none absolute right-2 top-2 rounded-full border-2 border-[#533C56] bg-[#FEF08A] px-2.5 py-0.5 text-[10px] font-extrabold text-[#3B2354] shadow-sm">
                      ⏸️ {inProg.placedIds.length}/{lvl.targets.length} •{' '}
                      {Math.floor(inProg.secondsLeft / 60)}:
                      {(inProg.secondsLeft % 60).toString().padStart(2, '0')}
                    </div>
                  )}

                  {!unlocked && (
                    <div className="absolute inset-0 flex items-center justify-center bg-[#3B2354]/15">
                      <div className="flex items-center gap-1 rounded-full border-2 border-[#533C56] bg-[#FFFDF7] px-3 py-1 text-xs font-extrabold text-[#533C56] shadow-sm">
                        <Lock className="h-3.5 w-3.5" /> Locked
                      </div>
                    </div>
                  )}
                </div>

                <div className="mt-auto flex w-full items-center justify-between pt-0.5">
                  <div className="flex flex-col">
                    <span className="text-[11px] font-bold text-[#7C5B82]">
                      {lvl.targets.length} stickers • ⏱️ {Math.floor(lvl.timeLimitSeconds / 60)}:
                      {(lvl.timeLimitSeconds % 60).toString().padStart(2, '0')} • +{lvl.rewardStars} ⭐
                    </span>
                    {unlocked && (
                      <div className="mt-0.5 flex items-center gap-0.5">
                        {[1, 2, 3].map((n) => (
                          <Star
                            key={n}
                            className={`h-3.5 w-3.5 ${
                              rec && n <= rec.starsEarned
                                ? 'fill-[#FDE047] text-[#533C56]'
                                : 'fill-[#E2E8F0] text-[#94A3B8]'
                            }`}
                          />
                        ))}
                      </div>
                    )}
                  </div>

                  {unlocked ? (
                    <span className="flex items-center gap-1 rounded-full border-2 border-[#533C56] bg-[#6EE7B7] px-3 py-1 text-xs font-extrabold text-[#3B2354]">
                      <Play className="h-3 w-3 fill-[#3B2354]" /> {rec ? 'Replay' : 'Play'}
                    </span>
                  ) : (
                    <span className="text-[11px] font-extrabold text-[#7C5B82]">
                      Clear Lv.{lvl.levelNumber - 1}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Endless Infinite Scroll Expander */}
        <div className="flex justify-center pb-6">
          <button
            type="button"
            onClick={() => setVisibleCount((c) => c + 9)}
            className="kawaii-btn flex items-center gap-1.5 bg-[#DDD6FE] px-6 py-2.5 text-sm font-extrabold text-[#3B2354]"
          >
            Explore More Endless Rooms <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </main>
    </div>
  );
};
