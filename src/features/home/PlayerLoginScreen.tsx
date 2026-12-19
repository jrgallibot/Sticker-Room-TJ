import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Play, QrCode, Settings, Sparkles, Star, Trash2, UserPlus } from 'lucide-react';
import { useGameStore } from '@/stores/useGameStore';
import { SticktopiaLogo } from '@/components/SticktopiaLogo';
import { StickerRenderer } from '@/components/StickerRenderer';
import { BUILTIN_STICKERS_BY_ID } from '@/assets/stickers';
import { isInstalledApp } from '@/utils/platform';
import { soundService } from '@/services/soundService';

const AVATAR_CHOICES = [
  'mochi-cat',
  'marshmallow-bunny',
  'shiba-pup',
  'baby-dino',
  'beep-robot',
  'star-princess',
];

export const PlayerLoginScreen: React.FC = () => {
  const store = useGameStore();
  const [nameInput, setNameInput] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState('mochi-cat');
  const installed = isInstalledApp();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameInput.trim()) {
      store.showToast('Please enter your name first!', 'info');
      return;
    }
    await store.loginWithPlayerName(nameInput, selectedAvatar);
  };

  return (
    <div className="flex min-h-[100dvh] flex-col bg-sticktopia-pattern">
      {/* Top Bar */}
      <header className="flex items-center justify-between border-b-[2.5px] border-[#5B425E] bg-[#FFFBF4]/95 px-4 py-3 sm:px-6">
        <SticktopiaLogo />

        <div className="flex items-center gap-2">
          {!installed && (
            <button
              type="button"
              onClick={() => store.setScreen('front-page')}
              className="kawaii-btn flex h-10 items-center gap-1.5 bg-[#BBF7D0] px-3 text-xs font-extrabold text-[#3B2354]"
            >
              <QrCode className="h-4 w-4" />
              <span className="hidden sm:inline">QR / Download</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => store.setScreen('settings')}
            className="kawaii-btn flex h-10 w-10 items-center justify-center bg-[#EDE9FE] text-[#3B2354]"
            aria-label="Settings"
            title="Settings"
          >
            <Settings className="h-5 w-5" />
          </button>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center gap-6 p-4 sm:p-6">
        <motion.div
          initial={{ y: 14, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="grid w-full grid-cols-1 gap-6 lg:grid-cols-2"
        >
          {/* ENTER NAME / NEW PLAYER SESSION CARD */}
          <form
            onSubmit={handleSubmit}
            className="kawaii-card flex flex-col gap-4 bg-gradient-to-br from-white via-[#FAF5FF] to-[#FEF9C3]/60 p-6"
          >
            <div className="flex items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl border-2 border-[#5B425E] bg-[#FEF08A]">
                <UserPlus className="h-5 w-5 text-[#3B2354]" />
              </div>
              <div>
                <h1 className="font-display text-2xl font-bold text-[#3B2354]">Who’s Playing?</h1>
                <p className="text-xs font-bold text-[#7C5B82]">
                  Enter your name to start or load your personal game session!
                </p>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-extrabold uppercase tracking-wider text-[#5B425E]">
                Player Name
              </label>
              <input
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                maxLength={24}
                placeholder="e.g. TJ, Mia, Alex..."
                autoFocus
                className="w-full rounded-2xl border-[2.5px] border-[#5B425E] bg-white px-4 py-3 text-base font-extrabold text-[#3B2354] shadow-inner outline-none focus:ring-4 focus:ring-[#C4B5FD]/50"
              />
            </div>

            <div>
              <div className="mb-2 text-xs font-extrabold uppercase tracking-wider text-[#5B425E]">
                Pick Your Sticker Friend
              </div>
              <div className="grid grid-cols-6 gap-2">
                {AVATAR_CHOICES.map((id) => {
                  const st = BUILTIN_STICKERS_BY_ID[id];
                  const picked = selectedAvatar === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => {
                        setSelectedAvatar(id);
                        soundService.playClick();
                      }}
                      className={`flex aspect-square items-center justify-center rounded-2xl border-2 p-1.5 transition ${
                        picked
                          ? 'scale-105 border-[#5B425E] bg-[#FEF08A] shadow-[0_3px_0_#5B425E]'
                          : 'border-[#E9D5FF] bg-white hover:border-[#5B425E]'
                      }`}
                    >
                      {st && <StickerRenderer sticker={st} livingEnabled={false} dieCut={false} />}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="submit"
              className="kawaii-btn mt-auto flex items-center justify-center gap-2 bg-gradient-to-r from-[#6EE7B7] via-[#7DD3FC] to-[#C4B5FD] py-3.5 font-display text-xl font-bold text-[#3B2354]"
            >
              <Sparkles className="h-5 w-5" /> Enter Game <ArrowRight className="h-5 w-5" />
            </button>
          </form>

          {/* SAVED PLAYER SESSIONS LIST */}
          <section className="kawaii-card flex flex-col gap-3 p-6">
            <div>
              <h2 className="font-display text-2xl font-bold text-[#3B2354]">
                Saved Players ({store.savedSessions.length})
              </h2>
              <p className="text-xs font-bold text-[#7C5B82]">
                Each player keeps their own levels, stars, stickers & saved rooms!
              </p>
            </div>

            {store.savedSessions.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center rounded-3xl border-2 border-dashed border-[#C4B5FD] bg-[#FAF5FF] p-6 text-center">
                <div className="h-20 w-20">
                  <StickerRenderer
                    sticker={BUILTIN_STICKERS_BY_ID['mochi-cat']}
                    animation="bounce"
                  />
                </div>
                <p className="mt-2 font-display text-base font-bold text-[#3B2354]">
                  No players saved yet!
                </p>
                <p className="text-xs font-bold text-[#7C5B82]">
                  Type your name on the left to create your very first session.
                </p>
              </div>
            ) : (
              <div className="flex max-h-72 flex-col gap-2.5 overflow-y-auto pr-1 kawaii-scroll">
                {store.savedSessions.map((sess) => {
                  const avatar =
                    BUILTIN_STICKERS_BY_ID[sess.avatarStickerId] ??
                    BUILTIN_STICKERS_BY_ID['mochi-cat'];
                  return (
                    <div
                      key={sess.sessionId}
                      onClick={() => store.selectExistingSession(sess.sessionId)}
                      className="group flex cursor-pointer items-center gap-3 rounded-2xl border-2 border-[#5B425E]/30 bg-white p-3 transition hover:-translate-y-0.5 hover:border-[#5B425E] hover:bg-[#FAF5FF] hover:shadow-[0_4px_0_#5B425E]"
                    >
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-2 border-[#5B425E] bg-[#EDE9FE] p-1">
                        <StickerRenderer sticker={avatar} livingEnabled={false} dieCut={false} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="truncate font-display text-base font-bold text-[#3B2354]">
                          {sess.displayName}
                        </div>
                        <div className="flex items-center gap-2 text-xs font-extrabold text-[#7C5B82]">
                          <span>Level {sess.highestUnlockedLevel}</span>
                          <span>•</span>
                          <span className="inline-flex items-center gap-0.5 text-[#3B2354]">
                            <Star className="h-3.5 w-3.5 fill-[#FDE047] text-[#5B425E]" />
                            {sess.stars}
                          </span>
                        </div>
                      </div>
                      <span className="flex items-center gap-1 rounded-full border-2 border-[#5B425E] bg-[#6EE7B7] px-3 py-1 text-xs font-extrabold text-[#3B2354]">
                        <Play className="h-3 w-3 fill-[#3B2354]" /> Play
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          store.deleteSavedSession(sess.sessionId);
                        }}
                        className="rounded-xl p-1.5 text-[#9D174D]/70 hover:bg-[#FCE7F3] hover:text-[#9D174D]"
                        title={`Delete ${sess.displayName}'s session`}
                        aria-label={`Delete ${sess.displayName}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </motion.div>
      </main>
    </div>
  );
};
