import { point } from '../../rendering/modular/assembly';
import type { Vec3 } from '../../rendering/modular/assembly';
import type { Shape } from '../../rendering/asset-params';
import { roundParam } from '../../rendering/asset-params';
import { boundsOf } from './editor-geometry';
import type { Bounds } from './editor-geometry';

const shapePoints = (s: Shape): Vec3[] => {
  if (s.kind === 'surface') return s.points;
  if (s.kind === 'box')
    return [
      s.from,
      point(s.from.x + s.size.x, s.from.y + s.size.y, s.from.z + s.size.z),
    ];
  const along = dominantAxis(s.from, s.to);
  const pad = (sign: number) =>
    point(
      along === 0 ? 0 : sign * s.radius,
      along === 1 ? 0 : sign * s.radius,
      along === 2 ? 0 : sign * s.radius,
    );
  return [s.from, s.to].flatMap((p) =>
    [pad(-1), pad(1)].map((d) => point(p.x + d.x, p.y + d.y, p.z + d.z)),
  );
};

export function shapesBounds(shapes: Shape[]): Bounds {
  return (
    boundsOf(shapes.flatMap(shapePoints)) ?? { min: point(), max: point() }
  );
}

const scaled = (p: Vec3, k: Vec3, about: Vec3) =>
  point(
    roundParam(about.x + (p.x - about.x) * k.x),
    roundParam(about.y + (p.y - about.y) * k.y),
    roundParam(about.z + (p.z - about.z) * k.z),
  );

function dominantAxis(from: Vec3, to: Vec3) {
  const d = [
    Math.abs(to.x - from.x),
    Math.abs(to.y - from.y),
    Math.abs(to.z - from.z),
  ];
  return d.indexOf(Math.max(...d));
}

function tubeScale(from: Vec3, to: Vec3, k: Vec3) {
  const along = dominantAxis(from, to);
  const across = [k.x, k.y, k.z].filter((_, i) => i !== along);
  return (across[0] + across[1]) / 2;
}

export function scaleShapes(shapes: Shape[], k: Vec3, about: Vec3): Shape[] {
  return shapes.map((s) => {
    if (s.kind === 'surface')
      return { ...s, points: s.points.map((p) => scaled(p, k, about)) };
    if (s.kind === 'tube')
      return {
        ...s,
        from: scaled(s.from, k, about),
        to: scaled(s.to, k, about),
        radius: roundParam(s.radius * tubeScale(s.from, s.to, k)),
      };
    const size = point(s.size.x * k.x, s.size.y * k.y, s.size.z * k.z);
    return {
      ...s,
      from: scaled(s.from, k, about),
      size: scaled(size, point(1, 1, 1), point()),
    };
  });
}
