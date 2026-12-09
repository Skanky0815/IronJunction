import { IIC13_GEOMETRY } from '../shared/iic13-geometry';
import type { GameState, Vehicle } from '../shared/types';
import { IIC13_SHIFT } from './iic13-spec';
import { bogieTrackPose } from './cc-track-pose';
import { point, project, transform } from './modular/assembly';
export const IIC13_MODEL = IIC13_GEOMETRY.model;
export const isIic13Vehicle = (v: Pick<Vehicle, 'model' | 'kind'>) =>
  v.kind === 'wagon' && v.model === IIC13_MODEL;
export function iic13TrackPose(s: GameState, v: Vehicle) {
  const pose = bogieTrackPose(s, v, IIC13_GEOMETRY.axleSpacing, -IIC13_SHIFT);
  return {
    x: pose.x + Math.cos(pose.angle) * IIC13_SHIFT,
    y: pose.y + Math.sin(pose.angle) * IIC13_SHIFT,
    angle: pose.angle,
  };
}
export function iic13Bounds(length: number, angle: number) {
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
export function containsIic13(
  v: Vehicle,
  pose: { x: number; y: number; angle: number },
  p: { x: number; y: number },
  padding: number,
) {
  const b = iic13Bounds(v.length, pose.angle);
  return (
    p.x >= pose.x + b.left - padding &&
    p.x <= pose.x + b.right + padding &&
    p.y >= pose.y + b.top - padding &&
    p.y <= pose.y + b.bottom + padding
  );
}
