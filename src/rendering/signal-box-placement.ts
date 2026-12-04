import type { Interlocking, Point } from '../shared/types';
import { point, project, assemblyAnchor } from './modular/assembly';
import { assemblyFaces } from './modular/mesh';
import { placedSignalBoxParts } from './signal-box-model';

const variants = {
  Fw: 'standard',
  Fo: 'standard',
  Ai: 'compact',
  Bw: 'compact',
} as const;
export function signalBoxPlacement(box: Interlocking) {
  if (!Object.hasOwn(variants, box.id)) return null;
  return {
    variant: variants[box.id as keyof typeof variants],
    x: box.point.x,
    y: box.point.y - ({ Fw: 1.2, Fo: 1.2, Ai: 2.4, Bw: 4 }[box.id] ?? 0),
    angle: 0,
  };
}

const boundsCache = new Map<
  string,
  { x: number; y: number; width: number; height: number }
>();
export function signalBoxBounds(box: Interlocking) {
  const p = signalBoxPlacement(box);
  if (!p) return null;
  const key = `${p.variant}:${p.angle}`;
  let bounds = boundsCache.get(key);
  if (!bounds) {
    const points = assemblyFaces(
      placedSignalBoxParts(p.variant, p.angle),
    ).flatMap((f) => f.points.map(project));
    const xs = points.map((v) => v.x),
      ys = points.map((v) => v.y);
    const x = Math.min(...xs) - 0.3,
      y = Math.min(...ys) - 0.3;
    bounds = {
      x,
      y,
      width: Math.max(...xs) - x + 0.3,
      height: Math.max(...ys) - y + 0.3,
    };
    boundsCache.set(key, bounds);
  }
  return { ...bounds, x: bounds.x + p.x, y: bounds.y + p.y };
}

export function signalBoxWirePoint(box: Interlocking): Point | null {
  const p = signalBoxPlacement(box);
  if (!p) return null;
  const anchor =
    assemblyAnchor(
      placedSignalBoxParts(p.variant, p.angle),
      'signal-box',
      'wireOutlet',
    ) ?? point();
  const q = project(anchor);
  return { x: p.x + q.x, y: p.y + q.y };
}
