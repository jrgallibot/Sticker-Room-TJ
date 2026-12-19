import React, { useState } from 'react';
import { ArrowLeft, Copy, Heart, Play, Plus, Shuffle, Sparkles, Trash2 } from 'lucide-react';
import { useGameStore } from '@/stores/useGameStore';
import { ROOM_THEMES, ROOM_THEMES_BY_ID } from '@/assets/themes/roomThemes';
import { PROCEDURAL_ROOM_PROMPTS } from '@/engine/challenges/challengeEngine';
import { IsometricRoomBackdrop } from '@/components/IsometricRoomBackdrop';
import { stickerFrameStyle } from '@/engine/room/roomSpace';
import { RoomViewport } from '@/components/RoomViewport';
import { StickerRenderer } from '@/components/StickerRenderer';
import type { RoomThemeId } from '@/types';

export const MyRoomsScreen: React.FC = () => {
  const store = useGameStore();

  return (
    <div className="flex min-h-[100dvh] flex-col bg-sticktopia-pattern">
      <header className="flex items-center justify-between border-b-[2.5px] border-[#5B425E] bg-[#FFFBF4]/95 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => store.setScreen('home')}
            className="kawaii-btn flex h-10 items-center gap-1.5 bg-[#FEF08A] px-3 text-sm font-extrabold"
          >
            <ArrowLeft className="h-4 w-4" /> Home
          </button>
          <h1 className="font-display text-2xl font-bold text-[#3B2354]">
            🏠 My Rooms ({store.rooms.length})
          </h1>
        </div>
        <button
          type="button"
          onClick={() => store.setScreen('room-create')}
          className="kawaii-btn flex items-center gap-1.5 bg-[#6EE7B7] px-4 py-2 text-sm font-extrabold"
        >
          <Plus className="h-4 w-4" /> New Room
        </button>
      </header>

      <main className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-5 p-4 sm:grid-cols-2 lg:grid-cols-3 sm:p-6">
        {store.rooms.map((room) => {
          const theme = ROOM_THEMES_BY_ID[room.themeId];
          return (
            <article key={room.id} className="kawaii-card flex flex-col overflow-hidden p-3">
              <RoomViewport
                onClick={() => store.openRoom(room.id)}
                className="w-full cursor-pointer rounded-2xl border-2 border-[#5B425E]"
              >
                <IsometricRoomBackdrop
                  themeId={room.themeId}
                  customization={room.customization}
                />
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
                        <StickerRenderer sticker={def} livingEnabled={false} dieCut={false} />
                      </div>
                    );
                  })}
              </RoomViewport>

              <div className="mt-3 flex items-start justify-between gap-2 px-1">
                <div className="min-w-0">
                  <h2 className="truncate font-display text-lg font-bold text-[#3B2354]">
                    {room.name}
                  </h2>
                  <p className="text-xs font-bold text-[#7C5B82]">
                    {theme?.iconEmoji} {theme?.name} • {room.objects.length} stickers
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => store.toggleFavoriteRoom(room.id)}
                  className="rounded-xl p-1.5 hover:bg-[#FCE7F3]"
                  aria-label="Favorite room"
                >
                  <Heart
                    className={`h-5 w-5 ${
                      room.isFavorite ? 'fill-[#F472B6] text-[#5B425E]' : 'text-[#7C5B82]'
                    }`}
                  />
                </button>
              </div>

              <div className="mt-3 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => store.openRoom(room.id)}
                  className="kawaii-btn flex flex-1 items-center justify-center gap-1.5 bg-[#DDD6FE] py-2 text-xs font-extrabold"
                >
                  <Play className="h-3.5 w-3.5" /> Open
                </button>
                <button
                  type="button"
                  onClick={() => store.duplicateRoom(room.id)}
                  className="kawaii-btn flex items-center justify-center bg-[#E0F2FE] px-3 py-2 text-xs font-extrabold"
                  title="Duplicate room"
                >
                  <Copy className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => store.deleteRoom(room.id)}
                  className="kawaii-btn flex items-center justify-center bg-[#FCE7F3] px-3 py-2 text-xs font-extrabold text-[#9D174D]"
                  title="Delete room"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </article>
          );
        })}
      </main>
    </div>
  );
};

