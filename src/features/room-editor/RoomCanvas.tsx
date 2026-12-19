import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { RoomData, RoomObject, StickerDefinition } from '@/types';
import { IsometricRoomBackdrop } from '@/components/IsometricRoomBackdrop';
import { StickerRenderer } from '@/components/StickerRenderer';
import {
  angleBetweenDeg,
  clientToRoomCoords,
  distanceBetween,
  type Point2D,
} from '@/engine/gestures/gestureMath';
import { clamp } from '@/utils/id';
import { soundService } from '@/services/soundService';
import {
  clampStickerToSurface,
  fitRoomStage,
  resolveSurface,
  roomStagePixels,
  stickerFrameStyle,
  surfaceAt,
  surfaceLabel,
  surfaceSkewDeg,
  type RoomSurface,
} from '@/engine/room/roomSpace';
import { Copy, FlipHorizontal2, Lock, RotateCw, Trash2 } from 'lucide-react';

interface ReactionBubble {
  objectId: string;
  emoji: string;
  text: string;
  key: number;
}

interface RoomCanvasProps {
  room: RoomData;
  selectedObjectIds: string[];
  snapToGrid: boolean;
  livingEnabled: boolean;
  zoom: number;
  pan: Point2D;
  onZoomChange: (zoom: number) => void;
  onPanChange: (pan: Point2D) => void;
  getStickerById: (id: string) => StickerDefinition | undefined;
  onSelectObject: (id: string, additive?: boolean) => void;
  onClearSelection: () => void;
  onCommitHistory: () => void;
  onUpdateObject: (id: string, patch: Partial<RoomObject>, recordHistory?: boolean) => void;
  onDropSticker: (stickerId: string, x: number, y: number) => void;
  onDeleteSelected: () => void;
  onDuplicateSelected: () => void;
  backdropContainerRef?: React.RefObject<HTMLDivElement | null>;
}

type DragMode =
  | { kind: 'none' }
  | {
      kind: 'move-object';
      pointerId: number;
      startRoom: Point2D;
      initialPositions: Record<string, { x: number; y: number }>;
      moved: boolean;
      targetId: string;
    }
  | {
      kind: 'resize-object';
      pointerId: number;
      objectId: string;
      center: Point2D;
      startDist: number;
      startWidth: number;
      startHeight: number;
    }
  | {
      kind: 'rotate-object';
      pointerId: number;
      objectId: string;
      center: Point2D;
      startAngle: number;
      startRotation: number;
    }
  | {
      kind: 'pan-canvas';
      pointerId: number;
      startClient: Point2D;
      startPan: Point2D;
    };

