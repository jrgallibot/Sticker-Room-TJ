import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import { useGameStore } from '@/stores/useGameStore';
import { StickerRenderer } from '@/components/StickerRenderer';
import { BUILTIN_STICKERS_BY_ID } from '@/assets/stickers';

export const SplashScreen: React.FC = () => {
  const store = useGameStore();

  useEffect(() => {
    if (!store.hydrated) return;
    const timer = setTimeout(() => {
      store.setScreen(store.activeSessionId ? 'home' : 'player-login');
    }, 1500);
    return () => clearTimeout(timer);
  }, [store.hydrated, store.activeSessionId, store]);

  return (
    <div className="flex min-h-[100dvh] flex-col items-center justify-center bg-gradient-to-br from-[#EDE9FE] via-[#FCE7F3] to-[#FEF9C3] p-6 text-center">
      <motion.div
        initial={{ scale: 0.75, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 220, damping: 16 }}
        className="flex flex-col items-center"
      >
        <div className="mb-4 flex h-32 w-32 items-center justify-center rounded-[2.2rem] border-4 border-[#5B425E] bg-white shadow-[0_10px_0_#5B425E]">
          <img src="/icons/icon.svg" alt="TJ Sticktopia" className="h-24 w-24" />
        </div>
        <h1 className="font-display text-4xl font-bold tracking-tight text-[#3B2354] sm:text-5xl">
          TJ <span className="text-[#9F7AEA]">Stick</span>
          <span className="text-[#EC4899]">topia</span>
        </h1>
        <p className="mt-2 font-display text-lg font-semibold text-[#7C5B82]">
          Peel it. Place it. Bring it to life.
        </p>
        <div className="mt-6 flex items-center gap-3">
          {['mochi-cat', 'marshmallow-bunny', 'baby-dino', 'pastel-rainbow'].map((id) => (
            <div key={id} className="h-14 w-14">
              <StickerRenderer sticker={BUILTIN_STICKERS_BY_ID[id]} animation="bounce" />
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={() =>
            store.setScreen(store.activeSessionId ? 'home' : 'player-login')
          }
          className="kawaii-btn mt-8 flex items-center gap-2 bg-[#FEF08A] px-8 py-3 font-display text-lg font-bold text-[#3B2354]"
        >
          <Sparkles className="h-5 w-5" /> Start Playing!
        </button>
      </motion.div>
    </div>
  );
};

const ONBOARDING_STEPS = [
  {
    title: 'Welcome to TJ Sticktopia!',
    desc: 'Play cozy sticker room levels starting super easy and leveling up endlessly — Bedroom, Candy Café, Underwater Spa, Space Station & more!',
    stickerIds: ['mochi-cat', 'lavender-armchair', 'twinkle-star'],
    badge: 'Step 1 of 3 • Level Up',
    bg: 'from-[#EDE9FE] to-[#FCE7F3]',
  },
  {
    title: 'Simple Drag & Snap!',
    desc: 'Drag stickers from the bottom tray and guess where each item belongs in the cozy room — frames on the wall, rugs & furniture on the floor! Watch them chime and come alive!',
    stickerIds: ['marshmallow-bunny', 'happy-cloud', 'berry-cupcake'],
    badge: 'Step 2 of 3 • Peel & Place',
    bg: 'from-[#E0F2FE] to-[#DCFCE7]',
  },
  {
    title: 'Earn Stars & Create Freely!',
    desc: 'Earn 3 stars on every room level to unlock endless harder rooms, plus draw your own stickers, fuse rare discoveries, and decorate free sandbox rooms!',
    stickerIds: ['fusion-space-cat', 'fusion-rainbow-cloud', 'fusion-dreamy-unicorn'],
    badge: 'Step 3 of 3 • Endless Fun',
    bg: 'from-[#FEF9C3] to-[#FCE7F3]',
  },
];

export const OnboardingScreen: React.FC = () => {
  const store = useGameStore();
  const [step, setStep] = useState(0);
  const [name, setName] = useState(store.profile.displayName);

  const current = ONBOARDING_STEPS[step];

  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-sticktopia-pattern p-4">
      <motion.div
        key={step}
        initial={{ y: 16, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className={`kawaii-card w-full max-w-xl bg-gradient-to-br ${current.bg} p-6 text-center sm:p-8`}
      >
        <span className="inline-block rounded-full border-2 border-[#5B425E] bg-white px-4 py-1 text-xs font-extrabold text-[#3B2354]">
          {current.badge}
        </span>

        <div className="my-6 flex items-center justify-center gap-4">
          {current.stickerIds.map((id) => {
            const st = BUILTIN_STICKERS_BY_ID[id];
            return st ? (
              <div key={id} className="h-24 w-24 sm:h-28 sm:w-28">
                <StickerRenderer sticker={st} animation="float" />
              </div>
            ) : null;
          })}
        </div>

        <h1 className="font-display text-3xl font-bold text-[#3B2354]">{current.title}</h1>
        <p className="mx-auto mt-3 max-w-md text-sm font-bold leading-relaxed text-[#5B425E] sm:text-base">
          {current.desc}
        </p>

        {step === ONBOARDING_STEPS.length - 1 && (
          <div className="mx-auto mt-5 max-w-xs text-left">
            <label className="mb-1 block text-xs font-extrabold uppercase text-[#5B425E]">
              Your Explorer Name (Optional)
            </label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={24}
              placeholder="Creative Explorer"
              className="w-full rounded-2xl border-2 border-[#5B425E] bg-white px-4 py-2.5 text-sm font-bold text-[#3B2354]"
            />
          </div>
        )}

        <div className="mt-7 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => store.completeOnboarding(name)}
            className="rounded-xl px-4 py-2 text-xs font-extrabold text-[#7C5B82] hover:underline"
          >
            Skip Tutorial
          </button>

          <div className="flex gap-2">
            {ONBOARDING_STEPS.map((_, i) => (
              <span
                key={i}
                className={`h-2.5 w-2.5 rounded-full border border-[#5B425E] ${
                  i === step ? 'bg-[#9F7AEA]' : 'bg-white'
                }`}
              />
            ))}
          </div>

          {step < ONBOARDING_STEPS.length - 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => s + 1)}
              className="kawaii-btn flex items-center gap-1.5 bg-[#FEF08A] px-6 py-2.5 font-display text-base font-bold text-[#3B2354]"
            >
              Next <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                store.completeOnboarding(name);
                store.startLevel(1);
              }}
              className="kawaii-btn flex items-center gap-1.5 bg-[#6EE7B7] px-6 py-2.5 font-display text-base font-bold text-[#3B2354]"
            >
              Play Level 1! ✨
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
};
