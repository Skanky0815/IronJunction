import { topfSpec, type Topf } from '../shared/topf';
import type { Vehicle } from '../shared/types';
import type { VehicleHit } from './vehicle-catalog';
import { point, project, transform } from './modular/assembly';
import { RAIL_LEVEL } from './track-style';

type Size = Pick<Vehicle, 'length' | 'brakeCab'> & { model?: string };
function topfHeight(t: Topf) {
  if (t.bare && t.stand !== 'cab') return 2.48;
  if (t.sheet !== '408') return 3.212;
  return t.bare ? 3.36 : 3.6;
}
export function kesselBounds(v: Size, angle: number) {
  const half = v.length / 2,
    width = v.brakeCab ? 1.5 : 1.39;
  const t = topfSpec(v.model);
  const corners = t
    ? [
        [half, 1.27, 1.04],
        [t.axleBase / 2, 0.82, 0],
        [half - 0.65, 1.38, 2.52],
        [half - 0.85, 1.5, 0.64],
        [half - 0.65, 1.07, topfHeight(t)],
      ]
    : [
        [half, 1.27, 1.04],
        [2.25, 0.82, 0],
        [half - 0.65, 1.24, 1.65],
        [half - 0.85, width, 0.64],
        [3.8, 1.04, 2.39],
        [3.8, 0.45, 3.35],
        [1.28, 1.07, 4.18],
        ...(v.brakeCab ? [[half - 0.55, 0.68, 3.4]] : []),
      ];
  return projectedBounds(corners, angle);
}
function projectedBounds(corners: number[][], angle: number) {
  const pts = corners.flatMap(([x, y, z]) => {
    const p = project(point(0, 0, z + RAIL_LEVEL));
    const offset = transform(point(p.x, p.y), point(), -angle);
    return [
      point(offset.x - x, offset.y - y),
      point(offset.x + x, offset.y + y),
    ];
  });
  return {
    rotation: angle,
    left: Math.min(...pts.map((p) => p.x)),
    right: Math.max(...pts.map((p) => p.x)),
    top: Math.min(...pts.map((p) => p.y)),
    bottom: Math.max(...pts.map((p) => p.y)),
  };
}

export const containsKessel: VehicleHit = (v, pose, p, padding) => {
  const local = transform(
    point(p.x - pose.x, p.y - pose.y),
    point(),
    -pose.angle,
  );
  const b = kesselBounds(v, pose.angle);
  return (
    local.x >= b.left - padding &&
    local.x <= b.right + padding &&
    local.y >= b.top - padding &&
    local.y <= b.bottom + padding
  );
};
