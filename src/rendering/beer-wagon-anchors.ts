import { beerDimensions } from '../shared/beer-wagon';
import {
  point,
  transform,
  type PlacedPart,
  type Vec3,
} from './modular/assembly';
import {
  wagonStepAnchor,
  wagonSideAnchor,
  WAGON_PLATFORM_STEP_INSET,
} from './goods-wagon-steps';
import { wagonPart } from './goods-wagon-primitives';
import { box, tube } from './platform-primitives';
const sides = [-1, 1];
export function beerAnchors(cab: boolean) {
  const { base, end, center, half } = beerDimensions(cab);
  const a: Record<string, Vec3> = { cargo: point(center, 0, 1.235) };
  for (const s of sides) {
    const x = s * end;
    a['axle:' + s] = point((s * base) / 2, 0, 0.5);
    a['coupling:' + s] = point(x + s * 0.45, 0, 1.04);
    a['couplingTrigger:' + s] = point(x + s * 0.65, 0, 1.04);
    a['shunter:' + s] =
      cab && s > 0
        ? wagonSideAnchor(s, x, s, WAGON_PLATFORM_STEP_INSET)
        : wagonStepAnchor(s, x);
    a['tail:round:' + s] = point(x + s * 0.53, -s * 0.875, 1.1);
    a['load:' + s] = point(center + s * (half - 0.22), 0, 1.235);
    a['hatch:' + s] = point(center + s * (half - 0.95), 0.49, 4.055);
    a['ice:' + s] = point(center + s * (half - 0.95), 0, 3.98);
    a['door:' + s] = point(center + 0.534, s * 1.51, 1.34);
    for (const y of sides) {
      a[`wheel:${s}:${y}`] = point((s * base) / 2, y * 0.75);
      a[`buffer:${s}:${y}`] = point(x + s * 0.65, y * 0.875, 1.04);
      a[`tail:${s}:${y}`] = point(center + s * (half - 0.06), y * 1.43, 3.42);
    }
  }
  return a;
}
export function beerSockets(cab: boolean) {
  return Object.entries(beerAnchors(cab))
    .filter(([id]) => /^tail:-?1:/.test(id))
    .map(([id, p]) =>
      wagonPart(
        'socket:' + id,
        [
          box(-0.05, -0.055, -0.24, 0.1, 0.11, 0.14, 0x414a3b),
          tube(point(0, 0, -0.17), point(), 0.032, 0x5d6655),
        ],
        p,
      ),
    );
}
export function beerLabAnchors(parts: PlacedPart[]) {
  const all: Record<string, Vec3> = {};
  for (const p of parts)
    for (const [id, at] of Object.entries(p.anchors ?? {})) {
      const key =
        id === 'handle' && p.id.includes(':lid:')
          ? 'lidHandle'
          : id === 'handle' && p.id.endsWith(':crank')
            ? 'crank'
            : id.split(':').at(-1);
      const name = p.parent ? key + ':' + p.id : id;
      all[name] = transform(at, p.position, p.angle);
    }
  return all;
}
