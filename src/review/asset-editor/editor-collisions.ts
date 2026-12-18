import type { PlacedPart } from '../../rendering/modular/assembly';
import { overlaps } from './editor-geometry';
import type { Bounds } from './editor-geometry';

export type Collision = { a: string; b: string };
const placement = (p: PlacedPart) =>
  JSON.stringify([p.position, p.angle, p.shapes]);

export function movedParts(current: PlacedPart[], reference: PlacedPart[]) {
  const before = new Map(reference.map((p) => [p.id, placement(p)]));
  return new Set(
    current
      .filter((p) => p.shapes.length && before.get(p.id) !== placement(p))
      .map((p) => p.id),
  );
}

const pairKey = (a: string, b: string) => (a < b ? `${a}|${b}` : `${b}|${a}`);

function overlapPairs(bounds: Map<string, Bounds>, focus: Set<string>) {
  const pairs = new Map<string, Collision>();
  for (const id of focus) {
    const own = bounds.get(id);
    if (!own) continue;
    for (const [other, b] of bounds)
      if (other !== id && overlaps(own, b))
        pairs.set(pairKey(id, other), { a: id, b: other });
  }
  return pairs;
}

export function newCollisions(
  current: Map<string, Bounds>,
  reference: Map<string, Bounds>,
  focus: Set<string>,
): Collision[] {
  const before = overlapPairs(reference, focus);
  return [...overlapPairs(current, focus)]
    .filter(([key]) => !before.has(key))
    .map(([, c]) => c);
}
