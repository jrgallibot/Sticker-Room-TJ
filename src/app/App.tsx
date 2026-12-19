import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useGameStore } from '@/stores/useGameStore';
import { soundService } from '@/services/soundService';
import { MobileInstallBanner } from '@/components/MobileInstallBanner';
import { SplashScreen, OnboardingScreen } from '@/features/home/SplashAndOnboarding';
import { FrontPageInstallScreen } from '@/features/home/FrontPageInstallScreen';
import { PlayerLoginScreen } from '@/features/home/PlayerLoginScreen';
import { HomeDashboardScreen } from '@/features/home/HomeDashboardScreen';
import { LevelPlayScreen } from '@/features/level-play/LevelPlayScreen';
import { LevelMapScreen } from '@/features/level-play/LevelMapScreen';
import {
  MyRoomsScreen,
  RoomCreationScreen,
  ThemeSelectionScreen,
} from '@/features/home/MyRoomsAndCreateScreens';
import { RoomEditorScreen } from '@/features/room-editor/RoomEditorScreen';
import {
  StickerCollectionsScreen,
  StickerLibraryScreen,
} from '@/features/sticker-library/StickerLibraryAndAlbumScreens';
import { DrawingStudioScreen } from '@/features/drawing-studio/DrawingStudioScreen';
import { FusionLabScreen } from '@/features/fusion-lab/FusionLabScreen';
import { StoryBuilderScreen } from '@/features/story-builder/StoryBuilderScreen';
import {
  AchievementsScreen,
  DailyChallengesScreen,
} from '@/features/challenges/ChallengesAndAchievementsScreens';
import {
  PlayerProfileScreen,
  SaveAndExportScreen,
  SettingsScreen,
} from '@/features/home/ProfileSettingsExportScreens';

export const App: React.FC = () => {
  const hydrate = useGameStore((s) => s.hydrate);
  const currentScreen = useGameStore((s) => s.currentScreen);
  const reducedMotion = useGameStore((s) => s.settings.reducedMotion);
  const highContrastText = useGameStore((s) => s.settings.highContrastText);
  const toast = useGameStore((s) => s.toast);
  const clearToast = useGameStore((s) => s.clearToast);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  // Confirm offline Service Worker readiness once inside the installed Home Screen app
  useEffect(() => {
    if (!('serviceWorker' in navigator) || !import.meta.env.PROD) return;
    navigator.serviceWorker.ready
      .then((reg) => {
        if (reg.active && !sessionStorage.getItem('offline_toast_shown')) {
          sessionStorage.setItem('offline_toast_shown', '1');
          useGameStore.getState().showToast('✓ Saved for 100% Offline Play!', 'success');
        }
      })
      .catch(() => {});
  }, []);

  // Unlock Web Audio & begin cozy music box BGM on the player's very first interaction
  useEffect(() => {
    const startAudio = () => {
      soundService.unlockAndStartMusic();
      window.removeEventListener('pointerdown', startAudio);
      window.removeEventListener('keydown', startAudio);
    };
    window.addEventListener('pointerdown', startAudio, { passive: true });
    window.addEventListener('keydown', startAudio, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', startAudio);
      window.removeEventListener('keydown', startAudio);
    };
  }, []);

  const renderScreen = () => {
    switch (currentScreen) {
      case 'front-page':
        return <FrontPageInstallScreen />;
      case 'splash':
        return <SplashScreen />;
      case 'player-login':
        return <PlayerLoginScreen />;
      case 'onboarding':
        return <OnboardingScreen />;
      case 'home':
        return <HomeDashboardScreen />;
      case 'level-play':
        return <LevelPlayScreen />;
      case 'level-map':
        return <LevelMapScreen />;
      case 'my-rooms':
        return <MyRoomsScreen />;
      case 'room-create':
        return <RoomCreationScreen />;
      case 'room-editor':
        return <RoomEditorScreen />;
      case 'sticker-library':
        return <StickerLibraryScreen />;
      case 'drawing-studio':
        return <DrawingStudioScreen />;
      case 'fusion-lab':
        return <FusionLabScreen />;
      case 'collections':
        return <StickerCollectionsScreen />;
      case 'challenges':
        return <DailyChallengesScreen />;
      case 'story-builder':
        return <StoryBuilderScreen />;
      case 'themes':
        return <ThemeSelectionScreen />;
      case 'achievements':
        return <AchievementsScreen />;
      case 'profile':
        return <PlayerProfileScreen />;
      case 'settings':
        return <SettingsScreen />;
      case 'save-export':
        return <SaveAndExportScreen />;
      default:
        return <HomeDashboardScreen />;
    }
  };

  return (
    <div
      className={`min-h-[100dvh] w-full ${reducedMotion ? 'reduced-motion' : ''} ${
        highContrastText ? 'high-contrast' : ''
      }`}
    >
      {renderScreen()}

      {/* Smart iOS Safari & Android Mobile Install Banner */}
      <MobileInstallBanner />

      {/* Global Kawaii Toast Banner */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ y: -24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -24, opacity: 0 }}
            onClick={clearToast}
            role="status"
            className={`fixed left-1/2 top-4 z-50 -translate-x-1/2 cursor-pointer rounded-full border-[2.5px] border-[#5B425E] px-5 py-2 text-xs font-extrabold text-[#3B2354] shadow-[0_5px_0_#5B425E] sm:text-sm ${
              toast.tone === 'magic'
                ? 'bg-gradient-to-r from-[#DDD6FE] via-[#FBCFE8] to-[#FEF08A]'
                : toast.tone === 'success'
                  ? 'bg-[#6EE7B7]'
                  : 'bg-white'
            }`}
          >
            {toast.text}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default App;
