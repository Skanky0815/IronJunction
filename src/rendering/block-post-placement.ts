import type { Interlocking, Point } from '../shared/types';
import { assemblyAnchor, point, project } from './modular/assembly';
import { assemblyFaces } from './modular/mesh';
import { placedBlockPostParts } from './block-post-model';

const variants = { Bkw: 'complete', Bk: 'steep' } as const;
export function blockPostPlacement(box: Interlocking) {
  const variant = variants[box.id as keyof typeof variants];
  return variant
    ? {
        variant,
        x: box.point.x + (box.id === 'Bk' ? 8 : -8),
        y: box.point.y - 5,
        angle: box.id === 'Bk' ? Math.PI / 2 : 0,
      }
    : null;
}

const localBounds = new Map<
  string,
  { x: number; y: number; width: number; height: number }
>();
export function blockPostBounds(box: Interlocking) {
  const p = blockPostPlacement(box);
  if (!p) return null;
  const key = `${p.variant}:${p.angle}`;
  let bounds = localBounds.get(key);
  if (!bounds) {
    const points = assemblyFaces(
      placedBlockPostParts(p.angle, p.variant === 'steep'),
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
    localBounds.set(key, bounds);
  }
  return { ...bounds, x: p.x + bounds.x, y: p.y + bounds.y };
}

export function containsBlockPost(box: Interlocking, p: Point) {
  const bounds = blockPostBounds(box);
  return (
    !!bounds &&
    p.x >= bounds.x &&
    p.x <= bounds.x + bounds.width &&
    p.y >= bounds.y &&
    p.y <= bounds.y + bounds.height
  );
}

export function blockPostWirePoint(box: Interlocking): Point | null {
  const p = blockPostPlacement(box);
  if (!p) return null;
  const anchor =
    assemblyAnchor(
      placedBlockPostParts(p.angle, p.variant === 'steep'),
      'block-post',
      'wireOutlet',
    ) ?? point();
  const q = project(anchor);
  return { x: p.x + q.x, y: p.y + q.y };
}

export function interlockingNameplatePoint(box: Interlocking): Point {
  const p = blockPostPlacement(box);
  return p ? { x: p.x, y: p.y + 3.2 } : { x: box.point.x, y: box.point.y + 5 };
}

export function interlockingFocusPoint(box: Interlocking): Point {
  const bounds = blockPostBounds(box);
  return bounds
    ? { x: bounds.x + bounds.width / 2, y: bounds.y + bounds.height / 2 }
    : box.point;
}
