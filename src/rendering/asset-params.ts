import { point } from './modular/assembly';
import type { Box, MaterialKind, Part, Vec3 } from './modular/assembly';
import type { PartOverride } from './modular/shape-override';
import { box } from './platform-primitives';

export type BoxParams = {
  x: number;
  y: number;
  z: number;
  length: number;
  width: number;
  height: number;
};
export type BoxField = keyof BoxParams;
export const BOX_FIELDS: BoxField[] = [
  'x',
  'y',
  'z',
  'length',
  'width',
  'height',
];
export const SIZE_FIELDS: BoxField[] = ['length', 'width', 'height'];
export type Shape = Part['shapes'][number];
export type AddedSource =
  | { kind: 'box'; size: Vec3; color: number }
  | { kind: 'cylinder'; size: Vec3; color: number }
  | { kind: 'link'; ref: string }
  | { kind: 'copy'; ref: string; shapes: Shape[] };
export type AddedPart = {
  id: string;
  label: string;
  origin: Vec3;
  source: AddedSource;
};
export type VariantParams = {
  parts: Record<string, BoxParams>;
  anchors: Record<string, Vec3>;
  added: AddedPart[];
  overrides?: Record<string, PartOverride>;
};
export type AssetParams = { variants: Record<string, VariantParams> };
export const PARAM_LIMITS = { position: 200, minSize: 0.001, maxSize: 200 };

export function paramBox(
  p: BoxParams,
  color: number,
  material?: MaterialKind,
): Box {
  return box(p.x, p.y, p.z, p.length, p.width, p.height, color, material);
}

export function boxFieldInRange(field: BoxField, value: number) {
  if (!Number.isFinite(value)) return false;
  if (!SIZE_FIELDS.includes(field))
    return Math.abs(value) <= PARAM_LIMITS.position;
  return value >= PARAM_LIMITS.minSize && value <= PARAM_LIMITS.maxSize;
}

export const roundParam = (value: number) => Math.round(value * 10000) / 10000;

export function withAnchorOverrides(
  anchors: Record<string, Vec3>,
  overrides: Record<string, Vec3>,
) {
  const result = { ...anchors };
  for (const [id, p] of Object.entries(overrides))
    if (id in anchors) result[id] = point(p.x, p.y, p.z);
  return result;
}
