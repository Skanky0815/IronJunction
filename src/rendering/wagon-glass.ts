import type { MaterialKind } from './modular/assembly';
import { box } from './platform-primitives';

export const WAGON_GLASS_ALPHA = 0.18;
export const WAGON_GLASS = 0x78918f;

export const glazed = <T extends object>(shape: T) => ({
  ...shape,
  alpha: WAGON_GLASS_ALPHA,
});

export type Opening = { from: number; to: number; bottom: number; top: number };
type Wall = {
  at: number;
  depth: number;
  from: number;
  to: number;
  bottom: number;
  top: number;
  color: number;
  material?: MaterialKind;
};

function spans(w: Wall, openings: Opening[]) {
  const sorted = [...openings].sort((a, b) => a.from - b.from);
  const edges = [w.from, ...sorted.flatMap((o) => [o.from, o.to]), w.to];
  const height = w.top - w.bottom;
  return [
    ...sorted.map((o, i) => [
      edges[i * 2],
      w.bottom,
      o.from - edges[i * 2],
      height,
    ]),
    [edges.at(-2)!, w.bottom, w.to - edges.at(-2)!, height],
    ...sorted.flatMap((o) => [
      [o.from, w.bottom, o.to - o.from, o.bottom - w.bottom],
      [o.from, o.top, o.to - o.from, w.top - o.top],
    ]),
  ].filter(([, , length, h]) => length > 1e-4 && h > 1e-4);
}

export function endWallWithOpening(w: Wall, o: Opening | Opening[]) {
  return spans(w, [o].flat()).map(([y, z, width, height]) =>
    box(w.at, y, z, w.depth, width, height, w.color, w.material),
  );
}

export function sideWallWithOpening(w: Wall, o: Opening | Opening[]) {
  return spans(w, [o].flat()).map(([x, z, length, height]) =>
    box(x, w.at, z, length, w.depth, height, w.color, w.material),
  );
}
