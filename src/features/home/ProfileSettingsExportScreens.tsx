import React, { useRef, useState } from 'react';
import {
  ArrowLeft,
  Cloud,
  Download,
  Lock,
  Music,
  Save,
  Share2,
  ShieldCheck,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useGameStore } from '@/stores/useGameStore';
import { StickerRenderer } from '@/components/StickerRenderer';
import { IsometricRoomBackdrop } from '@/components/IsometricRoomBackdrop';
import { stickerFrameStyle } from '@/engine/room/roomSpace';
import { RoomViewport } from '@/components/RoomViewport';
import { downloadDataUrl, exportRoomToImage } from '@/engine/rendering/roomExporter';
import {
  isSupabaseConfigured,
  signInCloud,
  signOutCloud,
  signUpCloud,
} from '@/integrations/supabaseClient';
import { soundService } from '@/services/soundService';

export const PlayerProfileScreen: React.FC = () => {
  const store = useGameStore();
  const [name, setName] = useState(store.profile.displayName);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authStatus, setAuthStatus] = useState<string | null>(null);

  const unlockedStickers = store
    .getAllStickers()
    .filter((s) => store.unlockedStickerIds.includes(s.id) || s.isCustom);
  const avatar = store.getStickerById(store.profile.avatarStickerId);

  const handleSignIn = async (mode: 'in' | 'up') => {
    setAuthStatus('Connecting...');
    const res =
      mode === 'in'
        ? await signInCloud(email, password)
        : await signUpCloud(email, password, name);
    if ('error' in res && res.error) {
      setAuthStatus(res.error);
    } else if (res.user) {
      store.updateProfile({ isGuest: false, id: res.user.id, email: res.user.email });
      setAuthStatus('Connected to Cloud Sync!');
    }
  };

  return (
    <div className="flex min-h-[100dvh] flex-col bg-sticktopia-pattern">
      <header className="flex items-center justify-between border-b-[2.5px] border-[#5B425E] bg-[#FFFBF4]/95 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => store.setScreen(store.activeSessionId ? 'home' : 'player-login')}
            className="kawaii-btn flex h-10 items-center gap-1.5 bg-[#FEF08A] px-3 text-sm font-extrabold"
          >
            <ArrowLeft className="h-4 w-4" /> Back
          </button>
          <h1 className="font-display text-2xl font-bold text-[#3B2354]">👤 Player Profile</h1>
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-5xl grid-cols-1 gap-5 p-4 lg:grid-cols-2 sm:p-6">
        <section className="kawaii-card flex flex-col gap-4 p-5">
          <div className="flex items-center gap-4">
            <div className="flex h-20 w-20 items-center justify-center rounded-3xl border-[3px] border-[#5B425E] bg-[#EDE9FE] p-2">
              {avatar && <StickerRenderer sticker={avatar} animation="bounce" />}
            </div>
            <div>
              <h2 className="font-display text-2xl font-bold text-[#3B2354]">
                {store.profile.displayName}
              </h2>
              <p className="text-xs font-extrabold text-[#9F7AEA]">
                Level {store.profile.level} Creative Explorer • ⭐ {store.profile.stars} Stars
              </p>
              <span className="mt-1 inline-block rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-[11px] font-extrabold text-[#166534]">
                {store.profile.isGuest ? 'Offline Guest Mode (Auto-Saved Locally)' : `Cloud Synced (${store.profile.email})`}
              </span>
            </div>
          </div>

          <div className="flex gap-2">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={24}
              className="flex-1 rounded-xl border-2 border-[#C4B5FD] bg-white px-3 py-2 text-sm font-bold"
            />
            <button
              type="button"
              onClick={() => {
                store.updateProfile({ displayName: name.trim() || 'Creative Explorer' });
                store.showToast('Updated explorer name!', 'success');
              }}
              className="kawaii-btn bg-[#6EE7B7] px-4 py-2 text-xs font-extrabold"
            >
              Save Name
            </button>
          </div>

          <div>
            <div className="mb-2 text-xs font-extrabold uppercase text-[#7C5B82]">
              Choose Sticker Avatar
            </div>
            <div className="grid max-h-44 grid-cols-5 gap-2 overflow-y-auto p-1 kawaii-scroll">
              {unlockedStickers.slice(0, 20).map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    store.updateProfile({ avatarStickerId: s.id });
                    soundService.playClick();
                  }}
                  className={`flex h-14 items-center justify-center rounded-2xl border-2 p-1.5 ${
                    store.profile.avatarStickerId === s.id
                      ? 'border-[#5B425E] bg-[#FEF08A]'
                      : 'border-[#E9D5FF] bg-white'
                  }`}
                >
                  <StickerRenderer sticker={s} livingEnabled={false} dieCut={false} />
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="flex flex-col gap-5">
          {/* Stats Card */}
          <div className="kawaii-card p-5">
            <h2 className="mb-3 font-display text-xl font-bold text-[#3B2354]">📊 Creative Stats</h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {[
                ['Rooms Built', store.rooms.length, '🏠'],
                ['Stickers Placed', store.profile.stats.stickersPlaced, '✨'],
                ['Fusions Found', store.profile.stats.fusionsDiscovered, '🔮'],
                ['Drawn Stickers', store.profile.stats.stickersDrawn, '🎨'],
                ['Stories Made', store.stories.length, '📖'],
                ['Challenges Done', store.profile.stats.challengesCompleted, '🏆'],
              ].map(([label, value, emoji]) => (
                <div
                  key={String(label)}
                  className="rounded-2xl border-2 border-[#E9D5FF] bg-[#FAF5FF] p-3 text-center"
                >
                  <div className="text-xl">{emoji}</div>
                  <div className="font-display text-2xl font-bold text-[#3B2354]">{value}</div>
                  <div className="text-[11px] font-bold text-[#7C5B82]">{label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Optional Cloud Sync Account (Parent-managed) */}
          <div className="kawaii-card p-5">
            <div className="mb-2 flex items-center gap-2">
              <Cloud className="h-5 w-5 text-[#9F7AEA]" />
              <h2 className="font-display text-lg font-bold text-[#3B2354]">
                Cloud Backup (Optional)
              </h2>
            </div>
            <p className="mb-3 text-xs font-semibold text-[#7C5B82]">
              {isSupabaseConfigured
                ? 'Sign in with a parent email to sync rooms across iPad, phone, and computer.'
                : 'Guest Mode is active! Your rooms auto-save offline in IndexedDB. Add Supabase keys in .env.local to enable multi-device cloud sync.'}
            </p>
            {!store.profile.isGuest ? (
              <button
                type="button"
                onClick={async () => {
                  await signOutCloud();
                  store.updateProfile({ isGuest: true, email: undefined });
                  setAuthStatus('Signed out — back in local Guest Mode.');
                }}
                className="kawaii-btn bg-[#FCE7F3] px-4 py-2 text-xs font-extrabold"
              >
                Sign Out
              </button>
            ) : (
              <div className="flex flex-col gap-2">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Parent email"
                  className="rounded-xl border-2 border-[#C4B5FD] bg-white px-3 py-1.5 text-xs font-bold"
                />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  className="rounded-xl border-2 border-[#C4B5FD] bg-white px-3 py-1.5 text-xs font-bold"
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleSignIn('in')}
                    className="kawaii-btn flex-1 bg-[#DDD6FE] py-2 text-xs font-extrabold"
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSignIn('up')}
                    className="kawaii-btn flex-1 bg-[#E0F2FE] py-2 text-xs font-extrabold"
                  >
                    Register
                  </button>
                </div>
              </div>
            )}
            {authStatus && <p className="mt-2 text-xs font-bold text-[#9F7AEA]">{authStatus}</p>}
          </div>
        </section>
      </main>
    </div>
  );
};

