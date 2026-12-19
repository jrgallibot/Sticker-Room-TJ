import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, FlaskConical, Plus, Sparkles, Star } from 'lucide-react';
import { useGameStore } from '@/stores/useGameStore';
import { StickerRenderer } from '@/components/StickerRenderer';
import { FUSION_RECIPES, type FusionOutcome } from '@/engine/fusion/fusionEngine';
import { FUSION_STICKERS } from '@/assets/stickers/fusionStickers';
import { soundService } from '@/services/soundService';

export const FusionLabScreen: React.FC = () => {
  const store = useGameStore();
  const allStickers = store.getAllStickers();
  const unlockedStickers = allStickers.filter(
    (s) => store.unlockedStickerIds.includes(s.id) || s.isCustom
  );

  const [slotA, setSlotA] = useState<string | null>('happy-cloud');
  const [slotB, setSlotB] = useState<string | null>('pastel-rainbow');
  const [fusing, setFusing] = useState(false);
  const [outcome, setOutcome] = useState<FusionOutcome | null>(null);

  const stickerA = slotA ? store.getStickerById(slotA) : undefined;
  const stickerB = slotB ? store.getStickerById(slotB) : undefined;
  const resultSticker = outcome?.resultStickerId
    ? store.getStickerById(outcome.resultStickerId)
    : undefined;

  const discoveredCount = FUSION_STICKERS.filter((f) =>
    store.unlockedStickerIds.includes(f.id)
  ).length;

  const handleSelectIngredient = (id: string) => {
    soundService.playPeel();
    setOutcome(null);
    if (!slotA) {
      setSlotA(id);
    } else if (!slotB) {
      setSlotB(id);
    } else {
      setSlotA(slotB);
      setSlotB(id);
    }
  };

  const handleFuse = () => {
    if (!slotA || !slotB || fusing) return;
    setFusing(true);
    setOutcome(null);
    soundService.playSparkle();

    setTimeout(() => {
      const res = store.performFusion(slotA, slotB);
      setOutcome(res);
      setFusing(false);
    }, store.settings.reducedMotion ? 100 : 850);
  };

  return (
    <div className="flex min-h-[100dvh] flex-col bg-sticktopia-pattern">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b-[2.5px] border-[#5B425E] bg-[#FFFBF4]/95 px-4 py-2.5">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => store.setScreen(store.previousScreen === 'room-editor' ? 'room-editor' : 'home')}
            className="kawaii-btn flex h-10 items-center gap-1.5 bg-[#FEF08A] px-3 text-sm font-extrabold"
          >
            <ArrowLeft className="h-4 w-4" /> Back
          </button>
          <div>
            <h1 className="font-display text-xl font-bold text-[#3B2354]">🔮 Sticker Fusion Lab</h1>
            <p className="text-xs font-bold text-[#7C5B82]">
              Combine two stickers to discover rare magical creations!
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="rounded-full border-2 border-[#5B425E] bg-[#F5D0FE] px-3 py-1 text-xs font-extrabold">
            ✨ {discoveredCount} / {FUSION_STICKERS.length} Discovered
          </span>
          <span className="rounded-full border-2 border-[#5B425E] bg-[#FEF08A] px-3 py-1 text-xs font-extrabold">
            ⭐ {store.profile.stars}
          </span>
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-6xl flex-1 grid-cols-1 gap-5 p-4 lg:grid-cols-[1.2fr_1fr]">
        {/* Left: Fusion Machine */}
        <section className="kawaii-card flex flex-col items-center justify-between gap-5 p-5">
          <div className="text-center">
            <h2 className="font-display text-2xl font-bold text-[#3B2354]">Magical Mixer</h2>
            <p className="text-sm font-semibold text-[#7C5B82]">
              Pick two ingredients below, then press Fuse!
            </p>
          </div>

          {/* Two Slots + Plus */}
          <div className="flex w-full items-center justify-center gap-4 sm:gap-7">
            <button
              type="button"
              onClick={() => setSlotA(null)}
              className="flex h-28 w-28 flex-col items-center justify-center rounded-3xl border-[3px] border-dashed border-[#9F7AEA] bg-[#F5F3FF] p-2 transition hover:scale-105 sm:h-32 sm:w-32"
            >
              {stickerA ? (
                <>
                  <div className="h-20 w-20">
                    <StickerRenderer sticker={stickerA} animation="float" />
                  </div>
                  <span className="max-w-full truncate text-[11px] font-extrabold text-[#3B2354]">
                    {stickerA.name}
                  </span>
                </>
              ) : (
                <span className="text-xs font-extrabold text-[#9F7AEA]">Slot 1</span>
              )}
            </button>

            <div className="flex h-12 w-12 items-center justify-center rounded-full border-[2.5px] border-[#5B425E] bg-[#FEF08A] shadow-[0_3px_0_#5B425E]">
              <Plus className="h-6 w-6 text-[#3B2354]" />
            </div>

            <button
              type="button"
              onClick={() => setSlotB(null)}
              className="flex h-28 w-28 flex-col items-center justify-center rounded-3xl border-[3px] border-dashed border-[#F472B6] bg-[#FDF2F8] p-2 transition hover:scale-105 sm:h-32 sm:w-32"
            >
              {stickerB ? (
                <>
                  <div className="h-20 w-20">
                    <StickerRenderer sticker={stickerB} animation="float" />
                  </div>
                  <span className="max-w-full truncate text-[11px] font-extrabold text-[#3B2354]">
                    {stickerB.name}
                  </span>
                </>
              ) : (
                <span className="text-xs font-extrabold text-[#EC4899]">Slot 2</span>
              )}
            </button>
          </div>

          {/* Fuse Action Button */}
          <button
            type="button"
            disabled={!slotA || !slotB || fusing}
            onClick={handleFuse}
            className="kawaii-btn flex items-center gap-2 bg-gradient-to-r from-[#C4B5FD] via-[#F9A8D4] to-[#FDE047] px-8 py-3 font-display text-lg font-bold text-[#3B2354]"
          >
            <FlaskConical className={`h-5 w-5 ${fusing ? 'animate-spin' : ''}`} />
            {fusing ? 'Mixing Magic...' : 'FUSE STICKERS!'}
          </button>

          {/* Animated Result Pedestal */}
          <AnimatePresence mode="wait">
            {outcome && (
              <motion.div
                key={outcome.recipeId + (outcome.resultStickerId ?? '')}
                initial={{ scale: 0.7, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                className="flex w-full flex-col items-center rounded-3xl border-2 border-[#5B425E] bg-gradient-to-br from-[#FAF5FF] via-[#FDF2F8] to-[#FEF9C3] p-4 text-center"
              >
                {resultSticker ? (
                  <>
                    <div className="mb-1 inline-flex items-center gap-1 rounded-full bg-[#FEF08A] px-3 py-0.5 text-xs font-extrabold text-[#3B2354]">
                      <Sparkles className="h-3.5 w-3.5" /> {resultSticker.rarity.toUpperCase()} DISCOVERY!
                    </div>
                    <div className="my-2 h-28 w-28">
                      <StickerRenderer sticker={resultSticker} animation="sparkle" />
                    </div>
                    <h3 className="font-display text-xl font-bold text-[#3B2354]">
                      {resultSticker.name}
                    </h3>
                    <p className="mb-3 max-w-sm text-xs font-bold text-[#7C5B82]">
                      {outcome.message}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        store.addStickerToRoom(resultSticker.id, 500, 400);
                        store.setScreen('room-editor');
                      }}
                      className="kawaii-btn bg-[#6EE7B7] px-5 py-2 text-xs font-extrabold text-[#3B2354]"
                    >
                      ✨ Place in My Room!
                    </button>
                  </>
                ) : (
                  <p className="text-sm font-extrabold text-[#3B2354]">{outcome.message}</p>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Unlocked Ingredient Picker */}
          <div className="w-full">
            <div className="mb-2 text-xs font-extrabold uppercase tracking-wider text-[#7C5B82]">
              Tap stickers to add to the mixer:
            </div>
            <div className="grid max-h-52 grid-cols-4 gap-2 overflow-y-auto p-1 sm:grid-cols-6 kawaii-scroll">
              {unlockedStickers.map((s) => {
                const picked = s.id === slotA || s.id === slotB;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => handleSelectIngredient(s.id)}
                    className={`flex flex-col items-center rounded-2xl border-2 p-1.5 transition ${
                      picked
                        ? 'border-[#5B425E] bg-[#DDD6FE] shadow-[0_2px_0_#5B425E]'
                        : 'border-[#E9D5FF] bg-white hover:bg-[#FAF5FF]'
                    }`}
                  >
                    <div className="h-11 w-11">
                      <StickerRenderer sticker={s} livingEnabled={false} dieCut={false} />
                    </div>
                    <span className="mt-0.5 max-w-full truncate text-[10px] font-bold">
                      {s.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Right: Discovery Album & Clues */}
        <section className="kawaii-card flex flex-col gap-3 p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-[#3B2354]">📖 Fusion Discovery Book</h2>
            <span className="flex items-center gap-1 text-xs font-extrabold text-[#9F7AEA]">
              <Star className="h-3.5 w-3.5 fill-[#FDE047] text-[#5B425E]" /> Bonus stars on new finds!
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5 overflow-y-auto pr-1 kawaii-scroll">
            {FUSION_RECIPES.map((recipe) => {
              const result = store.getStickerById(recipe.resultStickerId);
              const unlocked = store.unlockedStickerIds.includes(recipe.resultStickerId);
              const ingA = store.getStickerById(recipe.ingredients[0]);
              const ingB = store.getStickerById(recipe.ingredients[1]);

              return (
                <div
                  key={recipe.id}
                  onClick={() => {
                    if (!unlocked) {
                      setSlotA(recipe.ingredients[0]);
                      setSlotB(recipe.ingredients[1]);
                      soundService.playClick();
                    }
                  }}
                  className={`flex cursor-pointer flex-col items-center rounded-2xl border-2 p-2.5 text-center transition ${
                    unlocked
                      ? 'border-[#5B425E] bg-gradient-to-b from-white to-[#FAF5FF]'
                      : 'border-dashed border-[#C4B5FD] bg-white/70 hover:bg-[#F5F3FF]'
                  }`}
                >
                  <div className={`h-14 w-14 ${unlocked ? '' : 'opacity-25 grayscale contrast-200'}`}>
                    {result && <StickerRenderer sticker={result} livingEnabled={unlocked} dieCut={false} />}
                  </div>
                  <div className="mt-1 text-xs font-extrabold text-[#3B2354]">
                    {unlocked ? recipe.title : '??? Mystery'}
                  </div>
                  <div className="mt-0.5 text-[10px] font-bold text-[#7C5B82]">
                    {unlocked
                      ? `${ingA?.name} + ${ingB?.name}`
                      : `Hint: ${ingA?.name ?? '?'} + ?`}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
};
