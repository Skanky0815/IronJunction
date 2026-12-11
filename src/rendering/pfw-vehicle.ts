import { PFW_GEOMETRY } from '../shared/pfw-geometry';
import type { GameState, Vehicle } from '../shared/types';
import { bogieTrackPose } from './cc-track-pose';
import { point, project, transform } from './modular/assembly';
export const PFW_MODEL = PFW_GEOMETRY.model;
export const isPfwVehicle = (v: Pick<Vehicle, 'model' | 'kind'>) =>
  v.kind === 'wagon' && v.model === PFW_MODEL;
export function pfwTrackPose(s: GameState, v: Vehicle) {
  return bogieTrackPose(s, v, PFW_GEOMETRY.axleSpacing);
}
export function pfwBounds(length: number, angle: number) {
  const p = [-length / 2, length / 2].flatMap((x) =>
    [-1.56, 1.56].flatMap((y) =>
      [0, 4.4].map((z) => project(transform(point(x, y, z), point(), angle))),
    ),
  );
  return {
    left: Math.min(...p.map((p) => p.x)),
    right: Math.max(...p.map((p) => p.x)),
    top: Math.min(...p.map((p) => p.y)),
    bottom: Math.max(...p.map((p) => p.y)),
  };
}
export function containsPfw(
  v: Vehicle,
  pose: { x: number; y: number; angle: number },
  p: { x: number; y: number },
  padding: number,
) {
  const b = pfwBounds(v.length, pose.angle);
  return (
    p.x >= pose.x + b.left - padding &&
    p.x <= pose.x + b.right + padding &&
    p.y >= pose.y + b.top - padding &&
    p.y <= pose.y + b.bottom + padding
  );
}
