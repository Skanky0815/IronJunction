import { rectangularHeap, rockOf } from './bulk-surface';
import { point } from './modular/assembly';
import type { MaterialKind, Part, Vec3 } from './modular/assembly';
import { surface } from './platform-primitives';

export type LoadBed = {
  halfLength: number;
  halfWidth: number;
  floor: number;
  heapBase: number;
  clamp: { x: number; y: number };
};
export const BULK_LOADS = [
  'coal',
  'coke',
  'ore',
  'sand',
  'beets',
  'gravel',
  'limestone',
] as const;
export type BulkLoad = (typeof BULK_LOADS)[number];
export type BulkSuffix = Capitalize<BulkLoad>;

const BULK_NAMES: [RegExp, BulkLoad][] = [
  [/koks/i, 'coke'],
  [/kohle/i, 'coal'],
  [/erz/i, 'ore'],
  [/sand/i, 'sand'],
  [/rüben/i, 'beets'],
  [/kalk/i, 'limestone'],
  [/schotter|steine|kies/i, 'gravel'],
];

export const bulkLoadOf = (cargo: string): BulkLoad | null =>
  BULK_NAMES.find(([name]) => name.test(cargo))?.[1] ?? null;

export const bulkSuffix = (load: BulkLoad) =>
  (load[0].toUpperCase() + load.slice(1)) as BulkSuffix;

export const bulkOfVariant = (variant: string): BulkLoad | null =>
  BULK_LOADS.find((load) => variant.endsWith(bulkSuffix(load))) ?? null;
export type PartOf = (id: string, shapes: Part['shapes']) => Part;

export const BED_DEPTH = 0.34;
const HEAP_RISE = 0.46;

export const bulkMaterial = (load: string): MaterialKind | undefined =>
  rockOf(load)?.material;

export function heapHeight(bed: LoadBed, x: number, y: number) {
  return (
    bed.heapBase +
    HEAP_RISE *
      Math.max(0, 1 - (x / (bed.halfLength + 0.07)) ** 2) *
      Math.max(0, 1 - (y / bed.halfWidth) ** 2)
  );
}

export function heapSurface(bed: LoadBed, color: number, load: string) {
  const rock = rockOf(load);
  if (rock)
    return rectangularHeap(
      rock,
      2 * bed.halfLength,
      2 * bed.halfWidth,
      (u, v) => {
        const x = (2 * u - 1) * bed.halfLength,
          y = (2 * v - 1) * bed.halfWidth;
        return point(x, y, heapHeight(bed, x, y));
      },
      bed.floor + BED_DEPTH,
    );
  return smoothHeap(bed, color);
}
function smoothHeap(bed: LoadBed, color: number) {
  const p = (ix: number, iy: number) => {
    const x = -bed.halfLength + (ix * 2 * bed.halfLength) / 18,
      y = -bed.halfWidth + (iy * 2 * bed.halfWidth) / 8;
    return point(x, y, heapHeight(bed, x, y));
  };
  const top = Array.from({ length: 18 }, (_, ix) =>
    Array.from({ length: 8 }, (_, iy) =>
      surface(
        [p(ix, iy), p(ix + 1, iy), p(ix + 1, iy + 1), p(ix, iy + 1)],
        color,
      ),
    ),
  ).flat();
  return [...top, ...heapEdges(bed, p, color)];
}

function heapEdges(
  bed: LoadBed,
  p: (x: number, y: number) => Vec3,
  color: number,
) {
  const rim = bed.floor + BED_DEPTH;
  const pairs = [
    ...Array.from({ length: 18 }, (_, i) => [
      [p(i, 0), p(i + 1, 0)],
      [p(i, 8), p(i + 1, 8)],
    ]).flat(),
    ...Array.from({ length: 8 }, (_, i) => [
      [p(0, i), p(0, i + 1)],
      [p(18, i), p(18, i + 1)],
    ]).flat(),
  ];
  return pairs.map(([a, b]) =>
    surface([a, b, point(b.x, b.y, rim), point(a.x, a.y, rim)], color),
  );
}
