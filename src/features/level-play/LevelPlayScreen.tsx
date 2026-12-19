import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Home,
  Map,
  Music,
  RotateCcw,
  Search,
  Settings,
  Sparkles,
  Star,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useGameStore } from '@/stores/useGameStore';
import { getDifficultyBadge, getLevelDefinition } from '@/engine/levels/levelEngine';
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
  surfaceLabel,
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

interface SnapBurst {
  id: number;
  x: number;
  y: number;
  emoji: string;
}

function getZoneClue(target: LevelStickerTarget, stickerName: string): string {
  switch (target.zone) {
    case 'left-wall':
      return `Left Wall: Place ${stickerName} flat on the left wall!`;
    case 'right-wall':
      return `Right Wall: Place ${stickerName} on the right wall!`;
    case 'rug':
      return `Floor: ${stickerName} belongs in the center of the floor!`;
    case 'ceiling':
      return `Upper Corner: ${stickerName} floats near the top corner!`;
    case 'floor':
    default:
      if (target.x < 430) return `Floor: Try placing ${stickerName} on the left side of the floor!`;
      if (target.x > 580) return `Floor: Try placing ${stickerName} on the right side of the floor!`;
      return `Floor: Try placing ${stickerName} near the center of the room!`;
  }
}

export const LevelPlayScreen: React.FC = () => {
  const store = useGameStore();
  const level = useMemo(
    () => getLevelDefinition(store.activeLevelNumber),
    [store.activeLevelNumber]
  );
  const diffBadge = getDifficultyBadge(level.difficulty);

  const stageContainerRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const trayScrollRef = useRef<HTMLDivElement | null>(null);

  const [stageSize, setStageSize] = useState<{ width: number; height: number }>({
    width: 980,
    height: 760,
  });

  const [placedIds, setPlacedIds] = useState<string[]>([]);
  const [selectedTrayTargetId, setSelectedTrayTargetId] = useState<string | null>(null);
  const [dragging, setDragging] = useState<DraggingSticker | null>(null);
  const draggingRef = useRef<DraggingSticker | null>(null);

  const [hintTargetId, setHintTargetId] = useState<string | null>(null);
  const wrongAttemptsRef = useRef<Record<string, number>>({});
  const [hintsUsed, setHintsUsed] = useState(0);
  const [bursts, setBursts] = useState<SnapBurst[]>([]);
  const [clueMessage, setClueMessage] = useState<string | null>(null);
  const [completionResult, setCompletionResult] = useState<{
    starsEarned: number;
    rewardCoins: number;
  } | null>(null);

  // Exact aspect-locked stage fitting so isometric wall coordinates match 1:1 on every device
  useEffect(() => {
    const container = stageContainerRef.current;
    if (!container) return;

    const updateSize = () => {
      const rect = container.getBoundingClientRect();
      setStageSize(fitRoomStage(rect.width - 6, rect.height - 6));
    };

    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(container);
    return () => ro.disconnect();
  }, []);

  // Reset room board cleanly whenever advancing to a new level/room
  useEffect(() => {
    setPlacedIds([]);
    setSelectedTrayTargetId(null);
    draggingRef.current = null;
    setDragging(null);
    setHintTargetId(null);
    wrongAttemptsRef.current = {};
    setHintsUsed(0);
    setBursts([]);
    setClueMessage(null);
    setCompletionResult(null);
  }, [level.levelNumber]);

  const unplacedTargets = useMemo(() => {
    return level.targets.filter((t) => !placedIds.includes(t.targetId));
  }, [level.targets, placedIds]);

  const placedTargets = useMemo(() => {
    return level.targets
      .filter((t) => placedIds.includes(t.targetId))
      .sort((a, b) => a.zIndex - b.zIndex);
  }, [level.targets, placedIds]);

  const accurateSnapRadius = Math.max(52, Math.round(level.snapRadius * 0.98));

  const revealHint = useCallback(
    (target: LevelStickerTarget, countAsHint = true) => {
      const def = store.getStickerById(target.stickerId);
      const stickerName = def?.name ?? 'this sticker';
      setHintTargetId(target.targetId);
      setSelectedTrayTargetId(target.targetId);
      setClueMessage(getZoneClue(target, stickerName));
      if (countAsHint) setHintsUsed((n) => n + 1);
      soundService.playSparkle();
      setTimeout(() => {
        setHintTargetId((curr) => (curr === target.targetId ? null : curr));
      }, 4000);
    },
    [store]
  );

  const handleHintButton = () => {
    if (unplacedTargets.length === 0) return;
    const target =
      unplacedTargets.find((t) => t.targetId === selectedTrayTargetId) ?? unplacedTargets[0];
    revealHint(target, true);
  };

  const registerMissedAttempt = useCallback(
    (target: LevelStickerTarget) => {
      soundService.playWrongSpot();
      const def = store.getStickerById(target.stickerId);
      const stickerName = def?.name ?? 'This sticker';

      const nextCount = (wrongAttemptsRef.current[target.targetId] ?? 0) + 1;
      wrongAttemptsRef.current[target.targetId] = nextCount;

      if (nextCount === 2) {
        setClueMessage(getZoneClue(target, stickerName));
        setTimeout(() => setClueMessage(null), 2600);
      } else if (nextCount >= 3) {
        revealHint(target, true);
      }
    },
    [revealHint, store]
  );

  const placeTarget = useCallback(
    (target: LevelStickerTarget) => {
      setPlacedIds((prev) => {
        if (prev.includes(target.targetId)) return prev;
        const next = [...prev, target.targetId];
        const def = store.getStickerById(target.stickerId);

        soundService.playPlace();
        if (def) {
          setTimeout(() => soundService.playReaction(def.interaction.tapReaction), 110);
        }

        const burstId = Date.now() + Math.random();
        setBursts((b) => [
          ...b,
          { id: burstId, x: target.x, y: target.y, emoji: def?.interaction.reactionEmoji ?? '✨' },
        ]);
        setTimeout(() => {
          setBursts((b) => b.filter((item) => item.id !== burstId));
        }, 900);

        setHintTargetId((curr) => (curr === target.targetId ? null : curr));
        setSelectedTrayTargetId(null);
        setClueMessage(null);

        if (next.length === level.targets.length) {
          setTimeout(() => {
            const res = store.completeLevel(level, hintsUsed);
            setCompletionResult({
              starsEarned: res.starsEarned,
              rewardCoins: res.rewardCoins,
            });
          }, 550);
        }

        return next;
      });
    },
    [hintsUsed, level, store]
  );

  const callbacksRef = useRef({
    placeTarget,
    registerMissedAttempt,
    accurateSnapRadius,
  });
  callbacksRef.current = { placeTarget, registerMissedAttempt, accurateSnapRadius };

  // Stable global pointer + non-passive touchmove listeners for smooth iPad/mobile/desktop dragging
  useEffect(() => {
    const getAdjustedY = (clientY: number, isTouch: boolean) => (isTouch ? clientY - 56 : clientY);

    const handleMoveCoords = (clientX: number, clientY: number) => {
      const curr = draggingRef.current;
      if (!curr) return;

      const moved = curr.moved || Math.hypot(clientX - curr.startX, clientY - curr.startY) > 6;
      let nearMatch = false;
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
          const dist = distanceBetween(pt, { x: curr.target.x, y: curr.target.y });
          nearMatch = dist <= callbacksRef.current.accurateSnapRadius;
        }
      }

      if (!curr.nearMatch && nearMatch) {
        soundService.playHoverSweetSpot();
      }

      const next: DraggingSticker = {
        ...curr,
        clientX,
        clientY,
        moved,
        nearMatch,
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

      // Tap without drag leaves sticker selected for tap-to-place!
      if (!curr.moved) return;

      const stageEl = stageRef.current;
      if (!stageEl) return;
      const rect = stageEl.getBoundingClientRect();
      const windowEl = stageEl.closest('[data-room-window]');
      const bounds = windowEl?.getBoundingClientRect() ?? rect;
      const adjY = getAdjustedY(clientY, curr.isTouch);
      const pt = clientToRoomCoords(clientX, adjY, rect);
      const dist = distanceBetween(pt, { x: curr.target.x, y: curr.target.y });

      if (dist <= callbacksRef.current.accurateSnapRadius) {
        callbacksRef.current.placeTarget(curr.target);
      } else if (
        clientX >= bounds.left &&
        clientX <= bounds.right &&
        adjY >= bounds.top &&
        adjY <= bounds.bottom
      ) {
        callbacksRef.current.registerMissedAttempt(curr.target);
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

  const handleTrayMouseDown = (
    e: React.PointerEvent<HTMLButtonElement>,
    target: LevelStickerTarget
  ) => {
    if (e.pointerType === 'touch') return;
    e.preventDefault();
    startDrag(target, e.pointerId, e.clientX, e.clientY, false);
  };

  const handleTrayTouchStart = (
    e: React.TouchEvent<HTMLButtonElement>,
    target: LevelStickerTarget
  ) => {
    const touch = e.changedTouches[0] ?? e.touches[0];
    if (!touch) return;
    e.stopPropagation();
    startDrag(target, touch.identifier, touch.clientX, touch.clientY, true);
  };

  const handleStageTap = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!selectedTrayTargetId || !stageRef.current || draggingRef.current) return;
    const target = unplacedTargets.find((t) => t.targetId === selectedTrayTargetId);
    if (!target) return;

    const rect = stageRef.current.getBoundingClientRect();
    const pt = clientToRoomCoords(e.clientX, e.clientY, rect);
    const dist = distanceBetween(pt, { x: target.x, y: target.y });
    if (dist <= accurateSnapRadius) {
      placeTarget(target);
    } else {
      registerMissedAttempt(target);
    }
  };

  const scrollTrayBy = (delta: number) => {
    trayScrollRef.current?.scrollBy({ left: delta, behavior: 'smooth' });
    soundService.playClick();
  };

  const progressPct = Math.round((placedIds.length / Math.max(1, level.targets.length)) * 100);
  const draggingStickerDef = dragging ? store.getStickerById(dragging.target.stickerId) : null;
  const activeTargetId = dragging?.target.targetId ?? selectedTrayTargetId;

  const stagePixels = roomStagePixels(stageSize.width);
  const draggedPixelW = dragging ? (dragging.target.width / 1000) * stagePixels.fullWidth : 0;
  const draggedPixelH = dragging ? (dragging.target.height / 700) * stagePixels.fullHeight : 0;

  // Accurate drag skew: snaps cleanly to the target wall slope when inside sweet spot, or follows hovered wall!
  const dragSkew = useMemo(() => {
    if (!dragging) return 0;
    if (dragging.nearMatch) {
      return surfaceSkewDeg(resolveSurface(dragging.target));
    }
    if (dragging.hoverSurface) {
      // Only skew onto walls if the sticker itself belongs on a wall OR pointer is clearly hovering a wall
      const targetPlane = resolveSurface(dragging.target);
      if (targetPlane === 'floor' || targetPlane === 'ceiling') {
        return 0;
      }
      return surfaceSkewDeg(dragging.hoverSurface);
    }
    return 0;
  }, [dragging]);

  // Split targets by wall vs floor so wall stickers & silhouettes can be clipped accurately to their exact wall polygon
  const partitionTargets = (list: LevelStickerTarget[]) => ({
    leftWall: list.filter((t) => t.zone === 'left-wall'),
    rightWall: list.filter((t) => t.zone === 'right-wall'),
    floorAndOther: list.filter((t) => t.zone !== 'left-wall' && t.zone !== 'right-wall'),
  });

  const placedPartition = useMemo(() => partitionTargets(placedTargets), [placedTargets]);
  const unplacedPartition = useMemo(() => partitionTargets(unplacedTargets), [unplacedTargets]);

  const renderSilhouetteItem = (target: LevelStickerTarget) => {
    const def = store.getStickerById(target.stickerId);
    if (!def) return null;

    const isHinted = hintTargetId === target.targetId;
    const isActive = activeTargetId === target.targetId;
    const isNear = dragging?.target.targetId === target.targetId && dragging.nearMatch;

    // Determine silhouette visibility based on level mode (ghost / outline / sparkle) + active drag / hint
    const showShapeSilhouette =
      isHinted ||
      isNear ||
      (isActive && level.silhouetteMode !== 'sparkle') ||
      level.silhouetteMode === 'ghost' ||
      level.silhouetteMode === 'outline';

    const showSparkleDot = !showShapeSilhouette && level.silhouetteMode === 'sparkle';

    if (!showShapeSilhouette && !showSparkleDot) return null;

    const frame = stickerFrameStyle({
      x: target.x,
      y: target.y,
      width: target.width,
      height: target.height,
      rotation: target.rotation,
      zone: target.zone,
    });

    if (showSparkleDot) {
      return (
        <div
          key={`sil-${target.targetId}`}
          style={{
            left: `${(target.x / 1000) * 100}%`,
            top: `${(target.y / 700) * 100}%`,
            transform: 'translate(-50%, -50%)',
            zIndex: target.zIndex + 4,
          }}
          className="pointer-events-none absolute"
        >
          <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#FEF08A]/55 text-xs shadow-[0_0_10px_rgba(253,224,71,0.8)] animate-pulse">
            ✦
          </div>
        </div>
      );
    }

    const variant = isHinted
      ? 'room-hint'
      : isNear || isActive
        ? 'room-active'
        : level.silhouetteMode === 'outline'
          ? 'room-outline'
          : 'room-ghost';

    return (
      <div
        key={`sil-${target.targetId}`}
        style={{
          ...frame,
          zIndex: isHinted || isActive ? target.zIndex + 12 : target.zIndex + 3,
        }}
        className={`pointer-events-none absolute transition-opacity duration-200 ${
          isHinted ? 'animate-pulse' : ''
        }`}
      >
        <div className="relative h-full w-full" style={{ transform: `scaleX(${target.scaleX})` }}>
          <StickerSilhouette sticker={def} variant={variant} />
          {(isNear || isHinted) && (
            <div className="pointer-events-none absolute inset-0 rounded-full ring-2 ring-[#FDE047]/80 shadow-[0_0_18px_rgba(253,224,71,0.65)]" />
          )}
        </div>
      </div>
    );
  };

  const renderPlacedSticker = (target: LevelStickerTarget) => {
    const def = store.getStickerById(target.stickerId);
    if (!def) return null;
    const isWall = target.zone === 'left-wall' || target.zone === 'right-wall';
    const isStandingFloor = target.zone === 'floor';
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
        onClick={(e) => {
          e.stopPropagation();
          soundService.playReaction(def.interaction.tapReaction);
        }}
        style={{ ...frame, zIndex: target.zIndex + 20 }}
        className="touch-sticker absolute cursor-pointer"
      >
        <motion.div
          className="relative h-full w-full"
          initial={{ scale: 1.18, opacity: 0.78 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 460, damping: 22 }}
        >
          {/* Subtle grounded contact shadow for standing floor furniture/characters */}
          {isStandingFloor && (
            <div
              className="pointer-events-none absolute bottom-[6%] left-1/2 h-[14%] w-[68%] -translate-x-1/2 rounded-full bg-[#4A354E]/15 blur-[3px]"
              aria-hidden="true"
            />
          )}
          <div className="h-full w-full" style={{ transform: `scaleX(${target.scaleX})` }}>
            <StickerRenderer
              sticker={def}
              animation={isWall ? 'none' : def.animation.defaultAnimation}
              livingEnabled={
                !isWall && store.settings.livingStickersEnabled && !store.settings.reducedMotion
              }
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
      {/* CLEAN COZY "MY STICKER ROOM" TOP HUD */}
      <header className="z-20 flex items-center justify-between gap-2 px-3 py-2.5 sm:px-5">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => store.setScreen('home')}
            className="kawaii-btn flex h-11 w-11 items-center justify-center bg-[#FFFDF7] text-[#533C56]"
            aria-label="Home"
            title="Home"
          >
            <Home className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => store.setScreen('level-map')}
            className="kawaii-btn flex h-11 items-center gap-1.5 bg-[#FFFDF7] px-3 text-xs font-extrabold text-[#533C56]"
            title="All Rooms & Levels"
          >
            <Map className="h-4 w-4" />
            <span className="hidden sm:inline">Rooms</span>
          </button>
        </div>

        {/* Center Level Pill with Warm Progress Bar (inspired by My Sticker Room) */}
        <div className="flex flex-col items-center">
          <div className="flex flex-col items-center rounded-2xl border-[2.5px] border-[#533C56] bg-[#FFFDF7] px-4 py-1 shadow-[0_3px_0_rgba(83,60,86,0.18)] sm:px-6">
            <div className="flex items-center gap-2">
              <span className="font-display text-sm font-bold tracking-wide text-[#533C56] sm:text-base">
                LVL {level.levelNumber}
              </span>
              <span
                style={{ backgroundColor: diffBadge.bg }}
                className="rounded-full border border-[#533C56] px-2 py-0.2 text-[10px] font-extrabold text-[#3B2354]"
              >
                {diffBadge.emoji} {level.isProcedural ? '∞ Endless' : diffBadge.label}
              </span>
            </div>
            <div className="mt-1 flex items-center gap-2">
              <div className="h-2.5 w-28 overflow-hidden rounded-full border-2 border-[#533C56] bg-[#FEF3C7] sm:w-40">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#FB923C] via-[#FBBF24] to-[#FDE047] transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <span className="text-[11px] font-extrabold text-[#7C5B82]">{progressPct}%</span>
            </div>
          </div>
        </div>

        {/* Right Music, Sound & Settings Buttons */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => {
              const next = !store.settings.musicEnabled;
              store.updateSettings({ musicEnabled: next });
              if (next) soundService.unlockAndStartMusic();
            }}
            className={`kawaii-btn flex h-11 w-11 items-center justify-center ${
              store.settings.musicEnabled ? 'bg-[#FBCFE8] text-[#533C56]' : 'bg-[#FFFDF7] text-gray-400'
            }`}
            title={store.settings.musicEnabled ? 'Mute Music' : 'Play Cozy Music'}
            aria-label="Toggle Background Music"
          >
            <Music className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => store.updateSettings({ soundEnabled: !store.settings.soundEnabled })}
            className="kawaii-btn hidden h-11 w-11 items-center justify-center bg-[#FFFDF7] text-[#533C56] sm:flex"
            title={store.settings.soundEnabled ? 'Mute Sound Effects' : 'Enable Sound Effects'}
            aria-label="Toggle Sound Effects"
          >
            {store.settings.soundEnabled ? (
              <Volume2 className="h-5 w-5" />
            ) : (
              <VolumeX className="h-5 w-5 text-gray-400" />
            )}
          </button>
          <button
            type="button"
            onClick={() => store.setScreen('settings')}
            className="kawaii-btn flex h-11 w-11 items-center justify-center bg-[#FFFDF7] text-[#533C56]"
            aria-label="Settings"
          >
            <Settings className="h-5 w-5" />
          </button>
        </div>
      </header>

      {/* LARGE FLOATING ISOMETRIC ROOM STAGE */}
      <main className="relative flex min-h-0 flex-1 flex-col items-center px-1 py-0.5">
        {/* Room Name & Live Surface Clue Banner */}
        <div className="mb-0.5 flex shrink-0 items-center justify-center gap-2">
          <span
            className={`rounded-full border-2 px-3.5 py-0.5 text-xs font-extrabold shadow-sm transition ${
              clueMessage
                ? 'border-[#F59E0B] bg-[#FEF9C3] text-[#3B2354]'
                : dragging?.hoverSurface
                  ? 'border-[#9F7AEA] bg-[#EDE9FE] text-[#3B2354]'
                  : 'border-[#E7C9A9] bg-[#FFFDF7]/95 text-[#533C56]'
            }`}
          >
            {clueMessage
              ? clueMessage
              : dragging?.hoverSurface
                ? `${dragging.nearMatch ? '✨ Perfect Spot!' : `Aiming at ${surfaceLabel(dragging.hoverSurface)}`}`
                : `🏠 Room ${level.levelNumber}: ${level.title}`}
          </span>
        </div>

        <div
          ref={stageContainerRef}
          className="relative flex min-h-0 w-full flex-1 items-center justify-center"
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={level.levelNumber}
              initial={{ opacity: 0, scale: 0.92, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: -14 }}
              transition={{ type: 'spring', stiffness: 260, damping: 24 }}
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
                    activeSurface={dragging?.hoverSurface ?? null}
                    transparentBackdrop={true}
                  />

                  {/* LEFT WALL CLIPPED LAYER — guarantees 100% accurate flush wall display */}
                  <div
                    className="pointer-events-none absolute inset-0"
                    style={{ clipPath: WALL_POLYGONS['left-wall'].cssClipPath, zIndex: 10 }}
                  >
                    {unplacedPartition.leftWall.map(renderSilhouetteItem)}
                    <div className="pointer-events-auto contents">
                      {placedPartition.leftWall.map(renderPlacedSticker)}
                    </div>
                  </div>

                  {/* RIGHT WALL CLIPPED LAYER — guarantees 100% accurate flush wall display */}
                  <div
                    className="pointer-events-none absolute inset-0"
                    style={{ clipPath: WALL_POLYGONS['right-wall'].cssClipPath, zIndex: 11 }}
                  >
                    {unplacedPartition.rightWall.map(renderSilhouetteItem)}
                    <div className="pointer-events-auto contents">
                      {placedPartition.rightWall.map(renderPlacedSticker)}
                    </div>
                  </div>

                  {/* FLOOR, RUGS & STANDING OBJECTS LAYER */}
                  <div className="pointer-events-none absolute inset-0" style={{ zIndex: 15 }}>
                    {unplacedPartition.floorAndOther.map(renderSilhouetteItem)}
                    <div className="pointer-events-auto contents">
                      {placedPartition.floorAndOther.map(renderPlacedSticker)}
                    </div>
                  </div>

                  {/* SNAP SPARKLE BURSTS */}
                  {bursts.map((b) => (
                    <div
                      key={b.id}
                      style={{
                        left: `${(b.x / 1000) * 100}%`,
                        top: `${(b.y / 700) * 100}%`,
                        transform: 'translate(-50%, -50%)',
                        zIndex: 80,
                      }}
                      className="pointer-events-none absolute"
                    >
                      <motion.div
                        initial={{ scale: 0.5, opacity: 1, y: 0 }}
                        animate={{ scale: 1.5, opacity: 0, y: -38 }}
                        transition={{ duration: 0.75 }}
                        className="whitespace-nowrap text-2xl font-black"
                      >
                        ✨ {b.emoji} ✨
                      </motion.div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* FLOATING MAGNIFYING GLASS HINT BUTTON (Bottom-Right of Room, like Image 3!) */}
          {unplacedTargets.length > 0 && (
            <button
              type="button"
              onClick={handleHintButton}
              className="kawaii-btn absolute bottom-3 right-3 z-30 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFFDF7] text-[#533C56] sm:bottom-4 sm:right-5 sm:h-14 sm:w-14"
              title="Show sticker spot hint"
              aria-label="Hint: Highlight where a sticker belongs"
            >
              <Search className="h-6 w-6 text-[#38BDF8]" strokeWidth={2.8} />
              <span className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full border-2 border-[#533C56] bg-[#FDE047] text-[10px] font-black text-[#3B2354]">
                ✨
              </span>
            </button>
          )}
        </div>
      </main>

      {/* COZY PEACH STICKER-SHEET BOTTOM TRAY (matching My Sticker Room) */}
      <section className="sticker-tray-paper relative z-20 border-t-[3px] border-[#533C56] px-2 pb-3 pt-2.5 shadow-[0_-6px_18px_rgba(83,60,86,0.12)] sm:px-5">
        {/* Perched Counter Pill (22/33 style) */}
        <div className="absolute -top-5 left-4 rounded-xl border-[2.5px] border-[#533C56] bg-[#FFFDF7] px-3 py-0.5 font-display text-xs font-bold text-[#533C56] shadow-sm sm:text-sm">
          {placedIds.length}/{level.targets.length}
        </div>

        <div className="flex items-center gap-2">
          {unplacedTargets.length > 5 && (
            <button
              type="button"
              onClick={() => scrollTrayBy(-220)}
              className="kawaii-btn flex h-12 w-9 shrink-0 items-center justify-center bg-[#FFFDF7] text-[#533C56]"
              aria-label="Scroll stickers left"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
          )}

          <div
            ref={trayScrollRef}
            className="kawaii-scroll flex flex-1 items-center gap-3 overflow-x-auto pb-1 pt-1"
          >
            {unplacedTargets.length === 0 ? (
              <div className="flex h-20 w-full items-center justify-center font-display text-lg font-bold text-[#533C56]">
                🎉 Every sticker placed! Room Complete!
              </div>
            ) : (
              unplacedTargets.map((target) => {
                const def = store.getStickerById(target.stickerId);
                if (!def) return null;
                const isBeingDragged = dragging?.target.targetId === target.targetId;
                const isSelected = selectedTrayTargetId === target.targetId;
                const isHinted = hintTargetId === target.targetId;

                return (
                  <button
                    key={target.targetId}
                    type="button"
                    onPointerDown={(e) => handleTrayMouseDown(e, target)}
                    onTouchStart={(e) => handleTrayTouchStart(e, target)}
                    onContextMenu={(e) => e.preventDefault()}
                    className={`touch-sticker relative flex h-[4.4rem] w-[4.4rem] shrink-0 flex-col items-center justify-center rounded-2xl p-1.5 transition sm:h-20 sm:w-20 ${
                      isBeingDragged
                        ? 'scale-95 bg-transparent'
                        : isHinted
                          ? 'animate-bounce border-[2.5px] border-[#F59E0B] bg-[#FEF08A]/85 shadow-[0_4px_0_#533C56]'
                          : isSelected
                            ? '-translate-y-1.5 border-[2.5px] border-[#533C56] bg-[#FFFDF7]/90 shadow-[0_4px_0_#533C56]'
                            : 'hover:-translate-y-1'
                    }`}
                    title={`Drag ${def.name} into the room!`}
                  >
                    <div className="pointer-events-none h-14 w-14 sm:h-16 sm:w-16">
                      {isBeingDragged ? (
                        /* Authentic peeled-off sticker shadow left on the peach sheet! */
                        <StickerSilhouette sticker={def} variant="tray-peeled" />
                      ) : (
                        <StickerRenderer sticker={def} livingEnabled={false} dieCut={true} />
                      )}
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {unplacedTargets.length > 5 && (
            <button
              type="button"
              onClick={() => scrollTrayBy(220)}
              className="kawaii-btn flex h-12 w-9 shrink-0 items-center justify-center bg-[#FFFDF7] text-[#533C56]"
              aria-label="Scroll stickers right"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          )}
        </div>
      </section>

      {/* FLOATING DRAGGED STICKER HELD BY PASTEL-BLUE TWEEZERS (1:1 Room Scale!) */}
      {dragging && draggingStickerDef && (
        <div
          style={{
            left: dragging.clientX,
            top: dragging.isTouch ? dragging.clientY - 56 : dragging.clientY,
            width: draggedPixelW,
            height: draggedPixelH,
            transform: `translate(-50%, -50%) scale(${dragging.nearMatch ? 1.04 : 1.08})`,
          }}
          className="pointer-events-none fixed z-50 transition-transform duration-75"
        >
          {/* Skewed Sticker Body matching wall/floor angle */}
          <div
            className="h-full w-full transition-transform duration-100"
            style={{
              transform: `skewY(${dragSkew}deg) scaleX(${dragging.target.scaleX})`,
              filter: dragging.nearMatch
                ? 'drop-shadow(0 0 14px rgba(253, 224, 71, 0.95))'
                : 'drop-shadow(0 14px 16px rgba(59, 35, 84, 0.28))',
            }}
          >
            <StickerRenderer sticker={draggingStickerDef} livingEnabled={false} dieCut={true} />
          </div>

          {/* Kawaii Pastel-Blue Tweezers gripping the bottom-right corner */}
          <div
            className="pointer-events-none absolute"
            style={{
              left: '58%',
              top: '56%',
              width: Math.max(88, draggedPixelW * 0.95),
              height: Math.max(70, draggedPixelW * 0.74),
            }}
          >
            <StickerTweezers nearMatch={dragging.nearMatch} className="h-full w-full" />
          </div>
        </div>
      )}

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
              initial={{ scale: 0.75, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 260, damping: 18 }}
              className="kawaii-card flex w-full max-w-md flex-col items-center bg-gradient-to-b from-[#FFFDF7] to-[#FEF3C7]/60 p-6 text-center sm:p-8"
            >
              <span className="rounded-full border-2 border-[#533C56] bg-[#6EE7B7] px-4 py-1 text-xs font-extrabold text-[#3B2354]">
                ✨ Room {level.levelNumber} Complete!
              </span>

              <h2 className="mt-3 font-display text-3xl font-bold text-[#3B2354]">
                {level.title}
              </h2>

              <p className="mt-1 text-xs font-bold text-[#7C5B82]">
                Next up: A brand-new room awaits in Level {level.levelNumber + 1}!
              </p>

              <div className="my-4 flex items-center gap-3">
                {[1, 2, 3].map((n) => {
                  const lit = n <= completionResult.starsEarned;
                  return (
                    <motion.div
                      key={n}
                      initial={{ scale: 0, rotate: -25 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{ delay: n * 0.14, type: 'spring' }}
                    >
                      <Star
                        className={`h-12 w-12 ${
                          lit
                            ? 'fill-[#FDE047] text-[#533C56] drop-shadow-md'
                            : 'fill-[#E2E8F0] text-[#94A3B8]'
                        }`}
                      />
                    </motion.div>
                  );
                })}
              </div>

              <div className="mb-5 rounded-2xl border-2 border-[#E7C9A9] bg-white px-5 py-2 text-sm font-extrabold text-[#3B2354]">
                Reward: <span className="text-[#EA580C]">+{completionResult.rewardCoins} ⭐ Stars</span>
              </div>

              <button
                type="button"
                onClick={() => store.startLevel(level.levelNumber + 1)}
                className="kawaii-btn flex w-full items-center justify-center gap-2 bg-gradient-to-r from-[#FDBA74] via-[#F9A8D4] to-[#FDE047] py-3.5 font-display text-xl font-bold text-[#3B2354]"
              >
                Next Room (Lv.{level.levelNumber + 1}) <ArrowRight className="h-5 w-5" />
              </button>

              <div className="mt-3 flex w-full gap-2">
                <button
                  type="button"
                  onClick={() => store.saveCompletedLevelAsFreeRoom(level)}
                  className="kawaii-btn flex flex-1 items-center justify-center gap-1.5 bg-[#E0F2FE] py-2.5 text-xs font-extrabold text-[#3B2354]"
                >
                  <Sparkles className="h-4 w-4" /> Free Decorate
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPlacedIds([]);
                    wrongAttemptsRef.current = {};
                    setHintsUsed(0);
                    setHintTargetId(null);
                    setClueMessage(null);
                    setCompletionResult(null);
                  }}
                  className="kawaii-btn flex items-center justify-center gap-1 bg-white px-4 py-2.5 text-xs font-extrabold text-[#3B2354]"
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
