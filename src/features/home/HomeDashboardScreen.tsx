import React, { useMemo, useState } from 'react';
import {
  Award,
  BookHeart,
  BookOpen,
  FlaskConical,
  Lock,
  LogOut,
  Map,
  Paintbrush,
  Play,
  QrCode,
  RotateCcw,
  Settings,
  Sparkles,
  Star,
  Target,
  User,
} from 'lucide-react';
import { useGameStore } from '@/stores/useGameStore';
import { SticktopiaLogo } from '@/components/SticktopiaLogo';
import { IsometricRoomBackdrop } from '@/components/IsometricRoomBackdrop';
import { RoomViewport } from '@/components/RoomViewport';
import { StickerRenderer } from '@/components/StickerRenderer';
import { getDifficultyBadge, getLevelDefinition } from '@/engine/levels/levelEngine';
import { ROOM_THEMES_BY_ID } from '@/assets/themes/roomThemes';
import { isInstalledApp } from '@/utils/platform';
import type { ScreenId } from '@/types';

const CREATIVE_TILES: Array<{
  screen: ScreenId;
  title: string;
  emoji: string;
  icon: React.ReactNode;
  bg: string;
}> = [
  {
    screen: 'room-editor',
    title: 'Free Sandbox',
    emoji: '🏠',
    icon: <Sparkles className="h-5 w-5" />,
    bg: 'bg-[#EDE9FE]',
  },
  {
    screen: 'collections',
    title: 'Sticker Book',
    emoji: '📔',
    icon: <BookHeart className="h-5 w-5" />,
    bg: 'bg-[#FEF9C3]',
  },
  {
    screen: 'drawing-studio',
    title: 'Draw Stickers',
    emoji: '🎨',
    icon: <Paintbrush className="h-5 w-5" />,
    bg: 'bg-[#FCE7F3]',
  },
  {
    screen: 'fusion-lab',
    title: 'Fusion Lab',
    emoji: '🔮',
    icon: <FlaskConical className="h-5 w-5" />,
    bg: 'bg-[#F5D0FE]',
  },
  {
    screen: 'story-builder',
    title: 'Story Mode',
    emoji: '📖',
    icon: <BookOpen className="h-5 w-5" />,
    bg: 'bg-[#E0F2FE]',
  },
];

