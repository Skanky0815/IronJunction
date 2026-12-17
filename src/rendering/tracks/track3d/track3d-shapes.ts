import type { TrackGeometry } from '../../../shared/types';
import { offsetSample, sample } from '../../../simulation/geometry';
import { heightAt } from '../../../simulation/track-height';
import { point } from '../../modular/assembly';
import type { MaterialKind, Surface, Vec3 } from '../../modular/assembly';
import { surface } from '../../platform-primitives';
import {
  BALLAST,
  BED_FILL,
  RAIL_COLORS,
  RAIL_PROFILE as R,
  RAIL_TOP,
} from './track3d-profile';

export type Span = { geometry: TrackGeometry; low: number; high: number };
type Ribbon = {
  lateral: [number, number];
  z: [number, number];
  color: number;
  material?: MaterialKind;
};

export function stations(span: Span, step = 1) {
  const count = Math.max(1, Math.ceil((span.high - span.low) / step));
  return Array.from(
    { length: count + 1 },
    (_, i) => span.low + ((span.high - span.low) * i) / count,
  );
}

export function ribbon(span: Span, r: Ribbon, step = 1): Surface[] {
  const at = (d: number, k: 0 | 1) => {
    const p = offsetSample(span.geometry, d, r.lateral[k]);
    return point(p.x, p.y, r.z[k] + heightAt(span.geometry, d));
  };
  const ds = stations(span, step);
  return ds
    .slice(1)
    .map((d, i) =>
      surface(
        [at(ds[i], 0), at(d, 0), at(d, 1), at(ds[i], 1)],
        r.color,
        r.material,
      ),
    );
}

type Strip = [number, number, number, number, number, MaterialKind?];

function railStrips(): Strip[] {
  const top = RAIL_TOP,
    low = top - R.headDepth,
    foot = top - R.height + R.footDepth,
    base = top - R.height,
    h = R.head / 2,
    w = R.web / 2,
    f = R.foot / 2,
    { head, web, foot: footColor } = RAIL_COLORS;
  return [
    [-h, h, top, top, head, 'platformIron'],
    [-h, -h, low, top, web],
    [h, h, top, low, web],
    [-w, -w, foot, low, web],
    [w, w, low, foot, web],
    [-f, -w, foot, foot, footColor],
    [w, f, foot, foot, footColor],
    [-f, -f, base, foot, footColor],
    [f, f, foot, base, footColor],
  ];
}

export function railShapes(span: Span, centre: number): Surface[] {
  const frames = stations(span, 2).map((d) => {
    const { x, y, angle } = sample(span.geometry, d);
    const h = heightAt(span.geometry, d);
    return { x, y, h, sin: Math.sin(angle), cos: Math.cos(angle) };
  });
  const at = (i: number, offset: number, z: number) => {
    const { x, y, h, sin, cos } = frames[i];
    return point(
      x - sin * (centre + offset),
      y + cos * (centre + offset),
      z + h,
    );
  };
  return railStrips().flatMap(([a, b, za, zb, color, material], strip) =>
    Array.from({ length: frames.length - 1 }, (_, i): Surface => ({
      detail: strip === 0 ? 0 : strip < 3 ? 1 : 2,
      ...surface(
        [at(i, a, za), at(i + 1, a, za), at(i + 1, b, zb), at(i, b, zb)],
        color,
        material,
      ),
    })),
  );
}

export function bedShapes(
  span: Span,
  kind: keyof typeof BED_FILL,
  crest: number = BALLAST.crest[kind],
): Surface[] {
  const { surface: s, slope, ground } = BALLAST,
    edge = crest + (s - ground) * slope,
    color = BED_FILL[kind],
    material: MaterialKind = kind === 'sand' ? 'trackSand' : 'trackBallast',
    band = (lateral: [number, number], z: [number, number]) =>
      ribbon(span, { lateral, z, color, material }, 2);
  return [
    ...band([-crest, crest], [s, s]),
    ...band([crest, edge], [s, ground]),
    ...band([-edge, -crest], [ground, s]),
  ];
}

export function sandVeil(span: Span, crest: number, alpha: number): Surface[] {
  const z = BALLAST.surface + 0.004;
  return ribbon(
    span,
    {
      lateral: [-crest, crest],
      z: [z, z],
      color: BED_FILL.sand,
      material: 'trackSand',
    },
    2,
  ).map((face) => ({ ...face, alpha }));
}

export const lift = (p: Vec3, z: number) => point(p.x, p.y, p.z + z);
