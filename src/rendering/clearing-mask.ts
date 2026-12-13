import { BufferImageSource } from 'pixi.js';

export const MASK = { width: 96, height: 60 };
type Screen = { width: number; height: number };
type Point = { x: number; y: number };
export type MaskRect = {
  left: number;
  top: number;
  right: number;
  bottom: number;
};

const cells = new Uint8Array(MASK.width * MASK.height);
const pixels = new Uint8Array(MASK.width * MASK.height);
export const clearingMaskSource = new BufferImageSource({
  resource: pixels,
  width: MASK.width,
  height: MASK.height,
  format: 'r8unorm',
  alphaMode: 'no-premultiply-alpha',
  scaleMode: 'nearest',
});

const cellOf = (p: Point, screen: Screen) => ({
  x: Math.floor((p.x / screen.width) * MASK.width),
  y: Math.floor((p.y / screen.height) * MASK.height),
});

const REACH = 2;

function mark(x: number, y: number) {
  for (let dy = -REACH; dy <= REACH; dy++)
    for (let dx = -REACH; dx <= REACH; dx++) {
      const cx = x + dx,
        cy = y + dy;
      if (cx >= 0 && cy >= 0 && cx < MASK.width && cy < MASK.height)
        cells[cy * MASK.width + cx] = 255;
    }
}

const inside = (p: Point, rect: MaskRect) =>
  p.x >= rect.left &&
  p.x <= rect.right &&
  p.y >= rect.top &&
  p.y <= rect.bottom;

export function maskSegment(
  a: Point,
  b: Point,
  rect: MaskRect,
  screen: Screen,
) {
  if (
    Math.max(a.x, b.x) < rect.left ||
    Math.min(a.x, b.x) > rect.right ||
    Math.max(a.y, b.y) < rect.top ||
    Math.min(a.y, b.y) > rect.bottom
  )
    return;
  const steps = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 4));
  for (let i = 0; i <= steps; i++) {
    const p = {
      x: a.x + ((b.x - a.x) * i) / steps,
      y: a.y + ((b.y - a.y) * i) / steps,
    };
    if (!inside(p, rect)) continue;
    const c = cellOf(p, screen);
    mark(c.x, c.y);
  }
}

let uploaded = -1;

function signature() {
  let hash = 2166136261;
  for (let i = 0; i < cells.length; i++)
    if (cells[i]) hash = Math.imul(hash ^ i, 16777619);
  return hash >>> 0;
}
export function beginMask(base?: Uint8Array) {
  if (base) cells.set(base);
  else cells.fill(0);
}

export function copyMask(target: Uint8Array = new Uint8Array(cells.length)) {
  target.set(cells);
  return target;
}

export function finishMask() {
  const key = signature();
  if (key === uploaded) return false;
  uploaded = key;
  pixels.set(cells);
  clearingMaskSource.update();
  return true;
}

export function maskCovers(low: Point, high: Point, screen: Screen) {
  const a = cellOf(low, screen),
    b = cellOf(high, screen);
  for (let y = Math.max(0, a.y); y <= Math.min(MASK.height - 1, b.y); y++)
    for (let x = Math.max(0, a.x); x <= Math.min(MASK.width - 1, b.x); x++)
      if (cells[y * MASK.width + x]) return true;
  return false;
}
