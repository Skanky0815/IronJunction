import type { Vehicle, Point } from '../shared/types';
import { wagonClass } from '../simulation/wagon-classes';
import { point, transform, project } from './modular/assembly';
import { wagonDepthY, WAGON_ART_DEPTH } from './wagon-depth-layout';
import { PW } from './pw-spec';

export const isPwVehicle = (v: Pick<Vehicle, 'model' | 'kind'>) =>
  (v.kind === 'coach' || v.kind === 'wagon') &&
  ['pw', 'pwg'].includes(wagonClass(v.model)?.key ?? '');
export function pwBounds(angle: number) {
  const corners = [-PW.length / 2, PW.length / 2].flatMap((x) =>
    [-1.66, 1.66].flatMap((y) =>
      [0, 4.14].map((z) =>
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
export function containsPw(
  pose: Point & { angle: number },
  p: Point,
  padding: number,
) {
  const b = pwBounds(pose.angle);
  return (
    p.x >= pose.x + b.left - padding &&
    p.x <= pose.x + b.right + padding &&
    p.y >= pose.y + b.top - padding &&
    p.y <= pose.y + b.bottom + padding
  );
}

export function pwVehicleMark(v: Pick<Vehicle, 'model'>) {
  return wagonClass(v.model)?.key === 'pwg' ? 'Pwg' : 'Pw';
}