export const RoomCreationScreen: React.FC = () => {
  const store = useGameStore();
  const [name, setName] = useState('My New Sticker World');
  const [selectedTheme, setSelectedTheme] = useState<RoomThemeId>('dream-bedroom');
  const [startEmpty, setStartEmpty] = useState(true);
  const [promptHint, setPromptHint] = useState<string | null>(null);

  const handleSurprisePrompt = () => {
    const pick = PROCEDURAL_ROOM_PROMPTS[Math.floor(Math.random() * PROCEDURAL_ROOM_PROMPTS.length)];
    setName(pick.title);
    setSelectedTheme(pick.themeId);
    setPromptHint(pick.prompt);
  };

  const activeTheme = ROOM_THEMES_BY_ID[selectedTheme];

  return (
    <div className="flex min-h-[100dvh] flex-col bg-sticktopia-pattern">
      <header className="flex items-center justify-between border-b-[2.5px] border-[#5B425E] bg-[#FFFBF4]/95 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => store.setScreen('home')}
            className="kawaii-btn flex h-10 items-center gap-1.5 bg-[#FEF08A] px-3 text-sm font-extrabold"
          >
            <ArrowLeft className="h-4 w-4" /> Home
          </button>
          <h1 className="font-display text-2xl font-bold text-[#3B2354]">✨ Create Infinite Room</h1>
        </div>
        <button
          type="button"
          onClick={handleSurprisePrompt}
          className="kawaii-btn flex items-center gap-1.5 bg-[#F5D0FE] px-4 py-2 text-xs font-extrabold sm:text-sm"
        >
          <Shuffle className="h-4 w-4" /> Surprise Prompt!
        </button>
      </header>

      <main className="mx-auto grid w-full max-w-6xl flex-1 grid-cols-1 gap-5 p-4 lg:grid-cols-[1fr_1.2fr] sm:p-6">
        {/* Live Preview + Name */}
        <section className="kawaii-card flex flex-col gap-4 p-5">
          <RoomViewport className="w-full rounded-2xl border-2 border-[#5B425E]">
            <IsometricRoomBackdrop themeId={selectedTheme} customization={activeTheme.defaults} />
          </RoomViewport>

          {promptHint && (
            <div className="rounded-2xl border-2 border-[#C4B5FD] bg-[#FAF5FF] p-3 text-xs font-bold text-[#3B2354]">
              💡 Creative Idea: {promptHint}
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-extrabold uppercase text-[#7C5B82]">
              Room Name
            </label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={32}
              className="w-full rounded-2xl border-2 border-[#5B425E] bg-white px-4 py-2.5 text-sm font-bold"
            />
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setStartEmpty(true)}
              className={`flex-1 rounded-xl border-2 py-2 text-xs font-extrabold ${
                startEmpty ? 'border-[#5B425E] bg-[#FEF08A]' : 'border-[#E9D5FF] bg-white'
              }`}
            >
              Empty Canvas
            </button>
            <button
              type="button"
              onClick={() => setStartEmpty(false)}
              className={`flex-1 rounded-xl border-2 py-2 text-xs font-extrabold ${
                !startEmpty ? 'border-[#5B425E] bg-[#FEF08A]' : 'border-[#E9D5FF] bg-white'
              }`}
            >
              Starter Stickers
            </button>
          </div>

          <button
            type="button"
            onClick={() => store.createRoom(name, selectedTheme, startEmpty)}
            className="kawaii-btn mt-auto flex items-center justify-center gap-2 bg-[#6EE7B7] py-3.5 font-display text-lg font-bold text-[#3B2354]"
          >
            <Sparkles className="h-5 w-5" /> Create & Decorate!
          </button>
        </section>

        {/* All 12 Themes Picker */}
        <section className="kawaii-card p-5">
          <h2 className="mb-3 font-display text-xl font-bold text-[#3B2354]">
            Choose a World Theme (12 Worlds)
          </h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {ROOM_THEMES.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setSelectedTheme(t.id)}
                className={`flex flex-col items-start gap-1 rounded-2xl border-2 p-3 text-left transition ${
                  selectedTheme === t.id
                    ? 'border-[#5B425E] bg-[#EDE9FE] shadow-[0_4px_0_#5B425E]'
                    : 'border-[#E9D5FF] bg-white hover:bg-[#FAF5FF]'
                }`}
              >
                <span className="text-2xl">{t.iconEmoji}</span>
                <div className="font-display text-sm font-bold text-[#3B2354]">{t.name}</div>
                <div className="line-clamp-2 text-[11px] font-semibold text-[#7C5B82]">
                  {t.tagline}
                </div>
              </button>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
};

export const ThemeSelectionScreen: React.FC = () => {
  const store = useGameStore();

  return (
    <div className="flex min-h-[100dvh] flex-col bg-sticktopia-pattern">
      <header className="flex items-center justify-between border-b-[2.5px] border-[#5B425E] bg-[#FFFBF4]/95 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => store.setScreen('home')}
            className="kawaii-btn flex h-10 items-center gap-1.5 bg-[#FEF08A] px-3 text-sm font-extrabold"
          >
            <ArrowLeft className="h-4 w-4" /> Home
          </button>
          <h1 className="font-display text-2xl font-bold text-[#3B2354]">
            🎨 Room Theme Gallery
          </h1>
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-5 p-4 sm:grid-cols-2 lg:grid-cols-3 sm:p-6">
        {ROOM_THEMES.map((t) => (
          <div key={t.id} className="kawaii-card flex flex-col gap-3 p-4">
            <RoomViewport className="w-full rounded-2xl border-2 border-[#5B425E]">
              <IsometricRoomBackdrop themeId={t.id} customization={t.defaults} />
            </RoomViewport>
            <div>
              <h2 className="font-display text-lg font-bold text-[#3B2354]">
                {t.iconEmoji} {t.name}
              </h2>
              <p className="text-xs font-semibold text-[#7C5B82]">{t.description}</p>
            </div>
            <div className="mt-auto flex gap-2">
              <button
                type="button"
                onClick={() => {
                  store.setActiveRoomTheme(t.id);
                  store.setScreen('room-editor');
                }}
                className="kawaii-btn flex-1 bg-[#DDD6FE] py-2 text-xs font-extrabold"
              >
                Apply to Current Room
              </button>
              <button
                type="button"
                onClick={() => store.createRoom(`My ${t.name}`, t.id, false)}
                className="kawaii-btn flex-1 bg-[#6EE7B7] py-2 text-xs font-extrabold"
              >
                New Room +
              </button>
            </div>
          </div>
        ))}
      </main>
    </div>
  );
};
