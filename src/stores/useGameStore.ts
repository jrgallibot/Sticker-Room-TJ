import { create } from 'zustand';
import type {
  ChallengeItem,
  ChallengeProgress,
  FusionDiscovery,
  LevelCompletionRecord,
  LevelInProgressRecord,
  LivingAnimationType,
  PlacedLevelDecoration,
  PlayerProfile,
  PlayerSettings,
  RoomCustomization,
  RoomData,
  RoomLevelDefinition,
  RoomObject,
  RoomThemeId,
  ScreenId,
  StickerCategory,
  StickerDefinition,
  StoryBook,
} from '@/types';
import {
  BUILTIN_STICKERS,
  BUILTIN_STICKERS_BY_ID,
  STARTER_STICKER_IDS,
} from '@/assets/stickers';
import { FUSION_STICKERS } from '@/assets/stickers/fusionStickers';
import { ROOM_THEMES_BY_ID } from '@/assets/themes/roomThemes';
import {
  createHistoryState,
  pushHistory,
  redoHistory,
  undoHistory,
  type HistoryState,
} from '@/engine/history/historyManager';
import { evaluateFusion, type FusionOutcome } from '@/engine/fusion/fusionEngine';
import { clampStickerToSurface, placeOnSurface } from '@/engine/room/roomSpace';
import {
  ACHIEVEMENTS,
  generateBonusMission,
  generateDailyChallenges,
} from '@/engine/challenges/challengeEngine';
import {
  deletePlayerSessionFromIdb,
  listPlayerSessions,
  loadActiveSessionId,
  loadPlayerSession,
  loadRoomsFromIdb,
  loadSnapshotFromIdb,
  saveActiveSessionId,
  savePlayerSession,
  saveRoomsToIdb,
  saveSnapshotToIdb,
  type PersistedGameSnapshot,
  type PlayerSessionSummary,
} from '@/database/indexedDb';
import { soundService } from '@/services/soundService';
import { createId, todayDateKey } from '@/utils/id';
import { isInstalledApp } from '@/utils/platform';
import { syncRoomToCloud } from '@/integrations/supabaseClient';

const DEFAULT_SETTINGS: PlayerSettings = {
  soundEnabled: true,
  soundVolume: 0.7,
  musicEnabled: true,
  musicVolume: 0.35,
  reducedMotion: false,
  snapToGridDefault: false,
  livingStickersEnabled: true,
  highContrastText: false,
  parentalControls: {
    allowExport: true,
    allowWebShare: true,
    allowImageImport: true,
    parentPin: '1234',
    pinEnabled: false,
  },
};

const DEFAULT_PROFILE: PlayerProfile = {
  id: createId('player'),
  displayName: 'Creative Explorer',
  avatarStickerId: 'mochi-cat',
  stars: 20,
  level: 1,
  isGuest: true,
  onboardingCompleted: false,
  stats: {
    stickersPlaced: 0,
    roomsCreated: 1,
    fusionsDiscovered: 0,
    stickersDrawn: 0,
    storiesCreated: 0,
    challengesCompleted: 0,
  },
};

function createStarterRoom(): RoomData {
  const now = new Date().toISOString();
  const theme = ROOM_THEMES_BY_ID['dream-bedroom'];
  return {
    id: createId('room'),
    name: 'My Cozy Dream Room',
    themeId: 'dream-bedroom',
    customization: { ...theme.defaults },
    objects: [
      {
        id: createId('obj'),
        stickerId: 'fluffy-rug',
        x: 500,
        y: 470,
        width: 190,
        height: 110,
        rotation: 0,
        scaleX: 1,
        scaleY: 1,
        zIndex: 1,
        opacity: 1,
        locked: false,
        animation: 'none',
      },
      {
        id: createId('obj'),
        stickerId: 'lavender-armchair',
        x: 375,
        y: 385,
        width: 132,
        height: 122,
        rotation: 0,
        scaleX: 1,
        scaleY: 1,
        zIndex: 2,
        opacity: 1,
        locked: false,
        animation: 'none',
      },
      {
        id: createId('obj'),
        stickerId: 'mochi-cat',
        x: 515,
        y: 425,
        width: 112,
        height: 112,
        rotation: 0,
        scaleX: 1,
        scaleY: 1,
        zIndex: 3,
        opacity: 1,
        locked: false,
        animation: 'bounce',
      },
    ],
    createdAt: now,
    updatedAt: now,
    isFavorite: true,
    syncStatus: 'local',
  };
}

function createStarterStory(roomId: string): StoryBook {
  const now = new Date().toISOString();
  return {
    id: createId('story'),
    title: "Mochi Cat's Cozy Day",
    description: 'Mochi Cat welcomes friends into the magical lavender room!',
    scenes: [
      {
        id: createId('scene'),
        title: 'Chapter 1: Hello Room!',
        narration: 'Mochi Cat stretches and peeks around the sparkling Dream Bedroom.',
        roomId,
        themeId: 'dream-bedroom',
        transition: 'sparkle',
        durationMs: 3200,
        cues: [
          {
            objectId: 'starter',
            stickerId: 'mochi-cat',
            action: 'bounce-joy',
            speechBubble: 'Welcome to my room! ✨',
          },
        ],
      },
      {
        id: createId('scene'),
        title: 'Chapter 2: Tea & Sparkles',
        narration: 'Starlight sparkles drift across the room as new adventures begin!',
        roomId,
        themeId: 'fantasy-castle',
        transition: 'fade',
        durationMs: 3200,
        cues: [
          {
            objectId: 'starter2',
            stickerId: 'marshmallow-bunny',
            action: 'float-magic',
            speechBubble: 'Let’s build something magical! 🌸',
          },
        ],
      },
    ],
    createdAt: now,
    updatedAt: now,
  };
}

function buildInitialChallenges(): {
  challenges: ChallengeItem[];
  progress: Record<string, ChallengeProgress>;
} {
  const challenges = generateDailyChallenges(todayDateKey());
  const progress: Record<string, ChallengeProgress> = {};
  for (const ch of challenges) {
    const target = 'count' in ch.requirement ? ch.requirement.count : 1;
    progress[ch.id] = {
      challengeId: ch.id,
      current: 0,
      target,
      completed: false,
      claimed: false,
    };
  }
  return { challenges, progress };
}

export interface ToastMessage {
  id: string;
  text: string;
  tone: 'success' | 'info' | 'magic';
}

interface GameStoreState {
  hydrated: boolean;
  activeSessionId: string | null;
  savedSessions: PlayerSessionSummary[];
  currentScreen: ScreenId;
  previousScreen: ScreenId;
  profile: PlayerProfile;
  settings: PlayerSettings;
  rooms: RoomData[];
  activeRoomId: string;
  selectedObjectIds: string[];
  clipboard: RoomObject[];
  snapToGrid: boolean;
  history: HistoryState;
  unlockedStickerIds: string[];
  customStickers: StickerDefinition[];
  discoveries: FusionDiscovery[];
  stories: StoryBook[];
  challenges: ChallengeItem[];
  challengeProgress: Record<string, ChallengeProgress>;
  claimedAchievementIds: string[];
  missionNonce: number;
  highestUnlockedLevel: number;
  activeLevelNumber: number;
  levelCompletions: Record<number, LevelCompletionRecord>;
  levelProgress: Record<number, LevelInProgressRecord>;
  lastSavedAt: string | null;
  toast: ToastMessage | null;

  // Multi-user Player Sessions (Enter Name, Switch Player, Log Out / Exit, New Game)
  loginWithPlayerName: (name: string, avatarStickerId?: string) => Promise<void>;
  selectExistingSession: (sessionId: string) => Promise<void>;
  deleteSavedSession: (sessionId: string) => Promise<void>;
  logoutPlayer: () => Promise<void>;
  startNewGame: () => void;

