import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Play,
  Plus,
  Save,
  Square,
  Trash2,
} from 'lucide-react';
import { useGameStore } from '@/stores/useGameStore';
import { ROOM_THEMES } from '@/assets/themes/roomThemes';
import { IsometricRoomBackdrop } from '@/components/IsometricRoomBackdrop';
import { StickerRenderer } from '@/components/StickerRenderer';
import type { RoomThemeId, StoryActionType, StoryBook, StoryScene } from '@/types';
import { createId } from '@/utils/id';
import { soundService } from '@/services/soundService';

const STORY_ACTIONS: Array<{ id: StoryActionType; label: string }> = [
  { id: 'bounce-joy', label: 'Bounce with Joy' },
  { id: 'float-magic', label: 'Float Magically' },
  { id: 'walk-across', label: 'Explore Across' },
  { id: 'spin-dance', label: 'Spin & Dance' },
  { id: 'enter-pop', label: 'Pop In!' },
  { id: 'sparkle-wave', label: 'Sparkle Wave' },
];

export const StoryBuilderScreen: React.FC = () => {
  const store = useGameStore();
  const [selectedStoryId, setSelectedStoryId] = useState<string>(store.stories[0]?.id ?? '');
  const activeStory = store.stories.find((s) => s.id === selectedStoryId) ?? store.stories[0];

  const [draft, setDraft] = useState<StoryBook>(() =>
    activeStory
      ? { ...activeStory, scenes: activeStory.scenes.map((sc) => ({ ...sc, cues: [...sc.cues] })) }
      : {
          id: createId('story'),
          title: 'My Magical Adventure',
          description: 'An original interactive sticker story!',
          scenes: [
            {
              id: createId('scene'),
              title: 'Scene 1',
              narration: 'A friendly cat discovers a secret room full of sparkles!',
              roomId: store.activeRoomId,
              themeId: 'fantasy-castle',
              transition: 'sparkle',
              durationMs: 3200,
              cues: [
                {
                  objectId: createId('cue'),
                  stickerId: 'mochi-cat',
                  action: 'bounce-joy',
                  speechBubble: 'Look at this castle! ✨',
                },
              ],
            },
          ],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        }
  );

  const [activeSceneIdx, setActiveSceneIdx] = useState(0);
  const [playing, setPlaying] = useState(false);

  const currentScene = draft.scenes[activeSceneIdx] ?? draft.scenes[0];
  const unlockedCharacters = store
    .getAllStickers()
    .filter((s) => store.unlockedStickerIds.includes(s.id) || s.isCustom);

  useEffect(() => {
    if (!playing) return;
    soundService.playSparkle();
    const timer = setTimeout(() => {
      if (activeSceneIdx < draft.scenes.length - 1) {
        setActiveSceneIdx((i) => i + 1);
      } else {
        setPlaying(false);
        soundService.playCelebrate();
      }
    }, currentScene?.durationMs ?? 3200);
    return () => clearTimeout(timer);
  }, [playing, activeSceneIdx, draft.scenes.length, currentScene?.durationMs]);

  const updateCurrentScene = (patch: Partial<StoryScene>) => {
    setDraft((prev) => ({
      ...prev,
      scenes: prev.scenes.map((sc, i) => (i === activeSceneIdx ? { ...sc, ...patch } : sc)),
      updatedAt: new Date().toISOString(),
    }));
  };

  const handleAddScene = () => {
    const newScene: StoryScene = {
      id: createId('scene'),
      title: `Chapter ${draft.scenes.length + 1}`,
      narration: 'Our friends discover an exciting new place!',
      roomId: store.activeRoomId,
      themeId: ROOM_THEMES[draft.scenes.length % ROOM_THEMES.length].id,
      transition: 'sparkle',
      durationMs: 3200,
      cues: [
        {
          objectId: createId('cue'),
          stickerId: 'marshmallow-bunny',
          action: 'float-magic',
          speechBubble: 'Woohoo! 🌟',
        },
      ],
    };
    setDraft((prev) => ({ ...prev, scenes: [...prev.scenes, newScene] }));
    setActiveSceneIdx(draft.scenes.length);
    soundService.playClick();
  };

  const handleDeleteScene = (idx: number) => {
    if (draft.scenes.length <= 1) return;
    setDraft((prev) => ({ ...prev, scenes: prev.scenes.filter((_, i) => i !== idx) }));
    setActiveSceneIdx(Math.max(0, idx - 1));
  };

  const handleCreateNewStory = () => {
    const fresh: StoryBook = {
      id: createId('story'),
      title: 'New Sticker Adventure',
      description: 'Created in Story Mode!',
      scenes: [
        {
          id: createId('scene'),
          title: 'Chapter 1: Blastoff!',
          narration: 'Beep-Boop Bot boards a pastel rocket to visit Space Cat!',
          roomId: store.activeRoomId,
          themeId: 'space-adventure',
          transition: 'zoom',
          durationMs: 3200,
          cues: [
            {
              objectId: createId('cue'),
              stickerId: 'beep-robot',
              action: 'spin-dance',
              speechBubble: 'Ready for space! 🚀',
            },
          ],
        },
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setDraft(fresh);
    setSelectedStoryId(fresh.id);
    setActiveSceneIdx(0);
    setPlaying(false);
  };

  const cue = currentScene.cues[0];
  const cueSticker = cue ? store.getStickerById(cue.stickerId) : undefined;
  const themeDef = ROOM_THEMES.find((t) => t.id === currentScene.themeId) ?? ROOM_THEMES[0];

  const getCharacterMotion = (action?: StoryActionType) => {
    if (store.settings.reducedMotion) return {};
    switch (action) {
      case 'walk-across':
        return { x: [-90, 90, 0], transition: { duration: 2.6, repeat: Infinity } };
      case 'float-magic':
        return { y: [0, -24, 0], transition: { duration: 2.2, repeat: Infinity } };
      case 'spin-dance':
        return { rotate: [0, -14, 14, 0], scale: [1, 1.08, 1], transition: { duration: 1.6, repeat: Infinity } };
      case 'enter-pop':
        return { scale: [0.3, 1.15, 1], transition: { duration: 0.7 } };
      case 'sparkle-wave':
        return { rotate: [-8, 8, -8], y: [0, -8, 0], transition: { duration: 1.4, repeat: Infinity } };
      case 'bounce-joy':
      default:
        return { y: [0, -18, 0], transition: { duration: 1.1, repeat: Infinity } };
    }
  };

  return (
    <div className="flex min-h-[100dvh] flex-col bg-sticktopia-pattern">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b-[2.5px] border-[#5B425E] bg-[#FFFBF4]/95 px-4 py-2.5">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => store.setScreen('home')}
            className="kawaii-btn flex h-10 items-center gap-1.5 bg-[#FEF08A] px-3 text-sm font-extrabold"
          >
            <ArrowLeft className="h-4 w-4" /> Home
          </button>
          <div>
            <h1 className="font-display text-xl font-bold text-[#3B2354]">📖 Sticker Story Mode</h1>
            <p className="text-xs font-bold text-[#7C5B82]">
              Arrange rooms, characters, speech bubbles, and play your story!
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCreateNewStory}
            className="kawaii-btn flex h-9 items-center gap-1 bg-white px-3 text-xs font-extrabold"
          >
            <Plus className="h-4 w-4" /> New Story
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying((p) => {
                if (!p) setActiveSceneIdx(0);
                return !p;
              });
            }}
            className={`kawaii-btn flex h-9 items-center gap-1 px-4 text-xs font-extrabold ${
              playing ? 'bg-[#F9A8D4]' : 'bg-[#6EE7B7]'
            }`}
          >
            {playing ? <Square className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            {playing ? 'Stop Theater' : 'Play Story!'}
          </button>
          <button
            type="button"
            onClick={() => store.saveStory(draft)}
            className="kawaii-btn flex h-9 items-center gap-1 bg-[#DDD6FE] px-3 text-xs font-extrabold"
          >
            <Save className="h-4 w-4" /> Save
          </button>
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-6xl flex-1 grid-cols-1 gap-4 p-4 lg:grid-cols-[1.35fr_1fr]">
        {/* Left: Live Story Theater Stage */}
        <section className="flex flex-col gap-3">
          <div className="kawaii-card relative aspect-[10/7] w-full overflow-hidden p-2">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentScene.id}
                initial={{ opacity: 0, scale: currentScene.transition === 'zoom' ? 0.92 : 1 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.45 }}
                className="relative h-full w-full"
              >
                <IsometricRoomBackdrop
                  themeId={currentScene.themeId}
                  customization={themeDef.defaults}
                />

                {/* Animated Star Character */}
                {cueSticker && (
                  <motion.div
                    animate={getCharacterMotion(cue.action)}
                    className="absolute left-1/2 top-[56%] flex -translate-x-1/2 -translate-y-1/2 flex-col items-center"
                  >
                    {cue.speechBubble && (
                      <div className="mb-2 rounded-2xl border-2 border-[#5B425E] bg-white px-3.5 py-1.5 text-xs font-extrabold text-[#3B2354] shadow-md sm:text-sm">
                        {cue.speechBubble}
                      </div>
                    )}
                    <div className="h-28 w-28 sm:h-36 sm:w-36">
                      <StickerRenderer sticker={cueSticker} livingEnabled={false} dieCut={true} />
                    </div>
                  </motion.div>
                )}

                {/* Storybook Narration Bar */}
                <div className="absolute bottom-3 left-3 right-3 rounded-2xl border-2 border-[#5B425E] bg-[#FFFBF4]/95 px-4 py-2.5 shadow-lg">
                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#9F7AEA]">
                    {draft.title} • {currentScene.title}
                  </div>
                  <p className="text-sm font-bold text-[#3B2354]">{currentScene.narration}</p>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Scene Timeline Strip */}
          <div className="kawaii-card flex items-center gap-2 overflow-x-auto p-3 kawaii-scroll">
            <button
              type="button"
              onClick={() => setActiveSceneIdx((i) => Math.max(0, i - 1))}
              disabled={activeSceneIdx === 0}
              className="rounded-xl border-2 border-[#5B425E] bg-white p-1.5 disabled:opacity-40"
              aria-label="Previous scene"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            {draft.scenes.map((sc, idx) => (
              <div
                key={sc.id}
                onClick={() => {
                  setPlaying(false);
                  setActiveSceneIdx(idx);
                }}
                className={`flex shrink-0 cursor-pointer items-center gap-2 rounded-2xl border-2 px-3 py-1.5 text-xs font-extrabold ${
                  idx === activeSceneIdx
                    ? 'border-[#5B425E] bg-[#FEF08A] shadow-[0_2px_0_#5B425E]'
                    : 'border-[#E9D5FF] bg-white'
                }`}
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>{sc.title}</span>
                {draft.scenes.length > 1 && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteScene(idx);
                    }}
                    className="ml-1 text-[#9D174D] hover:scale-110"
                    aria-label="Delete scene"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            ))}

            <button
              type="button"
              onClick={handleAddScene}
              className="flex shrink-0 items-center gap-1 rounded-2xl border-2 border-dashed border-[#9F7AEA] bg-[#F5F3FF] px-3 py-1.5 text-xs font-extrabold text-[#3B2354] hover:bg-[#EDE9FE]"
            >
              <Plus className="h-3.5 w-3.5" /> Add Scene
            </button>

            <button
              type="button"
              onClick={() => setActiveSceneIdx((i) => Math.min(draft.scenes.length - 1, i + 1))}
              disabled={activeSceneIdx === draft.scenes.length - 1}
              className="ml-auto rounded-xl border-2 border-[#5B425E] bg-white p-1.5 disabled:opacity-40"
              aria-label="Next scene"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </section>

        {/* Right: Scene Editor Controls */}
        <section className="kawaii-card flex flex-col gap-3.5 p-4">
          <div>
            <label className="mb-1 block text-xs font-extrabold uppercase text-[#7C5B82]">
              Story Title
            </label>
            <input
              value={draft.title}
              onChange={(e) => setDraft({ ...draft, title: e.target.value })}
              className="w-full rounded-xl border-2 border-[#C4B5FD] bg-white px-3 py-2 text-sm font-bold"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="mb-1 block text-xs font-extrabold uppercase text-[#7C5B82]">
                Scene Title
              </label>
              <input
                value={currentScene.title}
                onChange={(e) => updateCurrentScene({ title: e.target.value })}
                className="w-full rounded-xl border-2 border-[#C4B5FD] bg-white px-2.5 py-1.5 text-xs font-bold"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-extrabold uppercase text-[#7C5B82]">
                Room Setting
              </label>
              <select
                value={currentScene.themeId}
                onChange={(e) => updateCurrentScene({ themeId: e.target.value as RoomThemeId })}
                className="w-full rounded-xl border-2 border-[#C4B5FD] bg-white px-2 py-1.5 text-xs font-bold"
              >
                {ROOM_THEMES.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.iconEmoji} {t.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-extrabold uppercase text-[#7C5B82]">
              Story Narration
            </label>
            <textarea
              rows={2}
              value={currentScene.narration}
              onChange={(e) => updateCurrentScene({ narration: e.target.value })}
              className="w-full rounded-xl border-2 border-[#C4B5FD] bg-white px-3 py-2 text-xs font-bold"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="mb-1 block text-xs font-extrabold uppercase text-[#7C5B82]">
                Star Character
              </label>
              <select
                value={cue?.stickerId ?? 'mochi-cat'}
                onChange={(e) =>
                  updateCurrentScene({
                    cues: [
                      {
                        objectId: cue?.objectId ?? createId('cue'),
                        stickerId: e.target.value,
                        action: cue?.action ?? 'bounce-joy',
                        speechBubble: cue?.speechBubble ?? 'Hello! ✨',
                      },
                    ],
                  })
                }
                className="w-full rounded-xl border-2 border-[#C4B5FD] bg-white px-2 py-1.5 text-xs font-bold"
              >
                {unlockedCharacters.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-extrabold uppercase text-[#7C5B82]">
                Character Action
              </label>
              <select
                value={cue?.action ?? 'bounce-joy'}
                onChange={(e) =>
                  updateCurrentScene({
                    cues: [
                      {
                        objectId: cue?.objectId ?? createId('cue'),
                        stickerId: cue?.stickerId ?? 'mochi-cat',
                        action: e.target.value as StoryActionType,
                        speechBubble: cue?.speechBubble ?? '',
                      },
                    ],
                  })
                }
                className="w-full rounded-xl border-2 border-[#C4B5FD] bg-white px-2 py-1.5 text-xs font-bold"
              >
                {STORY_ACTIONS.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-extrabold uppercase text-[#7C5B82]">
              Speech Bubble
            </label>
            <input
              value={cue?.speechBubble ?? ''}
              onChange={(e) =>
                updateCurrentScene({
                  cues: [
                    {
                      objectId: cue?.objectId ?? createId('cue'),
                      stickerId: cue?.stickerId ?? 'mochi-cat',
                      action: cue?.action ?? 'bounce-joy',
                      speechBubble: e.target.value,
                    },
                  ],
                })
              }
              placeholder="What does your character say?"
              className="w-full rounded-xl border-2 border-[#C4B5FD] bg-white px-3 py-1.5 text-xs font-bold"
            />
          </div>

          {/* Saved Stories Quick Switcher */}
          {store.stories.length > 0 && (
            <div className="mt-auto border-t-2 border-[#EDE9FE] pt-3">
              <div className="mb-1.5 text-xs font-extrabold uppercase text-[#7C5B82]">
                My Saved Stories ({store.stories.length})
              </div>
              <div className="flex flex-wrap gap-1.5">
                {store.stories.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => {
                      setSelectedStoryId(st.id);
                      setDraft({ ...st, scenes: st.scenes.map((sc) => ({ ...sc, cues: [...sc.cues] })) });
                      setActiveSceneIdx(0);
                      setPlaying(false);
                    }}
                    className={`rounded-xl border-2 px-2.5 py-1 text-xs font-bold ${
                      draft.id === st.id
                        ? 'border-[#5B425E] bg-[#DDD6FE]'
                        : 'border-[#E9D5FF] bg-white'
                    }`}
                  >
                    📖 {st.title}
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
};
