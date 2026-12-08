import type { GpuFace } from './gpu-faces';

export const MODEL_TILE = 256;
const SPLIT_SPAN = MODEL_TILE * 1.5;
const TILE_SPAN = 1 << 16;

function spansTiles(faces: GpuFace[]) {
  let minX = Infinity,
    maxX = -Infinity,
    minY = Infinity,
    maxY = -Infinity;
  for (const { points } of faces) {
    const p = points[0];
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.y > maxY) maxY = p.y;
  }
  return maxX - minX > SPLIT_SPAN || maxY - minY > SPLIT_SPAN;
}

export function tileFaces(faces: GpuFace[]): GpuFace[][] {
  if (!faces.length || !spansTiles(faces)) return [faces];
  const tiles = new Map<number, GpuFace[]>();
  for (const face of faces) {
    const p = face.points[0],
      key =
        Math.floor(p.x / MODEL_TILE) * TILE_SPAN + Math.floor(p.y / MODEL_TILE),
      tile = tiles.get(key);
    if (tile) tile.push(face);
    else tiles.set(key, [face]);
  }
  return [...tiles.values()];
}
