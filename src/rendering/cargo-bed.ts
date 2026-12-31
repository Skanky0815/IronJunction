import { rectangularHeap, rockOf } from './bulk-surface';
import { point } from './modular/assembly';
import type { MaterialKind, Part } from './modular/assembly';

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
  'clay',
  'pulp',
  'quicklime',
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
  [/^ton$/i, 'clay'],
  [/rübenschnitzel/i, 'pulp'],
  [/gebrannter kalk/i, 'quicklime'],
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

export const bulkMaterial = (load: BulkLoad): MaterialKind | undefined =>
  rockOf(load).material;

export function heapHeight(bed: LoadBed, x: number, y: number) {
  return (
    bed.heapBase +
    HEAP_RISE *
      Math.max(0, 1 - (x / (bed.halfLength + 0.07)) ** 2) *
      Math.max(0, 1 - (y / bed.halfWidth) ** 2)
  );
}

export function heapSurface(bed: LoadBed, load: BulkLoad) {
  const rock = rockOf(load);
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
}
