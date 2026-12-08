import { HEIGHT_SLANT } from '../modular/assembly';
import { CARD_DEPTH_SHARE, CARD_HEIGHT_SHARE } from '../vegetation-orientation';
import { CANOPY_STRIDE } from '../vegetation-shadows';
import type { ShadowFit, Vec3 } from './shadow-fit';
import { shadowBox } from './three-cull';
import type { ShadowBox } from './three-cull';

export const CARD_STRIDE = 3;
export const CARD_HEIGHT = CARD_HEIGHT_SHARE / HEIGHT_SLANT;
export const MAX_SUN_TAN = 1.6;
export const CANOPY = {
  width: 13,
  depth: 9,
  height: 8,
  levels: [0.2, 0.6, 1],
};
export const CANOPY_CELL = 128;

export type CardBounds = {
  x: number;
  y: number;
  width: number;
  height: number;
};
export type SunCard = { x: number; y: number; rise: number };
export type CanopyCell = { center: Vec3; radius: number; sites: Float32Array };

export function sunCard(direction: Vec3): SunCard {
  const flat = Math.hypot(direction.x, direction.y);
  if (flat < 1e-6) return { x: 1, y: 0, rise: CARD_HEIGHT };
  const tan = Math.min(direction.z / flat, MAX_SUN_TAN);
  return {
    x: direction.y / flat,
    y: -direction.x / flat,
    rise: CARD_DEPTH_SHARE * tan + CARD_HEIGHT,
  };
}

export function sunCardPoint(
  site: { x: number; y: number; scale: number },
  corner: { x: number; y: number },
  card: SunCard,
): Vec3 {
  const across = corner.x * site.scale;
  return {
    x: site.x + card.x * across,
    y: site.y + card.y * across,
    z: -corner.y * site.scale * card.rise,
  };
}

export const cardReach = (bounds: CardBounds) =>
  Math.max(Math.abs(bounds.x), Math.abs(bounds.x + bounds.width));

export type TreeBox = ShadowBox & { center: Vec3; cot: number };

export function treeBox(fit: ShadowFit): TreeBox {
  const { x, y, z } = fit.direction;
  return { ...shadowBox(fit), center: fit.center, cot: Math.hypot(x, y) / z };
}

function inBox(box: TreeBox, x: number, y: number, z: number, r: number) {
  const reach = box.half + r,
    u = x * box.x.x + y * box.x.y + z * box.x.z - box.u,
    v = x * box.y.x + y * box.y.y + z * box.y.z - box.v,
    away = Math.hypot(x - box.center.x, y - box.center.y);
  return (
    Math.abs(u) <= reach &&
    Math.abs(v) <= reach &&
    away <= reach + (z + r) * box.cot
  );
}

export function selectCards(
  sites: Float32Array,
  bounds: CardBounds,
  rise: number,
  box: TreeBox,
  out: Float32Array,
) {
  const reach = cardReach(bounds),
    top = Math.max(0, -bounds.y) * rise;
  let count = 0;
  for (let i = 0; i < sites.length; i += CARD_STRIDE) {
    const scale = sites[i + 2],
      half = (top * scale) / 2;
    if (
      !inBox(box, sites[i], sites[i + 1], half, Math.hypot(half, reach * scale))
    )
      continue;
    out.set(sites.subarray(i, i + CARD_STRIDE), count * CARD_STRIDE);
    count++;
  }
  return count;
}

function cellOf(sites: number[]): CanopyCell {
  const count = sites.length / CANOPY_STRIDE;
  let x = 0,
    y = 0,
    radius = 0;
  for (let i = 0; i < sites.length; i += CANOPY_STRIDE) {
    x += sites[i] / count;
    y += sites[i + 1] / count;
  }
  for (let i = 0; i < sites.length; i += CANOPY_STRIDE)
    radius = Math.max(
      radius,
      Math.hypot(sites[i] - x, sites[i + 1] - y) + CANOPY.width * sites[i + 2],
    );
  return {
    center: { x, y, z: CANOPY.height },
    radius,
    sites: new Float32Array(sites),
  };
}

export function canopyCells(sites: Float32Array, size = CANOPY_CELL) {
  const cells = new Map<string, number[]>();
  for (let i = 0; i < sites.length; i += CANOPY_STRIDE) {
    const key = `${Math.floor(sites[i] / size)}:${Math.floor(sites[i + 1] / size)}`,
      cell = cells.get(key) ?? [];
    for (let k = 0; k < CANOPY_STRIDE; k++) cell.push(sites[i + k]);
    cells.set(key, cell);
  }
  return [...cells.values()].map(cellOf);
}

export function selectCanopy(
  cells: CanopyCell[],
  box: TreeBox,
  out: Float32Array,
) {
  let used = 0;
  for (const { center, radius, sites } of cells) {
    if (!inBox(box, center.x, center.y, center.z, radius)) continue;
    out.set(sites, used);
    used += sites.length;
  }
  return used / CANOPY_STRIDE;
}
