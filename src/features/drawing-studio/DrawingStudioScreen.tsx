import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Circle,
  Eraser,
  Eye,
  EyeOff,
  Heart,
  Layers,
  PaintBucket,
  Paintbrush,
  Pencil,
  Plus,
  Redo2,
  Save,
  Sparkles,
  Square,
  Star,
  Trash2,
  Undo2,
} from 'lucide-react';
import { useGameStore } from '@/stores/useGameStore';
import { soundService } from '@/services/soundService';
import { createId } from '@/utils/id';

type DrawTool = 'pencil' | 'brush' | 'eraser' | 'fill' | 'circle' | 'rect' | 'star' | 'heart';

interface DrawLayer {
  id: string;
  name: string;
  visible: boolean;
  canvas: HTMLCanvasElement;
}

const CANVAS_SIZE = 480;

const KAWAII_COLORS = [
  '#5B425E', '#3B2354', '#FFFFFF', '#F472B6', '#F9A8D4', '#C4B5FD',
  '#9F7AEA', '#7DD3FC', '#38BDF8', '#6EE7B7', '#34D399', '#FDE047',
  '#FDBA74', '#FB923C', '#FCA5A5', '#D99B66',
];

function createBlankCanvas(): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = CANVAS_SIZE;
  c.height = CANVAS_SIZE;
  return c;
}

function hexToRgba(hex: string): [number, number, number, number] {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16) || 0;
  const g = parseInt(clean.slice(2, 4), 16) || 0;
  const b = parseInt(clean.slice(4, 6), 16) || 0;
  return [r, g, b, 255];
}

function floodFillCanvas(ctx: CanvasRenderingContext2D, startX: number, startY: number, fillHex: string) {
  const x0 = Math.floor(startX);
  const y0 = Math.floor(startY);
  if (x0 < 0 || x0 >= CANVAS_SIZE || y0 < 0 || y0 >= CANVAS_SIZE) return;

  const imgData = ctx.getImageData(0, 0, CANVAS_SIZE, CANVAS_SIZE);
  const data = imgData.data;
  const targetIdx = (y0 * CANVAS_SIZE + x0) * 4;
  const tr = data[targetIdx];
  const tg = data[targetIdx + 1];
  const tb = data[targetIdx + 2];
  const ta = data[targetIdx + 3];

  const [fr, fg, fb, fa] = hexToRgba(fillHex);
  if (tr === fr && tg === fg && tb === fb && ta === fa) return;

  const tolerance = 28;
  const matches = (idx: number) =>
    Math.abs(data[idx] - tr) <= tolerance &&
    Math.abs(data[idx + 1] - tg) <= tolerance &&
    Math.abs(data[idx + 2] - tb) <= tolerance &&
    Math.abs(data[idx + 3] - ta) <= tolerance;

  const stack: number[] = [x0, y0];
  const visited = new Uint8Array(CANVAS_SIZE * CANVAS_SIZE);

  while (stack.length > 0) {
    const y = stack.pop()!;
    const x = stack.pop()!;
    if (x < 0 || x >= CANVAS_SIZE || y < 0 || y >= CANVAS_SIZE) continue;
    const flat = y * CANVAS_SIZE + x;
    if (visited[flat]) continue;
    const idx = flat * 4;
    if (!matches(idx)) continue;

    visited[flat] = 1;
    data[idx] = fr;
    data[idx + 1] = fg;
    data[idx + 2] = fb;
    data[idx + 3] = fa;

    stack.push(x + 1, y, x - 1, y, x, y + 1, x, y - 1);
  }

  ctx.putImageData(imgData, 0, 0);
}

