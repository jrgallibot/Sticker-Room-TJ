import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Lock,
  Search,
  Sparkles,
  Star,
  Trash2,
} from 'lucide-react';
import { useGameStore } from '@/stores/useGameStore';
import { STICKER_CATEGORIES } from '@/assets/stickers';
import { StickerRenderer } from '@/components/StickerRenderer';
import type { StickerCategory } from '@/types';
import { soundService } from '@/services/soundService';

export const StickerLibraryScreen: React.FC = () => {
  const store = useGameStore();
  const [category, setCategory] = useState<StickerCategory | 'all'>('all');
  const [query, setQuery] = useState('');

  const allStickers = store.getAllStickers();
  const filtered = useMemo(() => {
    return allStickers.filter((s) => {
      if (category !== 'all' && s.category !== category) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        return s.name.toLowerCase().includes(q) || s.description.toLowerCase().includes(q);
      }
      return true;
    });
  }, [allStickers, category, query]);

  return (
    <div className="flex min-h-[100dvh] flex-col bg-sticktopia-pattern">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b-[2.5px] border-[#5B425E] bg-[#FFFBF4]/95 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => store.setScreen('home')}
            className="kawaii-btn flex h-10 items-center gap-1.5 bg-[#FEF08A] px-3 text-sm font-extrabold"
          >
            <ArrowLeft className="h-4 w-4" /> Home
          </button>
          <h1 className="font-display text-2xl font-bold text-[#3B2354]">✨ Sticker Library</h1>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-full border-2 border-[#5B425E] bg-[#FEF08A] px-3 py-1 text-xs font-extrabold">
            ⭐ {store.profile.stars} Stars
          </span>
          <button
            type="button"
            onClick={() => store.setScreen('drawing-studio')}
            className="kawaii-btn bg-[#6EE7B7] px-3.5 py-1.5 text-xs font-extrabold"
          >
            🎨 Draw New
          </button>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-4 p-4 sm:p-6">
        {/* Search & Category Pills */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7C5B82]" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search cats, beds, rockets, cupcakes..."
              className="w-full rounded-2xl border-2 border-[#5B425E] bg-white py-2 pl-9 pr-3 text-sm font-bold"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {STICKER_CATEGORIES.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setCategory(c.id)}
                style={{ backgroundColor: category === c.id ? c.badgeColor : '#FFFFFF' }}
                className={`rounded-full border-2 px-3 py-1 text-xs font-extrabold ${
                  category === c.id ? 'border-[#5B425E] shadow-[0_2px_0_#5B425E]' : 'border-[#E9D5FF]'
                }`}
              >
                {c.emoji} {c.label}
              </button>
            ))}
          </div>
        </div>

        {/* Stickers Grid */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {filtered.map((sticker) => {
            const unlocked = store.unlockedStickerIds.includes(sticker.id) || sticker.isCustom;
            const isFusion = sticker.unlockRequirement?.type === 'fusion';
            const starCost = sticker.unlockRequirement?.cost ?? 10;

            return (
              <div
                key={sticker.id}
                className={`kawaii-card flex flex-col items-center p-3.5 text-center ${
                  unlocked ? '' : 'bg-white/75'
                }`}
              >
                <div className="mb-1 flex w-full items-center justify-between text-[10px] font-extrabold uppercase">
                  <span className="rounded-full bg-[#EDE9FE] px-2 py-0.5 text-[#5B425E]">
                    {sticker.rarity}
                  </span>
                  {sticker.isCustom && (
                    <button
                      type="button"
                      onClick={() => store.deleteCustomSticker(sticker.id)}
                      className="text-[#9D174D] hover:scale-110"
                      title="Delete custom sticker"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                <div className={`my-2 h-24 w-24 ${unlocked ? '' : 'opacity-35 grayscale'}`}>
                  <StickerRenderer
                    sticker={sticker}
                    animation={unlocked ? sticker.animation.defaultAnimation : 'none'}
                    livingEnabled={!store.settings.reducedMotion}
                  />
                </div>

                <h3 className="font-display text-sm font-bold text-[#3B2354]">{sticker.name}</h3>
                <p className="mt-0.5 line-clamp-2 text-[11px] font-semibold text-[#7C5B82]">
                  {unlocked ? sticker.description : sticker.unlockRequirement?.hint ?? 'Locked'}
                </p>

                <div className="mt-auto w-full pt-3">
                  {unlocked ? (
                    <button
                      type="button"
                      onClick={() => {
                        store.addStickerToRoom(sticker.id, 500, 420);
                        store.setScreen('room-editor');
                      }}
                      className="kawaii-btn w-full bg-[#6EE7B7] py-1.5 text-xs font-extrabold text-[#3B2354]"
                    >
                      + Stick in Room
                    </button>
                  ) : isFusion ? (
                    <button
                      type="button"
                      onClick={() => store.setScreen('fusion-lab')}
                      className="kawaii-btn flex w-full items-center justify-center gap-1 bg-[#F5D0FE] py-1.5 text-xs font-extrabold"
                    >
                      <Sparkles className="h-3.5 w-3.5" /> Fuse in Lab
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => store.unlockStickerWithStars(sticker.id)}
                      className="kawaii-btn flex w-full items-center justify-center gap-1 bg-[#FEF08A] py-1.5 text-xs font-extrabold"
                    >
                      <Lock className="h-3 w-3" /> Unlock ({starCost} ⭐)
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
};

/**
 * Spiral-bound Sticker Book Album inspired by the cozy open scrapbook reference!
 */
export const StickerCollectionsScreen: React.FC = () => {
  const store = useGameStore();
  const allStickers = store.getAllStickers();
  const perSpread = 12; // 6 left page + 6 right page
  const totalSpreads = Math.max(1, Math.ceil(allStickers.length / perSpread));
  const [spread, setSpread] = useState(0);

  const unlockedTotal = allStickers.filter(
    (s) => store.unlockedStickerIds.includes(s.id) || s.isCustom
  ).length;

  const currentItems = allStickers.slice(spread * perSpread, (spread + 1) * perSpread);
  const leftPage = currentItems.slice(0, 6);
  const rightPage = currentItems.slice(6, 12);

  return (
    <div className="flex min-h-[100dvh] flex-col bg-gradient-to-br from-[#FBCFE8] via-[#F9A8D4]/50 to-[#DDD6FE]">
      <header className="flex items-center justify-between border-b-[2.5px] border-[#5B425E] bg-[#FFFBF4]/95 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => store.setScreen('home')}
            className="kawaii-btn flex h-10 items-center gap-1.5 bg-[#FEF08A] px-3 text-sm font-extrabold"
          >
            <ArrowLeft className="h-4 w-4" /> Home
          </button>
          <div>
            <h1 className="font-display text-2xl font-bold text-[#3B2354]">📔 My Sticker Book</h1>
            <p className="text-xs font-bold text-[#7C5B82]">
              Collected {unlockedTotal} of {allStickers.length} stickers
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="hidden h-3 w-36 overflow-hidden rounded-full border-2 border-[#5B425E] bg-white sm:block">
            <div
              className="h-full bg-gradient-to-r from-[#C4B5FD] to-[#F472B6]"
              style={{ width: `${Math.round((unlockedTotal / Math.max(1, allStickers.length)) * 100)}%` }}
            />
          </div>
          <span className="rounded-full border-2 border-[#5B425E] bg-white px-3 py-1 text-xs font-extrabold">
            Page {spread + 1} / {totalSpreads}
          </span>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center p-4 sm:p-6">
        {/* Spiral-Bound Open Book Cover */}
        <div className="relative w-full rounded-[2rem] border-4 border-[#5B425E] bg-[#818CF8] p-3 shadow-[0_12px_0_rgba(91,66,94,0.28)] sm:p-5">
          {/* Cute pastel top tabs */}
          <div className="absolute -top-4 left-12 flex gap-2">
            <span className="h-5 w-14 rounded-t-xl border-2 border-b-0 border-[#5B425E] bg-[#FEF08A]" />
            <span className="h-5 w-12 rounded-t-xl border-2 border-b-0 border-[#5B425E] bg-[#6EE7B7]" />
            <span className="h-5 w-12 rounded-t-xl border-2 border-b-0 border-[#5B425E] bg-[#F9A8D4]" />
          </div>

          <div className="relative grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-8">
            {/* Center Spiral Rings (desktop) */}
            <div className="pointer-events-none absolute left-1/2 top-4 bottom-4 z-10 hidden -translate-x-1/2 flex-col justify-evenly md:flex">
              {Array.from({ length: 7 }).map((_, i) => (
                <div
                  key={i}
                  className="h-4 w-12 rounded-full border-2 border-[#5B425E] bg-[#E2E8F0] shadow-sm"
                />
              ))}
            </div>

            {[leftPage, rightPage].map((pageItems, pIdx) => (
              <div
                key={pIdx}
                className="min-h-[380px] rounded-2xl border-[2.5px] border-[#5B425E] bg-[#FFFDF7] p-4 shadow-inner"
              >
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {pageItems.map((st) => {
                    const unlocked = store.unlockedStickerIds.includes(st.id) || st.isCustom;
                    return (
                      <div
                        key={st.id}
                        onClick={() => {
                          if (unlocked) {
                            soundService.playReaction(st.interaction.tapReaction);
                          }
                        }}
                        className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 p-2.5 text-center transition ${
                          unlocked
                            ? 'border-[#F3E8FF] bg-white hover:scale-105 hover:border-[#C4B5FD]'
                            : 'border-dashed border-[#E9D5FF] bg-[#FAF5FF]/60'
                        }`}
                      >
                        <div className={`h-20 w-20 ${unlocked ? '' : 'opacity-20 grayscale contrast-200'}`}>
                          <StickerRenderer
                            sticker={st}
                            animation={unlocked ? st.animation.defaultAnimation : 'none'}
                            livingEnabled={!store.settings.reducedMotion}
                          />
                        </div>
                        <span className="mt-1 max-w-full truncate text-xs font-extrabold text-[#3B2354]">
                          {unlocked ? st.name : '???'}
                        </span>
                        <span className="flex items-center gap-0.5 text-[10px] font-bold text-[#9F7AEA]">
                          <Star className="h-2.5 w-2.5 fill-[#FDE047] text-[#5B425E]" /> {st.rarity}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Left / Right Green Arrow Page Flippers (just like Reference Image 4!) */}
          <div className="mt-4 flex items-center justify-between">
            <button
              type="button"
              disabled={spread === 0}
              onClick={() => {
                setSpread((s) => Math.max(0, s - 1));
                soundService.playPeel();
              }}
              className="kawaii-btn flex items-center gap-1 bg-[#6EE7B7] px-5 py-2 text-sm font-extrabold text-[#3B2354]"
            >
              <ChevronLeft className="h-5 w-5" /> Prev Page
            </button>

            <button
              type="button"
              onClick={() => store.setScreen('fusion-lab')}
              className="kawaii-btn bg-[#FEF08A] px-4 py-2 text-xs font-extrabold text-[#3B2354]"
            >
              🔮 Discover More in Fusion Lab
            </button>

            <button
              type="button"
              disabled={spread >= totalSpreads - 1}
              onClick={() => {
                setSpread((s) => Math.min(totalSpreads - 1, s + 1));
                soundService.playPeel();
              }}
              className="kawaii-btn flex items-center gap-1 bg-[#6EE7B7] px-5 py-2 text-sm font-extrabold text-[#3B2354]"
            >
              Next Page <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};
