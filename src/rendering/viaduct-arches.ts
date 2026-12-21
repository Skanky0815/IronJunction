import { offsetSample } from '../simulation/geometry';
import { point } from './modular/assembly';
import type { Surface } from './modular/assembly';
import { surface } from './platform-primitives';
import type { Point, TrackGeometry } from '../shared/types';

export type Sample = Point & { h: number };
export type SampleIndex = Map<string, Sample[]>;

const CELL = 8;
const key = (x: number, y: number) =>
  `${Math.floor(x / CELL)}:${Math.floor(y / CELL)}`;

export function indexSamples(samples: Sample[]): SampleIndex {
  const index: SampleIndex = new Map();
  for (const s of samples) {
    const k = key(s.x, s.y);
    const list = index.get(k);
    if (list) list.push(s);
    else index.set(k, [s]);
  }
  return index;
}

export function near(
  index: SampleIndex,
  p: Point,
  reach: number,
  test: (q: Sample) => boolean = () => true,
) {
  for (let x = p.x - reach; x <= p.x + reach + CELL; x += CELL)
    for (let y = p.y - reach; y <= p.y + reach + CELL; y += CELL)
      for (const q of index.get(
        key(Math.min(x, p.x + reach), Math.min(y, p.y + reach)),
      ) ?? [])
        if (
          Math.abs(q.x - p.x) < reach &&
          Math.abs(q.y - p.y) < reach &&
          test(q)
        )
          return true;
  return false;
}

const OPENING = 0x3a302b;
const HALF_SPAN = 3;
const SEGMENTS = 8;

function profile(height: number): [number, number][] {
  const spring = height - 1 - HALF_SPAN;
  const crown = Array.from(
    { length: SEGMENTS + 1 },
    (_, i): [number, number] => {
      const a = Math.PI - (Math.PI * i) / SEGMENTS;
      return [Math.cos(a) * HALF_SPAN, spring + Math.sin(a) * HALF_SPAN];
    },
  );
  return [[-HALF_SPAN, 0.2], ...crown, [HALF_SPAN, 0.2]];
}

export function archFace(
  g: TrackGeometry,
  d: number,
  lateral: number,
  height: number,
): Surface {
  const base = offsetSample(g, d, lateral),
    c = Math.cos(base.angle),
    s = Math.sin(base.angle);
  return surface(
    profile(height).map(([t, z]) => point(base.x + c * t, base.y + s * t, z)),
    OPENING,
  );
}

export function wallArch(a: Point, b: Point, height: number, outward: number) {
  const l = Math.hypot(b.x - a.x, b.y - a.y) || 1,
    c = (b.x - a.x) / l,
    s = (b.y - a.y) / l,
    m = {
      x: (a.x + b.x) / 2 - s * outward,
      y: (a.y + b.y) / 2 + c * outward,
    };
  return surface(
    profile(height).map(([t, z]) => point(m.x + c * t, m.y + s * t, z)),
    OPENING,
  );
}
import { VIADUCT_HALF_WIDTH } from '../levels/terrain';
export { VIADUCT_HALF_WIDTH };
