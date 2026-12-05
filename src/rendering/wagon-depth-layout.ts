import type { Part, Vec3 } from './modular/assembly';
import { point } from './modular/assembly';

export const WAGON_ART_DEPTH = 1;
export const LEGACY_SLIM_DEPTH = 0.85;

export function wagonDepthY(y: number, depth = 1) {
  if (depth === 1) return y;
  const inner = 0.875;
  const scale = Math.max(0, (1.3 * depth - inner) / (1.3 - inner));
  return (
    Math.sign(y) *
    (Math.min(Math.abs(y), inner) + Math.max(0, Math.abs(y) - inner) * scale)
  );
}
export function wagonDepthLayout(parts: Part[], depth = 1): Part[] {
  if (depth === 1) return parts;
  return parts.map((p) => depthPart(p, depth));
}
function depthPart(p: Part, depth: number): Part {
  const originY = wagonDepthY(p.origin.y, depth);
  const local = (v: Vec3) =>
    point(v.x, wagonDepthY(v.y + p.origin.y, depth) - originY, v.z);
  return {
    ...p,
    origin: point(p.origin.x, originY, p.origin.z),
    anchors:
      p.anchors &&
      Object.fromEntries(
        Object.entries(p.anchors).map(([id, v]) => [id, local(v)]),
      ),
    shapes: p.shapes.map((s) => {
      if (s.kind === 'surface') return { ...s, points: s.points.map(local) };
      if (s.kind === 'tube')
        return { ...s, from: local(s.from), to: local(s.to) };
      const from = local(s.from);
      const end = local(point(s.from.x, s.from.y + s.size.y, s.from.z));
      return { ...s, from, size: point(s.size.x, end.y - from.y, s.size.z) };
    }),
  };
}