export const HomeDashboardScreen: React.FC = () => {
  const store = useGameStore();
  const [confirmNewGame, setConfirmNewGame] = useState(false);
  const installed = isInstalledApp();

  const nextLevelNum = store.highestUnlockedLevel;
  const currentLevel = useMemo(() => getLevelDefinition(nextLevelNum), [nextLevelNum]);
  const diffBadge = getDifficultyBadge(currentLevel.difficulty);
  const avatarSticker = store.getStickerById(store.profile.avatarStickerId);

  const quickLevels = useMemo(() => {
    const start = Math.max(1, nextLevelNum - 2);
    return Array.from({ length: 6 }, (_, i) => getLevelDefinition(start + i));
  }, [nextLevelNum]);

  const completedLevelsCount = Object.keys(store.levelCompletions).length;

  return (
    <div className="flex min-h-[100dvh] flex-col bg-sticktopia-pattern">
      {/* Clean Minimal Top Bar */}
      <header className="sticky top-0 z-20 flex items-center justify-between gap-2 border-b-[2.5px] border-[#5B425E] bg-[#FFFBF4]/95 px-4 py-3 backdrop-blur-sm sm:px-6">
        <SticktopiaLogo />

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-full border-2 border-[#5B425E] bg-[#FEF08A] px-3 py-1.5 text-sm font-extrabold text-[#3B2354] shadow-[0_2px_0_#5B425E]">
            <Star className="h-4 w-4 fill-[#FB923C] text-[#5B425E]" />
            <span>{store.profile.stars}</span>
          </div>

          {/* ONLY show QR/Download page link in regular browser — NEVER inside installed iOS or Android APK! */}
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
            onClick={() => store.setScreen('challenges')}
            className="kawaii-btn hidden h-10 items-center gap-1 bg-[#FFEDD5] px-3 text-xs font-extrabold sm:flex"
            title="Daily Challenges"
          >
            <Target className="h-4 w-4" /> Quests
          </button>

          <button
            type="button"
            onClick={() => store.setScreen('achievements')}
            className="kawaii-btn hidden h-10 w-10 items-center justify-center bg-[#FEF3C7] lg:flex"
            title="Achievements"
            aria-label="Achievements"
          >
            <Award className="h-5 w-5" />
          </button>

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
        {/* MAIN GAME MENU CARD: CONTINUE LEVELING, NEW GAME, SETTINGS, LOG OUT */}
        <section className="kawaii-card grid grid-cols-1 items-center gap-6 overflow-hidden bg-gradient-to-br from-white via-[#FAF5FF] to-[#FEF9C3]/60 p-5 md:grid-cols-[1.15fr_1fr] md:p-7">
          <div className="flex flex-col items-start gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border-2 border-[#5B425E] bg-white px-3 py-0.5 text-xs font-extrabold text-[#3B2354]">
                👋 Hi, {store.profile.displayName}!
              </span>
              <span className="rounded-full border-2 border-[#5B425E] bg-[#FEF08A] px-3 py-0.5 text-xs font-extrabold text-[#3B2354]">
                Level {currentLevel.levelNumber} {currentLevel.isProcedural ? '• Endless ∞' : ''}
              </span>
              <span
                style={{ backgroundColor: diffBadge.bg }}
                className="rounded-full border-2 border-[#5B425E] px-3 py-0.5 text-xs font-extrabold text-[#3B2354]"
              >
                {diffBadge.emoji} {diffBadge.label}
              </span>
            </div>

            <h1 className="font-display text-3xl font-bold leading-tight text-[#3B2354] sm:text-4xl">
              {currentLevel.title}
            </h1>
            <p className="text-sm font-bold text-[#7C5B82] sm:text-base">
              Place {currentLevel.targets.length} adorable stickers to complete this cozy room and
              unlock Level {currentLevel.levelNumber + 1}!
            </p>

            {/* Primary Menu Buttons: Continue / New Game / All Levels / Settings / Log Out */}
            <div className="mt-2 flex w-full flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => store.startLevel(currentLevel.levelNumber)}
                className="kawaii-btn flex items-center gap-2.5 bg-gradient-to-r from-[#C4B5FD] via-[#F9A8D4] to-[#FDE047] px-7 py-3.5 font-display text-xl font-bold text-[#3B2354]"
              >
                <Play className="h-6 w-6 fill-[#3B2354]" />
                {completedLevelsCount > 0
                  ? `Continue Level ${currentLevel.levelNumber}`
                  : `Play Level ${currentLevel.levelNumber}`}
              </button>

              <button
                type="button"
                onClick={() => setConfirmNewGame(true)}
                className="kawaii-btn flex items-center gap-1.5 bg-[#E0F2FE] px-4 py-3.5 text-sm font-extrabold text-[#3B2354]"
              >
                <RotateCcw className="h-4 w-4" /> New Game
              </button>

              <button
                type="button"
                onClick={() => store.setScreen('level-map')}
                className="kawaii-btn flex items-center gap-1.5 bg-white px-4 py-3.5 text-sm font-extrabold text-[#3B2354]"
              >
                <Map className="h-4 w-4" /> Levels
              </button>

              <button
                type="button"
                onClick={() => store.setScreen('settings')}
                className="kawaii-btn flex items-center gap-1.5 bg-[#EDE9FE] px-4 py-3.5 text-sm font-extrabold text-[#3B2354]"
              >
                <Settings className="h-4 w-4" /> Settings
              </button>

              <button
                type="button"
                onClick={() => store.logoutPlayer()}
                className="kawaii-btn flex items-center gap-1.5 bg-[#FCE7F3] px-4 py-3.5 text-sm font-extrabold text-[#9D174D]"
              >
                <LogOut className="h-4 w-4" /> Log Out / Exit
              </button>
            </div>
          </div>

          {/* Clean Isometric Preview of Current Level */}
          <div className="relative w-full">
            <RoomViewport
              onClick={() => store.startLevel(currentLevel.levelNumber)}
              className="w-full cursor-pointer rounded-3xl border-[3px] border-[#5B425E] bg-white shadow-[0_6px_0_rgba(91,66,94,0.18)] transition hover:scale-[1.01]"
            >
              <IsometricRoomBackdrop
                themeId={currentLevel.themeId}
                customization={currentLevel.customization}
              />
            </RoomViewport>
            <div className="pointer-events-none absolute bottom-2.5 right-2.5 rounded-full border-2 border-[#5B425E] bg-[#FEF08A] px-3.5 py-1 text-xs font-extrabold text-[#3B2354] shadow-sm">
              Tap to Play →
            </div>
          </div>
        </section>

        {/* SIMPLE LEVEL JOURNEY STRIP */}
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-[#3B2354]">
              🌟 Your Level Journey ({completedLevelsCount} Completed)
            </h2>
            <button
              type="button"
              onClick={() => store.setScreen('level-map')}
              className="text-xs font-extrabold text-[#9F7AEA] hover:underline"
            >
              See Endless Map →
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {quickLevels.map((lvl) => {
              const unlocked = lvl.levelNumber <= store.highestUnlockedLevel;
              const isCurrent = lvl.levelNumber === store.highestUnlockedLevel;
              const rec = store.levelCompletions[lvl.levelNumber];
              const theme = ROOM_THEMES_BY_ID[lvl.themeId];
              const badge = getDifficultyBadge(lvl.difficulty);

              return (
                <button
                  key={lvl.levelNumber}
                  type="button"
                  disabled={!unlocked}
                  onClick={() => store.startLevel(lvl.levelNumber)}
                  className={`kawaii-btn flex flex-col items-center gap-1.5 p-3 text-center ${
                    isCurrent
                      ? 'bg-[#FEF08A]'
                      : unlocked
                        ? 'bg-white'
                        : 'bg-white/60 opacity-65'
                  }`}
                >
                  <span className="text-2xl">
                    {unlocked ? theme?.iconEmoji : <Lock className="h-5 w-5 text-[#7C5B82]" />}
                  </span>
                  <div className="font-display text-sm font-bold text-[#3B2354]">
                    Level {lvl.levelNumber}
                  </div>
                  <span
                    style={{ backgroundColor: badge.bg }}
                    className="rounded-full px-2 py-0.5 text-[10px] font-extrabold text-[#3B2354]"
                  >
                    {lvl.isProcedural ? '∞ Endless' : badge.label}
                  </span>
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3].map((n) => (
                      <Star
                        key={n}
                        className={`h-3.5 w-3.5 ${
                          rec && n <= rec.starsEarned
                            ? 'fill-[#FDE047] text-[#5B425E]'
                            : 'fill-[#E2E8F0] text-[#94A3B8]'
                        }`}
                      />
                    ))}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* TIDY CREATIVE FREE PLAY STUDIO STRIP */}
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-[#3B2354]">
              🎨 Creative Studio & Free Play
            </h2>
            <button
              type="button"
              onClick={() => store.setScreen('my-rooms')}
              className="text-xs font-extrabold text-[#9F7AEA] hover:underline"
            >
              My Saved Rooms ({store.rooms.length}) →
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {CREATIVE_TILES.map((tile) => (
              <button
                key={tile.screen}
                type="button"
                onClick={() => store.setScreen(tile.screen)}
                className={`kawaii-btn flex flex-col items-center gap-2 ${tile.bg} p-3.5 text-center text-[#3B2354]`}
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl border-2 border-[#5B425E] bg-white shadow-sm">
                  {tile.icon}
                </div>
                <span className="font-display text-sm font-bold">{tile.title}</span>
              </button>
            ))}
          </div>
        </section>
      </main>

      {/* NEW GAME CONFIRMATION MODAL */}
      {confirmNewGame && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#3B2354]/45 p-4 backdrop-blur-sm">
          <div className="kawaii-card flex w-full max-w-sm flex-col items-center gap-4 bg-[#FFFBF4] p-6 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-[#5B425E] bg-[#FEF08A]">
              <RotateCcw className="h-7 w-7 text-[#3B2354]" />
            </div>
            <h2 className="font-display text-2xl font-bold text-[#3B2354]">Start New Game?</h2>
            <p className="text-xs font-bold leading-relaxed text-[#7C5B82]">
              This will restart <strong>{store.profile.displayName}</strong>’s level journey from{' '}
              <strong>Level 1</strong>. Your unlocked stickers and custom drawings stay safe!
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
