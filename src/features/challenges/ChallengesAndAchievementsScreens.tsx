import React from 'react';
import { ArrowLeft, Award, CheckCircle2, RefreshCw, Sparkles, Star } from 'lucide-react';
import { useGameStore } from '@/stores/useGameStore';
import { ACHIEVEMENTS, PROCEDURAL_ROOM_PROMPTS } from '@/engine/challenges/challengeEngine';
import { ROOM_THEMES_BY_ID } from '@/assets/themes/roomThemes';

export const DailyChallengesScreen: React.FC = () => {
  const store = useGameStore();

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
          <div>
            <h1 className="font-display text-2xl font-bold text-[#3B2354]">🎯 Endless Challenges</h1>
            <p className="text-xs font-bold text-[#7C5B82]">
              No final level! Complete missions, earn stars, and spark new room ideas forever.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-full border-2 border-[#5B425E] bg-[#FEF08A] px-3 py-1 text-xs font-extrabold">
            ⭐ {store.profile.stars}
          </span>
          <button
            type="button"
            onClick={() => store.generateMoreMission()}
            className="kawaii-btn flex items-center gap-1.5 bg-[#F5D0FE] px-3.5 py-2 text-xs font-extrabold"
          >
            <RefreshCw className="h-3.5 w-3.5" /> New Random Mission
          </button>
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-6xl flex-1 grid-cols-1 gap-6 p-4 lg:grid-cols-[1.2fr_1fr] sm:p-6">
        {/* Daily & Random Missions */}
        <section className="flex flex-col gap-3">
          <h2 className="font-display text-xl font-bold text-[#3B2354]">🌟 Active Creative Missions</h2>
          {store.challenges.map((ch) => {
            const prog = store.challengeProgress[ch.id] ?? {
              challengeId: ch.id,
              current: 0,
              target: 1,
              completed: false,
              claimed: false,
            };
            const pct = Math.min(100, Math.round((prog.current / Math.max(1, prog.target)) * 100));

            return (
              <div key={ch.id} className="kawaii-card flex items-center gap-4 p-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border-2 border-[#5B425E] bg-[#FEF9C3] text-2xl">
                  {ch.iconEmoji}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-display text-base font-bold text-[#3B2354]">{ch.title}</h3>
                    <span className="rounded-full bg-[#EDE9FE] px-2 py-0.5 text-[10px] font-extrabold uppercase text-[#5B425E]">
                      {ch.type}
                    </span>
                  </div>
                  <p className="text-xs font-bold text-[#7C5B82]">{ch.description}</p>
                  <div className="mt-2 flex items-center gap-2">
                    <div className="h-2.5 flex-1 overflow-hidden rounded-full border border-[#5B425E] bg-[#FAF5FF]">
                      <div
                        className="h-full bg-gradient-to-r from-[#6EE7B7] to-[#7DD3FC]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="text-xs font-extrabold text-[#3B2354]">
                      {prog.current}/{prog.target}
                    </span>
                  </div>
                </div>

                {prog.claimed ? (
                  <span className="flex items-center gap-1 rounded-full bg-[#DCFCE7] px-3 py-1.5 text-xs font-extrabold text-[#166534]">
                    <CheckCircle2 className="h-4 w-4" /> Claimed
                  </span>
                ) : prog.completed ? (
                  <button
                    type="button"
                    onClick={() => store.claimChallengeReward(ch.id)}
                    className="kawaii-btn bg-[#FEF08A] px-4 py-2 text-xs font-extrabold text-[#3B2354]"
                  >
                    Claim +{ch.rewardStars} ⭐
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => store.setScreen('room-editor')}
                    className="kawaii-btn bg-[#DDD6FE] px-3.5 py-2 text-xs font-extrabold text-[#3B2354]"
                  >
                    Go! (+{ch.rewardStars} ⭐)
                  </button>
                )}
              </div>
            );
          })}
        </section>

        {/* Procedural Room Prompts */}
        <section className="flex flex-col gap-3">
          <h2 className="font-display text-xl font-bold text-[#3B2354]">💡 Room Inspiration Prompts</h2>
          <div className="grid grid-cols-1 gap-3">
            {PROCEDURAL_ROOM_PROMPTS.map((p) => {
              const theme = ROOM_THEMES_BY_ID[p.themeId];
              return (
                <div key={p.title} className="kawaii-card flex flex-col gap-2 p-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-base font-bold text-[#3B2354]">
                      {theme?.iconEmoji} {p.title}
                    </h3>
                    <span className="rounded-full bg-[#FCE7F3] px-2.5 py-0.5 text-[10px] font-extrabold text-[#9D174D]">
                      {theme?.name}
                    </span>
                  </div>
                  <p className="text-xs font-bold text-[#7C5B82]">{p.prompt}</p>
                  <button
                    type="button"
                    onClick={() => store.createRoom(p.title, p.themeId, false)}
                    className="kawaii-btn mt-1 flex items-center justify-center gap-1.5 self-start bg-[#6EE7B7] px-4 py-1.5 text-xs font-extrabold"
                  >
                    <Sparkles className="h-3.5 w-3.5" /> Build This Prompt!
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
};

export const AchievementsScreen: React.FC = () => {
  const store = useGameStore();
  const stats = store.profile.stats;

  const getMetricValue = (metric: (typeof ACHIEVEMENTS)[number]['metric']) => {
    switch (metric) {
      case 'stickers_placed':
        return stats.stickersPlaced;
      case 'rooms_created':
        return stats.roomsCreated;
      case 'fusions_discovered':
        return stats.fusionsDiscovered;
      case 'stickers_drawn':
        return stats.stickersDrawn;
      case 'stories_created':
        return stats.storiesCreated;
      case 'challenges_completed':
        return stats.challengesCompleted;
      case 'stickers_unlocked':
        return store.unlockedStickerIds.length;
    }
  };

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
          <h1 className="font-display text-2xl font-bold text-[#3B2354]">🏆 Achievements</h1>
        </div>
        <span className="flex items-center gap-1 rounded-full border-2 border-[#5B425E] bg-[#FEF08A] px-3 py-1 text-xs font-extrabold">
          <Award className="h-4 w-4" /> {store.claimedAchievementIds.length} / {ACHIEVEMENTS.length}
        </span>
      </header>

      <main className="mx-auto grid w-full max-w-5xl grid-cols-1 gap-4 p-4 sm:grid-cols-2 sm:p-6">
        {ACHIEVEMENTS.map((ach) => {
          const val = getMetricValue(ach.metric);
          const done = val >= ach.target;
          const claimed = store.claimedAchievementIds.includes(ach.id);
          const pct = Math.min(100, Math.round((val / ach.target) * 100));

          return (
            <div key={ach.id} className="kawaii-card flex items-center gap-4 p-4">
              <div
                className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border-2 border-[#5B425E] text-3xl ${
                  done ? 'bg-[#FEF08A]' : 'bg-[#F3E8FF] opacity-60'
                }`}
              >
                {ach.iconEmoji}
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="font-display text-lg font-bold text-[#3B2354]">{ach.title}</h2>
                <p className="text-xs font-bold text-[#7C5B82]">{ach.description}</p>
                <div className="mt-2 flex items-center gap-2">
                  <div className="h-2.5 flex-1 overflow-hidden rounded-full border border-[#5B425E] bg-white">
                    <div className="h-full bg-[#C4B5FD]" style={{ width: `${pct}%` }} />
                  </div>
                  <span className="text-xs font-extrabold">
                    {Math.min(val, ach.target)}/{ach.target}
                  </span>
                </div>
              </div>
              {claimed ? (
                <span className="rounded-full bg-[#DCFCE7] px-3 py-1 text-xs font-extrabold text-[#166534]">
                  ✓ Earned
                </span>
              ) : done ? (
                <button
                  type="button"
                  onClick={() => store.claimAchievementReward(ach.id)}
                  className="kawaii-btn bg-[#6EE7B7] px-3.5 py-2 text-xs font-extrabold"
                >
                  +{ach.rewardStars} ⭐
                </button>
              ) : (
                <span className="flex items-center gap-0.5 text-xs font-extrabold text-[#7C5B82]">
                  <Star className="h-3.5 w-3.5 fill-[#FDE047] text-[#5B425E]" /> {ach.rewardStars}
                </span>
              )}
            </div>
          );
        })}
      </main>
    </div>
  );
};
