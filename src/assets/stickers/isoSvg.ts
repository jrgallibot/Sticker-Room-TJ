/**
 * Exact 3D Isometric SVG Geometry Builder matching roomSpace.ts (slope dy/dx = 162/382 ≈ 22.98°).
 *
 * Coordinate convention in 128×128 SVG space:
 * - +u: along Right-Wall axis (down-right, slope +162/382)
 * - +v: along Left-Wall axis (down-left, slope -162/382)
 * - +z: straight UP
 *
 * Objects authored with their back against u=0 sit flush against the Left Wall (scaleX = 1),
 * and mirroring via CSS scaleX(-1) rotates them 90° so their back sits 100% flush against the Right Wall!
 */

const UX = 0.92;
const UY = UX * (162 / 382); // 0.390157...

export const INK = '#5C4346';

export function isoPt(
  u: number,
  v: number,
  z: number,
  ox = 64,
  oy = 86
): { x: number; y: number } {
  return {
    x: Number((ox + (u - v) * UX).toFixed(1)),
    y: Number((oy + (u + v) * UY - z).toFixed(1)),
  };
}

export function isoPoly(
  points: Array<[number, number, number]>,
  fill: string,
  opts?: { stroke?: string; strokeWidth?: number; opacity?: number; ox?: number; oy?: number }
): string {
  const ox = opts?.ox ?? 64;
  const oy = opts?.oy ?? 86;
  const stroke = opts?.stroke ?? INK;
  const sw = opts?.strokeWidth ?? 2.6;
  const op = opts?.opacity != null ? ` fill-opacity="${opts.opacity}"` : '';
  const pts = points
    .map(([u, v, z]) => {
      const p = isoPt(u, v, z, ox, oy);
      return `${p.x},${p.y}`;
    })
    .join(' ');
  return `<polygon points="${pts}" fill="${fill}"${op} stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/>`;
}

export function isoLine(
  a: [number, number, number],
  b: [number, number, number],
  opts?: { stroke?: string; strokeWidth?: number; opacity?: number; ox?: number; oy?: number }
): string {
  const ox = opts?.ox ?? 64;
  const oy = opts?.oy ?? 86;
  const p1 = isoPt(a[0], a[1], a[2], ox, oy);
  const p2 = isoPt(b[0], b[1], b[2], ox, oy);
  const stroke = opts?.stroke ?? INK;
  const sw = opts?.strokeWidth ?? 2.4;
  const op = opts?.opacity != null ? ` stroke-opacity="${opts.opacity}"` : '';
  return `<line x1="${p1.x}" y1="${p1.y}" x2="${p2.x}" y2="${p2.y}" stroke="${stroke}" stroke-width="${sw}"${op} stroke-linecap="round"/>`;
}

export function isoBox(
  u: number,
  v: number,
  z: number,
  du: number,
  dv: number,
  dz: number,
  colors: { top: string; left: string; right: string; stroke?: string; strokeWidth?: number },
  ox = 64,
  oy = 86
): string {
  const stroke = colors.stroke ?? INK;
  const sw = colors.strokeWidth ?? 2.6;
  // Front-left face (v = v + dv, visible from bottom-left)
  const leftFace = isoPoly(
    [
      [u, v + dv, z],
      [u + du, v + dv, z],
      [u + du, v + dv, z + dz],
      [u, v + dv, z + dz],
    ],
    colors.left,
    { stroke, strokeWidth: sw, ox, oy }
  );
  // Front-right face (u = u + du, visible from bottom-right)
  const rightFace = isoPoly(
    [
      [u + du, v, z],
      [u + du, v + dv, z],
      [u + du, v + dv, z + dz],
      [u + du, v, z + dz],
    ],
    colors.right,
    { stroke, strokeWidth: sw, ox, oy }
  );
  // Top face (z = z + dz)
  const topFace = isoPoly(
    [
      [u, v, z + dz],
      [u + du, v, z + dz],
      [u + du, v + dv, z + dz],
      [u, v + dv, z + dz],
    ],
    colors.top,
    { stroke, strokeWidth: sw, ox, oy }
  );
  return `${leftFace}${rightFace}${topFace}`;
}

/** True isometric floor ellipse (lies flat on the floor plane z=0!) */
export function isoFloorOval(
  cu: number,
  cv: number,
  ru: number,
  rv: number,
  fill: string,
  opts?: { stroke?: string; strokeWidth?: number; ox?: number; oy?: number; z?: number }
): string {
  const ox = opts?.ox ?? 64;
  const oy = opts?.oy ?? 86;
  const z = opts?.z ?? 0;
  const stroke = opts?.stroke ?? INK;
  const sw = opts?.strokeWidth ?? 2.6;
  const segs = 28;
  const pts: string[] = [];
  for (let i = 0; i < segs; i++) {
    const a = (i / segs) * Math.PI * 2;
    const p = isoPt(cu + Math.cos(a) * ru, cv + Math.sin(a) * rv, z, ox, oy);
    pts.push(`${p.x},${p.y}`);
  }
  return `<polygon points="${pts.join(' ')}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`;
}