  // Level-based gameplay (My Sticker Room / Dreamy Room style)
  startLevel: (levelNumber: number) => void;
  saveLevelProgress: (
    progress: Omit<LevelInProgressRecord, 'updatedAt'>,
    immediate?: boolean
  ) => void;
  clearLevelProgress: (levelNumber: number) => void;
  completeLevel: (
    level: RoomLevelDefinition,
    hintsUsed: number,
    placedDecorations?: PlacedLevelDecoration[]
  ) => { starsEarned: number; rewardCoins: number; newlyUnlockedNext: boolean };
  saveCompletedLevelAsFreeRoom: (level: RoomLevelDefinition) => RoomData;

  // Lifecycle & persistence
  hydrate: () => Promise<void>;
  persistNow: () => Promise<void>;
  showToast: (text: string, tone?: ToastMessage['tone']) => void;
  clearToast: () => void;

  // Navigation
  setScreen: (screen: ScreenId) => void;
  completeOnboarding: (name?: string) => void;

  // Profile & Settings
  updateProfile: (patch: Partial<PlayerProfile>) => void;
  updateSettings: (patch: Partial<PlayerSettings>) => void;
  updateParentalControls: (patch: Partial<PlayerSettings['parentalControls']>) => void;
  addStars: (amount: number) => void;

  // Rooms
  getActiveRoom: () => RoomData;
  openRoom: (roomId: string) => void;
  createRoom: (name: string, themeId: RoomThemeId, empty?: boolean) => RoomData;
  duplicateRoom: (roomId: string) => RoomData | null;
  deleteRoom: (roomId: string) => void;
  renameRoom: (roomId: string, name: string) => void;
  toggleFavoriteRoom: (roomId: string) => void;
  setActiveRoomTheme: (themeId: RoomThemeId) => void;
  updateActiveRoomCustomization: (patch: Partial<RoomCustomization>) => void;
  syncActiveRoomToCloud: () => Promise<{ synced: boolean; error?: string }>;

  // Room Editor Object Operations
  selectObject: (id: string, additive?: boolean) => void;
  clearSelection: () => void;
  setSnapToGrid: (enabled: boolean) => void;
  commitHistorySnapshot: () => void;
  addStickerToRoom: (stickerId: string, x?: number, y?: number) => RoomObject | null;
  updateObject: (id: string, patch: Partial<RoomObject>, recordHistory?: boolean) => void;
  updateSelectedObjects: (updater: (obj: RoomObject) => Partial<RoomObject>, recordHistory?: boolean) => void;
  deleteSelectedObjects: () => void;
  deleteObjectById: (id: string) => void;
  duplicateSelectedObjects: () => void;
  copySelectedObjects: () => void;
  pasteClipboard: () => void;
  bringForward: (id: string) => void;
  sendBackward: (id: string) => void;
  bringToFront: (id: string) => void;
  sendToBack: (id: string) => void;
  toggleLockObject: (id: string) => void;
  toggleHideObject: (id: string) => void;
  groupSelectedObjects: () => void;
  ungroupSelectedObjects: () => void;
  setObjectAnimation: (id: string, anim: LivingAnimationType) => void;
  undo: () => void;
  redo: () => void;
  clearRoomObjects: () => void;

  // Stickers & Custom Stickers
  getAllStickers: () => StickerDefinition[];
  getStickerById: (id: string) => StickerDefinition | undefined;
  unlockStickerWithStars: (stickerId: string) => boolean;
  addCustomSticker: (sticker: Omit<StickerDefinition, 'id' | 'createdAt' | 'isCustom'>) => StickerDefinition;
  deleteCustomSticker: (stickerId: string) => void;

  // Fusion Lab
  performFusion: (stickerAId: string, stickerBId: string) => FusionOutcome;

  // Story Builder
  saveStory: (story: StoryBook) => void;
  deleteStory: (storyId: string) => void;

  // Challenges & Achievements
  trackChallengeEvent: (
    event:
      | { type: 'place_sticker'; category: StickerCategory }
      | { type: 'use_theme'; themeId: RoomThemeId }
      | { type: 'fuse_sticker' }
      | { type: 'draw_sticker' }
      | { type: 'create_story' }
      | { type: 'save_room' }
  ) => void;
  claimChallengeReward: (challengeId: string) => void;
  generateMoreMission: () => void;
  claimAchievementReward: (achievementId: string) => void;
}

let saveTimer: ReturnType<typeof setTimeout> | null = null;

function scheduleSave(get: () => GameStoreState) {
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    get().persistNow().catch(() => {});
  }, 350);
}

const starterRoom = createStarterRoom();
const initialChallenges = buildInitialChallenges();

function normalizeSessionId(name: string): string {
  const clean = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 28);
  return `sess_${clean || 'player'}`;
}

function progressStorageKey(sessionId: string | null): string {
  return `sticktopia_level_progress_${sessionId ?? 'default'}`;
}

function writeProgressBackup(
  sessionId: string | null,
  progress: Record<number, LevelInProgressRecord>
) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(progressStorageKey(sessionId), JSON.stringify(progress));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

function readProgressBackup(
  sessionId: string | null
): Record<number, LevelInProgressRecord> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(progressStorageKey(sessionId));
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<number, LevelInProgressRecord>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function mergeLevelProgress(
  idbProgress: Record<number, LevelInProgressRecord> | undefined,
  backupProgress: Record<number, LevelInProgressRecord>
): Record<number, LevelInProgressRecord> {
  const merged: Record<number, LevelInProgressRecord> = { ...(idbProgress ?? {}) };
  for (const [key, rec] of Object.entries(backupProgress)) {
    const lv = Number(key);
    const existing = merged[lv];
    if (!existing || new Date(rec.updatedAt).getTime() >= new Date(existing.updatedAt).getTime()) {
      merged[lv] = rec;
    }
  }
  return merged;
}

function detectInitialScreen(): ScreenId {
  if (typeof window === 'undefined') return 'front-page';
  // Installed Android APK or installed iOS/Android Home Screen PWA:
  // NEVER show the QR/download front page — boot straight into the game splash!
  if (isInstalledApp()) return 'splash';
  return 'front-page';
}

