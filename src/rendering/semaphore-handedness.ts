import type { Part } from './modular/assembly';

export type WingSide = 1 | -1;
export function semaphoreHandedness(parts: Part[], side: WingSide) {
  if (side === 1) return parts;
  return parts.map((p) => ({
    ...p,
    origin: { ...p.origin, x: -p.origin.x },
    yaw: -(p.yaw ?? 0),
    anchors:
      p.anchors &&
      Object.fromEntries(
        Object.entries(p.anchors).map(([id, a]) => [id, { ...a, x: -a.x }]),
      ),
    shapes: p.shapes.map(reflectShape),
  }));
}
function reflectShape(s: Part['shapes'][number]): Part['shapes'][number] {
  if (s.kind === 'box')
    return { ...s, from: { ...s.from, x: -s.from.x - s.size.x } };
  if (s.kind === 'tube')
    return {
      ...s,
      from: { ...s.from, x: -s.from.x },
      to: { ...s.to, x: -s.to.x },
    };
  return {
    ...s,
    points: s.points.toReversed().map((p) => ({ ...p, x: -p.x })),
  };
}
