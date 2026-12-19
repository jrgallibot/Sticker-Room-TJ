export interface Point2D {
  x: number;
  y: number;
}

export function distanceBetween(a: Point2D, b: Point2D): number {
  return Math.hypot(b.x - a.x, b.y - a.y);
}

export function angleBetweenDeg(a: Point2D, b: Point2D): number {
  return (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
}

export function midpoint(a: Point2D, b: Point2D): Point2D {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

export function snapValue(value: number, gridSize: number, enabled: boolean): number {
  if (!enabled || gridSize <= 1) return value;
  return Math.round(value / gridSize) * gridSize;
}

/**
 * Converts a viewport client point into the 1000×700 logical room coordinate space.
 * Pass the rect of the full room stage (the element that maps 1:1 to that space).
 */
export function clientToRoomCoords(
  clientX: number,
  clientY: number,
  stageRect: DOMRect
): Point2D {
  if (stageRect.width === 0 || stageRect.height === 0) {
    return { x: 500, y: 350 };
  }
  const relX = (clientX - stageRect.left) / stageRect.width;
  const relY = (clientY - stageRect.top) / stageRect.height;
  return {
    x: relX * 1000,
    y: relY * 700,
  };
}