export const RoomCanvas: React.FC<RoomCanvasProps> = ({
  room,
  selectedObjectIds,
  snapToGrid,
  livingEnabled,
  zoom,
  pan,
  onZoomChange,
  onPanChange,
  getStickerById,
  onSelectObject,
  onClearSelection,
  onCommitHistory,
  onUpdateObject,
  onDropSticker,
  onDeleteSelected,
  onDuplicateSelected,
  backdropContainerRef,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [stageSize, setStageSize] = useState<{ width: number; height: number }>({
    width: 980,
    height: 760,
  });
  const [hoverSurface, setHoverSurface] = useState<RoomSurface | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const fit = () => {
      const rect = el.getBoundingClientRect();
      setStageSize(fitRoomStage(rect.width - 2, rect.height - 2));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const dragModeRef = useRef<DragMode>({ kind: 'none' });
  const activePointersRef = useRef<Map<number, Point2D>>(new Map());
  const pinchStartRef = useRef<{
    dist: number;
    angle: number;
    startZoom: number;
    targetObj?: { id: string; width: number; height: number; rotation: number };
  } | null>(null);

  const [reaction, setReaction] = useState<ReactionBubble | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);

  const triggerStickerReaction = useCallback(
    (obj: RoomObject) => {
      const def = getStickerById(obj.stickerId);
      if (!def) return;
      soundService.playReaction(def.interaction.tapReaction);

      // Check nearby stickers for interactive Living Sticker reactions!
      let emoji = def.interaction.reactionEmoji;
      let text = def.interaction.reactionText;
      if (def.interaction.reactsToCategories?.length) {
        const nearby = room.objects.find((other) => {
          if (other.id === obj.id || other.hidden) return false;
          const otherDef = getStickerById(other.stickerId);
          if (!otherDef) return false;
          const dist = Math.hypot(other.x - obj.x, other.y - obj.y);
          return (
            dist < 175 &&
            def.interaction.reactsToCategories?.includes(otherDef.category)
          );
        });
        if (nearby && def.interaction.nearbyReactionEmoji) {
          emoji = def.interaction.nearbyReactionEmoji;
          const nearDef = getStickerById(nearby.stickerId);
          text = `Loves ${nearDef?.name ?? 'friend'}!`;
        }
      }

      const key = Date.now();
      setReaction({ objectId: obj.id, emoji, text, key });
      setTimeout(() => {
        setReaction((curr) => (curr?.key === key ? null : curr));
      }, 1600);
    },
    [getStickerById, room.objects]
  );

  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    // Two-finger gesture start (pinch zoom/resize + rotate)
    if (activePointersRef.current.size === 2) {
      const pts = Array.from(activePointersRef.current.values());
      const dist = distanceBetween(pts[0], pts[1]);
      const angle = angleBetweenDeg(pts[0], pts[1]);

      const primaryId = selectedObjectIds[0];
      const primaryObj = primaryId ? room.objects.find((o) => o.id === primaryId) : undefined;

      if (primaryObj && !primaryObj.locked) {
        onCommitHistory();
        pinchStartRef.current = {
          dist: Math.max(10, dist),
          angle,
          startZoom: zoom,
          targetObj: {
            id: primaryObj.id,
            width: primaryObj.width,
            height: primaryObj.height,
            rotation: primaryObj.rotation,
          },
        };
      } else {
        pinchStartRef.current = {
          dist: Math.max(10, dist),
          angle,
          startZoom: zoom,
        };
      }
      dragModeRef.current = { kind: 'none' };
      return;
    }

    // Background click clears selection & starts pan if zoomed in
    if (e.target === e.currentTarget || (e.target as HTMLElement).dataset.canvasBg === 'true') {
      onClearSelection();
      if (zoom > 1.02) {
        e.currentTarget.setPointerCapture(e.pointerId);
        dragModeRef.current = {
          kind: 'pan-canvas',
          pointerId: e.pointerId,
          startClient: { x: e.clientX, y: e.clientY },
          startPan: { ...pan },
        };
      }
    }
  };

  const handleStickerPointerDown = (e: React.PointerEvent<HTMLDivElement>, obj: RoomObject) => {
    e.stopPropagation();
    activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activePointersRef.current.size === 2) {
      handleStagePointerDown(e);
      return;
    }

    const additive = e.shiftKey;
    const isAlreadySelected = selectedObjectIds.includes(obj.id);
    if (!isAlreadySelected || additive) {
      onSelectObject(obj.id, additive);
    }

    if (obj.locked) {
      triggerStickerReaction(obj);
      return;
    }

    const stageEl = stageRef.current;
    if (!stageEl) return;
    const rect = stageEl.getBoundingClientRect();
    const startRoom = clientToRoomCoords(e.clientX, e.clientY, rect);

    const idsToMove = isAlreadySelected
      ? selectedObjectIds
      : obj.groupId
        ? room.objects.filter((o) => o.groupId === obj.groupId).map((o) => o.id)
        : [obj.id];

    const initialPositions: Record<string, { x: number; y: number }> = {};
    for (const id of idsToMove) {
      const found = room.objects.find((o) => o.id === id);
      if (found && !found.locked) {
        initialPositions[id] = { x: found.x, y: found.y };
      }
    }

    e.currentTarget.setPointerCapture(e.pointerId);
    dragModeRef.current = {
      kind: 'move-object',
      pointerId: e.pointerId,
      startRoom,
      initialPositions,
      moved: false,
      targetId: obj.id,
    };
  };

  const handleResizePointerDown = (e: React.PointerEvent<HTMLButtonElement>, obj: RoomObject) => {
    e.stopPropagation();
    if (obj.locked || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const pt = clientToRoomCoords(e.clientX, e.clientY, rect);
    const center = { x: obj.x, y: obj.y };
    onCommitHistory();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragModeRef.current = {
      kind: 'resize-object',
      pointerId: e.pointerId,
      objectId: obj.id,
      center,
      startDist: Math.max(12, distanceBetween(center, pt)),
      startWidth: obj.width,
      startHeight: obj.height,
    };
  };

  const handleRotatePointerDown = (e: React.PointerEvent<HTMLButtonElement>, obj: RoomObject) => {
    e.stopPropagation();
    if (obj.locked || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const pt = clientToRoomCoords(e.clientX, e.clientY, rect);
    const center = { x: obj.x, y: obj.y };
    onCommitHistory();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragModeRef.current = {
      kind: 'rotate-object',
      pointerId: e.pointerId,
      objectId: obj.id,
      center,
      startAngle: angleBetweenDeg(center, pt),
      startRotation: obj.rotation,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointersRef.current.has(e.pointerId)) {
      activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }

    // Two-finger pinch/rotate gesture
    if (activePointersRef.current.size === 2 && pinchStartRef.current) {
      const pts = Array.from(activePointersRef.current.values());
      const dist = distanceBetween(pts[0], pts[1]);
      const angle = angleBetweenDeg(pts[0], pts[1]);
      const ratio = dist / pinchStartRef.current.dist;
      const angleDelta = angle - pinchStartRef.current.angle;

      if (pinchStartRef.current.targetObj) {
        const t = pinchStartRef.current.targetObj;
        onUpdateObject(t.id, {
          width: clamp(Math.round(t.width * ratio), 40, 360),
          height: clamp(Math.round(t.height * ratio), 40, 360),
          rotation: Math.round(t.rotation + angleDelta),
        });
      } else {
        onZoomChange(clamp(Number((pinchStartRef.current.startZoom * ratio).toFixed(2)), 0.65, 2.4));
      }
      return;
    }

    const mode = dragModeRef.current;
    if (mode.kind === 'none' || mode.pointerId !== e.pointerId) return;

    if (mode.kind === 'pan-canvas') {
      const dx = e.clientX - mode.startClient.x;
      const dy = e.clientY - mode.startClient.y;
      onPanChange({
        x: clamp(mode.startPan.x + dx, -320, 320),
        y: clamp(mode.startPan.y + dy, -240, 240),
      });
      return;
    }

    const stageEl = stageRef.current;
    if (!stageEl) return;
    const rect = stageEl.getBoundingClientRect();
    const pt = clientToRoomCoords(e.clientX, e.clientY, rect);

    if (mode.kind === 'move-object') {
      const dx = pt.x - mode.startRoom.x;
      const dy = pt.y - mode.startRoom.y;
      if (!mode.moved && Math.hypot(dx, dy) > 4) {
        mode.moved = true;
        onCommitHistory();
      }
      if (mode.moved) {
        const primary = mode.initialPositions[mode.targetId];
        const primaryObj = room.objects.find((o) => o.id === mode.targetId);
        if (primary) {
          const stuck = clampStickerToSurface(
            primary.x + dx,
            primary.y + dy,
            primaryObj?.width ?? 100,
            primaryObj?.height ?? 100,
            undefined,
            snapToGrid
          );
          setHoverSurface(stuck.surface);
        }
        for (const [id, init] of Object.entries(mode.initialPositions)) {
          const item = room.objects.find((o) => o.id === id);
          const stuck = clampStickerToSurface(
            init.x + dx,
            init.y + dy,
            item?.width ?? 100,
            item?.height ?? 100,
            undefined,
            snapToGrid
          );
          onUpdateObject(id, { x: stuck.x, y: stuck.y, surface: stuck.surface });
        }
      }
    } else if (mode.kind === 'resize-object') {
      const dist = distanceBetween(mode.center, pt);
      const scale = clamp(dist / mode.startDist, 0.35, 3.2);
      onUpdateObject(mode.objectId, {
        width: clamp(Math.round(mode.startWidth * scale), 40, 380),
        height: clamp(Math.round(mode.startHeight * scale), 40, 380),
      });
    } else if (mode.kind === 'rotate-object') {
      const angle = angleBetweenDeg(mode.center, pt);
      const raw = mode.startRotation + (angle - mode.startAngle);
      const finalAngle = snapToGrid ? Math.round(raw / 15) * 15 : Math.round(raw);
      onUpdateObject(mode.objectId, { rotation: finalAngle });
    }
  };

  const handlePointerUpOrCancel = (e: React.PointerEvent<HTMLDivElement>) => {
    activePointersRef.current.delete(e.pointerId);
    if (activePointersRef.current.size < 2) {
      pinchStartRef.current = null;
    }

    const mode = dragModeRef.current;
    if (mode.kind === 'move-object' && mode.pointerId === e.pointerId) {
      if (!mode.moved) {
        const target = room.objects.find((o) => o.id === mode.targetId);
        if (target) triggerStickerReaction(target);
      } else {
        soundService.playPlace();
      }
      dragModeRef.current = { kind: 'none' };
      setHoverSurface(null);
    } else if (mode.kind !== 'none' && mode.pointerId === e.pointerId) {
      dragModeRef.current = { kind: 'none' };
      setHoverSurface(null);
    }
  };

  // Mouse wheel zoom support on desktop
  useEffect(() => {
    const el = stageRef.current?.parentElement;
    if (!el) return;
    const onWheel = (ev: WheelEvent) => {
      if (ev.ctrlKey || ev.metaKey) {
        ev.preventDefault();
        const delta = ev.deltaY > 0 ? -0.1 : 0.1;
        onZoomChange(clamp(Number((zoom + delta).toFixed(2)), 0.65, 2.4));
      }
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [zoom, onZoomChange]);

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
    if (!isDragOver) setIsDragOver(true);
    if (!stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const pt = clientToRoomCoords(e.clientX, e.clientY, rect);
    setHoverSurface(surfaceAt(pt.x, pt.y));
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    setHoverSurface(null);
    const stickerId = e.dataTransfer.getData('text/sticker-id');
    if (!stickerId || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const pt = clientToRoomCoords(e.clientX, e.clientY, rect);
    const def = getStickerById(stickerId);
    const stuck = clampStickerToSurface(
      pt.x,
      pt.y,
      def?.defaultWidth ?? 100,
      def?.defaultHeight ?? 100,
      undefined,
      snapToGrid
    );
    onDropSticker(stickerId, stuck.x, stuck.y);
  };

  const sortedObjects = [...room.objects]
    .filter((o) => !o.hidden)
    .sort((a, b) => a.zIndex - b.zIndex);
  const stagePixels = roomStagePixels(stageSize.width);

  return (
    <div
      ref={containerRef}
      className={`room-studio relative flex h-full w-full items-center justify-center overflow-hidden touch-none select-none ${
        isDragOver ? 'ring-4 ring-inset ring-[#F472B6]/60' : ''
      }`}
      onPointerDown={handleStagePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUpOrCancel}
      onPointerCancel={handlePointerUpOrCancel}
      onDragOver={handleDragOver}
      onDragLeave={() => {
        setIsDragOver(false);
        setHoverSurface(null);
      }}
      onDrop={handleDrop}
      data-canvas-bg="true"
    >
      {hoverSurface && (
        <div className="pointer-events-none absolute left-1/2 top-3 z-40 -translate-x-1/2 rounded-full border-2 border-[#5B425E] bg-white/95 px-3 py-0.5 text-xs font-extrabold text-[#3B2354] shadow-sm">
          Sticking to the {surfaceLabel(hoverSurface).toLowerCase()}
        </div>
      )}

      {/* Visible window cropped tight on the walls. The stage inside is the full 1000×700 room. */}
      <div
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
        className="relative h-full w-full origin-center transition-transform duration-75"
        style={{
          transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
        }}
        data-canvas-bg="true"
      >
        {/* Isometric Room SVG Backdrop */}
        <div
          ref={backdropContainerRef}
          className="absolute inset-0 pointer-events-none"
          data-canvas-bg="true"
        >
          <IsometricRoomBackdrop
            themeId={room.themeId}
            customization={room.customization}
            showGrid={snapToGrid}
            activeSurface={hoverSurface}
            transparentBackdrop={true}
          />
        </div>

        {/* Placed Sticker Layer */}
        {sortedObjects.map((obj) => {
          const def = getStickerById(obj.stickerId);
          if (!def) return null;
          const isSelected = selectedObjectIds.includes(obj.id);
          const isSinglePrimary = selectedObjectIds.length === 1 && selectedObjectIds[0] === obj.id;
          const showBubble = reaction?.objectId === obj.id;
          const plane = resolveSurface({ x: obj.x, y: obj.y, surface: obj.surface });
          const isWall = plane === 'left-wall' || plane === 'right-wall';
          const frame = stickerFrameStyle({
            x: obj.x,
            y: obj.y,
            width: obj.width,
            height: obj.height,
            rotation: obj.rotation,
            surface: obj.surface,
          });
          const skew = surfaceSkewDeg(plane);

          return (
            <div
              key={obj.id}
              onPointerDown={(e) => handleStickerPointerDown(e, obj)}
              style={{
                ...frame,
                zIndex: obj.zIndex + 10,
                opacity: obj.opacity,
              }}
              className={`touch-sticker absolute ${
                obj.locked ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'
              }`}
              onContextMenu={(e) => e.preventDefault()}
              role="button"
              aria-label={`${def.name} sticker`}
            >
              {/* Flip wrapper */}
              <div
                className="h-full w-full"
                style={{
                  transform: `scale(${obj.scaleX}, ${obj.scaleY})`,
                }}
              >
                <StickerRenderer
                  sticker={def}
                  animation={isWall ? 'none' : obj.animation}
                  livingEnabled={!isWall && livingEnabled}
                  dieCut={true}
                  flatOnWall={isWall}
                />
              </div>

              {/* Living Reaction Speech Bubble */}
              {showBubble && reaction && (
                <div
                  className="pointer-events-none absolute -top-11 left-1/2 whitespace-nowrap rounded-full border-2 border-[#5B425E] bg-white px-2.5 py-0.5 text-xs font-extrabold text-[#3B2354] shadow-md animate-bounce"
                  style={{
                    transform: `translateX(-50%) rotate(${-obj.rotation}deg) skewY(${-skew}deg)`,
                  }}
                >
                  <span className="mr-1">{reaction.emoji}</span>
                  {reaction.text}
                </div>
              )}

              {/* Selection Frame & Kid-Friendly Touch Handles */}
              {isSelected && (
                <div className="pointer-events-none absolute -inset-1.5 rounded-2xl border-2 border-dashed border-[#9F7AEA] bg-[#9F7AEA]/5">
                  {obj.locked && (
                    <div className="absolute -top-3 -right-3 flex h-6 w-6 items-center justify-center rounded-full border-2 border-[#5B425E] bg-[#FEF08A] text-[#3B2354]">
                      <Lock className="h-3.5 w-3.5" />
                    </div>
                  )}

                  {isSinglePrimary && !obj.locked && (
                    <>
                      {/* Rotate handle (top center) */}
                      <button
                        type="button"
                        onPointerDown={(e) => handleRotatePointerDown(e, obj)}
                        title="Drag to rotate"
                        aria-label="Rotate sticker"
                        className="pointer-events-auto absolute -top-9 left-1/2 -translate-x-1/2 flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#5B425E] bg-[#FDE047] text-[#3B2354] shadow-sm hover:scale-110 touch-none"
                      >
                        <RotateCw className="h-3.5 w-3.5" />
                      </button>

                      {/* Resize handle (bottom right) */}
                      <button
                        type="button"
                        onPointerDown={(e) => handleResizePointerDown(e, obj)}
                        title="Drag to resize"
                        aria-label="Resize sticker"
                        className="pointer-events-auto absolute -bottom-3.5 -right-3.5 flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#5B425E] bg-[#7DD3FC] text-[#3B2354] shadow-sm hover:scale-110 touch-none"
                      >
                        <span className="text-xs font-black">⤢</span>
                      </button>

                      {/* Quick Flip (bottom left) */}
                      <button
                        type="button"
                        onPointerDown={(e) => {
                          e.stopPropagation();
                          onUpdateObject(obj.id, { scaleX: obj.scaleX * -1 }, true);
                          soundService.playClick();
                        }}
                        title="Flip sticker"
                        aria-label="Flip sticker"
                        className="pointer-events-auto absolute -bottom-3.5 -left-3.5 flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#5B425E] bg-[#6EE7B7] text-[#3B2354] shadow-sm hover:scale-110"
                      >
                        <FlipHorizontal2 className="h-3.5 w-3.5" />
                      </button>

                      {/* Quick Duplicate (top left) */}
                      <button
                        type="button"
                        onPointerDown={(e) => {
                          e.stopPropagation();
                          onDuplicateSelected();
                        }}
                        title="Duplicate sticker"
                        aria-label="Duplicate sticker"
                        className="pointer-events-auto absolute -top-3.5 -left-3.5 flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#5B425E] bg-[#DDD6FE] text-[#3B2354] shadow-sm hover:scale-110"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>

                      {/* Quick Delete Trash (top right) */}
                      <button
                        type="button"
                        onPointerDown={(e) => {
                          e.stopPropagation();
                          onDeleteSelected();
                        }}
                        title="Remove sticker"
                        aria-label="Remove sticker"
                        className="pointer-events-auto absolute -top-3.5 -right-3.5 flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#5B425E] bg-[#F9A8D4] text-[#3B2354] shadow-sm hover:scale-110"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
      </div>
      </div>
    </div>
  );
};
