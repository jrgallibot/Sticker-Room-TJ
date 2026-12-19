import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Clock,
  Home,
  Map,
  Music,
  Pause,
  Play,
  RotateCcw,
  Search,
  Settings,
  Star,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useGameStore } from '@/stores/useGameStore';
import {
  getDifficultyBadge,
  getLevelDefinition,
  getWorldCategoryBadge,
} from '@/engine/levels/levelEngine';
import { IsometricRoomBackdrop } from '@/components/IsometricRoomBackdrop';
import { StickerRenderer } from '@/components/StickerRenderer';
import { StickerSilhouette } from '@/components/StickerSilhouette';
import { StickerTweezers } from '@/components/StickerTweezers';
import { clientToRoomCoords, distanceBetween } from '@/engine/gestures/gestureMath';
import {
  fitRoomStage,
  resolveSurface,
  roomStagePixels,
  stickerFrameStyle,
  surfaceAt,
  surfaceSkewDeg,
  WALL_POLYGONS,
  type RoomSurface,
} from '@/engine/room/roomSpace';
import { soundService } from '@/services/soundService';
import type { LevelStickerTarget } from '@/types';

interface DraggingSticker {
  target: LevelStickerTarget;
  pointerId: number;
  startX: number;
  startY: number;
  clientX: number;
  clientY: number;
  isTouch: boolean;
  moved: boolean;
  nearMatch: boolean;
  hoverSurface: RoomSurface | null;
}

interface PlacementSparkle {
  id: number;
  x: number;
  y: number;
}

