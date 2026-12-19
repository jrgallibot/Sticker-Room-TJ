import React, { useMemo, useState } from 'react';
import {
  Lock,
  LogOut,
  Map,
  Play,
  QrCode,
  RotateCcw,
  Settings,
  Star,
  User,
} from 'lucide-react';
import { useGameStore } from '@/stores/useGameStore';
import { SticktopiaLogo } from '@/components/SticktopiaLogo';
import { IsometricRoomBackdrop } from '@/components/IsometricRoomBackdrop';
import { RoomViewport } from '@/components/RoomViewport';
import { StickerRenderer } from '@/components/StickerRenderer';
import {
  getDifficultyBadge,
  getLevelDefinition,
  getWorldCategoryBadge,
} from '@/engine/levels/levelEngine';
import { stickerFrameStyle } from '@/engine/room/roomSpace';
import { isInstalledApp } from '@/utils/platform';

export const HomeDashboardScreen: React.FC = () => {
  const store = useGameStore();
  const [confirmNewGame, setConfirmNewGame] = useState(false);
  const installed = isInstalledApp();

  // If player has an in-progress level (e.g. accidentally exited), surface it right on the Home hero card!
  const activeSavedProgress = useMemo(() => {
    const entries = Object.values(store.levelProgress).filter(
      (p) => p.secondsLeft > 0 && p.levelNumber <= store.highestUnlockedLevel
    );
    if (entries.length === 0) return null;
    entries.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
    return entries[0];
  }, [store.levelProgress, store.highestUnlockedLevel]);

  const nextLevelNum = activeSavedProgress?.levelNumber ?? store.highestUnlockedLevel;
  const currentLevel = useMemo(() => getLevelDefinition(nextLevelNum), [nextLevelNum]);
  const currentSavedProgress = store.levelProgress[currentLevel.levelNumber];
  const savedPlacedTargets = useMemo(() => {
    if (!currentSavedProgress) return [];
    const setIds = new Set(currentSavedProgress.placedIds);
    return currentLevel.targets
      .filter((t) => setIds.has(t.targetId))
      .sort((a, b) => a.zIndex - b.zIndex);
  }, [currentLevel.targets, currentSavedProgress]);
  const diffBadge = getDifficultyBadge(currentLevel.difficulty);
  const worldBadge = getWorldCategoryBadge(currentLevel.worldCategory);
  const avatarSticker = store.getStickerById(store.profile.avatarStickerId);

  const quickLevels = useMemo(() => {
    const start = Math.max(1, nextLevelNum - 2);
    return Array.from({ length: 6 }, (_, i) => getLevelDefinition(start + i));
  }, [nextLevelNum]);

  const completedLevelsCount = Object.keys(store.levelCompletions).length;

  return (
    <div className="room-studio flex min-h-[100dvh] flex-col">
      {/* Clean Focused Leveling Game Header */}
      <header className="sticky top-0 z-20 flex items-center justify-between gap-2 border-b-[2.5px] border-[#533C56] bg-[#FFFDF7]/95 px-4 py-3 backdrop-blur-sm sm:px-6">
        <SticktopiaLogo />

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-full border-2 border-[#533C56] bg-[#FEF08A] px-3 py-1.5 text-sm font-extrabold text-[#3B2354] shadow-[0_2px_0_#533C56]">
            <Star className="h-4 w-4 fill-[#FB923C] text-[#533C56]" />
            <span>{store.profile.stars}</span>
          </div>

          {!installed && (
            <button
              type="button"
              onClick={() => store.setScreen('front-page')}
              className="kawaii-btn flex h-10 items-center gap-1 bg-[#BBF7D0] px-3 text-xs font-extrabold text-[#3B2354]"
              title="Scan QR Code / Download Android APK & iOS Safari"
            >
              <QrCode className="h-4 w-4" />
              <span className="hidden md:inline">QR / App</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => store.setScreen('profile')}
            className="kawaii-btn flex h-10 items-center gap-1.5 bg-white px-2.5 text-xs font-extrabold"
            title="Player Profile"
          >
            {avatarSticker ? (
              <div className="h-6 w-6">
                <StickerRenderer sticker={avatarSticker} livingEnabled={false} dieCut={false} />
              </div>
            ) : (
              <User className="h-4 w-4" />
            )}
            <span className="max-w-[90px] truncate">{store.profile.displayName}</span>
          </button>

          <button
            type="button"
            onClick={() => store.setScreen('settings')}
            className="kawaii-btn flex h-10 w-10 items-center justify-center bg-[#EDE9FE] text-[#3B2354]"
            aria-label="Settings"
            title="Settings"
          >
            <Settings className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={() => store.logoutPlayer()}
            className="kawaii-btn flex h-10 items-center gap-1 bg-[#FCE7F3] px-3 text-xs font-extrabold text-[#9D174D]"
            title="Log Out / Switch Player"
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">Log Out</span>
          </button>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 p-4 sm:p-6">
        {/* MAIN LEVELING GAME HERO CARD */}
        <section className="kawaii-card grid grid-cols-1 items-center gap-6 overflow-hidden bg-gradient-to-br from-[#FFFDF7] via-[#FFF8EC] to-[#FEF3C7]/70 p-5 md:grid-cols-[1.1fr_1.05fr] md:p-7">
          <div className="flex flex-col items-start gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border-2 border-[#533C56] bg-white px-3 py-0.5 text-xs font-extrabold text-[#3B2354]">
                👋 Hi, {store.profile.displayName}!
              </span>
              <span className="rounded-full border-2 border-[#533C56] bg-[#FEF08A] px-3 py-0.5 text-xs font-extrabold text-[#3B2354]">
                Level {currentLevel.levelNumber} {currentLevel.isProcedural ? '• Endless ∞' : ''}
              </span>
              <span
                style={{ backgroundColor: worldBadge.bg }}
                className="rounded-full border-2 border-[#533C56] px-3 py-0.5 text-xs font-extrabold text-[#3B2354]"
              >
                {worldBadge.emoji} {worldBadge.label}
              </span>
              <span
                style={{ backgroundColor: diffBadge.bg }}
                className="rounded-full border-2 border-[#533C56] px-2.5 py-0.5 text-xs font-extrabold text-[#3B2354]"
              >
                {diffBadge.emoji} {diffBadge.label}
              </span>
            </div>

            <h1 className="font-display text-3xl font-bold leading-tight text-[#3B2354] sm:text-4xl">
              {currentLevel.title}
            </h1>
            <p className="text-sm font-bold text-[#7C5B82] sm:text-base">
              {currentSavedProgress ? (
                <>
                  Progress saved! You have{' '}
                  <strong>
                    {savedPlacedTargets.length} / {currentLevel.targets.length} stickers
                  </strong>{' '}
                  placed with{' '}
                  <strong>
                    {Math.floor(currentSavedProgress.secondsLeft / 60)}:
                    {(currentSavedProgress.secondsLeft % 60).toString().padStart(2, '0')}
                  </strong>{' '}
                  left on the paused timer.
                </>
              ) : (
                <>
                  Place all <strong>{currentLevel.targets.length} stickers</strong> before the{' '}
                  <strong>
                    {Math.floor(currentLevel.timeLimitSeconds / 60)}:
                    {(currentLevel.timeLimitSeconds % 60).toString().padStart(2, '0')}
                  </strong>{' '}
                  timer runs out to unlock Level {currentLevel.levelNumber + 1}!
                </>
              )}
            </p>

            {/* Focused Pure Leveling Game Actions */}
            <div className="mt-2 flex w-full flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => store.startLevel(currentLevel.levelNumber)}
                className="kawaii-btn flex items-center gap-2.5 bg-gradient-to-r from-[#FDBA74] via-[#F9A8D4] to-[#FDE047] px-7 py-3.5 font-display text-xl font-bold text-[#3B2354]"
              >
                <Play className="h-6 w-6 fill-[#3B2354]" />
                {currentSavedProgress
                  ? `Resume Level ${currentLevel.levelNumber}`
                  : completedLevelsCount > 0
                    ? `Continue Level ${currentLevel.levelNumber}`
                    : `Play Level ${currentLevel.levelNumber}`}
              </button>

              <button
                type="button"
                onClick={() => store.setScreen('level-map')}
                className="kawaii-btn flex items-center gap-1.5 bg-white px-4 py-3.5 text-sm font-extrabold text-[#3B2354]"
              >
                <Map className="h-4 w-4" /> All Worlds
              </button>

              <button
                type="button"
                onClick={() => setConfirmNewGame(true)}
                className="kawaii-btn flex items-center gap-1.5 bg-[#E0F2FE] px-4 py-3.5 text-sm font-extrabold text-[#3B2354]"
              >
                <RotateCcw className="h-4 w-4" /> New Game
              </button>
            </div>
          </div>

          {/* Large Clean Isometric Preview of Current Level World */}
          <div className="relative w-full">
            <RoomViewport
              onClick={() => store.startLevel(currentLevel.levelNumber)}
              className="w-full cursor-pointer rounded-3xl border-[3px] border-[#533C56] bg-[#FFF8EC] shadow-[0_6px_0_rgba(83,60,86,0.18)] transition hover:scale-[1.01]"
            >
              <IsometricRoomBackdrop
                themeId={currentLevel.themeId}
                customization={currentLevel.customization}
                transparentBackdrop={true}
              />
              {savedPlacedTargets.map((item) => {
                const def = store.getStickerById(item.stickerId);
                if (!def) return null;
                const isWall = item.zone === 'left-wall' || item.zone === 'right-wall';
                const frame = stickerFrameStyle({
                  x: item.x,
                  y: item.y,
                  width: item.width,
                  height: item.height,
                  rotation: item.rotation,
                  zone: item.zone,
                });
                return (
                  <div
                    key={item.targetId}
                    style={{ ...frame, zIndex: item.zIndex + 10 }}
                    className="pointer-events-none absolute"
                  >
                    <div className="h-full w-full" style={{ transform: `scaleX(${item.scaleX})` }}>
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
            <div className="pointer-events-none absolute bottom-2.5 right-2.5 rounded-full border-2 border-[#533C56] bg-[#FEF08A] px-3.5 py-1 text-xs font-extrabold text-[#3B2354] shadow-sm">
              {currentSavedProgress ? 'Tap to Resume →' : 'Tap to Decorate →'}
            </div>
          </div>
        </section>

        {/* MULTI-WORLD LEVEL JOURNEY GALLERY (Houses, Playgrounds, Shops, Cities!) */}
        <section>
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="font-display text-xl font-bold text-[#3B2354]">
                🌟 Your World Journey ({completedLevelsCount} Completed)
              </h2>
              <p className="text-xs font-bold text-[#7C5B82]">
                Houses • Playgrounds • Shops • Cities • Endless Worlds
              </p>
            </div>
            <button
              type="button"
              onClick={() => store.setScreen('level-map')}
              className="kawaii-btn bg-[#FFFDF7] px-3.5 py-1.5 text-xs font-extrabold text-[#533C56]"
            >
              Full World Map →
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {quickLevels.map((lvl) => {
              const unlocked = lvl.levelNumber <= store.highestUnlockedLevel;
              const isCurrent = lvl.levelNumber === store.highestUnlockedLevel;
              const rec = store.levelCompletions[lvl.levelNumber];
              const wBadge = getWorldCategoryBadge(lvl.worldCategory);

              return (
                <button
                  key={lvl.levelNumber}
                  type="button"
                  disabled={!unlocked}
                  onClick={() => store.startLevel(lvl.levelNumber)}
                  className={`kawaii-btn flex flex-col items-start gap-2 overflow-hidden p-3 text-left ${
                    isCurrent
                      ? 'bg-gradient-to-br from-[#FFFDF7] via-[#FCE7F3]/50 to-[#FEF9C3]/80'
                      : unlocked
                        ? 'bg-[#FFFDF7]'
                        : 'bg-white/70 opacity-75'
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-1">
                    <span className="flex items-center gap-1.5 font-display text-sm font-bold text-[#3B2354]">
                      <span className="flex h-6 w-6 items-center justify-center rounded-lg border-2 border-[#533C56] bg-[#FEF08A] text-xs">
                        {lvl.levelNumber}
                      </span>
                      <span className="max-w-[140px] truncate">{lvl.title}</span>
                    </span>
                    <span
                      style={{ backgroundColor: wBadge.bg }}
                      className="shrink-0 rounded-full border border-[#533C56] px-2 py-0.5 text-[10px] font-extrabold text-[#3B2354]"
                    >
                      {wBadge.emoji} {wBadge.label}
                    </span>
                  </div>

                  {/* Live Miniature Isometric Diorama */}
                  <div className="relative w-full overflow-hidden rounded-xl border-2 border-[#E7C9A9] bg-[#FFF8EC]">
                    <RoomViewport className={`w-full ${!unlocked ? 'grayscale-[35%] opacity-80' : ''}`}>
                      <IsometricRoomBackdrop
                        themeId={lvl.themeId}
                        customization={lvl.customization}
                        transparentBackdrop={true}
                      />
                      {rec &&
                        (rec.placedDecorations ?? lvl.targets.map((t) => ({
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
                        }))).map((item) => {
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

                    {!unlocked && (
                      <div className="absolute inset-0 flex items-center justify-center bg-[#3B2354]/15">
                        <span className="flex items-center gap-1 rounded-full border-2 border-[#533C56] bg-[#FFFDF7] px-2.5 py-0.5 text-[11px] font-extrabold text-[#533C56]">
                          <Lock className="h-3 w-3" /> Level {lvl.levelNumber}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex w-full items-center justify-between">
                    <span className="text-[11px] font-bold text-[#7C5B82]">
                      {lvl.targets.length} decorations
                    </span>
                    <div className="flex items-center gap-0.5">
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
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </main>

      {/* NEW GAME CONFIRMATION MODAL */}
      {confirmNewGame && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#3B2354]/45 p-4 backdrop-blur-sm">
          <div className="kawaii-card flex w-full max-w-sm flex-col items-center gap-4 bg-[#FFFDF7] p-6 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-[#533C56] bg-[#FEF08A]">
              <RotateCcw className="h-7 w-7 text-[#3B2354]" />
            </div>
            <h2 className="font-display text-2xl font-bold text-[#3B2354]">Start New Game?</h2>
            <p className="text-xs font-bold leading-relaxed text-[#7C5B82]">
              This will restart <strong>{store.profile.displayName}</strong>’s level journey from{' '}
              <strong>Level 1</strong> so you can decorate every house, playground, shop, and city
              fresh!
            </p>
            <div className="flex w-full gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmNewGame(false)}
                className="kawaii-btn flex-1 bg-white py-2.5 text-xs font-extrabold text-[#3B2354]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmNewGame(false);
                  store.startNewGame();
                }}
                className="kawaii-btn flex-1 bg-[#6EE7B7] py-2.5 text-xs font-extrabold text-[#3B2354]"
              >
                Yes, Start Level 1!
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
