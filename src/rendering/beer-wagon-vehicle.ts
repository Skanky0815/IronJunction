import { BEER_MODEL, FELD_MODEL, beerDimensions } from '../shared/beer-wagon';
import type { GameState, Vehicle } from '../shared/types';
import { bogieTrackPose } from './cc-track-pose';
import { point, project, transform } from './modular/assembly';
import { RAIL_LEVEL } from './track-style';
import type { VehicleHit } from './vehicle-catalog';

export const isBeerWagon = (v: Pick<Vehicle, 'kind' | 'model'>) =>
  v.kind === 'wagon' && (v.model === BEER_MODEL || v.model === FELD_MODEL);
export const beerTrackPose = (s: GameState, v: Vehicle) =>
  bogieTrackPose(s, v, beerDimensions(v.brakeCab).base / 2);

export function beerBounds(v: Vehicle, angle: number) {
  const { end, base, center, half } = beerDimensions(v.brakeCab);
  const corners = [
    [-v.length / 2, v.length / 2, 1.065, 1.04],
    [-base / 2, base / 2, 0.82, 0],
    [-end, end, 1.55, 1.2],
    [center - half, center + half, 1.47, 3.51],
    [center - half, center + half, 0.83, 4.16],
    ...(v.brakeCab ? [[end - 1.17, end + 0.09, 0.79, 4.35]] : []),
  ];
  const points = corners.flatMap(([low, high, y, z]) => {
    const p = project(point(0, 0, z + RAIL_LEVEL));
    const o = transform(point(p.x, p.y), point(), -angle);
    return [point(o.x + low, o.y - y), point(o.x + high, o.y + y)];
  });
  return {
    rotation: angle,
    left: Math.min(...points.map((p) => p.x)),
    right: Math.max(...points.map((p) => p.x)),
    top: Math.min(...points.map((p) => p.y)),
    bottom: Math.max(...points.map((p) => p.y)),
  };
}
export const containsBeer: VehicleHit = (v, pose, p, padding) => {
  const q = transform(point(p.x - pose.x, p.y - pose.y), point(), -pose.angle);
  const b = beerBounds(v, pose.angle);
  return (
    q.x >= b.left - padding &&
    q.x <= b.right + padding &&
    q.y >= b.top - padding &&
    q.y <= b.bottom + padding
  );
};
