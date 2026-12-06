import { gpuActive } from './gpu/gpu-routing';
import { point } from './modular/assembly';
import type { Box, Part, Surface, Vec3 } from './modular/assembly';

export function estateMesh(parts: Part[]): Part[] {
  const split = !gpuActive();
  return parts.map((p) => ({
    ...p,
    shapes: p.shapes.flatMap<Part['shapes'][number]>((s) =>
      s.kind === 'box' && split
        ? splitBox(s)
        : s.kind === 'surface'
          ? cleanSurfaces(s, split)
          : [s],
    ),
  }));
}
function splitBox(s: Box): Box[] {
  const nx = Math.ceil(s.size.x / 0.6),
    ny = Math.ceil(s.size.y / 0.6),
    nz = Math.ceil(s.size.z / 0.45);
  return Array.from({ length: nx * ny * nz }, (_, i) => {
    const x = i % nx,
      y = Math.floor(i / nx) % ny,
      z = Math.floor(i / nx / ny);
    return {
      ...s,
      from: point(
        s.from.x + (s.size.x * x) / nx,
        s.from.y + (s.size.y * y) / ny,
        s.from.z + (s.size.z * z) / nz,
      ),
      size: point(s.size.x / nx, s.size.y / ny, s.size.z / nz),
    };
  });
}
const mix = (a: Vec3, b: Vec3, t: number) =>
  point(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, a.z + (b.z - a.z) * t);
const distance = (a: Vec3, b: Vec3) =>
  Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
function splitSurface(s: Surface): Surface[] {
  const [a, b, c, d] = s.points;
  const nx = Math.max(
    1,
    Math.ceil(Math.max(distance(a, b), distance(c, d)) / 0.5),
  );
  const ny = Math.max(
    1,
    Math.ceil(Math.max(distance(a, d), distance(b, c)) / 0.5),
  );
  const p = (x: number, y: number) =>
    mix(mix(a, b, x / nx), mix(d, c, x / nx), y / ny);
  return Array.from({ length: nx * ny }, (_, i) => {
    const x = i % nx,
      y = Math.floor(i / nx);
    return {
      ...s,
      points: [p(x, y), p(x + 1, y), p(x + 1, y + 1), p(x, y + 1)],
    };
  });
}

function cleanSurfaces(s: Surface, split: boolean): Surface[] {
  const pieces = split && s.points.length === 4 ? splitSurface(s) : [s];
  return pieces.flatMap((piece) => {
    const points = piece.points.filter(
      (p, i, all) => all.findIndex((q) => distance(p, q) < 1e-8) === i,
    );
    return points.length < 3 ? [] : [{ ...piece, points }];
  });
}
