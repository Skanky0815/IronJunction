import { Assets, Container, Sprite, Texture } from 'pixi.js';
import type { Point } from '../shared/types';

type ForestKind = 'deciduous' | 'spruce' | 'mixed' | 'edge';
type ForestArtwork = Record<ForestKind, Texture | null>;
export type ForestPatch = {
  left: number;
  top: number;
  right: number;
  bottom: number;
};
type ForestPlacement = {
  texture: Texture;
  width: number;
  depth: number;
  height: number;
  px: number;
  py: number;
  bounds: ForestPatch;
};
type ForestRow = { area: ForestPatch; row: number; rows: number };
const dimensions: Record<ForestKind, { width: number; depth: number }> = {
  deciduous: { width: 50, depth: 25 },
  spruce: { width: 42, depth: 24 },
  mixed: { width: 50, depth: 25 },
  edge: { width: 48, depth: 9 },
};
const areas: ForestPatch[] = [
  { left: -40, top: -30, right: 650, bottom: 175 },
  { left: 435, top: 660, right: 835, bottom: 870 },
  { left: 1425, top: 305, right: 1540, bottom: 870 },
  { left: -35, top: 410, right: 155, bottom: 575 },
];
const protectedAreas: ForestPatch[] = [
  { left: 1140, top: 572, right: 1820, bottom: 608 },
  { left: 1505, top: 410, right: 1670, bottom: 530 },
];
let pending: Promise<ForestArtwork> | undefined;

export function loadForestArtwork(): Promise<ForestArtwork> {
  pending ??= (async () => {
    const urls: Record<ForestKind, string> = {
      deciduous: new URL('./assets/forests/deciduous.webp', import.meta.url)
        .href,
      spruce: new URL('./assets/forests/spruce.webp', import.meta.url).href,
      mixed: new URL('./assets/forests/mixed.webp', import.meta.url).href,
      edge: new URL('./assets/forests/edge.webp', import.meta.url).href,
    };
    const entries = await Promise.all(
      (Object.keys(urls) as ForestKind[]).map(async (key) => {
        const texture = await Assets.load<Texture>(urls[key]).catch(() => null);
        if (texture) texture.source.style.scaleMode = 'linear';
        return [key, texture] as const;
      }),
    );
    return Object.fromEntries(entries) as ForestArtwork;
  })();
  return pending;
}

export function addForestArtwork(
  layer: Container,
  artwork: ForestArtwork,
  trackPoints: Point[],
  seed: number,
): ForestPatch[] {
  const patches: ForestPatch[] = [];
  const fallback = (['mixed', 'deciduous', 'spruce', 'edge'] as const).find(
    (key) => artwork[key],
  );
  if (!fallback) return patches;
  const random = forestNoise(seed);
  for (const area of areas) {
    const rows = Math.floor((area.bottom - area.top - 36) / 22) + 1;
    for (let row = 0; row < rows; row++)
      for (let x = area.left + 30; x < area.right - 25; x += 38) {
        const placement = placeForest(artwork, fallback, random, x, {
          area,
          row,
          rows,
        });
        if (isForestAllowed(placement.bounds, area, trackPoints))
          patches.push(addForestSprite(layer, placement));
      }
  }
  return patches;
}

function forestNoise(seed: number) {
  let noise = (seed ^ 0x57414c44) >>> 0;
  return () => {
    noise = (Math.imul(noise, 1664525) + 1013904223) >>> 0;
    return noise / 4294967296;
  };
}

function requestedForestKind(choice: number, lastRow: boolean): ForestKind {
  if (lastRow) return 'edge';
  if (choice < 0.25) return 'deciduous';
  return choice < 0.45 ? 'spruce' : 'mixed';
}

function placeForest(
  artwork: ForestArtwork,
  fallback: ForestKind,
  random: () => number,
  x: number,
  { area, row, rows }: ForestRow,
): ForestPlacement {
  const requested = requestedForestKind(random(), row === rows - 1);
  const kind = artwork[requested] ? requested : fallback;
  const texture = artwork[kind]!;
  const variation = 0.92 + random() * 0.16;
  const width = dimensions[kind].width * variation;
  const depth = dimensions[kind].depth * variation;
  const height = (width * texture.height) / texture.width;
  const px = x + (random() - 0.5) * 6;
  const py = area.top + 23 + row * 22 + (random() - 0.5) * 4;
  const bounds = {
    left: px - width / 2,
    right: px + width / 2,
    top: py - height + depth / 2,
    bottom: py + depth / 2,
  };
  return { texture, width, depth, height, px, py, bounds };
}

function overlaps(a: ForestPatch, b: ForestPatch) {
  return (
    a.left <= b.right &&
    a.right >= b.left &&
    a.top <= b.bottom &&
    a.bottom >= b.top
  );
}

function isForestAllowed(
  bounds: ForestPatch,
  area: ForestPatch,
  trackPoints: Point[],
) {
  if (
    bounds.left < area.left ||
    bounds.right > area.right ||
    bounds.top < area.top ||
    bounds.bottom > area.bottom
  )
    return false;
  if (protectedAreas.some((p) => overlaps(bounds, p))) return false;
  return !trackPoints.some(
    (p) =>
      p.x >= bounds.left - 9 &&
      p.x <= bounds.right + 9 &&
      p.y >= bounds.top - 9 &&
      p.y <= bounds.bottom + 9,
  );
}

function addForestSprite(
  layer: Container,
  { texture, width, depth, height, px, py, bounds }: ForestPlacement,
): ForestPatch {
  const sprite = new Sprite(texture);
  sprite.anchor.set(0.5, 1 - depth / (2 * height));
  sprite.scale.set(width / texture.width);
  sprite.position.set(px, py);
  sprite.zIndex = py + depth / 2;
  sprite.eventMode = 'none';
  layer.addChild(sprite);
  return {
    left: bounds.left,
    right: bounds.right,
    top: py - depth / 2,
    bottom: py + depth / 2,
  };
}
