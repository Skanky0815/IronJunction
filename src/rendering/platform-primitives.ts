import { point } from './modular/assembly';
import type {
  Box,
  Surface,
  Tube,
  Vec3,
  MaterialKind,
} from './modular/assembly';

export const box = (
  x: number,
  y: number,
  z: number,
  w: number,
  d: number,
  h: number,
  color: number,
  material?: MaterialKind,
): Box => ({
  kind: 'box',
  from: point(x, y, z),
  size: point(w, d, h),
  color,
  material,
});

export const tube = (
  from: Vec3,
  to: Vec3,
  radius: number,
  color: number,
  material?: MaterialKind,
): Tube => ({ material, kind: 'tube', from, to, radius, color });

export const surface = (
  points: Vec3[],
  color: number,
  material?: MaterialKind,
): Surface => ({
  kind: 'surface',
  points,
  color,
  material,
});
