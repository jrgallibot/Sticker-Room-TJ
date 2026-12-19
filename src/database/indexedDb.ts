import { openDB, type IDBPDatabase } from 'idb';
import type {
  ChallengeItem,
  ChallengeProgress,
  FusionDiscovery,
  LevelCompletionRecord,
  LevelInProgressRecord,
  PlayerProfile,
  PlayerSettings,
  RoomData,
  StickerDefinition,
  StoryBook,
} from '@/types';

const DB_NAME = 'tj-sticktopia-db';
const DB_VERSION = 2;
const STORE_KV = 'kv_state';
const STORE_ROOMS = 'rooms';
const STORE_SESSIONS = 'player_sessions';

export interface PersistedGameSnapshot {
  profile: PlayerProfile;
  settings: PlayerSettings;
  unlockedStickerIds: string[];
  customStickers: StickerDefinition[];
  discoveries: FusionDiscovery[];
  stories: StoryBook[];
  challenges: ChallengeItem[];
  challengeProgress: Record<string, ChallengeProgress>;
  claimedAchievementIds: string[];
  activeRoomId: string | null;
  highestUnlockedLevel?: number;
  activeLevelNumber?: number;
  levelCompletions?: Record<number, LevelCompletionRecord>;
  levelProgress?: Record<number, LevelInProgressRecord>;
  savedAt: string;
}

export interface PlayerSessionRecord {
  sessionId: string;
  displayName: string;
  avatarStickerId: string;
  highestUnlockedLevel: number;
  stars: number;
  rooms: RoomData[];
  snapshot: PersistedGameSnapshot;
  lastPlayedAt: string;
}

export interface PlayerSessionSummary {
  sessionId: string;
  displayName: string;
  avatarStickerId: string;
  highestUnlockedLevel: number;
  stars: number;
  lastPlayedAt: string;
}

let dbPromise: Promise<IDBPDatabase> | null = null;

function canUseIndexedDB(): boolean {
  return typeof indexedDB !== 'undefined';
}

async function getDb(): Promise<IDBPDatabase | null> {
  if (!canUseIndexedDB()) return null;
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(STORE_KV)) {
          db.createObjectStore(STORE_KV);
        }
        if (!db.objectStoreNames.contains(STORE_ROOMS)) {
          const roomStore = db.createObjectStore(STORE_ROOMS, { keyPath: 'id' });
          roomStore.createIndex('updatedAt', 'updatedAt');
        }
        if (!db.objectStoreNames.contains(STORE_SESSIONS)) {
          const sessStore = db.createObjectStore(STORE_SESSIONS, { keyPath: 'sessionId' });
          sessStore.createIndex('lastPlayedAt', 'lastPlayedAt');
        }
      },
    });
  }
  try {
    return await dbPromise;
  } catch {
    return null;
  }
}

export async function saveRoomsToIdb(rooms: RoomData[]): Promise<void> {
  const db = await getDb();
  if (!db) return;
  const tx = db.transaction(STORE_ROOMS, 'readwrite');
  await tx.store.clear();
  for (const room of rooms) {
    await tx.store.put(room);
  }
  await tx.done;
}

export async function loadRoomsFromIdb(): Promise<RoomData[]> {
  const db = await getDb();
  if (!db) return [];
  const all = await db.getAll(STORE_ROOMS);
  return (all as RoomData[]).sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );
}

export async function saveSnapshotToIdb(snapshot: PersistedGameSnapshot): Promise<void> {
  const db = await getDb();
  if (!db) return;
  await db.put(STORE_KV, snapshot, 'main_snapshot');
}

export async function loadSnapshotFromIdb(): Promise<PersistedGameSnapshot | null> {
  const db = await getDb();
  if (!db) return null;
  const data = await db.get(STORE_KV, 'main_snapshot');
  return (data as PersistedGameSnapshot) ?? null;
}

// ================= MULTI-USER PLAYER SESSIONS =================

export async function saveActiveSessionId(sessionId: string | null): Promise<void> {
  const db = await getDb();
  if (!db) return;
  if (sessionId) {
    await db.put(STORE_KV, sessionId, 'active_session_id');
  } else {
    await db.delete(STORE_KV, 'active_session_id');
  }
}

export async function loadActiveSessionId(): Promise<string | null> {
  const db = await getDb();
  if (!db) return null;
  const id = await db.get(STORE_KV, 'active_session_id');
  return typeof id === 'string' ? id : null;
}

export async function savePlayerSession(record: PlayerSessionRecord): Promise<void> {
  const db = await getDb();
  if (!db) return;
  await db.put(STORE_SESSIONS, record);
}

export async function loadPlayerSession(sessionId: string): Promise<PlayerSessionRecord | null> {
  const db = await getDb();
  if (!db) return null;
  const rec = await db.get(STORE_SESSIONS, sessionId);
  return (rec as PlayerSessionRecord) ?? null;
}

export async function listPlayerSessions(): Promise<PlayerSessionSummary[]> {
  const db = await getDb();
  if (!db) return [];
  const all = (await db.getAll(STORE_SESSIONS)) as PlayerSessionRecord[];
  return all
    .sort((a, b) => new Date(b.lastPlayedAt).getTime() - new Date(a.lastPlayedAt).getTime())
    .map((r) => ({
      sessionId: r.sessionId,
      displayName: r.displayName,
      avatarStickerId: r.avatarStickerId,
      highestUnlockedLevel: r.highestUnlockedLevel,
      stars: r.stars,
      lastPlayedAt: r.lastPlayedAt,
    }));
}

export async function deletePlayerSessionFromIdb(sessionId: string): Promise<void> {
  const db = await getDb();
  if (!db) return;
  await db.delete(STORE_SESSIONS, sessionId);
}

export async function clearAllLocalData(): Promise<void> {
  const db = await getDb();
  if (!db) return;
  await db.clear(STORE_KV);
  await db.clear(STORE_ROOMS);
  await db.clear(STORE_SESSIONS);
}
