import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Clipboard,
  Copy,
  Download,
  Eye,
  EyeOff,
  FlipHorizontal2,
  FlaskConical,
  Grid3X3,
  Group,
  Home,
  ImagePlus,
  Layers,
  Lock,
  Palette,
  Paintbrush,
  Redo2,
  RotateCcw,
  RotateCw,
  Save,
  Sparkles,
  Trash2,
  Undo2,
  Ungroup,
  Unlock,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useGameStore } from '@/stores/useGameStore';
import { STICKER_CATEGORIES } from '@/assets/stickers';
import { ROOM_THEMES } from '@/assets/themes/roomThemes';
import { StickerRenderer } from '@/components/StickerRenderer';
import { RoomCanvas } from './RoomCanvas';
import type { FloorPattern, LivingAnimationType, StickerCategory } from '@/types';
import { soundService } from '@/services/soundService';
import { clamp } from '@/utils/id';
import { clientToRoomCoords } from '@/engine/gestures/gestureMath';
import { placeOnSurface } from '@/engine/room/roomSpace';

const LIVING_ANIMATIONS: Array<{ id: LivingAnimationType; label: string; emoji: string }> = [
  { id: 'none', label: 'Still', emoji: '⏸️' },
  { id: 'bounce', label: 'Bounce', emoji: '🏀' },
  { id: 'float', label: 'Float', emoji: '☁️' },
  { id: 'wiggle', label: 'Wiggle', emoji: '〰️' },
  { id: 'sparkle', label: 'Sparkle', emoji: '✨' },
  { id: 'bloom', label: 'Bloom', emoji: '🌸' },
  { id: 'dance', label: 'Dance', emoji: '💃' },
  { id: 'hop', label: 'Hop', emoji: '🐰' },
  { id: 'sway', label: 'Sway', emoji: '🌿' },
  { id: 'rain', label: 'Rain', emoji: '💧' },
  { id: 'sleep', label: 'Sleepy', emoji: '💤' },
  { id: 'roar', label: 'Roar', emoji: '🦕' },
];

const PASTEL_SWATCHES = [
  '#DDD6FE', '#FBCFE8', '#BAE6FD', '#BBF7D0', '#FEF08A', '#FED7AA',
  '#FFFBF4', '#F5D0FE', '#99F6E4', '#E0E7FF', '#4C1D95', '#312E81',
];

const FLOOR_PATTERNS: Array<{ id: FloorPattern; label: string }> = [
  { id: 'planks', label: 'Planks' },
  { id: 'checkered', label: 'Checker' },
  { id: 'tiles', label: 'Tiles' },
  { id: 'stars', label: 'Stars' },
  { id: 'waves', label: 'Waves' },
  { id: 'solid', label: 'Smooth' },
];