function drawShapePath(
  ctx: CanvasRenderingContext2D,
  tool: DrawTool,
  x1: number,
  y1: number,
  x2: number,
  y2: number
) {
  const cx = (x1 + x2) / 2;
  const cy = (y1 + y2) / 2;
  const rx = Math.abs(x2 - x1) / 2;
  const ry = Math.abs(y2 - y1) / 2;
  const r = Math.max(rx, ry);

  ctx.beginPath();
  if (tool === 'circle') {
    ctx.ellipse(cx, cy, Math.max(2, rx), Math.max(2, ry), 0, 0, Math.PI * 2);
  } else if (tool === 'rect') {
    const left = Math.min(x1, x2);
    const top = Math.min(y1, y2);
    const w = Math.abs(x2 - x1);
    const h = Math.abs(y2 - y1);
    ctx.roundRect(left, top, Math.max(4, w), Math.max(4, h), 14);
  } else if (tool === 'star') {
    const spikes = 5;
    const outer = Math.max(6, r);
    const inner = outer * 0.48;
    for (let i = 0; i < spikes * 2; i++) {
      const rad = i % 2 === 0 ? outer : inner;
      const angle = (Math.PI / spikes) * i - Math.PI / 2;
      const px = cx + Math.cos(angle) * rad;
      const py = cy + Math.sin(angle) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  } else if (tool === 'heart') {
    const w = Math.max(12, Math.abs(x2 - x1));
    const h = Math.max(12, Math.abs(y2 - y1));
    const topY = cy - h * 0.3;
    ctx.moveTo(cx, cy + h * 0.45);
    ctx.bezierCurveTo(cx - w * 0.65, cy + h * 0.1, cx - w * 0.5, topY - h * 0.2, cx, topY + h * 0.12);
    ctx.bezierCurveTo(cx + w * 0.5, topY - h * 0.2, cx + w * 0.65, cy + h * 0.1, cx, cy + h * 0.45);
    ctx.closePath();
  }
}

export const DrawingStudioScreen: React.FC = () => {
  const store = useGameStore();
  const displayCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const [layers, setLayers] = useState<DrawLayer[]>(() => [
    { id: createId('layer'), name: 'Layer 1', visible: true, canvas: createBlankCanvas() },
  ]);
  const [activeLayerId, setActiveLayerId] = useState<string>(() => layers[0].id);
  const [tool, setTool] = useState<DrawTool>('brush');
  const [color, setColor] = useState('#F472B6');
  const [brushSize, setBrushSize] = useState(12);
  const [fillShapes, setFillShapes] = useState(true);
  const [addOutline, setAddOutline] = useState(true);
  const [autoCrop, setAutoCrop] = useState(true);
  const [stickerName, setStickerName] = useState('My Kawaii Doodle');
  const [undoStack, setUndoStack] = useState<ImageData[]>([]);
  const [redoStack, setRedoStack] = useState<ImageData[]>([]);

  const drawingRef = useRef<{
    active: boolean;
    pointerId: number;
    lastX: number;
    lastY: number;
    startX: number;
    startY: number;
    snapshot?: ImageData;
  }>({ active: false, pointerId: -1, lastX: 0, lastY: 0, startX: 0, startY: 0 });

  const activeLayer = layers.find((l) => l.id === activeLayerId) ?? layers[0];

  const compositeDisplay = useCallback(() => {
    const disp = displayCanvasRef.current;
    if (!disp) return;
    const ctx = disp.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
    for (const layer of layers) {
      if (layer.visible) {
        ctx.drawImage(layer.canvas, 0, 0);
      }
    }
  }, [layers]);

  useEffect(() => {
    compositeDisplay();
  }, [compositeDisplay]);

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * CANVAS_SIZE,
      y: ((e.clientY - rect.top) / rect.height) * CANVAS_SIZE,
    };
  };

  const pushUndoSnapshot = () => {
    const ctx = activeLayer.canvas.getContext('2d');
    if (!ctx) return;
    const img = ctx.getImageData(0, 0, CANVAS_SIZE, CANVAS_SIZE);
    setUndoStack((prev) => [...prev.slice(-24), img]);
    setRedoStack([]);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const { x, y } = getCanvasPoint(e);
    const ctx = activeLayer.canvas.getContext('2d');
    if (!ctx) return;

    pushUndoSnapshot();

    if (tool === 'fill') {
      floodFillCanvas(ctx, x, y, color);
      compositeDisplay();
      soundService.playPlace();
      return;
    }

    const snap = ctx.getImageData(0, 0, CANVAS_SIZE, CANVAS_SIZE);
    drawingRef.current = {
      active: true,
      pointerId: e.pointerId,
      lastX: x,
      lastY: y,
      startX: x,
      startY: y,
      snapshot: snap,
    };

    if (tool === 'pencil' || tool === 'brush' || tool === 'eraser') {
      const pressure = e.pointerType === 'pen' && e.pressure > 0 ? 0.5 + e.pressure : 1;
      const width = Math.max(2, (tool === 'pencil' ? brushSize * 0.55 : brushSize) * pressure);
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = width;
      ctx.globalCompositeOperation = tool === 'eraser' ? 'destination-out' : 'source-over';
      ctx.strokeStyle = color;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 0.1, y + 0.1);
      ctx.stroke();
      ctx.restore();
      compositeDisplay();
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const d = drawingRef.current;
    if (!d.active || d.pointerId !== e.pointerId) return;
    const { x, y } = getCanvasPoint(e);
    const ctx = activeLayer.canvas.getContext('2d');
    if (!ctx) return;

    if (tool === 'pencil' || tool === 'brush' || tool === 'eraser') {
      const pressure = e.pointerType === 'pen' && e.pressure > 0 ? 0.45 + e.pressure * 1.1 : 1;
      const width = Math.max(2, (tool === 'pencil' ? brushSize * 0.55 : brushSize) * pressure);
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = width;
      ctx.globalCompositeOperation = tool === 'eraser' ? 'destination-out' : 'source-over';
      ctx.strokeStyle = color;
      ctx.beginPath();
      ctx.moveTo(d.lastX, d.lastY);
      ctx.lineTo(x, y);
      ctx.stroke();
      ctx.restore();
      d.lastX = x;
      d.lastY = y;
      compositeDisplay();
    } else if (d.snapshot) {
      ctx.putImageData(d.snapshot, 0, 0);
      ctx.save();
      drawShapePath(ctx, tool, d.startX, d.startY, x, y);
      if (fillShapes) {
        ctx.fillStyle = color;
        ctx.fill();
      }
      ctx.strokeStyle = '#5B425E';
      ctx.lineWidth = Math.max(3, brushSize * 0.45);
      ctx.lineJoin = 'round';
      ctx.stroke();
      ctx.restore();
      compositeDisplay();
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (drawingRef.current.pointerId === e.pointerId) {
      drawingRef.current.active = false;
    }
  };

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const ctx = activeLayer.canvas.getContext('2d');
    if (!ctx) return;
    const current = ctx.getImageData(0, 0, CANVAS_SIZE, CANVAS_SIZE);
    const previous = undoStack[undoStack.length - 1];
    ctx.putImageData(previous, 0, 0);
    setUndoStack((s) => s.slice(0, -1));
    setRedoStack((s) => [...s, current]);
    compositeDisplay();
    soundService.playClick();
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const ctx = activeLayer.canvas.getContext('2d');
    if (!ctx) return;
    const current = ctx.getImageData(0, 0, CANVAS_SIZE, CANVAS_SIZE);
    const next = redoStack[redoStack.length - 1];
    ctx.putImageData(next, 0, 0);
    setRedoStack((s) => s.slice(0, -1));
    setUndoStack((s) => [...s, current]);
    compositeDisplay();
    soundService.playClick();
  };

  const handleClearLayer = () => {
    pushUndoSnapshot();
    const ctx = activeLayer.canvas.getContext('2d');
    ctx?.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
    compositeDisplay();
    soundService.playDelete();
  };

  const handleAddLayer = () => {
    if (layers.length >= 5) {
      store.showToast('Up to 5 drawing layers supported!', 'info');
      return;
    }
    const newLayer: DrawLayer = {
      id: createId('layer'),
      name: `Layer ${layers.length + 1}`,
      visible: true,
      canvas: createBlankCanvas(),
    };
    setLayers((prev) => [...prev, newLayer]);
    setActiveLayerId(newLayer.id);
    soundService.playClick();
  };

  const buildStickerDataUrl = (): string | null => {
    // 1. Merge visible layers
    const merged = createBlankCanvas();
    const mctx = merged.getContext('2d');
    if (!mctx) return null;
    for (const l of layers) {
      if (l.visible) mctx.drawImage(l.canvas, 0, 0);
    }

    // Check bounding box for auto-crop
    const imgData = mctx.getImageData(0, 0, CANVAS_SIZE, CANVAS_SIZE);
    const data = imgData.data;
    let minX = CANVAS_SIZE;
    let minY = CANVAS_SIZE;
    let maxX = 0;
    let maxY = 0;
    let hasPixels = false;

    for (let y = 0; y < CANVAS_SIZE; y++) {
      for (let x = 0; x < CANVAS_SIZE; x++) {
        if (data[(y * CANVAS_SIZE + x) * 4 + 3] > 10) {
          hasPixels = true;
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }

    if (!hasPixels) return null;

    const pad = addOutline ? 24 : 10;
    const sx = autoCrop ? Math.max(0, minX - pad) : 0;
    const sy = autoCrop ? Math.max(0, minY - pad) : 0;
    const sw = autoCrop ? Math.min(CANVAS_SIZE - sx, maxX - minX + pad * 2) : CANVAS_SIZE;
    const sh = autoCrop ? Math.min(CANVAS_SIZE - sy, maxY - minY + pad * 2) : CANVAS_SIZE;

    const out = document.createElement('canvas');
    out.width = Math.max(64, sw);
    out.height = Math.max(64, sh);
    const octx = out.getContext('2d');
    if (!octx) return null;

    if (addOutline) {
      // Create crisp white die-cut sticker outline by stamping a white silhouette in a ring
      const sil = document.createElement('canvas');
      sil.width = sw;
      sil.height = sh;
      const sctx = sil.getContext('2d')!;
      sctx.drawImage(merged, sx, sy, sw, sh, 0, 0, sw, sh);
      sctx.globalCompositeOperation = 'source-in';
      sctx.fillStyle = '#FFFFFF';
      sctx.fillRect(0, 0, sw, sh);

      const radius = 9;
      for (let a = 0; a < Math.PI * 2; a += Math.PI / 8) {
        octx.drawImage(sil, Math.cos(a) * radius, Math.sin(a) * radius);
      }
    }

    octx.drawImage(merged, sx, sy, sw, sh, 0, 0, sw, sh);
    return out.toDataURL('image/png');
  };

  const handleSaveSticker = (goToRoom: boolean) => {
    const dataUrl = buildStickerDataUrl();
    if (!dataUrl) {
      store.showToast('Draw something fun on the canvas first!', 'info');
      return;
    }
    const created = store.addCustomSticker({
      name: stickerName.trim() || 'My Sticker',
      description: 'Hand-drawn original sticker created in Drawing Studio!',
      category: 'custom',
      rarity: 'rare',
      assetUrl: dataUrl,
      defaultWidth: 118,
      defaultHeight: 118,
      animation: { defaultAnimation: 'bounce', speed: 1, amplitude: 1 },
      interaction: { tapReaction: 'sparkle', reactionEmoji: '🎨', reactionText: 'I drew this!' },
      fusionTags: ['custom', 'magic', 'cute'],
      themeCompatibility: ['dream-bedroom', 'candy-world', 'toy-city'],
    });
    if (goToRoom) {
      store.addStickerToRoom(created.id, 500, 420);
      store.setScreen('room-editor');
    }
  };

  const tools: Array<{ id: DrawTool; label: string; icon: React.ReactNode }> = [
    { id: 'brush', label: 'Brush', icon: <Paintbrush className="h-4 w-4" /> },
    { id: 'pencil', label: 'Pencil', icon: <Pencil className="h-4 w-4" /> },
    { id: 'eraser', label: 'Eraser', icon: <Eraser className="h-4 w-4" /> },
    { id: 'fill', label: 'Fill', icon: <PaintBucket className="h-4 w-4" /> },
    { id: 'circle', label: 'Circle', icon: <Circle className="h-4 w-4" /> },
    { id: 'rect', label: 'Box', icon: <Square className="h-4 w-4" /> },
    { id: 'star', label: 'Star', icon: <Star className="h-4 w-4" /> },
    { id: 'heart', label: 'Heart', icon: <Heart className="h-4 w-4" /> },
  ];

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
            <h1 className="font-display text-xl font-bold text-[#3B2354]">🎨 Sticker Drawing Studio</h1>
            <p className="text-xs font-bold text-[#7C5B82]">Supports finger, mouse & Apple Pencil pressure</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleUndo}
            disabled={undoStack.length === 0}
            className="kawaii-btn flex h-9 w-9 items-center justify-center bg-white"
            aria-label="Undo"
          >
            <Undo2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleRedo}
            disabled={redoStack.length === 0}
            className="kawaii-btn flex h-9 w-9 items-center justify-center bg-white"
            aria-label="Redo"
          >
            <Redo2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleClearLayer}
            className="kawaii-btn flex h-9 items-center gap-1 bg-[#FCE7F3] px-3 text-xs font-extrabold text-[#9D174D]"
          >
            <Trash2 className="h-4 w-4" /> Clear
          </button>
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-6xl flex-1 grid-cols-1 gap-4 p-4 lg:grid-cols-[230px_1fr_260px]">
        {/* Left Tools & Palette */}
        <section className="kawaii-card flex flex-col gap-4 p-4">
          <div>
            <div className="mb-2 text-xs font-extrabold uppercase tracking-wider text-[#7C5B82]">Tools</div>
            <div className="grid grid-cols-4 gap-1.5 lg:grid-cols-2">
              {tools.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setTool(t.id);
                    soundService.playClick();
                  }}
                  className={`flex items-center justify-center gap-1.5 rounded-xl border-2 py-2 text-xs font-extrabold transition ${
                    tool === t.id
                      ? 'border-[#5B425E] bg-[#DDD6FE] shadow-[0_2px_0_#5B425E]'
                      : 'border-[#E9D5FF] bg-white hover:bg-[#FAF5FF]'
                  }`}
                >
                  {t.icon}
                  <span className="hidden sm:inline">{t.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between text-xs font-extrabold text-[#7C5B82]">
              <span>BRUSH SIZE</span>
              <span>{brushSize}px</span>
            </div>
            <input
              type="range"
              min={3}
              max={36}
              value={brushSize}
              onChange={(e) => setBrushSize(Number(e.target.value))}
              className="w-full accent-[#9F7AEA]"
            />
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between text-xs font-extrabold uppercase text-[#7C5B82]">
              <span>Colors</span>
              <input
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                aria-label="Custom color picker"
                className="h-6 w-8 cursor-pointer rounded border border-[#5B425E]"
              />
            </div>
            <div className="grid grid-cols-8 gap-1.5 lg:grid-cols-4">
              {KAWAII_COLORS.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => setColor(hex)}
                  style={{ backgroundColor: hex }}
                  className={`h-8 w-8 rounded-full border-2 transition ${
                    color === hex ? 'scale-110 border-[#3B2354] ring-2 ring-[#C4B5FD]' : 'border-[#5B425E]/40'
                  }`}
                  aria-label={`Color ${hex}`}
                />
              ))}
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs font-bold text-[#3B2354]">
            <input
              type="checkbox"
              checked={fillShapes}
              onChange={(e) => setFillShapes(e.target.checked)}
              className="h-4 w-4 accent-[#9F7AEA]"
            />
            Fill drawn shapes
          </label>
        </section>

        {/* Center Transparent Drawing Canvas */}
        <section className="flex flex-col items-center justify-center">
          <div
            className="relative aspect-square w-full max-w-[480px] overflow-hidden rounded-3xl border-[3px] border-[#5B425E] shadow-[0_8px_0_rgba(91,66,94,0.18)]"
            style={{
              backgroundImage:
                'linear-gradient(45deg, #F3E8FF 25%, transparent 25%), linear-gradient(-45deg, #F3E8FF 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #F3E8FF 75%), linear-gradient(-45deg, transparent 75%, #F3E8FF 75%)',
              backgroundSize: '24px 24px',
              backgroundPosition: '0 0, 0 12px, 12px -12px, -12px 0',
              backgroundColor: '#FFFFFF',
            }}
          >
            <canvas
              ref={displayCanvasRef}
              width={CANVAS_SIZE}
              height={CANVAS_SIZE}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className="h-full w-full cursor-crosshair touch-none"
            />
          </div>
        </section>

        {/* Right Layers & Save Sticker Options */}
        <section className="kawaii-card flex flex-col gap-4 p-4">
          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="flex items-center gap-1 text-xs font-extrabold uppercase text-[#7C5B82]">
                <Layers className="h-3.5 w-3.5" /> Layers
              </span>
              <button
                type="button"
                onClick={handleAddLayer}
                className="flex items-center gap-1 rounded-lg border-2 border-[#5B425E] bg-[#FEF08A] px-2 py-0.5 text-xs font-extrabold"
              >
                <Plus className="h-3 w-3" /> Add
              </button>
            </div>
            <div className="flex flex-col gap-1.5">
              {[...layers].reverse().map((l) => (
                <div
                  key={l.id}
                  onClick={() => setActiveLayerId(l.id)}
                  className={`flex cursor-pointer items-center justify-between rounded-xl border-2 px-2.5 py-1.5 text-xs font-extrabold ${
                    l.id === activeLayerId
                      ? 'border-[#5B425E] bg-[#EDE9FE]'
                      : 'border-[#E9D5FF] bg-white'
                  }`}
                >
                  <span>{l.name}</span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setLayers((prev) =>
                        prev.map((item) =>
                          item.id === l.id ? { ...item, visible: !item.visible } : item
                        )
                      );
                    }}
                    aria-label="Toggle layer visibility"
                  >
                    {l.visible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4 text-gray-400" />}
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t-2 border-[#EDE9FE] pt-3">
            <label className="mb-1 block text-xs font-extrabold uppercase text-[#7C5B82]">
              Sticker Name
            </label>
            <input
              value={stickerName}
              onChange={(e) => setStickerName(e.target.value)}
              maxLength={28}
              className="mb-3 w-full rounded-xl border-2 border-[#C4B5FD] bg-white px-3 py-2 text-sm font-bold text-[#3B2354]"
            />

            <label className="mb-2 flex items-center gap-2 text-xs font-bold text-[#3B2354]">
              <input
                type="checkbox"
                checked={addOutline}
                onChange={(e) => setAddOutline(e.target.checked)}
                className="h-4 w-4 accent-[#9F7AEA]"
              />
              Add white die-cut sticker outline ✨
            </label>
            <label className="mb-4 flex items-center gap-2 text-xs font-bold text-[#3B2354]">
              <input
                type="checkbox"
                checked={autoCrop}
                onChange={(e) => setAutoCrop(e.target.checked)}
                className="h-4 w-4 accent-[#9F7AEA]"
              />
              Auto-crop transparent edges
            </label>

            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => handleSaveSticker(true)}
                className="kawaii-btn flex items-center justify-center gap-1.5 bg-[#6EE7B7] py-2.5 text-sm font-extrabold text-[#3B2354]"
              >
                <Sparkles className="h-4 w-4" /> Save & Stick in Room!
              </button>
              <button
                type="button"
                onClick={() => handleSaveSticker(false)}
                className="kawaii-btn flex items-center justify-center gap-1.5 bg-[#DDD6FE] py-2 text-xs font-extrabold text-[#3B2354]"
              >
                <Save className="h-4 w-4" /> Save to Sticker Library
              </button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};