export const useGameStore = create<GameStoreState>((set, get) => ({
  hydrated: false,
  activeSessionId: null,
  savedSessions: [],
  currentScreen: detectInitialScreen(),
  previousScreen: 'home',
  profile: DEFAULT_PROFILE,
  settings: DEFAULT_SETTINGS,
  rooms: [starterRoom],
  activeRoomId: starterRoom.id,
  selectedObjectIds: [],
  clipboard: [],
  snapToGrid: false,
  history: createHistoryState(50),
  unlockedStickerIds: [...STARTER_STICKER_IDS],
  customStickers: [],
  discoveries: [],
  stories: [createStarterStory(starterRoom.id)],
  challenges: initialChallenges.challenges,
  challengeProgress: initialChallenges.progress,
  claimedAchievementIds: [],
  missionNonce: 1,
  highestUnlockedLevel: 1,
  activeLevelNumber: 1,
  levelCompletions: {},
  levelProgress: {},
  lastSavedAt: null,
  toast: null,

  hydrate: async () => {
    const [sessions, activeId, legacyRooms, legacySnapshot] = await Promise.all([
      listPlayerSessions(),
      loadActiveSessionId(),
      loadRoomsFromIdb(),
      loadSnapshotFromIdb(),
    ]);

    const applySnapshot = (
      snapshot: PersistedGameSnapshot,
      roomsInput: RoomData[],
      sessionId: string | null,
      allSessions: PlayerSessionSummary[]
    ) => {
      const rooms = roomsInput.length > 0 ? roomsInput : [createStarterRoom()];
      const activeRoomId =
        snapshot.activeRoomId && rooms.some((r) => r.id === snapshot.activeRoomId)
          ? snapshot.activeRoomId
          : rooms[0].id;

      const today = todayDateKey();
      const hasToday = snapshot.challenges?.some((c) => c.dateKey === today);
      let challenges = snapshot.challenges ?? [];
      let challengeProgress = snapshot.challengeProgress ?? {};
      if (!hasToday || challenges.length === 0) {
        const fresh = buildInitialChallenges();
        challenges = fresh.challenges;
        challengeProgress = { ...challengeProgress, ...fresh.progress };
      }

      const mergedSettings: PlayerSettings = {
        ...DEFAULT_SETTINGS,
        ...snapshot.settings,
        parentalControls: {
          ...DEFAULT_SETTINGS.parentalControls,
          ...snapshot.settings?.parentalControls,
        },
      };

      soundService.setConfig(
        mergedSettings.soundEnabled,
        mergedSettings.soundVolume,
        mergedSettings.musicEnabled,
        mergedSettings.musicVolume
      );

      set({
        hydrated: true,
        activeSessionId: sessionId,
        savedSessions: allSessions,
        profile: { ...DEFAULT_PROFILE, ...snapshot.profile },
        settings: mergedSettings,
        rooms,
        activeRoomId,
        unlockedStickerIds: Array.from(
          new Set([...STARTER_STICKER_IDS, ...(snapshot.unlockedStickerIds ?? [])])
        ),
        customStickers: snapshot.customStickers ?? [],
        discoveries: snapshot.discoveries ?? [],
        stories: snapshot.stories?.length ? snapshot.stories : [createStarterStory(activeRoomId)],
        challenges,
        challengeProgress,
        claimedAchievementIds: snapshot.claimedAchievementIds ?? [],
        highestUnlockedLevel: Math.max(1, snapshot.highestUnlockedLevel ?? 1),
        activeLevelNumber: Math.max(1, snapshot.activeLevelNumber ?? 1),
        levelCompletions: snapshot.levelCompletions ?? {},
        levelProgress: mergeLevelProgress(snapshot.levelProgress, readProgressBackup(sessionId)),
        snapToGrid: mergedSettings.snapToGridDefault,
        lastSavedAt: snapshot.savedAt,
      });
    };

    if (activeId) {
      const rec = await loadPlayerSession(activeId);
      if (rec) {
        applySnapshot(rec.snapshot, rec.rooms, activeId, sessions);
        return;
      }
    }

    // Migrate legacy single-user local data into a named session if user already had progress
    if (sessions.length === 0 && legacySnapshot && legacySnapshot.profile?.onboardingCompleted) {
      const migratedId = normalizeSessionId(legacySnapshot.profile.displayName || 'Player 1');
      const rooms = legacyRooms.length > 0 ? legacyRooms : [createStarterRoom()];
      await savePlayerSession({
        sessionId: migratedId,
        displayName: legacySnapshot.profile.displayName || 'Player 1',
        avatarStickerId: legacySnapshot.profile.avatarStickerId || 'mochi-cat',
        highestUnlockedLevel: Math.max(1, legacySnapshot.highestUnlockedLevel ?? 1),
        stars: legacySnapshot.profile.stars ?? 20,
        rooms,
        snapshot: legacySnapshot,
        lastPlayedAt: new Date().toISOString(),
      });
      await saveActiveSessionId(migratedId);
      const updatedList = await listPlayerSessions();
      applySnapshot(legacySnapshot, rooms, migratedId, updatedList);
      return;
    }

    soundService.setConfig(
      DEFAULT_SETTINGS.soundEnabled,
      DEFAULT_SETTINGS.soundVolume,
      DEFAULT_SETTINGS.musicEnabled,
      DEFAULT_SETTINGS.musicVolume
    );
    set({
      hydrated: true,
      activeSessionId: null,
      savedSessions: sessions,
    });
  },

  persistNow: async () => {
    const state = get();
    const savedAt = new Date().toISOString();
    const snapshot: PersistedGameSnapshot = {
      profile: state.profile,
      settings: state.settings,
      unlockedStickerIds: state.unlockedStickerIds,
      customStickers: state.customStickers,
      discoveries: state.discoveries,
      stories: state.stories,
      challenges: state.challenges,
      challengeProgress: state.challengeProgress,
      claimedAchievementIds: state.claimedAchievementIds,
      activeRoomId: state.activeRoomId,
      highestUnlockedLevel: state.highestUnlockedLevel,
      activeLevelNumber: state.activeLevelNumber,
      levelCompletions: state.levelCompletions,
      levelProgress: state.levelProgress,
      savedAt,
    };

    const tasks: Array<Promise<unknown>> = [
      saveRoomsToIdb(state.rooms),
      saveSnapshotToIdb(snapshot),
    ];

    if (state.activeSessionId) {
      tasks.push(
        savePlayerSession({
          sessionId: state.activeSessionId,
          displayName: state.profile.displayName,
          avatarStickerId: state.profile.avatarStickerId,
          highestUnlockedLevel: state.highestUnlockedLevel,
          stars: state.profile.stars,
          rooms: state.rooms,
          snapshot,
          lastPlayedAt: savedAt,
        })
      );
      tasks.push(saveActiveSessionId(state.activeSessionId));
    }

    await Promise.all(tasks);
    const updatedSessions = await listPlayerSessions();
    set({ lastSavedAt: savedAt, savedSessions: updatedSessions });
  },

  showToast: (text, tone = 'info') => {
    const id = createId('toast');
    set({ toast: { id, text, tone } });
    setTimeout(() => {
      if (get().toast?.id === id) {
        set({ toast: null });
      }
    }, 3000);
  },

  clearToast: () => set({ toast: null }),

  loginWithPlayerName: async (rawName, avatarStickerId = 'mochi-cat') => {
    const cleanName = rawName.trim().slice(0, 24);
    if (!cleanName) return;

    const sessionId = normalizeSessionId(cleanName);
    const existing = await loadPlayerSession(sessionId);

    if (existing) {
      await get().selectExistingSession(sessionId);
      return;
    }

    // Create a brand-new isolated session for this player!
    const freshRoom = createStarterRoom();
    const freshChallenges = buildInitialChallenges();
    const freshProfile: PlayerProfile = {
      ...DEFAULT_PROFILE,
      id: createId('player'),
      displayName: cleanName,
      avatarStickerId,
      onboardingCompleted: true,
    };

    set({
      activeSessionId: sessionId,
      profile: freshProfile,
      rooms: [freshRoom],
      activeRoomId: freshRoom.id,
      selectedObjectIds: [],
      clipboard: [],
      history: createHistoryState(50),
      unlockedStickerIds: [...STARTER_STICKER_IDS],
      customStickers: [],
      discoveries: [],
      stories: [createStarterStory(freshRoom.id)],
      challenges: freshChallenges.challenges,
      challengeProgress: freshChallenges.progress,
      claimedAchievementIds: [],
      highestUnlockedLevel: 1,
      activeLevelNumber: 1,
      levelCompletions: {},
      levelProgress: {},
      currentScreen: 'home',
    });

    await get().persistNow();
    soundService.unlockAndStartMusic();
    soundService.playCelebrate();
    get().showToast(`Welcome, ${cleanName}! Ready for Level 1! ✨`, 'magic');
  },

  selectExistingSession: async (sessionId) => {
    const rec = await loadPlayerSession(sessionId);
    if (!rec) return;

    const snap = rec.snapshot;
    const rooms = rec.rooms.length > 0 ? rec.rooms : [createStarterRoom()];
    const activeRoomId =
      snap.activeRoomId && rooms.some((r) => r.id === snap.activeRoomId)
        ? snap.activeRoomId
        : rooms[0].id;

    const mergedSettings: PlayerSettings = {
      ...DEFAULT_SETTINGS,
      ...snap.settings,
      parentalControls: {
        ...DEFAULT_SETTINGS.parentalControls,
        ...snap.settings?.parentalControls,
      },
    };

    soundService.setConfig(
      mergedSettings.soundEnabled,
      mergedSettings.soundVolume,
      mergedSettings.musicEnabled,
      mergedSettings.musicVolume
    );

    set({
      activeSessionId: sessionId,
      profile: { ...DEFAULT_PROFILE, ...snap.profile, onboardingCompleted: true },
      settings: mergedSettings,
      rooms,
      activeRoomId,
      selectedObjectIds: [],
      history: createHistoryState(50),
      unlockedStickerIds: Array.from(
        new Set([...STARTER_STICKER_IDS, ...(snap.unlockedStickerIds ?? [])])
      ),
      customStickers: snap.customStickers ?? [],
      discoveries: snap.discoveries ?? [],
      stories: snap.stories?.length ? snap.stories : [createStarterStory(activeRoomId)],
      challenges: snap.challenges ?? buildInitialChallenges().challenges,
      challengeProgress: snap.challengeProgress ?? buildInitialChallenges().progress,
      claimedAchievementIds: snap.claimedAchievementIds ?? [],
      highestUnlockedLevel: Math.max(1, snap.highestUnlockedLevel ?? 1),
      activeLevelNumber: Math.max(1, snap.activeLevelNumber ?? 1),
      levelCompletions: snap.levelCompletions ?? {},
      levelProgress: mergeLevelProgress(snap.levelProgress, readProgressBackup(sessionId)),
      currentScreen: 'home',
    });

    await saveActiveSessionId(sessionId);
    soundService.unlockAndStartMusic();
    soundService.playSparkle();
    get().showToast(`Welcome back, ${rec.displayName}! (Level ${Math.max(1, snap.highestUnlockedLevel ?? 1)})`, 'magic');
  },

  deleteSavedSession: async (sessionId) => {
    await deletePlayerSessionFromIdb(sessionId);
    const updated = await listPlayerSessions();
    const wasActive = get().activeSessionId === sessionId;
    if (wasActive) {
      await saveActiveSessionId(null);
    }
    set({
      savedSessions: updated,
      ...(wasActive ? { activeSessionId: null, currentScreen: 'player-login' as ScreenId } : {}),
    });
    soundService.playDelete();
  },

  logoutPlayer: async () => {
    if (get().activeSessionId) {
      await get().persistNow();
    }
    await saveActiveSessionId(null);
    const updated = await listPlayerSessions();
    soundService.playClick();
    set({
      activeSessionId: null,
      savedSessions: updated,
      selectedObjectIds: [],
      currentScreen: 'player-login',
    });
    get().showToast('Session saved! Pick or enter a player name.', 'info');
  },

  startNewGame: () => {
    const freshRoom = createStarterRoom();
    const freshChallenges = buildInitialChallenges();
    writeProgressBackup(get().activeSessionId, {});
    set((s) => ({
      highestUnlockedLevel: 1,
      activeLevelNumber: 1,
      levelCompletions: {},
      levelProgress: {},
      rooms: [freshRoom],
      activeRoomId: freshRoom.id,
      selectedObjectIds: [],
      history: createHistoryState(50),
      challenges: freshChallenges.challenges,
      challengeProgress: freshChallenges.progress,
      profile: {
        ...s.profile,
        stars: 20,
        level: 1,
        stats: {
          stickersPlaced: 0,
          roomsCreated: 1,
          fusionsDiscovered: 0,
          stickersDrawn: s.customStickers.length,
          storiesCreated: s.stories.length,
          challengesCompleted: 0,
        },
      },
      currentScreen: 'level-play',
    }));
    soundService.unlockAndStartMusic();
    soundService.playCelebrate();
    get().showToast('Started a fresh New Game at Level 1! ✨', 'magic');
    scheduleSave(get);
  },

  startLevel: (levelNumber) => {
    const safe = Math.max(1, Math.min(levelNumber, get().highestUnlockedLevel));
    soundService.playClick();
    set((s) => ({
      previousScreen: s.currentScreen,
      activeLevelNumber: safe,
      currentScreen: 'level-play',
    }));
    scheduleSave(get);
  },

  saveLevelProgress: (progress, immediate = false) => {
    const record: LevelInProgressRecord = {
      ...progress,
      secondsLeft: Math.max(0, Math.round(progress.secondsLeft)),
      updatedAt: new Date().toISOString(),
    };
    const nextMap: Record<number, LevelInProgressRecord> = {
      ...get().levelProgress,
      [progress.levelNumber]: record,
    };
    writeProgressBackup(get().activeSessionId, nextMap);
    set({ levelProgress: nextMap });
    if (immediate) {
      get().persistNow().catch(() => {});
    } else {
      scheduleSave(get);
    }
  },

  clearLevelProgress: (levelNumber) => {
    const current = get().levelProgress;
    if (!current[levelNumber]) return;
    const nextMap = { ...current };
    delete nextMap[levelNumber];
    writeProgressBackup(get().activeSessionId, nextMap);
    set({ levelProgress: nextMap });
    scheduleSave(get);
  },

  completeLevel: (level, hintsUsed, placedDecorations) => {
    const s = get();
    const starsEarned = hintsUsed === 0 ? 3 : hintsUsed <= 2 ? 2 : 1;
    const prev = s.levelCompletions[level.levelNumber];
    const isFirstClear = !prev;
    const rewardCoins = isFirstClear ? level.rewardStars : Math.max(3, Math.round(level.rewardStars / 3));
    const nextHighest = Math.max(s.highestUnlockedLevel, level.levelNumber + 1);
    const newlyUnlockedNext = nextHighest > s.highestUnlockedLevel;

    // Also unlock any stickers featured in this level
    const featuredIds = level.targets.map((t) => t.stickerId);
    const mergedUnlocked = Array.from(new Set([...s.unlockedStickerIds, ...featuredIds]));

    const bestStars = Math.max(prev?.starsEarned ?? 0, starsEarned);
    const nextStarsTotal = s.profile.stars + rewardCoins;
    const nextLevelBadge = Math.floor(nextStarsTotal / 40) + 1;

    const nextProgress = { ...s.levelProgress };
    delete nextProgress[level.levelNumber];
    writeProgressBackup(s.activeSessionId, nextProgress);

    set((state) => ({
      highestUnlockedLevel: nextHighest,
      unlockedStickerIds: mergedUnlocked,
      levelProgress: nextProgress,
      levelCompletions: {
        ...state.levelCompletions,
        [level.levelNumber]: {
          levelNumber: level.levelNumber,
          starsEarned: bestStars,
          completedAt: new Date().toISOString(),
          hintsUsed,
          placedDecorations: placedDecorations ?? prev?.placedDecorations,
        },
      },
      profile: {
        ...state.profile,
        stars: nextStarsTotal,
        level: Math.max(state.profile.level, nextLevelBadge),
        stats: {
          ...state.profile.stats,
          stickersPlaced: state.profile.stats.stickersPlaced + level.targets.length,
          challengesCompleted: isFirstClear
            ? state.profile.stats.challengesCompleted + 1
            : state.profile.stats.challengesCompleted,
        },
      },
    }));

    soundService.playCelebrate();
    scheduleSave(get);
    return { starsEarned, rewardCoins, newlyUnlockedNext };
  },

  saveCompletedLevelAsFreeRoom: (level) => {
    const now = new Date().toISOString();
    const newRoom: RoomData = {
      id: createId('room'),
      name: `Lv.${level.levelNumber} ${level.title}`,
      themeId: level.themeId,
      customization: { ...level.customization },
      objects: level.targets.map((t) => {
        const def = BUILTIN_STICKERS_BY_ID[t.stickerId];
        const surface =
          t.zone === 'left-wall' || t.zone === 'right-wall'
            ? t.zone
            : t.zone === 'ceiling'
              ? 'ceiling'
              : 'floor';
        return {
          id: createId('obj'),
          stickerId: t.stickerId,
          x: t.x,
          y: t.y,
          width: t.width,
          height: t.height,
          rotation: t.rotation,
          scaleX: t.scaleX,
          scaleY: 1,
          zIndex: t.zIndex,
          opacity: 1,
          locked: false,
          animation: def?.animation.defaultAnimation ?? 'none',
          surface,
        };
      }),
      createdAt: now,
      updatedAt: now,
      syncStatus: 'local',
    };

    set((state) => ({
      rooms: [newRoom, ...state.rooms],
      activeRoomId: newRoom.id,
      selectedObjectIds: [],
      history: createHistoryState(50),
      currentScreen: 'room-editor',
      profile: {
        ...state.profile,
        stats: { ...state.profile.stats, roomsCreated: state.profile.stats.roomsCreated + 1 },
      },
    }));
    soundService.playSparkle();
    get().showToast(`Saved "${newRoom.name}" to My Rooms!`, 'success');
    scheduleSave(get);
    return newRoom;
  },

  setScreen: (screen) => {
    // Installed Android APK & iOS Home Screen apps must NEVER open the QR/download front page
    let targetScreen = screen;
    if (targetScreen === 'front-page' && isInstalledApp()) {
      targetScreen = get().activeSessionId ? 'home' : 'player-login';
    }
    const current = get().currentScreen;
    if (current !== targetScreen) {
      soundService.playClick();
    }
    set({ previousScreen: current, currentScreen: targetScreen });
  },

  completeOnboarding: (name) => {
    set((s) => ({
      profile: {
        ...s.profile,
        displayName: name?.trim() ? name.trim() : s.profile.displayName,
        onboardingCompleted: true,
      },
      currentScreen: 'home',
    }));
    soundService.playCelebrate();
    scheduleSave(get);
  },

  updateProfile: (patch) => {
    set((s) => ({ profile: { ...s.profile, ...patch } }));
    scheduleSave(get);
  },

  updateSettings: (patch) => {
    set((s) => {
      const next = { ...s.settings, ...patch };
      soundService.setConfig(
        next.soundEnabled,
        next.soundVolume,
        next.musicEnabled,
        next.musicVolume
      );
      return { settings: next };
    });
    scheduleSave(get);
  },

  updateParentalControls: (patch) => {
    set((s) => ({
      settings: {
        ...s.settings,
        parentalControls: { ...s.settings.parentalControls, ...patch },
      },
    }));
    scheduleSave(get);
  },

  addStars: (amount) => {
    set((s) => {
      const nextStars = Math.max(0, s.profile.stars + amount);
      const nextLevel = Math.floor(nextStars / 40) + 1;
      return {
        profile: {
          ...s.profile,
          stars: nextStars,
          level: Math.max(s.profile.level, nextLevel),
        },
      };
    });
    scheduleSave(get);
  },

  getActiveRoom: () => {
    const s = get();
    return s.rooms.find((r) => r.id === s.activeRoomId) ?? s.rooms[0];
  },

  openRoom: (roomId) => {
    set({
      activeRoomId: roomId,
      selectedObjectIds: [],
      history: createHistoryState(50),
      currentScreen: 'room-editor',
    });
    soundService.playClick();
    scheduleSave(get);
  },

  createRoom: (name, themeId, empty = true) => {
    const theme = ROOM_THEMES_BY_ID[themeId] ?? ROOM_THEMES_BY_ID['dream-bedroom'];
    const now = new Date().toISOString();
    const objects: RoomObject[] = empty
      ? []
      : theme.suggestedStickers.slice(0, 3).map((stickerId, idx) => {
          const def = BUILTIN_STICKERS_BY_ID[stickerId];
          return {
            id: createId('obj'),
            stickerId,
            x: 380 + idx * 120,
            y: 420 + (idx % 2) * 45,
            width: def?.defaultWidth ?? 108,
            height: def?.defaultHeight ?? 108,
            rotation: 0,
            scaleX: 1,
            scaleY: 1,
            zIndex: idx + 1,
            opacity: 1,
            locked: false,
            animation: def?.animation.defaultAnimation ?? 'none',
          };
        });

    const newRoom: RoomData = {
      id: createId('room'),
      name: name.trim() || `${theme.name} Room`,
      themeId,
      customization: { ...theme.defaults },
      objects,
      createdAt: now,
      updatedAt: now,
      syncStatus: 'local',
    };

    set((s) => ({
      rooms: [newRoom, ...s.rooms],
      activeRoomId: newRoom.id,
      selectedObjectIds: [],
      history: createHistoryState(50),
      currentScreen: 'room-editor',
      profile: {
        ...s.profile,
        stats: {
          ...s.profile.stats,
          roomsCreated: s.profile.stats.roomsCreated + 1,
        },
      },
    }));

    get().trackChallengeEvent({ type: 'use_theme', themeId });
    soundService.playSparkle();
    get().showToast(`Created "${newRoom.name}"!`, 'success');
    scheduleSave(get);
    return newRoom;
  },

  duplicateRoom: (roomId) => {
    const source = get().rooms.find((r) => r.id === roomId);
    if (!source) return null;
    const now = new Date().toISOString();
    const clone: RoomData = {
      ...source,
      id: createId('room'),
      name: `${source.name} (Copy)`,
      customization: { ...source.customization },
      objects: source.objects.map((o) => ({ ...o, id: createId('obj') })),
      createdAt: now,
      updatedAt: now,
      syncStatus: 'local',
    };
    set((s) => ({
      rooms: [clone, ...s.rooms],
      profile: {
        ...s.profile,
        stats: { ...s.profile.stats, roomsCreated: s.profile.stats.roomsCreated + 1 },
      },
    }));
    soundService.playSparkle();
    get().showToast(`Duplicated "${source.name}"!`, 'success');
    scheduleSave(get);
    return clone;
  },

  deleteRoom: (roomId) => {
    const s = get();
    if (s.rooms.length <= 1) {
      get().showToast('You always keep at least one room!', 'info');
      return;
    }
    const nextRooms = s.rooms.filter((r) => r.id !== roomId);
    const nextActive = s.activeRoomId === roomId ? nextRooms[0].id : s.activeRoomId;
    set({
      rooms: nextRooms,
      activeRoomId: nextActive,
      selectedObjectIds: [],
      history: createHistoryState(50),
    });
    soundService.playDelete();
    scheduleSave(get);
  },

  renameRoom: (roomId, name) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    set((s) => ({
      rooms: s.rooms.map((r) =>
        r.id === roomId ? { ...r, name: trimmed, updatedAt: new Date().toISOString() } : r
      ),
    }));
    scheduleSave(get);
  },

  toggleFavoriteRoom: (roomId) => {
    set((s) => ({
      rooms: s.rooms.map((r) => (r.id === roomId ? { ...r, isFavorite: !r.isFavorite } : r)),
    }));
    soundService.playClick();
    scheduleSave(get);
  },

  setActiveRoomTheme: (themeId) => {
    const theme = ROOM_THEMES_BY_ID[themeId];
    if (!theme) return;
    const activeId = get().activeRoomId;
    set((s) => ({
      rooms: s.rooms.map((r) =>
        r.id === activeId
          ? {
              ...r,
              themeId,
              customization: { ...theme.defaults },
              updatedAt: new Date().toISOString(),
            }
          : r
      ),
    }));
    get().trackChallengeEvent({ type: 'use_theme', themeId });
    soundService.playSparkle();
    scheduleSave(get);
  },

  updateActiveRoomCustomization: (patch) => {
    const activeId = get().activeRoomId;
    set((s) => ({
      rooms: s.rooms.map((r) =>
        r.id === activeId
          ? {
              ...r,
              customization: { ...r.customization, ...patch },
              updatedAt: new Date().toISOString(),
            }
          : r
      ),
    }));
    scheduleSave(get);
  },

  syncActiveRoomToCloud: async () => {
    const room = get().getActiveRoom();
    const userId = get().profile.id;
    const res = await syncRoomToCloud(room, userId);
    if (res.synced) {
      set((s) => ({
        rooms: s.rooms.map((r) => (r.id === room.id ? { ...r, syncStatus: 'synced' } : r)),
      }));
      get().showToast('Synced room to cloud!', 'success');
    }
    return res;
  },

  selectObject: (id, additive = false) => {
    const room = get().getActiveRoom();
    const target = room.objects.find((o) => o.id === id);
    if (!target) return;

    // If part of a group, select whole group
    const idsToSelect = target.groupId
      ? room.objects.filter((o) => o.groupId === target.groupId).map((o) => o.id)
      : [id];

    set((s) => {
      if (additive) {
        const setIds = new Set(s.selectedObjectIds);
        const already = idsToSelect.every((x) => setIds.has(x));
        if (already) {
          idsToSelect.forEach((x) => setIds.delete(x));
        } else {
          idsToSelect.forEach((x) => setIds.add(x));
        }
        return { selectedObjectIds: Array.from(setIds) };
      }
      return { selectedObjectIds: idsToSelect };
    });
  },

  clearSelection: () => set({ selectedObjectIds: [] }),

  setSnapToGrid: (enabled) => set({ snapToGrid: enabled }),

  commitHistorySnapshot: () => {
    const room = get().getActiveRoom();
    set((s) => ({ history: pushHistory(s.history, room.objects) }));
  },

  addStickerToRoom: (stickerId, x = 500, y = 430) => {
    const def = get().getStickerById(stickerId);
    if (!def) return null;
    const room = get().getActiveRoom();
    const maxZ = room.objects.reduce((m, o) => Math.max(m, o.zIndex), 0);

    const stuck = clampStickerToSurface(x, y, def.defaultWidth, def.defaultHeight, undefined, false);
    const newObj: RoomObject = {
      id: createId('obj'),
      stickerId,
      x: Math.round(stuck.x),
      y: Math.round(stuck.y),
      width: def.defaultWidth,
      height: def.defaultHeight,
      rotation: 0,
      scaleX: 1,
      scaleY: 1,
      zIndex: maxZ + 1,
      opacity: 1,
      locked: false,
      animation: def.animation.defaultAnimation,
      surface: stuck.surface,
    };

    set((s) => ({
      history: pushHistory(s.history, room.objects),
      rooms: s.rooms.map((r) =>
        r.id === room.id
          ? {
              ...r,
              objects: [...r.objects, newObj],
              updatedAt: new Date().toISOString(),
            }
          : r
      ),
      selectedObjectIds: [newObj.id],
      profile: {
        ...s.profile,
        stats: {
          ...s.profile.stats,
          stickersPlaced: s.profile.stats.stickersPlaced + 1,
        },
      },
    }));

    soundService.playPlace();
    get().trackChallengeEvent({ type: 'place_sticker', category: def.category });
    scheduleSave(get);
    return newObj;
  },

  updateObject: (id, patch, recordHistory = false) => {
    const room = get().getActiveRoom();
    const current = room.objects.find((o) => o.id === id);
    let nextPatch = patch;
    if (current && (patch.x != null || patch.y != null)) {
      const stuck = clampStickerToSurface(
        patch.x ?? current.x,
        patch.y ?? current.y,
        patch.width ?? current.width,
        patch.height ?? current.height,
        patch.surface,
        false
      );
      nextPatch = {
        ...patch,
        x: Math.round(stuck.x),
        y: Math.round(stuck.y),
        surface: patch.surface ?? stuck.surface,
      };
    }
    set((s) => ({
      history: recordHistory ? pushHistory(s.history, room.objects) : s.history,
      rooms: s.rooms.map((r) =>
        r.id === room.id
          ? {
              ...r,
              objects: r.objects.map((o) => (o.id === id ? { ...o, ...nextPatch } : o)),
              updatedAt: new Date().toISOString(),
            }
          : r
      ),
    }));
    scheduleSave(get);
  },

  updateSelectedObjects: (updater, recordHistory = true) => {
    const s = get();
    const room = s.getActiveRoom();
    const selected = new Set(s.selectedObjectIds);
    if (selected.size === 0) return;

    set((state) => ({
      history: recordHistory ? pushHistory(state.history, room.objects) : state.history,
      rooms: state.rooms.map((r) =>
        r.id === room.id
          ? {
              ...r,
              objects: r.objects.map((o) => {
                if (!selected.has(o.id) || o.locked) return o;
                const patch = updater(o);
                const next = { ...o, ...patch };
                if (patch.x != null || patch.y != null) {
                  const stuck = placeOnSurface(next.x, next.y, false);
                  next.x = Math.round(stuck.x);
                  next.y = Math.round(stuck.y);
                }
                return next;
              }),
              updatedAt: new Date().toISOString(),
            }
          : r
      ),
    }));
    scheduleSave(get);
  },

  deleteSelectedObjects: () => {
    const s = get();
    const room = s.getActiveRoom();
    const selected = new Set(s.selectedObjectIds);
    if (selected.size === 0) return;

    const remaining = room.objects.filter((o) => !selected.has(o.id) || o.locked);
    if (remaining.length === room.objects.length) {
      get().showToast('Unlock sticker before removing it!', 'info');
      return;
    }

    set((state) => ({
      history: pushHistory(state.history, room.objects),
      rooms: state.rooms.map((r) =>
        r.id === room.id
          ? { ...r, objects: remaining, updatedAt: new Date().toISOString() }
          : r
      ),
      selectedObjectIds: [],
    }));
    soundService.playDelete();
    scheduleSave(get);
  },

  deleteObjectById: (id) => {
    const room = get().getActiveRoom();
    const target = room.objects.find((o) => o.id === id);
    if (!target || target.locked) return;
    set((state) => ({
      history: pushHistory(state.history, room.objects),
      rooms: state.rooms.map((r) =>
        r.id === room.id
          ? {
              ...r,
              objects: r.objects.filter((o) => o.id !== id),
              updatedAt: new Date().toISOString(),
            }
          : r
      ),
      selectedObjectIds: state.selectedObjectIds.filter((x) => x !== id),
    }));
    soundService.playDelete();
    scheduleSave(get);
  },

  duplicateSelectedObjects: () => {
    const s = get();
    const room = s.getActiveRoom();
    const selected = room.objects.filter((o) => s.selectedObjectIds.includes(o.id));
    if (selected.length === 0) return;

    let maxZ = room.objects.reduce((m, o) => Math.max(m, o.zIndex), 0);
    const clones = selected.map((o) => {
      maxZ += 1;
      const stuck = placeOnSurface(o.x + 28, o.y + 24, false);
      return {
        ...o,
        id: createId('obj'),
        x: Math.round(stuck.x),
        y: Math.round(stuck.y),
        zIndex: maxZ,
        locked: false,
        groupId: null,
      };
    });

    set((state) => ({
      history: pushHistory(state.history, room.objects),
      rooms: state.rooms.map((r) =>
        r.id === room.id
          ? {
              ...r,
              objects: [...r.objects, ...clones],
              updatedAt: new Date().toISOString(),
            }
          : r
      ),
      selectedObjectIds: clones.map((c) => c.id),
    }));
    soundService.playPeel();
    scheduleSave(get);
  },

  copySelectedObjects: () => {
    const s = get();
    const room = s.getActiveRoom();
    const selected = room.objects.filter((o) => s.selectedObjectIds.includes(o.id));
    if (selected.length === 0) return;
    set({ clipboard: selected.map((o) => ({ ...o })) });
    soundService.playClick();
    get().showToast(`Copied ${selected.length} sticker${selected.length > 1 ? 's' : ''}!`, 'info');
  },

  pasteClipboard: () => {
    const s = get();
    if (s.clipboard.length === 0) return;
    const room = s.getActiveRoom();
    let maxZ = room.objects.reduce((m, o) => Math.max(m, o.zIndex), 0);
    const pasted = s.clipboard.map((o) => {
      maxZ += 1;
      const stuck = placeOnSurface(o.x + 32, o.y + 24, false);
      return {
        ...o,
        id: createId('obj'),
        x: Math.round(stuck.x),
        y: Math.round(stuck.y),
        zIndex: maxZ,
        locked: false,
        groupId: null,
      };
    });

    set((state) => ({
      history: pushHistory(state.history, room.objects),
      rooms: state.rooms.map((r) =>
        r.id === room.id
          ? {
              ...r,
              objects: [...r.objects, ...pasted],
              updatedAt: new Date().toISOString(),
            }
          : r
      ),
      selectedObjectIds: pasted.map((p) => p.id),
    }));
    soundService.playPlace();
    scheduleSave(get);
  },

  bringForward: (id) => {
    const room = get().getActiveRoom();
    const sorted = [...room.objects].sort((a, b) => a.zIndex - b.zIndex);
    const idx = sorted.findIndex((o) => o.id === id);
    if (idx < 0 || idx === sorted.length - 1) return;
    const temp = sorted[idx + 1].zIndex;
    sorted[idx + 1] = { ...sorted[idx + 1], zIndex: sorted[idx].zIndex };
    sorted[idx] = { ...sorted[idx], zIndex: temp };
    set((s) => ({
      history: pushHistory(s.history, room.objects),
      rooms: s.rooms.map((r) => (r.id === room.id ? { ...r, objects: sorted } : r)),
    }));
    soundService.playClick();
    scheduleSave(get);
  },

  sendBackward: (id) => {
    const room = get().getActiveRoom();
    const sorted = [...room.objects].sort((a, b) => a.zIndex - b.zIndex);
    const idx = sorted.findIndex((o) => o.id === id);
    if (idx <= 0) return;
    const temp = sorted[idx - 1].zIndex;
    sorted[idx - 1] = { ...sorted[idx - 1], zIndex: sorted[idx].zIndex };
    sorted[idx] = { ...sorted[idx], zIndex: temp };
    set((s) => ({
      history: pushHistory(s.history, room.objects),
      rooms: s.rooms.map((r) => (r.id === room.id ? { ...r, objects: sorted } : r)),
    }));
    soundService.playClick();
    scheduleSave(get);
  },

  bringToFront: (id) => {
    const room = get().getActiveRoom();
    const maxZ = room.objects.reduce((m, o) => Math.max(m, o.zIndex), 0);
    get().updateObject(id, { zIndex: maxZ + 1 }, true);
    soundService.playClick();
  },

  sendToBack: (id) => {
    const room = get().getActiveRoom();
    const minZ = room.objects.reduce((m, o) => Math.min(m, o.zIndex), 1);
    get().updateObject(id, { zIndex: minZ - 1 }, true);
    soundService.playClick();
  },

  toggleLockObject: (id) => {
    const room = get().getActiveRoom();
    const obj = room.objects.find((o) => o.id === id);
    if (!obj) return;
    get().updateObject(id, { locked: !obj.locked }, true);
    soundService.playClick();
  },

  toggleHideObject: (id) => {
    const room = get().getActiveRoom();
    const obj = room.objects.find((o) => o.id === id);
    if (!obj) return;
    get().updateObject(id, { hidden: !obj.hidden }, true);
    soundService.playClick();
  },

  groupSelectedObjects: () => {
    const s = get();
    if (s.selectedObjectIds.length < 2) {
      get().showToast('Select 2+ stickers (Shift+Click) to group!', 'info');
      return;
    }
    const groupId = createId('grp');
    const room = s.getActiveRoom();
    set((state) => ({
      history: pushHistory(state.history, room.objects),
      rooms: state.rooms.map((r) =>
        r.id === room.id
          ? {
              ...r,
              objects: r.objects.map((o) =>
                s.selectedObjectIds.includes(o.id) ? { ...o, groupId } : o
              ),
            }
          : r
      ),
    }));
    soundService.playSparkle();
    get().showToast('Grouped stickers together!', 'success');
    scheduleSave(get);
  },

  ungroupSelectedObjects: () => {
    const s = get();
    const room = s.getActiveRoom();
    set((state) => ({
      history: pushHistory(state.history, room.objects),
      rooms: state.rooms.map((r) =>
        r.id === room.id
          ? {
              ...r,
              objects: r.objects.map((o) =>
                s.selectedObjectIds.includes(o.id) ? { ...o, groupId: null } : o
              ),
            }
          : r
      ),
    }));
    soundService.playClick();
    get().showToast('Ungrouped stickers!', 'info');
    scheduleSave(get);
  },

  setObjectAnimation: (id, anim) => {
    get().updateObject(id, { animation: anim }, true);
    soundService.playSparkle();
  },

  undo: () => {
    const s = get();
    const room = s.getActiveRoom();
    const result = undoHistory(s.history, room.objects);
    if (!result) return;
    set((state) => ({
      history: result.history,
      rooms: state.rooms.map((r) =>
        r.id === room.id
          ? { ...r, objects: result.objects, updatedAt: new Date().toISOString() }
          : r
      ),
      selectedObjectIds: [],
    }));
    soundService.playClick();
    scheduleSave(get);
  },

  redo: () => {
    const s = get();
    const room = s.getActiveRoom();
    const result = redoHistory(s.history, room.objects);
    if (!result) return;
    set((state) => ({
      history: result.history,
      rooms: state.rooms.map((r) =>
        r.id === room.id
          ? { ...r, objects: result.objects, updatedAt: new Date().toISOString() }
          : r
      ),
      selectedObjectIds: [],
    }));
    soundService.playClick();
    scheduleSave(get);
  },

  clearRoomObjects: () => {
    const room = get().getActiveRoom();
    if (room.objects.length === 0) return;
    set((s) => ({
      history: pushHistory(s.history, room.objects),
      rooms: s.rooms.map((r) =>
        r.id === room.id ? { ...r, objects: [], updatedAt: new Date().toISOString() } : r
      ),
      selectedObjectIds: [],
    }));
    soundService.playDelete();
    scheduleSave(get);
  },

  getAllStickers: () => [...BUILTIN_STICKERS, ...get().customStickers],

  getStickerById: (id) => {
    return BUILTIN_STICKERS_BY_ID[id] ?? get().customStickers.find((s) => s.id === id);
  },

  unlockStickerWithStars: (stickerId) => {
    const s = get();
    if (s.unlockedStickerIds.includes(stickerId)) return true;
    const def = s.getStickerById(stickerId);
    const cost = def?.unlockRequirement?.cost ?? 10;
    if (s.profile.stars < cost) {
      get().showToast(`You need ${cost} ⭐ to unlock ${def?.name ?? 'this sticker'}!`, 'info');
      return false;
    }
    set((state) => ({
      unlockedStickerIds: [...state.unlockedStickerIds, stickerId],
      profile: { ...state.profile, stars: state.profile.stars - cost },
    }));
    soundService.playCelebrate();
    get().showToast(`Unlocked ${def?.name}!`, 'magic');
    scheduleSave(get);
    return true;
  },

  addCustomSticker: (stickerInput) => {
    const sticker: StickerDefinition = {
      ...stickerInput,
      id: createId('custom'),
      isCustom: true,
      createdAt: new Date().toISOString(),
    };
    set((s) => ({
      customStickers: [sticker, ...s.customStickers],
      unlockedStickerIds: [...s.unlockedStickerIds, sticker.id],
      profile: {
        ...s.profile,
        stats: { ...s.profile.stats, stickersDrawn: s.profile.stats.stickersDrawn + 1 },
      },
    }));
    get().trackChallengeEvent({ type: 'draw_sticker' });
    soundService.playCelebrate();
    get().showToast(`Saved "${sticker.name}" to your Sticker Library!`, 'magic');
    scheduleSave(get);
    return sticker;
  },

  deleteCustomSticker: (stickerId) => {
    set((s) => ({
      customStickers: s.customStickers.filter((c) => c.id !== stickerId),
      unlockedStickerIds: s.unlockedStickerIds.filter((id) => id !== stickerId),
    }));
    soundService.playDelete();
    scheduleSave(get);
  },

  performFusion: (stickerAId, stickerBId) => {
    const s = get();
    const a = s.getStickerById(stickerAId);
    const b = s.getStickerById(stickerBId);
    if (!a || !b) {
      return {
        matched: false,
        matchType: 'no-match',
        recipeId: 'missing',
        rewardStars: 0,
        message: 'Pick two stickers to fuse!',
      };
    }

    const discoveredIds = s.discoveries.map((d) => d.resultStickerId);
    const allFusionIds = FUSION_STICKERS.map((f) => f.id);
    const outcome = evaluateFusion(a, b, discoveredIds, allFusionIds);

    if (outcome.matched && outcome.resultStickerId) {
      const isNew = !s.unlockedStickerIds.includes(outcome.resultStickerId);
      const discovery: FusionDiscovery = {
        id: createId('disc'),
        recipeId: outcome.recipeId,
        ingredientA: stickerAId,
        ingredientB: stickerBId,
        resultStickerId: outcome.resultStickerId,
        discoveredAt: new Date().toISOString(),
      };

      set((state) => ({
        unlockedStickerIds: isNew
          ? [...state.unlockedStickerIds, outcome.resultStickerId!]
          : state.unlockedStickerIds,
        discoveries: isNew ? [discovery, ...state.discoveries] : state.discoveries,
        profile: {
          ...state.profile,
          stars: state.profile.stars + (isNew ? outcome.rewardStars : 3),
          stats: {
            ...state.profile.stats,
            fusionsDiscovered: isNew
              ? state.profile.stats.fusionsDiscovered + 1
              : state.profile.stats.fusionsDiscovered,
          },
        },
      }));
      soundService.playFusion();
      get().trackChallengeEvent({ type: 'fuse_sticker' });
      scheduleSave(get);
    } else if (outcome.rewardStars > 0) {
      get().addStars(outcome.rewardStars);
      soundService.playSparkle();
    }

    return outcome;
  },

  saveStory: (story) => {
    set((s) => {
      const exists = s.stories.some((st) => st.id === story.id);
      const stories = exists
        ? s.stories.map((st) => (st.id === story.id ? story : st))
        : [story, ...s.stories];
      return {
        stories,
        profile: {
          ...s.profile,
          stats: {
            ...s.profile.stats,
            storiesCreated: exists
              ? s.profile.stats.storiesCreated
              : s.profile.stats.storiesCreated + 1,
          },
        },
      };
    });
    get().trackChallengeEvent({ type: 'create_story' });
    soundService.playCelebrate();
    get().showToast(`Saved story "${story.title}"!`, 'success');
    scheduleSave(get);
  },

  deleteStory: (storyId) => {
    set((s) => ({ stories: s.stories.filter((st) => st.id !== storyId) }));
    soundService.playDelete();
    scheduleSave(get);
  },

  trackChallengeEvent: (event) => {
    set((s) => {
      const nextProgress = { ...s.challengeProgress };
      let anyNewlyCompleted = false;

      for (const ch of s.challenges) {
        const cur = nextProgress[ch.id] ?? {
          challengeId: ch.id,
          current: 0,
          target: 'count' in ch.requirement ? ch.requirement.count : 1,
          completed: false,
          claimed: false,
        };
        if (cur.completed) continue;

        let increment = 0;
        const req = ch.requirement;
        if (req.kind === 'place_stickers' && event.type === 'place_sticker') increment = 1;
        if (req.kind === 'use_category' && event.type === 'place_sticker' && req.category === event.category) {
          increment = 1;
        }
        if (req.kind === 'use_theme' && event.type === 'use_theme' && req.themeId === event.themeId) {
          increment = 1;
        }
        if (req.kind === 'fuse_stickers' && event.type === 'fuse_sticker') increment = 1;
        if (req.kind === 'draw_sticker' && event.type === 'draw_sticker') increment = 1;
        if (req.kind === 'create_story' && event.type === 'create_story') increment = 1;
        if (req.kind === 'save_room' && event.type === 'save_room') increment = 1;

        if (increment > 0) {
          const updated = Math.min(cur.target, cur.current + increment);
          const completed = updated >= cur.target;
          if (completed) anyNewlyCompleted = true;
          nextProgress[ch.id] = { ...cur, current: updated, completed };
        }
      }

      if (anyNewlyCompleted) {
        soundService.playSparkle();
      }
      return { challengeProgress: nextProgress };
    });
    scheduleSave(get);
  },

  claimChallengeReward: (challengeId) => {
    const s = get();
    const ch = s.challenges.find((c) => c.id === challengeId);
    const prog = s.challengeProgress[challengeId];
    if (!ch || !prog || !prog.completed || prog.claimed) return;

    set((state) => ({
      challengeProgress: {
        ...state.challengeProgress,
        [challengeId]: { ...prog, claimed: true },
      },
      profile: {
        ...state.profile,
        stars: state.profile.stars + ch.rewardStars,
        stats: {
          ...state.profile.stats,
          challengesCompleted: state.profile.stats.challengesCompleted + 1,
        },
      },
    }));
    soundService.playCelebrate();
    get().showToast(`Claimed +${ch.rewardStars} ⭐ for "${ch.title}"!`, 'magic');
    scheduleSave(get);
  },

  generateMoreMission: () => {
    const s = get();
    const mission = generateBonusMission(s.missionNonce);
    const target = 'count' in mission.requirement ? mission.requirement.count : 1;
    set((state) => ({
      missionNonce: state.missionNonce + 1,
      challenges: [mission, ...state.challenges],
      challengeProgress: {
        ...state.challengeProgress,
        [mission.id]: {
          challengeId: mission.id,
          current: 0,
          target,
          completed: false,
          claimed: false,
        },
      },
    }));
    soundService.playSparkle();
    get().showToast('New random creative mission unlocked!', 'magic');
    scheduleSave(get);
  },

  claimAchievementReward: (achievementId) => {
    const s = get();
    if (s.claimedAchievementIds.includes(achievementId)) return;
    const ach = ACHIEVEMENTS.find((a) => a.id === achievementId);
    if (!ach) return;

    set((state) => ({
      claimedAchievementIds: [...state.claimedAchievementIds, achievementId],
      profile: {
        ...state.profile,
        stars: state.profile.stars + ach.rewardStars,
      },
    }));
    soundService.playCelebrate();
    get().showToast(`Achievement "${ach.title}" +${ach.rewardStars} ⭐!`, 'magic');
    scheduleSave(get);
  },
}));