export const SettingsScreen: React.FC = () => {
  const store = useGameStore();
  const { settings } = store;
  const [pinInput, setPinInput] = useState('');
  const [parentUnlocked, setParentUnlocked] = useState(!settings.parentalControls.pinEnabled);

  return (
    <div className="flex min-h-[100dvh] flex-col bg-sticktopia-pattern">
      <header className="flex items-center justify-between border-b-[2.5px] border-[#5B425E] bg-[#FFFBF4]/95 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => store.setScreen(store.activeSessionId ? 'home' : 'player-login')}
            className="kawaii-btn flex h-10 items-center gap-1.5 bg-[#FEF08A] px-3 text-sm font-extrabold"
          >
            <ArrowLeft className="h-4 w-4" /> Back
          </button>
          <h1 className="font-display text-2xl font-bold text-[#3B2354]">⚙️ Settings & Safety</h1>
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-4xl grid-cols-1 gap-5 p-4 md:grid-cols-2 sm:p-6">
        {/* Audio & Accessibility */}
        <section className="kawaii-card flex flex-col gap-4 p-5">
          <h2 className="font-display text-xl font-bold text-[#3B2354]">🔊 Audio & Comfort</h2>

          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-sm font-extrabold">
              {settings.soundEnabled ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
              Sound Effects
            </span>
            <button
              type="button"
              onClick={() => store.updateSettings({ soundEnabled: !settings.soundEnabled })}
              className={`kawaii-btn px-4 py-1.5 text-xs font-extrabold ${
                settings.soundEnabled ? 'bg-[#6EE7B7]' : 'bg-[#E2E8F0]'
              }`}
            >
              {settings.soundEnabled ? 'ON' : 'MUTED'}
            </button>
          </div>

          <div>
            <div className="mb-1 flex justify-between text-xs font-extrabold text-[#7C5B82]">
              <span>Sound Effects Volume</span>
              <span>{Math.round(settings.soundVolume * 100)}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={settings.soundVolume}
              onChange={(e) => store.updateSettings({ soundVolume: Number(e.target.value) })}
              className="w-full accent-[#9F7AEA]"
            />
          </div>

          <div className="flex items-center justify-between pt-1">
            <span className="flex items-center gap-2 text-sm font-extrabold">
              <Music className="h-5 w-5" />
              Cozy Background Music
            </span>
            <button
              type="button"
              onClick={() => {
                const next = !settings.musicEnabled;
                store.updateSettings({ musicEnabled: next });
                if (next) soundService.unlockAndStartMusic();
              }}
              className={`kawaii-btn px-4 py-1.5 text-xs font-extrabold ${
                settings.musicEnabled ? 'bg-[#FBCFE8]' : 'bg-[#E2E8F0]'
              }`}
            >
              {settings.musicEnabled ? 'ON' : 'OFF'}
            </button>
          </div>

          <div>
            <div className="mb-1 flex justify-between text-xs font-extrabold text-[#7C5B82]">
              <span>Music Volume</span>
              <span>{Math.round((settings.musicVolume ?? 0.35) * 100)}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={settings.musicVolume ?? 0.35}
              onChange={(e) => store.updateSettings({ musicVolume: Number(e.target.value) })}
              className="w-full accent-[#F472B6]"
            />
          </div>

          {[
            ['Living Sticker Animations', 'livingStickersEnabled'] as const,
            ['Reduced Motion (Calm Mode)', 'reducedMotion'] as const,
            ['High Contrast Text', 'highContrastText'] as const,
            ['Snap-to-Grid by Default', 'snapToGridDefault'] as const,
          ].map(([label, key]) => (
            <label key={key} className="flex cursor-pointer items-center justify-between">
              <span className="text-sm font-bold text-[#3B2354]">{label}</span>
              <input
                type="checkbox"
                checked={settings[key]}
                onChange={(e) => store.updateSettings({ [key]: e.target.checked })}
                className="h-5 w-5 accent-[#9F7AEA]"
              />
            </label>
          ))}
        </section>

        {/* Child Safety & Parental Controls */}
        <section className="kawaii-card flex flex-col gap-4 p-5">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-6 w-6 text-[#10B981]" />
            <h2 className="font-display text-xl font-bold text-[#3B2354]">
              Child-Safe & Parental Controls
            </h2>
          </div>

          <div className="rounded-2xl border-2 border-[#BBF7D0] bg-[#ECFDF5] p-3 text-xs font-bold text-[#065F46]">
            ✅ Built safe for ages 6+: No public chat, no stranger messaging, no ads, no loot boxes,
            no manipulative purchases, and private-by-default rooms.
          </div>

          {!parentUnlocked ? (
            <div className="flex flex-col gap-2 rounded-2xl border-2 border-[#E9D5FF] bg-[#FAF5FF] p-3">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#3B2354]">
                <Lock className="h-4 w-4" /> Enter Parent PIN (default: 1234)
              </div>
              <div className="flex gap-2">
                <input
                  type="password"
                  maxLength={4}
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  className="w-28 rounded-xl border-2 border-[#5B425E] bg-white px-3 py-1.5 text-sm font-bold"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (pinInput === settings.parentalControls.parentPin) {
                      setParentUnlocked(true);
                    } else {
                      store.showToast('Incorrect PIN (default is 1234)', 'info');
                    }
                  }}
                  className="kawaii-btn bg-[#DDD6FE] px-4 py-1.5 text-xs font-extrabold"
                >
                  Unlock
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {(
                [
                  ['Allow Room Image Export (PNG/JPEG)', 'allowExport'],
                  ['Allow Device Share Sheet', 'allowWebShare'],
                  ['Allow Importing Personal Artwork', 'allowImageImport'],
                  ['Lock Parental Controls with PIN', 'pinEnabled'],
                ] as const
              ).map(([label, key]) => (
                <label key={key} className="flex cursor-pointer items-center justify-between">
                  <span className="text-sm font-bold text-[#3B2354]">{label}</span>
                  <input
                    type="checkbox"
                    checked={settings.parentalControls[key]}
                    onChange={(e) => store.updateParentalControls({ [key]: e.target.checked })}
                    className="h-5 w-5 accent-[#9F7AEA]"
                  />
                </label>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

export const SaveAndExportScreen: React.FC = () => {
  const store = useGameStore();
  const room = store.getActiveRoom();
  const previewContainerRef = useRef<HTMLDivElement | null>(null);

  const [format, setFormat] = useState<'png' | 'jpeg'>('png');
  const [quality, setQuality] = useState(0.92);
  const [exporting, setExporting] = useState(false);

  const getStickersMap = () => {
    const map: Record<string, NonNullable<ReturnType<typeof store.getStickerById>>> = {};
    for (const s of store.getAllStickers()) map[s.id] = s;
    return map;
  };

  const renderExportUrl = async (): Promise<string> => {
    const svgEl = previewContainerRef.current?.querySelector('svg') ?? null;
    return exportRoomToImage(room, svgEl, getStickersMap(), { format, quality, scale: 2 });
  };

  const handleDownload = async () => {
    if (!store.settings.parentalControls.allowExport) {
      store.showToast('Exporting is disabled in Parental Controls.', 'info');
      return;
    }
    setExporting(true);
    try {
      const url = await renderExportUrl();
      const safeName = room.name.replace(/[^a-z0-9-_]+/gi, '-').toLowerCase() || 'sticker-room';
      downloadDataUrl(url, `${safeName}.${format}`);
      soundService.playCelebrate();
      store.showToast(`Exported ${format.toUpperCase()} image!`, 'success');
    } finally {
      setExporting(false);
    }
  };

  const handleWebShare = async () => {
    if (!store.settings.parentalControls.allowWebShare) {
      store.showToast('Sharing is disabled in Parental Controls.', 'info');
      return;
    }
    setExporting(true);
    try {
      const url = await renderExportUrl();
      const res = await fetch(url);
      const blob = await res.blob();
      const file = new File([blob], `${room.name}.${format}`, { type: blob.type });
      if (navigator.share && navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          title: `${room.name} — TJ Sticktopia`,
          text: 'Look at the sticker room I built in TJ Sticktopia!',
          files: [file],
        });
      } else {
        downloadDataUrl(url, `${room.name}.${format}`);
        store.showToast('Downloaded image (Web Share not supported on this browser)', 'info');
      }
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="flex min-h-[100dvh] flex-col bg-sticktopia-pattern">
      <header className="flex items-center justify-between border-b-[2.5px] border-[#5B425E] bg-[#FFFBF4]/95 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => store.setScreen('room-editor')}
            className="kawaii-btn flex h-10 items-center gap-1.5 bg-[#FEF08A] px-3 text-sm font-extrabold"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Editor
          </button>
          <h1 className="font-display text-2xl font-bold text-[#3B2354]">📸 Save & Export Room</h1>
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-5xl flex-1 grid-cols-1 gap-5 p-4 lg:grid-cols-[1.35fr_1fr] sm:p-6">
        <section className="kawaii-card p-4">
          <RoomViewport
            className="w-full rounded-2xl border-2 border-[#5B425E]"
          >
          <div ref={previewContainerRef} className="relative h-full w-full">
            <IsometricRoomBackdrop themeId={room.themeId} customization={room.customization} />
            {room.objects
              .filter((o) => !o.hidden)
              .sort((a, b) => a.zIndex - b.zIndex)
              .map((obj) => {
                const def = store.getStickerById(obj.stickerId);
                if (!def) return null;
                return (
                  <div
                    key={obj.id}
                    style={stickerFrameStyle({
                      x: obj.x,
                      y: obj.y,
                      width: obj.width,
                      height: obj.height,
                      rotation: obj.rotation,
                      scaleX: obj.scaleX,
                      scaleY: obj.scaleY,
                    })}
                    className="pointer-events-none absolute"
                  >
                    <StickerRenderer sticker={def} livingEnabled={false} dieCut={true} />
                  </div>
                );
              })}
          </div>
          </RoomViewport>
          <p className="mt-2 text-center text-xs font-bold text-[#7C5B82]">
            "{room.name}" • {room.objects.length} stickers • Auto-saved locally{' '}
            {store.lastSavedAt ? `at ${new Date(store.lastSavedAt).toLocaleTimeString()}` : ''}
          </p>
        </section>

        <section className="kawaii-card flex flex-col gap-4 p-5">
          <h2 className="font-display text-xl font-bold text-[#3B2354]">Export Options</h2>

          <div>
            <div className="mb-1.5 text-xs font-extrabold uppercase text-[#7C5B82]">Image Format</div>
            <div className="flex gap-2">
              {(['png', 'jpeg'] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFormat(f)}
                  className={`flex-1 rounded-xl border-2 py-2 text-sm font-extrabold uppercase ${
                    format === f ? 'border-[#5B425E] bg-[#FEF08A]' : 'border-[#E9D5FF] bg-white'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          {format === 'jpeg' && (
            <div>
              <div className="mb-1 flex justify-between text-xs font-extrabold text-[#7C5B82]">
                <span>JPEG Compression Quality</span>
                <span>{Math.round(quality * 100)}%</span>
              </div>
              <input
                type="range"
                min={0.5}
                max={1}
                step={0.05}
                value={quality}
                onChange={(e) => setQuality(Number(e.target.value))}
                className="w-full accent-[#9F7AEA]"
              />
            </div>
          )}

          <button
            type="button"
            disabled={exporting}
            onClick={handleDownload}
            className="kawaii-btn flex items-center justify-center gap-2 bg-[#6EE7B7] py-3 font-display text-base font-bold"
          >
            <Download className="h-5 w-5" /> {exporting ? 'Rendering...' : `Download ${format.toUpperCase()}`}
          </button>

          <button
            type="button"
            disabled={exporting}
            onClick={handleWebShare}
            className="kawaii-btn flex items-center justify-center gap-2 bg-[#F9A8D4] py-3 font-display text-base font-bold"
          >
            <Share2 className="h-5 w-5" /> Share Creation
          </button>

          <div className="mt-auto flex flex-col gap-2 border-t-2 border-[#EDE9FE] pt-3">
            <button
              type="button"
              onClick={async () => {
                await store.persistNow();
                store.showToast('Saved offline to device storage!', 'success');
              }}
              className="kawaii-btn flex items-center justify-center gap-2 bg-[#DDD6FE] py-2.5 text-xs font-extrabold"
            >
              <Save className="h-4 w-4" /> Save Offline Copy (IndexedDB)
            </button>
            <button
              type="button"
              onClick={async () => {
                const res = await store.syncActiveRoomToCloud();
                if (!res.synced) store.showToast(res.error ?? 'Saved locally', 'info');
              }}
              className="kawaii-btn flex items-center justify-center gap-2 bg-[#E0F2FE] py-2.5 text-xs font-extrabold"
            >
              <Cloud className="h-4 w-4" /> Sync to Cloud
            </button>
          </div>
        </section>
      </main>
    </div>
  );
};