function formatTimer(totalSeconds: number): string {
  const safe = Math.max(0, Math.ceil(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export const LevelPlayScreen: React.FC = () => {
  const store = useGameStore();
  const level = useMemo(
    () => getLevelDefinition(store.activeLevelNumber),
    [store.activeLevelNumber]
  );
  const worldBadge = getWorldCategoryBadge(level.worldCategory);
  const diffBadge = getDifficultyBadge(level.difficulty);

  const stageContainerRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const trayScrollRef = useRef<HTMLDivElement | null>(null);

  const [stageSize, setStageSize] = useState<{ width: number; height: number }>({
    width: 980,
    height: 750,
  });

  const [placedIds, setPlacedIds] = useState<string[]>([]);
  const [selectedTrayTargetId, setSelectedTrayTargetId] = useState<string | null>(null);
  const [rejectedTargetId, setRejectedTargetId] = useState<string | null>(null);
  const [dragging, setDragging] = useState<DraggingSticker | null>(null);
  const draggingRef = useRef<DraggingSticker | null>(null);

  const [hintTargetId, setHintTargetId] = useState<string | null>(null);
  const [hintsUsed, setHintsUsed] = useState(0);
  const wrongAttemptsRef = useRef<Record<string, number>>({});
  const [sparkles, setSparkles] = useState<PlacementSparkle[]>([]);

  // Difficulty-scaled countdown timer
  const [secondsLeft, setSecondsLeft] = useState<number>(level.timeLimitSeconds);
  const [isPaused, setIsPaused] = useState(false);
  const [timedOut, setTimedOut] = useState(false);
  const [completionResult, setCompletionResult] = useState<{
    starsEarned: number;
    rewardCoins: number;
    timeRemaining: number;
  } | null>(null);

  // Maximize isometric stage size cleanly with zero clipping
  useEffect(() => {
    const container = stageContainerRef.current;
    if (!container) return;

    const updateSize = () => {
      const rect = container.getBoundingClientRect();
      setStageSize(fitRoomStage(rect.width - 4, rect.height - 4));
    };

    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(container);
    return () => ro.disconnect();
  }, []);

  const clearAndRestartBoard = useCallback(() => {
    store.clearLevelProgress(level.levelNumber);
    setPlacedIds([]);
    setSelectedTrayTargetId(null);
    setRejectedTargetId(null);
    draggingRef.current = null;
    setDragging(null);
    setHintTargetId(null);
    setHintsUsed(0);
    wrongAttemptsRef.current = {};
    setSparkles([]);
    setSecondsLeft(level.timeLimitSeconds);
    setIsPaused(false);
    setTimedOut(false);
    setCompletionResult(null);
  }, [level.levelNumber, level.timeLimitSeconds, store]);

  // Keep latest mutable board progress in a ref so exit / tab-switch / unmount always saves the exact state!
  const liveProgressRef = useRef({
    levelNumber: level.levelNumber,
    placedIds,
    secondsLeft,
    hintsUsed,
    timedOut,
    completed: Boolean(completionResult),
    timeLimit: level.timeLimitSeconds,
    targetCount: level.targets.length,
  });
  liveProgressRef.current = {
    levelNumber: level.levelNumber,
    placedIds,
    secondsLeft,
    hintsUsed,
    timedOut,
    completed: Boolean(completionResult),
    timeLimit: level.timeLimitSeconds,
    targetCount: level.targets.length,
  };

  const flushProgressSnapshot = useCallback((immediate = true) => {
    const snap = liveProgressRef.current;
    if (snap.completed || snap.timedOut) return;
    if (snap.placedIds.length >= snap.targetCount) return;
    // Save whenever the player has placed at least one sticker OR the timer has ticked down
    if (snap.placedIds.length === 0 && snap.secondsLeft >= snap.timeLimit) return;
    useGameStore.getState().saveLevelProgress(
      {
        levelNumber: snap.levelNumber,
        placedIds: snap.placedIds,
        secondsLeft: snap.secondsLeft,
        hintsUsed: snap.hintsUsed,
        wrongAttempts: { ...wrongAttemptsRef.current },
      },
      immediate
    );
  }, []);

  // Hydrate saved progress (stickers + stopped timer) whenever entering or switching levels
  useEffect(() => {
    const saved = useGameStore.getState().levelProgress[level.levelNumber];
    const validTargetIds = new Set(level.targets.map((t) => t.targetId));
    const restoredIds = saved
      ? saved.placedIds.filter((id) => validTargetIds.has(id))
      : [];
    const canRestore =
      Boolean(saved) &&
      saved.secondsLeft > 0 &&
      restoredIds.length < level.targets.length &&
      (restoredIds.length > 0 || saved.secondsLeft < level.timeLimitSeconds);

    setSelectedTrayTargetId(null);
    setRejectedTargetId(null);
    draggingRef.current = null;
    setDragging(null);
    setHintTargetId(null);
    setSparkles([]);
    setIsPaused(false);
    setTimedOut(false);
    setCompletionResult(null);

    if (canRestore && saved) {
      setPlacedIds(restoredIds);
      setHintsUsed(saved.hintsUsed ?? 0);
      wrongAttemptsRef.current = { ...(saved.wrongAttempts ?? {}) };
      setSecondsLeft(Math.max(1, Math.min(level.timeLimitSeconds, saved.secondsLeft)));
    } else {
      setPlacedIds([]);
      setHintsUsed(0);
      wrongAttemptsRef.current = {};
      setSecondsLeft(level.timeLimitSeconds);
    }

    // When switching away to another level or unmounting (accidental exit), stop timer & keep progress!
    return () => {
      flushProgressSnapshot(true);
    };
  }, [level.levelNumber, level.targets, level.timeLimitSeconds, flushProgressSnapshot]);

  // Stop the timer and retain stickers immediately if user switches tabs, minimizes app, or refreshes/closes
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        flushProgressSnapshot(true);
        if (!liveProgressRef.current.completed && !liveProgressRef.current.timedOut) {
          draggingRef.current = null;
          setDragging(null);
          setIsPaused(true);
        }
      }
    };

    const handlePageExit = () => {
      flushProgressSnapshot(true);
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('pagehide', handlePageExit);
    window.addEventListener('beforeunload', handlePageExit);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('pagehide', handlePageExit);
      window.removeEventListener('beforeunload', handlePageExit);
    };
  }, [flushProgressSnapshot]);

  // Active 1-second level countdown timer (stops automatically when paused, exited, or hidden)
  const timerActive = !isPaused && !timedOut && !completionResult;
  useEffect(() => {
    if (!timerActive) return;
    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          draggingRef.current = null;
          setDragging(null);
          setTimedOut(true);
          useGameStore.getState().clearLevelProgress(level.levelNumber);
          soundService.playWrongSpot();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [timerActive, level.levelNumber]);

  const unplacedTargets = useMemo(
    () => level.targets.filter((t) => !placedIds.includes(t.targetId)),
    [level.targets, placedIds]
  );

  const placedTargets = useMemo(
    () =>
      level.targets
        .filter((t) => placedIds.includes(t.targetId))
        .sort((a, b) => a.zIndex - b.zIndex),
    [level.targets, placedIds]
  );

  const snapRadius = Math.max(48, Math.round(level.snapRadius * 0.94));

  const triggerRejectFeedback = useCallback((targetId: string) => {
    soundService.playWrongSpot();
    setRejectedTargetId(targetId);
    setTimeout(() => {
      setRejectedTargetId((curr) => (curr === targetId ? null : curr));
    }, 420);

    // Pure guessing first — only reveal a gentle sparkle hint after trying 3+ times on the same sticker!
    const nextTries = (wrongAttemptsRef.current[targetId] ?? 0) + 1;
    wrongAttemptsRef.current[targetId] = nextTries;
    if (nextTries >= 3) {
      setHintTargetId(targetId);
      setHintsUsed((n) => n + 1);
      soundService.playSparkle();
      setTimeout(() => {
        setHintTargetId((curr) => (curr === targetId ? null : curr));
      }, 4000);
    }
  }, []);

  const handleHintLoupe = () => {
    if (unplacedTargets.length === 0 || !timerActive) return;
    const target =
      unplacedTargets.find((t) => t.targetId === selectedTrayTargetId) ?? unplacedTargets[0];
    setHintTargetId(target.targetId);
    setSelectedTrayTargetId(target.targetId);
    setHintsUsed((n) => n + 1);
    soundService.playSparkle();
    setTimeout(() => {
      setHintTargetId((curr) => (curr === target.targetId ? null : curr));
    }, 3500);
  };

  const secondsLeftRef = useRef(secondsLeft);
  secondsLeftRef.current = secondsLeft;

  const placeTarget = useCallback(
    (target: LevelStickerTarget) => {
      setPlacedIds((prev) => {
        if (prev.includes(target.targetId)) return prev;
        const next = [...prev, target.targetId];
        soundService.playPlace();
        setHintTargetId((curr) => (curr === target.targetId ? null : curr));
        setSelectedTrayTargetId(null);

        // Crisp brief pastel star burst right at the snapped spot
        const burstId = Date.now() + Math.random();
        setSparkles((curr) => [...curr, { id: burstId, x: target.x, y: target.y }]);
        setTimeout(() => {
          setSparkles((curr) => curr.filter((s) => s.id !== burstId));
        }, 620);

        if (next.length === level.targets.length) {
          const remaining = secondsLeftRef.current;
          setTimeout(() => {
            const res = store.completeLevel(level, hintsUsed);
            setCompletionResult({
              starsEarned: res.starsEarned,
              rewardCoins: res.rewardCoins,
              timeRemaining: remaining,
            });
          }, 480);
        } else {
          // Persist placed sticker & exact remaining time immediately so accidental exits never lose progress!
          useGameStore.getState().saveLevelProgress(
            {
              levelNumber: level.levelNumber,
              placedIds: next,
              secondsLeft: secondsLeftRef.current,
              hintsUsed,
              wrongAttempts: { ...wrongAttemptsRef.current },
            },
            false
          );
        }
        return next;
      });
    },
    [hintsUsed, level, store]
  );

  const callbacksRef = useRef({ placeTarget, triggerRejectFeedback, snapRadius, timerActive });
  callbacksRef.current = { placeTarget, triggerRejectFeedback, snapRadius, timerActive };

  // Global pointer + non-passive touch listeners for silky Sticker Life dragging
  useEffect(() => {
    const getAdjustedY = (clientY: number, isTouch: boolean) => (isTouch ? clientY - 56 : clientY);

    const handleMoveCoords = (clientX: number, clientY: number) => {
      const curr = draggingRef.current;
      if (!curr || !callbacksRef.current.timerActive) return;

      const moved = curr.moved || Math.hypot(clientX - curr.startX, clientY - curr.startY) > 6;
      let hoverSurface: RoomSurface | null = null;

      const stageEl = stageRef.current;
      if (stageEl) {
        const rect = stageEl.getBoundingClientRect();
        const windowEl = stageEl.closest('[data-room-window]');
        const bounds = windowEl?.getBoundingClientRect() ?? rect;
        const adjY = getAdjustedY(clientY, curr.isTouch);
        const overStage =
          clientX >= bounds.left &&
          clientX <= bounds.right &&
          adjY >= bounds.top &&
          adjY <= bounds.bottom;

        if (overStage) {
          const pt = clientToRoomCoords(clientX, adjY, rect);
          hoverSurface = surfaceAt(pt.x, pt.y);
        }
      }

      const next: DraggingSticker = {
        ...curr,
        clientX,
        clientY,
        moved,
        nearMatch: false,
        hoverSurface,
      };
      draggingRef.current = next;
      setDragging(next);
    };

    const handleEndCoords = (clientX: number, clientY: number) => {
      const curr = draggingRef.current;
      if (!curr) return;
      draggingRef.current = null;
      setDragging(null);

      if (!curr.moved || !callbacksRef.current.timerActive) return;

      const stageEl = stageRef.current;
      if (!stageEl) return;
      const rect = stageEl.getBoundingClientRect();
      const windowEl = stageEl.closest('[data-room-window]');
      const bounds = windowEl?.getBoundingClientRect() ?? rect;
      const adjY = getAdjustedY(clientY, curr.isTouch);
      const pt = clientToRoomCoords(clientX, adjY, rect);
      const dist = distanceBetween(pt, { x: curr.target.x, y: curr.target.y });

      if (dist <= callbacksRef.current.snapRadius) {
        callbacksRef.current.placeTarget(curr.target);
      } else if (
        clientX >= bounds.left &&
        clientX <= bounds.right &&
        adjY >= bounds.top &&
        adjY <= bounds.bottom
      ) {
        callbacksRef.current.triggerRejectFeedback(curr.target.targetId);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const curr = draggingRef.current;
      if (!curr || curr.isTouch || e.pointerId !== curr.pointerId) return;
      handleMoveCoords(e.clientX, e.clientY);
    };

    const onPointerUp = (e: PointerEvent) => {
      const curr = draggingRef.current;
      if (!curr || curr.isTouch || e.pointerId !== curr.pointerId) return;
      handleEndCoords(e.clientX, e.clientY);
    };

    const onTouchMove = (e: TouchEvent) => {
      const curr = draggingRef.current;
      if (!curr || !curr.isTouch) return;
      const touch =
        Array.from(e.touches).find((t) => t.identifier === curr.pointerId) ?? e.touches[0];
      if (!touch) return;
      e.preventDefault();
      handleMoveCoords(touch.clientX, touch.clientY);
    };

    const onTouchEnd = (e: TouchEvent) => {
      const curr = draggingRef.current;
      if (!curr || !curr.isTouch) return;
      const touch =
        Array.from(e.changedTouches).find((t) => t.identifier === curr.pointerId) ??
        e.changedTouches[0];
      if (!touch) return;
      e.preventDefault();
      handleEndCoords(touch.clientX, touch.clientY);
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    window.addEventListener('touchmove', onTouchMove, { passive: false });
    window.addEventListener('touchend', onTouchEnd, { passive: false });
    window.addEventListener('touchcancel', onTouchEnd, { passive: false });

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('touchcancel', onTouchEnd);
    };
  }, []);

  const startDrag = (
    target: LevelStickerTarget,
    pointerId: number,
    clientX: number,
    clientY: number,
    isTouch: boolean
  ) => {
    if (!timerActive) return;
    soundService.unlockAndStartMusic();
    soundService.playPeel();
    setSelectedTrayTargetId(target.targetId);
    const next: DraggingSticker = {
      target,
      pointerId,
      startX: clientX,
      startY: clientY,
      clientX,
      clientY,
      isTouch,
      moved: false,
      nearMatch: false,
      hoverSurface: null,
    };
    draggingRef.current = next;
    setDragging(next);
  };

  const handleStageTap = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!timerActive || !selectedTrayTargetId || !stageRef.current || draggingRef.current) return;
    const target = unplacedTargets.find((t) => t.targetId === selectedTrayTargetId);
    if (!target) return;

    const rect = stageRef.current.getBoundingClientRect();
    const pt = clientToRoomCoords(e.clientX, e.clientY, rect);
    const dist = distanceBetween(pt, { x: target.x, y: target.y });
    if (dist <= snapRadius) {
      placeTarget(target);
    } else {
      triggerRejectFeedback(target.targetId);
    }
  };

  const scrollTrayBy = (delta: number) => {
    trayScrollRef.current?.scrollBy({ left: delta, behavior: 'smooth' });
    soundService.playClick();
  };

  const progressPct = Math.round((placedIds.length / Math.max(1, level.targets.length)) * 100);
  const timePct = Math.max(0, Math.min(100, (secondsLeft / Math.max(1, level.timeLimitSeconds)) * 100));
  const isCriticalTime = secondsLeft <= 15;
  const isLowTime = secondsLeft <= 30 && !isCriticalTime;

  const draggingStickerDef = dragging ? store.getStickerById(dragging.target.stickerId) : null;
  const stagePixels = roomStagePixels(stageSize.width);
  const draggedPixelW = dragging ? (dragging.target.width / 1000) * stagePixels.fullWidth : 0;
  const draggedPixelH = dragging ? (dragging.target.height / 700) * stagePixels.fullHeight : 0;

  const dragSkew = useMemo(() => {
    if (!dragging) return 0;
    const targetPlane = resolveSurface(dragging.target);
    if (targetPlane === 'left-wall' || targetPlane === 'right-wall') {
      if (dragging.hoverSurface === 'left-wall' || dragging.hoverSurface === 'right-wall') {
        return surfaceSkewDeg(dragging.hoverSurface);
      }
    }
    return 0;
  }, [dragging]);

  const partitionTargets = (list: LevelStickerTarget[]) => ({
    leftWall: list.filter((t) => t.zone === 'left-wall'),
    rightWall: list.filter((t) => t.zone === 'right-wall'),
    floorAndOther: list.filter((t) => t.zone !== 'left-wall' && t.zone !== 'right-wall'),
  });

  const placedPartition = useMemo(() => partitionTargets(placedTargets), [placedTargets]);
  const unplacedPartition = useMemo(() => partitionTargets(unplacedTargets), [unplacedTargets]);

  /**
   * Pure guessing: NEVER reveals where a sticker goes while dragging!
   * Only shows a subtle pulsing sparkle ping AFTER 3+ missed tries on the same sticker
   * (or if the player taps the optional Hint Loupe button).
   */
  const renderTargetSpot = (target: LevelStickerTarget) => {
    const isHinted = hintTargetId === target.targetId;
    if (!isHinted) return null;

    return (
      <div
        key={`spot-${target.targetId}`}
        style={{
          left: `${(target.x / 1000) * 100}%`,
          top: `${(target.y / 700) * 100}%`,
          transform: 'translate(-50%, -50%)',
          zIndex: 85,
        }}
        className="pointer-events-none absolute"
      >
        <div className="relative flex h-14 w-14 items-center justify-center">
          <span className="absolute inset-0 rounded-full border-2 border-[#F59E0B] bg-[#FEF08A]/45 animate-ping" />
          <span className="relative flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#5C4346] bg-[#FEF08A] text-base shadow-md">
            ✨
          </span>
        </div>
      </div>
    );
  };

  /** Crisp spring press-down animation on placement, then 100% static & sharp! */
  const renderPlacedSticker = (target: LevelStickerTarget) => {
    const def = store.getStickerById(target.stickerId);
    if (!def) return null;
    const isWall = target.zone === 'left-wall' || target.zone === 'right-wall';
    const frame = stickerFrameStyle({
      x: target.x,
      y: target.y,
      width: target.width,
      height: target.height,
      rotation: target.rotation,
      zone: target.zone,
    });

    return (
      <div
        key={target.targetId}
        style={{ ...frame, zIndex: target.zIndex + 20 }}
        className="pointer-events-none absolute"
      >
        <motion.div
          className="h-full w-full"
          initial={{ scale: 1.24, opacity: 0.8 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 520, damping: 24 }}
        >
          <div className="h-full w-full" style={{ transform: `scaleX(${target.scaleX})` }}>
            <StickerRenderer
              sticker={def}
              animation="none"
              livingEnabled={false}
              dieCut={true}
              flatOnWall={isWall}
            />
          </div>
        </motion.div>
      </div>
    );
  };

  return (
    <div className="room-studio flex h-[100dvh] w-full flex-col overflow-hidden select-none">
      {/* POLISHED COMPACT STICKER LIFE TOP HUD WITH DIFFICULTY-SCALED TIMER */}
      <header className="z-20 flex items-center justify-between gap-2 px-3 py-1.5 sm:px-5">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => store.setScreen('home')}
            className="kawaii-btn flex h-10 w-10 items-center justify-center bg-[#FFFDF9] text-[#5C4346]"
            aria-label="Home"
            title="Home"
          >
            <Home className="h-4.5 w-4.5" />
          </button>
          <button
            type="button"
            onClick={() => store.setScreen('level-map')}
            className="kawaii-btn flex h-10 items-center gap-1.5 bg-[#FFFDF9] px-2.5 text-xs font-extrabold text-[#5C4346]"
            title="All Worlds"
          >
            <Map className="h-4 w-4" />
            <span className="hidden md:inline">Worlds</span>
          </button>
        </div>

        {/* Center Level Progress Pill + Difficulty-Scaled Countdown Timer */}
        <div className="flex items-center gap-2">
          {/* Level + Progress */}
          <div className="flex flex-col items-center rounded-2xl border-[2.5px] border-[#5C4346] bg-[#FFFDF9] px-3 py-1 shadow-[0_3px_0_rgba(92,67,70,0.18)] sm:px-4">
            <div className="flex items-center gap-1.5">
              <span className="font-display text-xs font-bold tracking-wide text-[#5C4346] sm:text-sm">
                LVL {level.levelNumber}
              </span>
              <span
                style={{ backgroundColor: worldBadge.bg }}
                className="hidden rounded-full border border-[#5C4346] px-2 text-[10px] font-extrabold text-[#3B2354] sm:inline"
              >
                {worldBadge.emoji} {level.title}
              </span>
              <span
                style={{ backgroundColor: diffBadge.bg }}
                className="rounded-full border border-[#5C4346] px-1.5 text-[9px] font-extrabold text-[#3B2354]"
              >
                {diffBadge.label}
              </span>
            </div>
            <div className="relative mt-0.5 h-3 w-24 overflow-hidden rounded-full border-[1.8px] border-[#5C4346] bg-[#FEF3C7] sm:w-36">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#FB923C] to-[#FBBF24] transition-all duration-200"
                style={{ width: `${progressPct}%` }}
              />
              <span className="absolute inset-0 flex items-center justify-center text-[9px] font-black text-[#5C4346]">
                {progressPct}%
              </span>
            </div>
          </div>

          {/* Countdown Timer Pill */}
          <motion.div
            animate={isCriticalTime && timerActive ? { scale: [1, 1.06, 1] } : { scale: 1 }}
            transition={isCriticalTime ? { duration: 0.7, repeat: Infinity } : undefined}
            className={`flex flex-col items-center rounded-2xl border-[2.5px] border-[#5C4346] px-3 py-1 shadow-[0_3px_0_rgba(92,67,70,0.18)] transition-colors ${
              isCriticalTime
                ? 'bg-[#FECDD3] text-[#9F1239]'
                : isLowTime
                  ? 'bg-[#FEF08A] text-[#854D0E]'
                  : 'bg-[#FFFDF9] text-[#5C4346]'
            }`}
          >
            <div className="flex items-center gap-1 font-display text-sm font-bold leading-tight sm:text-base">
              <Clock className="h-3.5 w-3.5" strokeWidth={2.8} />
              <span>{formatTimer(secondsLeft)}</span>
            </div>
            <div className="mt-0.5 h-1.5 w-14 overflow-hidden rounded-full border border-[#5C4346]/60 bg-white/80 sm:w-16">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  isCriticalTime
                    ? 'bg-[#EF4444]'
                    : isLowTime
                      ? 'bg-[#F59E0B]'
                      : 'bg-[#34D399]'
                }`}
                style={{ width: `${timePct}%` }}
              />
            </div>
          </motion.div>
        </div>

        {/* Right Pause, Audio & Settings Buttons */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setIsPaused((p) => !p);
              soundService.playClick();
            }}
            className="kawaii-btn flex h-10 w-10 items-center justify-center bg-[#FEF08A] text-[#5C4346]"
            title={isPaused ? 'Resume Timer' : 'Pause Level'}
            aria-label={isPaused ? 'Resume' : 'Pause'}
          >
            {isPaused ? <Play className="h-4.5 w-4.5 fill-[#5C4346]" /> : <Pause className="h-4.5 w-4.5" />}
          </button>
          <button
            type="button"
            onClick={() => {
              const next = !store.settings.musicEnabled;
              store.updateSettings({ musicEnabled: next });
              if (next) soundService.unlockAndStartMusic();
            }}
            className={`kawaii-btn hidden h-10 w-10 items-center justify-center sm:flex ${
              store.settings.musicEnabled ? 'bg-[#FBCFE8] text-[#5C4346]' : 'bg-[#FFFDF9] text-gray-400'
            }`}
            title={store.settings.musicEnabled ? 'Mute Music' : 'Play Music'}
            aria-label="Toggle Background Music"
          >
            <Music className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => store.updateSettings({ soundEnabled: !store.settings.soundEnabled })}
            className="kawaii-btn hidden h-10 w-10 items-center justify-center bg-[#FFFDF9] text-[#5C4346] md:flex"
            title={store.settings.soundEnabled ? 'Mute SFX' : 'Enable SFX'}
            aria-label="Toggle Sound Effects"
          >
            {store.settings.soundEnabled ? (
              <Volume2 className="h-4 w-4" />
            ) : (
              <VolumeX className="h-4 w-4 text-gray-400" />
            )}
          </button>
          <button
            type="button"
            onClick={() => store.setScreen('settings')}
            className="kawaii-btn flex h-10 w-10 items-center justify-center bg-[#FFFDF9] text-[#5C4346]"
            aria-label="Settings"
          >
            <Settings className="h-4.5 w-4.5" />
          </button>
        </div>
      </header>

      {/* EXTRA-LARGE ISOMETRIC DIORAMA STAGE */}
      <main className="relative flex min-h-0 flex-1 flex-col items-center px-0.5">
        <div
          ref={stageContainerRef}
          className="relative flex min-h-0 w-full flex-1 items-center justify-center"
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={level.levelNumber}
              initial={{ opacity: 0, scale: 0.93, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -10 }}
              transition={{ type: 'spring', stiffness: 280, damping: 24 }}
              className="relative shrink-0 overflow-hidden"
              data-room-window="true"
              style={{ width: stageSize.width, height: stageSize.height }}
            >
              <div
                className="absolute left-0 top-0"
                style={{
                  width: stagePixels.fullWidth,
                  height: stagePixels.fullHeight,
                  transform: `translate(${stagePixels.offsetX}px, ${stagePixels.offsetY}px)`,
                }}
              >
                <div
                  ref={stageRef}
                  onClick={handleStageTap}
                  className="touch-sticker relative h-full w-full"
                >
                  <IsometricRoomBackdrop
                    themeId={level.themeId}
                    customization={level.customization}
                    transparentBackdrop={true}
                  />

                  {/* LEFT WALL CLIPPED LAYER */}
                  <div
                    className="pointer-events-none absolute inset-0"
                    style={{ clipPath: WALL_POLYGONS['left-wall'].cssClipPath, zIndex: 10 }}
                  >
                    {unplacedPartition.leftWall.map(renderTargetSpot)}
                    {placedPartition.leftWall.map(renderPlacedSticker)}
                  </div>

                  {/* RIGHT WALL CLIPPED LAYER */}
                  <div
                    className="pointer-events-none absolute inset-0"
                    style={{ clipPath: WALL_POLYGONS['right-wall'].cssClipPath, zIndex: 11 }}
                  >
                    {unplacedPartition.rightWall.map(renderTargetSpot)}
                    {placedPartition.rightWall.map(renderPlacedSticker)}
                  </div>

                  {/* FLOOR, RUGS & 3D ISOMETRIC FURNITURE LAYER */}
                  <div className="pointer-events-none absolute inset-0" style={{ zIndex: 15 }}>
                    {unplacedPartition.floorAndOther.map(renderTargetSpot)}
                    {placedPartition.floorAndOther.map(renderPlacedSticker)}
                  </div>

                  {/* DELICATE SNAP SPARKLE POP BURSTS */}
                  {sparkles.map((sp) => (
                    <div
                      key={sp.id}
                      style={{
                        left: `${(sp.x / 1000) * 100}%`,
                        top: `${(sp.y / 700) * 100}%`,
                        transform: 'translate(-50%, -50%)',
                        zIndex: 90,
                      }}
                      className="pointer-events-none absolute"
                    >
                      {[
                        { dx: -26, dy: -22, color: '#FDE047' },
                        { dx: 28, dy: -18, color: '#F9A8D4' },
                        { dx: -20, dy: 20, color: '#7DD3FC' },
                        { dx: 24, dy: 22, color: '#6EE7B7' },
                        { dx: 0, dy: -32, color: '#FEF08A' },
                      ].map((dot, idx) => (
                        <motion.span
                          key={idx}
                          initial={{ x: 0, y: 0, scale: 0.4, opacity: 1 }}
                          animate={{ x: dot.dx, y: dot.dy, scale: 1.2, opacity: 0 }}
                          transition={{ duration: 0.52, ease: 'easeOut' }}
                          style={{ color: dot.color }}
                          className="absolute left-0 top-0 -translate-x-1/2 -translate-y-1/2 text-lg font-black drop-shadow-sm"
                        >
                          ✦
                        </motion.span>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* OPTIONAL MAGNIFYING GLASS HINT LOUPE (Bottom-Right) */}
          {unplacedTargets.length > 0 && (
            <button
              type="button"
              onClick={handleHintLoupe}
              className="kawaii-btn absolute bottom-3 right-3 z-30 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFFDF9] text-[#5C4346] sm:bottom-4 sm:right-5 sm:h-14 sm:w-14"
              title="Hint"
              aria-label="Show hint for one sticker"
            >
              <Search className="h-6 w-6 text-[#38BDF8]" strokeWidth={2.8} />
            </button>
          )}
        </div>
      </main>

      {/* WARM PEACH STICKER-SHEET BOTTOM TRAY WITH BIGGER STICKER PREVIEWS */}
      <section className="sticker-tray-paper relative z-20 border-t-[3px] border-[#5C4346] px-2 pb-2.5 pt-2 shadow-[0_-6px_18px_rgba(92,67,70,0.12)] sm:px-5">
        {/* Perched Counter Pill (e.g. 12/20) */}
        <div className="absolute -top-5 left-4 rounded-xl border-[2.5px] border-[#5C4346] bg-[#FFFDF9] px-3 py-0.5 font-display text-xs font-bold text-[#5C4346] shadow-sm sm:text-sm">
          {placedIds.length}/{level.targets.length}
        </div>

        <div className="flex items-center gap-2">
          {unplacedTargets.length > 5 && (
            <button
              type="button"
              onClick={() => scrollTrayBy(-240)}
              className="kawaii-btn flex h-12 w-9 shrink-0 items-center justify-center bg-[#FFFDF9] text-[#5C4346]"
              aria-label="Scroll stickers left"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
          )}

          <div
            ref={trayScrollRef}
            className="kawaii-scroll flex flex-1 items-center gap-3 overflow-x-auto pb-0.5 pt-0.5"
          >
            {unplacedTargets.length === 0 ? (
              <div className="flex h-[5.2rem] w-full items-center justify-center font-display text-lg font-bold text-[#5C4346]">
                ✨ {level.title} Complete!
              </div>
            ) : (
              unplacedTargets.map((target) => {
                const def = store.getStickerById(target.stickerId);
                if (!def) return null;
                const isBeingDragged = dragging?.target.targetId === target.targetId;
                const isSelected = selectedTrayTargetId === target.targetId;
                const isRejected = rejectedTargetId === target.targetId;

                return (
                  <motion.button
                    key={target.targetId}
                    type="button"
                    animate={isRejected ? { x: [0, -7, 7, -4, 4, 0] } : { x: 0 }}
                    transition={{ duration: 0.36 }}
                    onPointerDown={(e) => {
                      if (e.pointerType === 'touch') return;
                      e.preventDefault();
                      startDrag(target, e.pointerId, e.clientX, e.clientY, false);
                    }}
                    onTouchStart={(e) => {
                      const touch = e.changedTouches[0] ?? e.touches[0];
                      if (!touch) return;
                      e.stopPropagation();
                      startDrag(target, touch.identifier, touch.clientX, touch.clientY, true);
                    }}
                    onContextMenu={(e) => e.preventDefault()}
                    className={`touch-sticker relative flex h-[4.8rem] w-[4.8rem] shrink-0 flex-col items-center justify-center rounded-2xl p-1 transition-transform sm:h-[5.4rem] sm:w-[5.4rem] ${
                      isBeingDragged
                        ? 'scale-95 bg-transparent'
                        : isSelected
                          ? '-translate-y-1 border-[2.5px] border-[#5C4346] bg-[#FFFDF9]/95 shadow-[0_3px_0_#5C4346]'
                          : 'hover:-translate-y-1'
                    }`}
                    title={def.name}
                  >
                    <div
                      className="pointer-events-none h-16 w-16 sm:h-[4.4rem] sm:w-[4.4rem]"
                      style={{ transform: `scaleX(${target.scaleX})` }}
                    >
                      {isBeingDragged ? (
                        <StickerSilhouette sticker={def} variant="tray-peeled" />
                      ) : (
                        <StickerRenderer
                          sticker={def}
                          animation="none"
                          livingEnabled={false}
                          dieCut={true}
                        />
                      )}
                    </div>
                  </motion.button>
                );
              })
            )}
          </div>

          {unplacedTargets.length > 5 && (
            <button
              type="button"
              onClick={() => scrollTrayBy(240)}
              className="kawaii-btn flex h-12 w-9 shrink-0 items-center justify-center bg-[#FFFDF9] text-[#5C4346]"
              aria-label="Scroll stickers right"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          )}
        </div>
      </section>

      {/* FLOATING DRAGGED STICKER HELD BY PASTEL-BLUE TWEEZERS AT 1:1 ROOM SCALE (NO SPOT SPOILERS!) */}
      {dragging && draggingStickerDef && (
        <div
          style={{
            left: dragging.clientX,
            top: dragging.isTouch ? dragging.clientY - 56 : dragging.clientY,
            width: draggedPixelW,
            height: draggedPixelH,
            transform: 'translate(-50%, -50%) scale(1.06)',
          }}
          className="pointer-events-none fixed z-50"
        >
          <div
            className="h-full w-full transition-transform duration-100"
            style={{
              transform: `skewY(${dragSkew}deg) scaleX(${dragging.target.scaleX})`,
              filter: 'drop-shadow(0 14px 16px rgba(92, 67, 70, 0.26))',
            }}
          >
            <StickerRenderer
              sticker={draggingStickerDef}
              animation="none"
              livingEnabled={false}
              dieCut={true}
            />
          </div>

          <div
            className="pointer-events-none absolute"
            style={{
              left: '58%',
              top: '56%',
              width: Math.max(88, draggedPixelW * 0.95),
              height: Math.max(70, draggedPixelW * 0.74),
            }}
          >
            <StickerTweezers nearMatch={false} className="h-full w-full" />
          </div>
        </div>
      )}

      {/* PAUSE OVERLAY */}
      <AnimatePresence>
        {isPaused && !timedOut && !completionResult && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#3B2354]/45 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.85, y: 16 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="kawaii-card flex w-full max-w-sm flex-col items-center gap-4 bg-[#FFFDF9] p-6 text-center"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-[#5C4346] bg-[#FEF08A]">
                <Pause className="h-7 w-7 text-[#5C4346]" />
              </div>
              <h2 className="font-display text-2xl font-bold text-[#5C4346]">Game Paused</h2>
              <p className="text-xs font-bold text-[#7C5B62]">
                Level {level.levelNumber}: {level.title} • {formatTimer(secondsLeft)} left
              </p>
              <button
                type="button"
                onClick={() => {
                  setIsPaused(false);
                  soundService.playClick();
                }}
                className="kawaii-btn flex w-full items-center justify-center gap-2 bg-gradient-to-r from-[#6EE7B7] to-[#FEF08A] py-3 font-display text-lg font-bold text-[#3B2354]"
              >
                <Play className="h-5 w-5 fill-[#3B2354]" /> Resume
              </button>
              <div className="flex w-full gap-2">
                <button
                  type="button"
                  onClick={clearAndRestartBoard}
                  className="kawaii-btn flex flex-1 items-center justify-center gap-1 bg-white py-2.5 text-xs font-extrabold text-[#5C4346]"
                >
                  <RotateCcw className="h-4 w-4" /> Restart
                </button>
                <button
                  type="button"
                  onClick={() => store.setScreen('level-map')}
                  className="kawaii-btn flex flex-1 items-center justify-center gap-1 bg-[#E0F2FE] py-2.5 text-xs font-extrabold text-[#5C4346]"
                >
                  <Map className="h-4 w-4" /> Worlds
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* TIME'S UP OVERLAY */}
      <AnimatePresence>
        {timedOut && !completionResult && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#3B2354]/45 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.8, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 280, damping: 20 }}
              className="kawaii-card flex w-full max-w-md flex-col items-center bg-gradient-to-b from-[#FFFDF9] to-[#FFE4E6]/60 p-6 text-center sm:p-8"
            >
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl border-[2.5px] border-[#5C4346] bg-[#FECDD3]">
                <Clock className="h-8 w-8 text-[#9F1239]" />
              </div>

              <h2 className="mt-3 font-display text-3xl font-bold text-[#5C4346]">Time’s Up!</h2>
              <p className="mt-1 text-sm font-bold text-[#7C5B62]">
                You placed <strong>{placedIds.length} / {level.targets.length}</strong> stickers in{' '}
                <strong>{level.title}</strong>!
              </p>

              <button
                type="button"
                onClick={clearAndRestartBoard}
                className="kawaii-btn mt-5 flex w-full items-center justify-center gap-2 bg-gradient-to-r from-[#FDBA74] via-[#F9A8D4] to-[#FDE047] py-3.5 font-display text-xl font-bold text-[#5C4346]"
              >
                <RotateCcw className="h-5 w-5" /> Try Again ({formatTimer(level.timeLimitSeconds)})
              </button>

              <button
                type="button"
                onClick={() => store.setScreen('level-map')}
                className="kawaii-btn mt-3 flex w-full items-center justify-center gap-1.5 bg-[#E0F2FE] py-2.5 text-xs font-extrabold text-[#5C4346]"
              >
                <Map className="h-4 w-4" /> Back to Worlds
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* LEVEL COMPLETE CELEBRATION OVERLAY */}
      <AnimatePresence>
        {completionResult && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#3B2354]/45 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.78, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 260, damping: 18 }}
              className="kawaii-card flex w-full max-w-md flex-col items-center bg-gradient-to-b from-[#FFFDF9] to-[#FEF3C7]/60 p-6 text-center sm:p-8"
            >
              <span className="rounded-full border-2 border-[#5C4346] bg-[#6EE7B7] px-4 py-1 text-xs font-extrabold text-[#3B2354]">
                ✨ Level {level.levelNumber} Complete!
              </span>

              <h2 className="mt-3 font-display text-3xl font-bold text-[#5C4346]">{level.title}</h2>

              <div className="my-4 flex items-center gap-3">
                {[1, 2, 3].map((n) => (
                  <motion.div
                    key={n}
                    initial={{ scale: 0, rotate: -25 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ delay: n * 0.12, type: 'spring', stiffness: 320, damping: 16 }}
                  >
                    <Star
                      className={`h-12 w-12 ${
                        n <= completionResult.starsEarned
                          ? 'fill-[#FDE047] text-[#5C4346] drop-shadow-md'
                          : 'fill-[#E2E8F0] text-[#94A3B8]'
                      }`}
                    />
                  </motion.div>
                ))}
              </div>

              <div className="mb-5 flex flex-wrap items-center justify-center gap-2">
                <span className="rounded-2xl border-2 border-[#E7C9A9] bg-white px-4 py-1.5 text-sm font-extrabold text-[#5C4346]">
                  +{completionResult.rewardCoins} ⭐ Stars
                </span>
                <span className="flex items-center gap-1 rounded-2xl border-2 border-[#A7F3D0] bg-[#ECFDF5] px-4 py-1.5 text-sm font-extrabold text-[#065F46]">
                  <Clock className="h-4 w-4" /> {formatTimer(completionResult.timeRemaining)} left
                </span>
              </div>

              <button
                type="button"
                onClick={() => store.startLevel(level.levelNumber + 1)}
                className="kawaii-btn flex w-full items-center justify-center gap-2 bg-gradient-to-r from-[#FDBA74] via-[#F9A8D4] to-[#FDE047] py-3.5 font-display text-xl font-bold text-[#5C4346]"
              >
                Next World (Lv.{level.levelNumber + 1}) <ArrowRight className="h-5 w-5" />
              </button>

              <div className="mt-3 flex w-full gap-2">
                <button
                  type="button"
                  onClick={() => store.setScreen('level-map')}
                  className="kawaii-btn flex flex-1 items-center justify-center gap-1.5 bg-[#E0F2FE] py-2.5 text-xs font-extrabold text-[#5C4346]"
                >
                  <Map className="h-4 w-4" /> World Map
                </button>
                <button
                  type="button"
                  onClick={clearAndRestartBoard}
                  className="kawaii-btn flex items-center justify-center gap-1 bg-white px-4 py-2.5 text-xs font-extrabold text-[#5C4346]"
                >
                  <RotateCcw className="h-4 w-4" /> Replay
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
