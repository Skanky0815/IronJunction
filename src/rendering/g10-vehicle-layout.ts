import { wagonDepthY, WAGON_ART_DEPTH } from './wagon-depth-layout';
import type { Point, Vehicle } from '../shared/types';
import { point, project, transform } from './modular/assembly';

export const isG10Vehicle = (v: Pick<Vehicle, 'model' | 'kind'>) =>
  v.kind === 'wagon' && v.model === 'G · Gedeckter Verbandswagen';
export const g10Direction = (angle: number) =>
  (Math.round((angle * 180) / Math.PI) * Math.PI) / 180;
export function g10VehicleBounds(length: number, cab: boolean, angle: number) {
  const corners = [-length / 2, length / 2].flatMap((x) =>
    [-1.6, 1.6].flatMap((y) =>
      [0, cab ? 4.35 : 3.64].map((z) =>
        project(
          transform(
            point(x, wagonDepthY(y, WAGON_ART_DEPTH), z),
            point(),
            angle,
          ),
        ),
      ),
    ),
  );
  return {
    left: Math.min(...corners.map((p) => p.x)),
    right: Math.max(...corners.map((p) => p.x)),
    top: Math.min(...corners.map((p) => p.y)),
    bottom: Math.max(...corners.map((p) => p.y)),
  };
}
export function containsG10Vehicle(
  v: Vehicle,
  pose: Point & { angle: number },
  p: Point,
  padding: number,
) {
  const b = g10VehicleBounds(v.length, v.brakeCab, g10Direction(pose.angle));
  return (
    p.x >= pose.x + b.left - padding &&
    p.x <= pose.x + b.right + padding &&
    p.y >= pose.y + b.top - padding &&
    p.y <= pose.y + b.bottom + padding
  );
}
