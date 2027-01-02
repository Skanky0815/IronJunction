import { incline, type Inclination } from '../vehicle-grade';
import { bogieTrackPose } from '../cc-track-pose';
import { ITV } from '../../shared/itv-geometry';
import type { GameState, Vehicle } from '../../shared/types';
import { RAIL_LEVEL } from '../track-style';
import type { Vec3 } from './steam-puffs';

type Pose = Inclination & { x: number; y: number; angle: number };
export function placed(pose: Pose, shift: number, p: Vec3, side = 1): Vec3 {
  const c = Math.cos(pose.angle),
    s = Math.sin(pose.angle),
    { x, z } = incline(pose, p.x + shift, p.z),
    y = p.y * side;
  return {
    x: pose.x + x * c - y * s,
    y: pose.y + x * s + y * c,
    z: z + RAIL_LEVEL,
  };
}
export function meyerSteam(s: GameState, v: Vehicle) {
  const pose = bogieTrackPose(s, v, ITV.pivot);
  return {
    axis: { x: Math.cos(pose.angle), y: Math.sin(pose.angle) },
    chimney: placed(pose, 0, ITV.chimney),
    valve: placed(pose, 0, ITV.valve),
    radius: ITV.radius,
    cylinders: [
      ...[-1, 1].map((side) =>
        placed(pose.front, -ITV.pivot, ITV.cylinder, side),
      ),
      ...[-1, 1].map((side) =>
        placed(
          pose.rear,
          ITV.pivot,
          { ...ITV.rearCylinder, x: -ITV.rearCylinder.x },
          side,
        ),
      ),
    ],
  };
}