export const RoomEditorScreen: React.FC = () => {
  const store = useGameStore();
  const room = store.getActiveRoom();
  const allStickers = store.getAllStickers();

  const [category, setCategory] = useState<StickerCategory | 'all'>('all');
  const [drawer, setDrawer] = useState<'none' | 'layers' | 'customize'>('none');
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState(room.name);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const backdropContainerRef = useRef<HTMLDivElement | null>(null);

  // Direct touch drag-out-of-tray support for iPad / iPhone / Android touchscreens!
  const [touchDrag, setTouchDrag] = useState<{
    stickerId: string;
    touchId: number;
    startX: number;
    startY: number;
    clientX: number;
    clientY: number;
    moved: boolean;
  } | null>(null);
  const touchDragRef = useRef(touchDrag);
  touchDragRef.current = touchDrag;

  useEffect(() => {
    const onTouchMove = (e: TouchEvent) => {
      const curr = touchDragRef.current;
      if (!curr) return;
      const t = Array.from(e.touches).find((x) => x.identifier === curr.touchId) ?? e.touches[0];
      if (!t) return;
      const moved = curr.moved || Math.hypot(t.clientX - curr.startX, t.clientY - curr.startY) > 8;
      if (moved) e.preventDefault();
      const next = { ...curr, clientX: t.clientX, clientY: t.clientY, moved };
      touchDragRef.current = next;
      setTouchDrag(next);
    };

    const onTouchEnd = (e: TouchEvent) => {
      const curr = touchDragRef.current;
      if (!curr) return;
      const t =
        Array.from(e.changedTouches).find((x) => x.identifier === curr.touchId) ??
        e.changedTouches[0];
      touchDragRef.current = null;
      setTouchDrag(null);
      if (!t || !curr.moved) return;
      e.preventDefault();

      const backdropEl = backdropContainerRef.current;
      if (!backdropEl) return;
      const windowEl = backdropEl.closest('[data-room-window]');
      const bounds = (windowEl ?? backdropEl).getBoundingClientRect();
      const dropY = t.clientY - 52;
      if (
        t.clientX >= bounds.left &&
        t.clientX <= bounds.right &&
        dropY >= bounds.top &&
        dropY <= bounds.bottom
      ) {
        const rect = backdropEl.getBoundingClientRect();
        const pt = clientToRoomCoords(t.clientX, dropY, rect);
        const snap = useGameStore.getState().snapToGrid;
        const stuck = placeOnSurface(pt.x, pt.y, snap);
        useGameStore.getState().addStickerToRoom(curr.stickerId, stuck.x, stuck.y);
      }
    };

    window.addEventListener('touchmove', onTouchMove, { passive: false });
    window.addEventListener('touchend', onTouchEnd, { passive: false });
    window.addEventListener('touchcancel', onTouchEnd, { passive: false });
    return () => {
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('touchcancel', onTouchEnd);
    };
  }, []);

  useEffect(() => {
    setNameDraft(room.name);
  }, [room.id, room.name]);

  // Desktop keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT') return;
      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.key.toLowerCase() === 'z' && !e.shiftKey) {
        e.preventDefault();
        store.undo();
      } else if (mod && (e.key.toLowerCase() === 'y' || (e.key.toLowerCase() === 'z' && e.shiftKey))) {
        e.preventDefault();
        store.redo();
      } else if (mod && e.key.toLowerCase() === 'c') {
        e.preventDefault();
        store.copySelectedObjects();
      } else if (mod && e.key.toLowerCase() === 'v') {
        e.preventDefault();
        store.pasteClipboard();
      } else if (mod && e.key.toLowerCase() === 'd') {
        e.preventDefault();
        store.duplicateSelectedObjects();
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        if (store.selectedObjectIds.length > 0) {
          e.preventDefault();
          store.deleteSelectedObjects();
        }
      } else if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        if (store.selectedObjectIds.length > 0) {
          e.preventDefault();
          const step = e.shiftKey ? 15 : 5;
          const dx = e.key === 'ArrowLeft' ? -step : e.key === 'ArrowRight' ? step : 0;
          const dy = e.key === 'ArrowUp' ? -step : e.key === 'ArrowDown' ? step : 0;
          store.updateSelectedObjects((o) => {
            const stuck = placeOnSurface(o.x + dx, o.y + dy, store.snapToGrid);
            return { x: stuck.x, y: stuck.y };
          }, false);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [store]);

  const trayStickers = useMemo(() => {
    return allStickers.filter((s) => {
      const unlocked = store.unlockedStickerIds.includes(s.id) || s.isCustom;
      if (!unlocked) return false;
      if (category === 'all') return true;
      return s.category === category;
    });
  }, [allStickers, store.unlockedStickerIds, category]);

  const primarySelected = useMemo(() => {
    if (store.selectedObjectIds.length === 0) return null;
    return room.objects.find((o) => o.id === store.selectedObjectIds[0]) ?? null;
  }, [room.objects, store.selectedObjectIds]);

  const handleImportImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result);
      const cleanName = file.name.replace(/\.[^.]+$/, '').slice(0, 24) || 'My Sticker';
      const created = store.addCustomSticker({
        name: cleanName,
        description: 'Imported personal artwork sticker!',
        category: 'custom',
        rarity: 'rare',
        assetUrl: dataUrl,
        defaultWidth: 118,
        defaultHeight: 118,
        animation: { defaultAnimation: 'bounce', speed: 1, amplitude: 1 },
        interaction: { tapReaction: 'sparkle', reactionEmoji: '🎨', reactionText: 'My art!' },
        fusionTags: ['custom', 'magic'],
        themeCompatibility: ['dream-bedroom'],
      });
      store.addStickerToRoom(created.id, 500, 420);
      setCategory('custom');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSaveManual = async () => {
    await store.persistNow();
    store.trackChallengeEvent({ type: 'save_room' });
    soundService.playSparkle();
    store.showToast('Room saved safely!', 'success');
  };

  return (
    <div className="flex h-[100dvh] w-full flex-col overflow-hidden bg-sticktopia-pattern">
      {/* TOP BAR */}
      <header className="z-30 flex flex-wrap items-center justify-between gap-2 border-b-[2.5px] border-[#5B425E] bg-[#FFFBF4]/95 px-2.5 py-1.5 shadow-sm sm:px-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => store.setScreen('home')}
            className="kawaii-btn flex h-10 w-10 items-center justify-center bg-[#FEF08A] text-[#3B2354]"
            aria-label="Home"
            title="Home Dashboard"
          >
            <Home className="h-5 w-5" />
          </button>

          {editingName ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                store.renameRoom(room.id, nameDraft);
                setEditingName(false);
              }}
              className="flex items-center gap-1"
            >
              <input
                value={nameDraft}
                onChange={(e) => setNameDraft(e.target.value)}
                onBlur={() => {
                  store.renameRoom(room.id, nameDraft);
                  setEditingName(false);
                }}
                maxLength={32}
                autoFocus
                className="w-36 rounded-xl border-2 border-[#9F7AEA] bg-white px-2.5 py-1 text-sm font-bold text-[#3B2354] sm:w-52"
              />
            </form>
          ) : (
            <button
              type="button"
              onClick={() => setEditingName(true)}
              className="max-w-[140px] truncate rounded-xl border-2 border-transparent px-2 py-1 text-left font-display text-base font-bold text-[#3B2354] hover:border-[#C4B5FD] hover:bg-white sm:max-w-[220px] sm:text-lg"
              title="Tap to rename room"
            >
              {room.name}
            </button>
          )}
        </div>

        {/* Center Undo/Redo/Grid/Zoom */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => store.undo()}
            disabled={store.history.past.length === 0}
            className="kawaii-btn flex h-9 w-9 items-center justify-center bg-white text-[#3B2354]"
            title="Undo (Ctrl+Z)"
            aria-label="Undo"
          >
            <Undo2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => store.redo()}
            disabled={store.history.future.length === 0}
            className="kawaii-btn flex h-9 w-9 items-center justify-center bg-white text-[#3B2354]"
            title="Redo (Ctrl+Y)"
            aria-label="Redo"
          >
            <Redo2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              store.setSnapToGrid(!store.snapToGrid);
              soundService.playClick();
            }}
            className={`kawaii-btn flex h-9 items-center gap-1 px-2.5 text-xs font-extrabold ${
              store.snapToGrid ? 'bg-[#6EE7B7] text-[#3B2354]' : 'bg-white text-[#3B2354]'
            }`}
            title="Toggle Snap-to-Grid"
          >
            <Grid3X3 className="h-4 w-4" />
            <span className="hidden md:inline">Grid</span>
          </button>

          <div className="hidden items-center gap-1 rounded-xl border-2 border-[#5B425E] bg-white px-1.5 py-0.5 sm:flex">
            <button
              type="button"
              onClick={() => setZoom((z) => clamp(Number((z - 0.15).toFixed(2)), 0.65, 2.4))}
              className="p-1 text-[#3B2354] hover:text-[#9F7AEA]"
              aria-label="Zoom out"
            >
              <ZoomOut className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setZoom(1);
                setPan({ x: 0, y: 0 });
              }}
              className="min-w-[42px] text-center text-xs font-extrabold text-[#3B2354]"
              title="Reset zoom"
            >
              {Math.round(zoom * 100)}%
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => clamp(Number((z + 0.15).toFixed(2)), 0.65, 2.4))}
              className="p-1 text-[#3B2354] hover:text-[#9F7AEA]"
              aria-label="Zoom in"
            >
              <ZoomIn className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Right Drawer & Save/Export Buttons */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setDrawer((d) => (d === 'customize' ? 'none' : 'customize'))}
            className={`kawaii-btn flex h-9 items-center gap-1 px-2.5 text-xs font-extrabold ${
              drawer === 'customize' ? 'bg-[#C4B5FD]' : 'bg-[#EDE9FE]'
            }`}
            title="Room Themes & Colors"
          >
            <Palette className="h-4 w-4" />
            <span className="hidden sm:inline">Room</span>
          </button>
          <button
            type="button"
            onClick={() => setDrawer((d) => (d === 'layers' ? 'none' : 'layers'))}
            className={`kawaii-btn flex h-9 items-center gap-1 px-2.5 text-xs font-extrabold ${
              drawer === 'layers' ? 'bg-[#7DD3FC]' : 'bg-[#E0F2FE]'
            }`}
            title="Layers"
          >
            <Layers className="h-4 w-4" />
            <span className="hidden sm:inline">Layers ({room.objects.length})</span>
          </button>
          <button
            type="button"
            onClick={handleSaveManual}
            className="kawaii-btn flex h-9 items-center gap-1 bg-[#6EE7B7] px-2.5 text-xs font-extrabold text-[#3B2354]"
            title="Save Room"
          >
            <Save className="h-4 w-4" />
            <span className="hidden md:inline">Save</span>
          </button>
          <button
            type="button"
            onClick={() => store.setScreen('save-export')}
            className="kawaii-btn flex h-9 items-center gap-1 bg-[#F9A8D4] px-2.5 text-xs font-extrabold text-[#3B2354]"
            title="Export PNG / JPEG"
          >
            <Download className="h-4 w-4" />
            <span className="hidden sm:inline">Export</span>
          </button>
        </div>
      </header>

      {/* FLOATING SELECTED STICKER INSPECTOR BAR */}
      {primarySelected && (
        <div className="z-20 flex items-center gap-1.5 overflow-x-auto border-b-2 border-[#E9D5FF] bg-white/95 px-3 py-1.5 kawaii-scroll">
          <span className="shrink-0 rounded-full bg-[#EDE9FE] px-2.5 py-0.5 text-xs font-extrabold text-[#3B2354]">
            {store.selectedObjectIds.length > 1
              ? `${store.selectedObjectIds.length} Selected`
              : store.getStickerById(primarySelected.stickerId)?.name}
          </span>

          <button
            type="button"
            onClick={() => store.updateSelectedObjects((o) => ({ rotation: o.rotation - 15 }))}
            className="flex shrink-0 items-center gap-1 rounded-lg border border-[#C4B5FD] bg-[#FFFBF4] px-2 py-1 text-xs font-bold hover:bg-[#EDE9FE]"
            title="Rotate Left"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => store.updateSelectedObjects((o) => ({ rotation: o.rotation + 15 }))}
            className="flex shrink-0 items-center gap-1 rounded-lg border border-[#C4B5FD] bg-[#FFFBF4] px-2 py-1 text-xs font-bold hover:bg-[#EDE9FE]"
            title="Rotate Right"
          >
            <RotateCw className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => store.updateSelectedObjects((o) => ({ scaleX: o.scaleX * -1 }))}
            className="flex shrink-0 items-center gap-1 rounded-lg border border-[#C4B5FD] bg-[#FFFBF4] px-2 py-1 text-xs font-bold hover:bg-[#EDE9FE]"
            title="Flip Horizontal"
          >
            <FlipHorizontal2 className="h-3.5 w-3.5" /> Flip
          </button>
          <button
            type="button"
            onClick={() =>
              store.updateSelectedObjects((o) => ({
                width: clamp(Math.round(o.width * 1.15), 40, 380),
                height: clamp(Math.round(o.height * 1.15), 40, 380),
              }))
            }
            className="shrink-0 rounded-lg border border-[#C4B5FD] bg-[#FFFBF4] px-2 py-1 text-xs font-extrabold hover:bg-[#EDE9FE]"
          >
            A+
          </button>
          <button
            type="button"
            onClick={() =>
              store.updateSelectedObjects((o) => ({
                width: clamp(Math.round(o.width * 0.87), 40, 380),
                height: clamp(Math.round(o.height * 0.87), 40, 380),
              }))
            }
            className="shrink-0 rounded-lg border border-[#C4B5FD] bg-[#FFFBF4] px-2 py-1 text-xs font-extrabold hover:bg-[#EDE9FE]"
          >
            A-
          </button>

          {/* Living Animation Selector */}
          <label className="flex shrink-0 items-center gap-1 rounded-lg border border-[#C4B5FD] bg-[#F5F3FF] px-2 py-1 text-xs font-bold">
            <Sparkles className="h-3.5 w-3.5 text-[#9F7AEA]" />
            <select
              value={primarySelected.animation}
              onChange={(e) =>
                store.setObjectAnimation(primarySelected.id, e.target.value as LivingAnimationType)
              }
              className="bg-transparent text-xs font-bold text-[#3B2354] outline-none"
              aria-label="Sticker Animation"
            >
              {LIVING_ANIMATIONS.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.emoji} {a.label}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            onClick={() => store.bringForward(primarySelected.id)}
            className="flex shrink-0 items-center gap-0.5 rounded-lg border border-[#C4B5FD] bg-[#FFFBF4] px-2 py-1 text-xs font-bold hover:bg-[#EDE9FE]"
            title="Bring Forward"
          >
            <ArrowUp className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => store.sendBackward(primarySelected.id)}
            className="flex shrink-0 items-center gap-0.5 rounded-lg border border-[#C4B5FD] bg-[#FFFBF4] px-2 py-1 text-xs font-bold hover:bg-[#EDE9FE]"
            title="Send Backward"
          >
            <ArrowDown className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => store.toggleLockObject(primarySelected.id)}
            className={`flex shrink-0 items-center gap-1 rounded-lg border px-2 py-1 text-xs font-bold ${
              primarySelected.locked
                ? 'border-[#5B425E] bg-[#FEF08A]'
                : 'border-[#C4B5FD] bg-[#FFFBF4]'
            }`}
            title="Lock / Unlock Sticker"
          >
            {primarySelected.locked ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
          </button>

          <button
            type="button"
            onClick={() => store.copySelectedObjects()}
            className="flex shrink-0 items-center gap-1 rounded-lg border border-[#C4B5FD] bg-[#FFFBF4] px-2 py-1 text-xs font-bold hover:bg-[#EDE9FE]"
            title="Copy"
          >
            <Copy className="h-3.5 w-3.5" />
          </button>
          {store.clipboard.length > 0 && (
            <button
              type="button"
              onClick={() => store.pasteClipboard()}
              className="flex shrink-0 items-center gap-1 rounded-lg border border-[#C4B5FD] bg-[#FFFBF4] px-2 py-1 text-xs font-bold hover:bg-[#EDE9FE]"
              title="Paste"
            >
              <Clipboard className="h-3.5 w-3.5" />
            </button>
          )}

          {store.selectedObjectIds.length > 1 ? (
            <button
              type="button"
              onClick={() => store.groupSelectedObjects()}
              className="flex shrink-0 items-center gap-1 rounded-lg border border-[#C4B5FD] bg-[#E0F2FE] px-2 py-1 text-xs font-bold"
            >
              <Group className="h-3.5 w-3.5" /> Group
            </button>
          ) : primarySelected.groupId ? (
            <button
              type="button"
              onClick={() => store.ungroupSelectedObjects()}
              className="flex shrink-0 items-center gap-1 rounded-lg border border-[#C4B5FD] bg-[#E0F2FE] px-2 py-1 text-xs font-bold"
            >
              <Ungroup className="h-3.5 w-3.5" /> Ungroup
            </button>
          ) : null}

          <button
            type="button"
            onClick={() => store.deleteSelectedObjects()}
            className="ml-auto flex shrink-0 items-center gap-1 rounded-lg border border-[#F472B6] bg-[#FCE7F3] px-2.5 py-1 text-xs font-extrabold text-[#9D174D] hover:bg-[#FBCFE8]"
          >
            <Trash2 className="h-3.5 w-3.5" /> Trash
          </button>
        </div>
      )}

      {/* MAIN INTERACTIVE ROOM STAGE + OPTIONAL SIDE DRAWER */}
      <div className="relative flex min-h-0 flex-1 overflow-hidden">
        <div className="relative min-h-0 flex-1">
          <RoomCanvas
            room={room}
            selectedObjectIds={store.selectedObjectIds}
            snapToGrid={store.snapToGrid}
            livingEnabled={store.settings.livingStickersEnabled && !store.settings.reducedMotion}
            zoom={zoom}
            pan={pan}
            onZoomChange={setZoom}
            onPanChange={setPan}
            getStickerById={store.getStickerById}
            onSelectObject={store.selectObject}
            onClearSelection={store.clearSelection}
            onCommitHistory={store.commitHistorySnapshot}
            onUpdateObject={store.updateObject}
            onDropSticker={(id, x, y) => store.addStickerToRoom(id, x, y)}
            onDeleteSelected={store.deleteSelectedObjects}
            onDuplicateSelected={store.duplicateSelectedObjects}
            backdropContainerRef={backdropContainerRef}
          />

          {/* Quick hint badge when room is empty */}
          {room.objects.length === 0 && (
            <div className="pointer-events-none absolute left-1/2 top-6 -translate-x-1/2 rounded-full border-2 border-[#5B425E] bg-white/95 px-4 py-1.5 text-center text-xs font-extrabold text-[#3B2354] shadow-md sm:text-sm">
              ✨ Tap or drag any sticker from the tray below to decorate your room!
            </div>
          )}
        </div>

        {/* SIDE DRAWER: LAYERS OR CUSTOMIZE */}
        {drawer !== 'none' && (
          <aside className="z-20 flex w-72 shrink-0 flex-col border-l-[2.5px] border-[#5B425E] bg-[#FFFBF4]/98 p-3.5 shadow-xl sm:w-80">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#3B2354]">
                {drawer === 'layers' ? '📚 Room Layers' : '🎨 Room Themes & Style'}
              </h2>
              <button
                type="button"
                onClick={() => setDrawer('none')}
                className="rounded-xl border-2 border-[#5B425E] bg-white p-1 hover:bg-[#FCE7F3]"
                aria-label="Close panel"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {drawer === 'layers' ? (
              <div className="flex flex-1 flex-col gap-2 overflow-y-auto kawaii-scroll">
                {room.objects.length === 0 ? (
                  <p className="rounded-2xl bg-white p-4 text-center text-sm font-semibold text-[#7C5B82]">
                    No stickers placed yet! Pick one below.
                  </p>
                ) : (
                  [...room.objects]
                    .sort((a, b) => b.zIndex - a.zIndex)
                    .map((obj) => {
                      const def = store.getStickerById(obj.stickerId);
                      const isSel = store.selectedObjectIds.includes(obj.id);
                      return (
                        <div
                          key={obj.id}
                          onClick={() => store.selectObject(obj.id)}
                          className={`flex cursor-pointer items-center gap-2 rounded-2xl border-2 p-2 transition ${
                            isSel
                              ? 'border-[#9F7AEA] bg-[#EDE9FE]'
                              : 'border-[#E9D5FF] bg-white hover:bg-[#FAF5FF]'
                          }`}
                        >
                          <div className="h-9 w-9 shrink-0">
                            {def && <StickerRenderer sticker={def} dieCut={false} livingEnabled={false} />}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="truncate text-xs font-extrabold text-[#3B2354]">
                              {def?.name ?? 'Sticker'}
                            </div>
                            <div className="text-[11px] font-semibold text-[#7C5B82]">
                              Layer {obj.zIndex} {obj.groupId ? '• Grouped' : ''}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              store.bringForward(obj.id);
                            }}
                            className="rounded-lg p-1 hover:bg-white"
                            title="Move Up"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              store.sendBackward(obj.id);
                            }}
                            className="rounded-lg p-1 hover:bg-white"
                            title="Move Down"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              store.toggleHideObject(obj.id);
                            }}
                            className="rounded-lg p-1 hover:bg-white"
                            title="Hide / Show"
                          >
                            {obj.hidden ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              store.toggleLockObject(obj.id);
                            }}
                            className="rounded-lg p-1 hover:bg-white"
                            title="Lock / Unlock"
                          >
                            {obj.locked ? <Lock className="h-3.5 w-3.5 text-[#9F7AEA]" /> : <Unlock className="h-3.5 w-3.5" />}
                          </button>
                        </div>
                      );
                    })
                )}

                {room.objects.length > 0 && (
                  <button
                    type="button"
                    onClick={() => store.clearRoomObjects()}
                    className="mt-auto rounded-xl border-2 border-[#F472B6] bg-[#FCE7F3] py-2 text-xs font-extrabold text-[#9D174D] hover:bg-[#FBCFE8]"
                  >
                    Clear All Stickers
                  </button>
                )}
              </div>
            ) : (
              <div className="flex flex-1 flex-col gap-4 overflow-y-auto pr-1 kawaii-scroll">
                {/* Theme Selector */}
                <div>
                  <div className="mb-1.5 text-xs font-extrabold uppercase tracking-wider text-[#7C5B82]">
                    Room Theme
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {ROOM_THEMES.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => store.setActiveRoomTheme(t.id)}
                        className={`flex items-center gap-1.5 rounded-xl border-2 px-2 py-1.5 text-left text-xs font-bold transition ${
                          room.themeId === t.id
                            ? 'border-[#5B425E] bg-[#DDD6FE] shadow-[0_2px_0_#5B425E]'
                            : 'border-[#E9D5FF] bg-white hover:bg-[#FAF5FF]'
                        }`}
                      >
                        <span>{t.iconEmoji}</span>
                        <span className="truncate">{t.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Wall & Floor Colors */}
                <div>
                  <div className="mb-1.5 text-xs font-extrabold uppercase tracking-wider text-[#7C5B82]">
                    Left Wall Color
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {PASTEL_SWATCHES.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => store.updateActiveRoomCustomization({ wallLeftColor: hex })}
                        style={{ backgroundColor: hex }}
                        className={`h-7 w-7 rounded-full border-2 ${
                          room.customization.wallLeftColor === hex
                            ? 'scale-110 border-[#3B2354]'
                            : 'border-[#5B425E]/40'
                        }`}
                        aria-label={`Left wall ${hex}`}
                      />
                    ))}
                  </div>
                </div>

                <div>
                  <div className="mb-1.5 text-xs font-extrabold uppercase tracking-wider text-[#7C5B82]">
                    Right Wall Color
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {PASTEL_SWATCHES.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => store.updateActiveRoomCustomization({ wallRightColor: hex })}
                        style={{ backgroundColor: hex }}
                        className={`h-7 w-7 rounded-full border-2 ${
                          room.customization.wallRightColor === hex
                            ? 'scale-110 border-[#3B2354]'
                            : 'border-[#5B425E]/40'
                        }`}
                        aria-label={`Right wall ${hex}`}
                      />
                    ))}
                  </div>
                </div>

                <div>
                  <div className="mb-1.5 text-xs font-extrabold uppercase tracking-wider text-[#7C5B82]">
                    Floor Color & Texture
                  </div>
                  <div className="mb-2 flex flex-wrap gap-1.5">
                    {PASTEL_SWATCHES.slice(0, 8).map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => store.updateActiveRoomCustomization({ floorColor: hex })}
                        style={{ backgroundColor: hex }}
                        className={`h-7 w-7 rounded-full border-2 ${
                          room.customization.floorColor === hex
                            ? 'scale-110 border-[#3B2354]'
                            : 'border-[#5B425E]/40'
                        }`}
                        aria-label={`Floor ${hex}`}
                      />
                    ))}
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {FLOOR_PATTERNS.map((fp) => (
                      <button
                        key={fp.id}
                        type="button"
                        onClick={() => store.updateActiveRoomCustomization({ floorPattern: fp.id })}
                        className={`rounded-lg border-2 py-1 text-xs font-bold ${
                          room.customization.floorPattern === fp.id
                            ? 'border-[#5B425E] bg-[#FEF08A]'
                            : 'border-[#E9D5FF] bg-white'
                        }`}
                      >
                        {fp.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Procedural Decor Variation */}
                <div className="flex items-center justify-between rounded-2xl border-2 border-[#E9D5FF] bg-white p-2.5">
                  <span className="text-xs font-extrabold text-[#3B2354]">Wall Decor Style</span>
                  <button
                    type="button"
                    onClick={() =>
                      store.updateActiveRoomCustomization({
                        decorativeVariant: (room.customization.decorativeVariant + 1) % 4,
                      })
                    }
                    className="rounded-xl border-2 border-[#5B425E] bg-[#FBCFE8] px-3 py-1 text-xs font-extrabold"
                  >
                    Shuffle ✨
                  </button>
                </div>
              </div>
            )}
          </aside>
        )}
      </div>

      {/* BOTTOM STICKER DOCK — slim so the room stays large */}
      <section className="z-30 border-t-[2.5px] border-[#5B425E] bg-[#FFFBF4]/95 px-2.5 pb-1.5 pt-1.5 shadow-[0_-4px_16px_rgba(59,35,84,0.08)] sm:px-4">
        <div className="mb-1.5 flex items-center gap-1.5 overflow-x-auto kawaii-scroll">
          {/* Room Sticker Counter Pill */}
          <span className="shrink-0 rounded-full border-2 border-[#5B425E] bg-white px-2.5 py-0.5 text-xs font-extrabold text-[#3B2354]">
            {room.objects.length} placed
          </span>

          {STICKER_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                setCategory(cat.id);
                soundService.playClick();
              }}
              style={{ backgroundColor: category === cat.id ? cat.badgeColor : '#FFFFFF' }}
              className={`shrink-0 rounded-full border-2 px-3 py-0.5 text-xs font-extrabold transition ${
                category === cat.id
                  ? 'border-[#5B425E] shadow-[0_2px_0_#5B425E]'
                  : 'border-[#5B425E]/30 hover:border-[#5B425E]'
              }`}
            >
              {cat.emoji} {cat.label}
            </button>
          ))}

          {/* Quick Creative Studio Links */}
          <div className="ml-auto flex shrink-0 items-center gap-1.5 pl-2">
            <button
              type="button"
              onClick={() => store.setScreen('drawing-studio')}
              className="flex items-center gap-1 rounded-full border-2 border-[#5B425E] bg-[#6EE7B7] px-2.5 py-0.5 text-xs font-extrabold text-[#3B2354]"
              title="Draw your own sticker!"
            >
              <Paintbrush className="h-3.5 w-3.5" /> Draw
            </button>
            <button
              type="button"
              onClick={() => store.setScreen('fusion-lab')}
              className="flex items-center gap-1 rounded-full border-2 border-[#5B425E] bg-[#F5D0FE] px-2.5 py-0.5 text-xs font-extrabold text-[#3B2354]"
              title="Combine stickers in Fusion Lab!"
            >
              <FlaskConical className="h-3.5 w-3.5" /> Fuse
            </button>
            {store.settings.parentalControls.allowImageImport && (
              <>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex items-center gap-1 rounded-full border-2 border-[#5B425E] bg-[#BAE6FD] px-2.5 py-0.5 text-xs font-extrabold text-[#3B2354]"
                  title="Import personal artwork (PNG/SVG/JPG)"
                >
                  <ImagePlus className="h-3.5 w-3.5" /> Import
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/svg+xml"
                  onChange={handleImportImage}
                  className="hidden"
                />
              </>
            )}
          </div>
        </div>

        {/* Scrollable Die-Cut Sticker Strip */}
        <div className="flex items-center gap-2.5 overflow-x-auto pb-1 pt-0.5 kawaii-scroll">
          {trayStickers.length === 0 ? (
            <div className="flex h-16 w-full items-center justify-center rounded-2xl border-2 border-dashed border-[#5B425E]/30 bg-white/60 text-xs font-bold text-[#7C5B82]">
              No stickers in this tab yet — try Drawing Studio or Fusion Lab!
            </div>
          ) : (
            trayStickers.map((sticker) => (
              <button
                key={sticker.id}
                type="button"
                draggable
                onDragStart={(e) => {
                  e.dataTransfer.setData('text/sticker-id', sticker.id);
                  soundService.playPeel();
                }}
                onTouchStart={(e) => {
                  const t = e.changedTouches[0] ?? e.touches[0];
                  if (!t) return;
                  soundService.playPeel();
                  const next = {
                    stickerId: sticker.id,
                    touchId: t.identifier,
                    startX: t.clientX,
                    startY: t.clientY,
                    clientX: t.clientX,
                    clientY: t.clientY,
                    moved: false,
                  };
                  touchDragRef.current = next;
                  setTouchDrag(next);
                }}
                onContextMenu={(e) => e.preventDefault()}
                onClick={() => {
                  const jitterX = 460 + Math.round((Math.random() - 0.5) * 140);
                  const jitterY = 400 + Math.round((Math.random() - 0.5) * 110);
                  store.addStickerToRoom(sticker.id, jitterX, jitterY);
                }}
                className="touch-sticker group relative flex h-[62px] w-[62px] shrink-0 flex-col items-center justify-center rounded-2xl border-2 border-[#5B425E]/30 bg-white/90 p-1 transition hover:-translate-y-1 hover:border-[#5B425E] hover:bg-white hover:shadow-[0_3px_0_#5B425E] active:translate-y-0"
                title={`Tap or drag to place ${sticker.name}`}
              >
                <div className="h-9 w-9">
                  <StickerRenderer sticker={sticker} livingEnabled={false} dieCut={true} />
                </div>
                <span className="mt-0.5 max-w-full truncate text-[9px] font-extrabold leading-none text-[#3B2354]">
                  {sticker.name}
                </span>
              </button>
            ))
          )}
        </div>
      </section>

      {/* Floating Touch-Dragged Sticker Preview for iPad / Mobile Sandbox Mode */}
      {touchDrag && touchDrag.moved && (
        <div
          style={{
            left: touchDrag.clientX,
            top: touchDrag.clientY - 52,
            width: 104,
            height: 104,
            transform: 'translate(-50%, -50%)',
          }}
          className="pointer-events-none fixed z-50 drop-shadow-2xl"
        >
          {(() => {
            const def = store.getStickerById(touchDrag.stickerId);
            return def ? <StickerRenderer sticker={def} livingEnabled={false} dieCut={true} /> : null;
          })()}
        </div>
      )}
    </div>
  );
};
