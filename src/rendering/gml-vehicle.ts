import { GML_GEOMETRY } from '../shared/gml-geometry';
import type { GameState, Vehicle } from '../shared/types';
import { gmlSpec } from './gml-spec';
import { bogieTrackPose } from './cc-track-pose';
import { point, project, transform } from './modular/assembly';
export const GML_MODEL = GML_GEOMETRY.model;
export const isGmlVehicle = (v: Pick<Vehicle, 'model' | 'kind'>) =>
  v.kind === 'wagon' &&
  (v.model === GML_MODEL || v.model === GML_GEOMETRY.cabModel);
export function gmlTrackPose(s: GameState, v: Vehicle) {
  const spec = gmlSpec(v.brakeCab),
    pose = bogieTrackPose(s, v, spec.axleBase / 2, -spec.shift);
  return {
    x: pose.x + Math.cos(pose.angle) * spec.shift,
    y: pose.y + Math.sin(pose.angle) * spec.shift,
    angle: pose.angle,
  };
}
export function gmlBounds(length: number, angle: number) {
  const p = [-length / 2, length / 2].flatMap((x) =>
    [-1.56, 1.56].flatMap((y) =>
      [0, 4.05].map((z) => project(transform(point(x, y, z), point(), angle))),
    ),
  );
  return {
    left: Math.min(...p.map((p) => p.x)),
    right: Math.max(...p.map((p) => p.x)),
    top: Math.min(...p.map((p) => p.y)),
    bottom: Math.max(...p.map((p) => p.y)),
  };
}
export function containsGml(
  v: Vehicle,
  pose: { x: number; y: number; angle: number },
  p: { x: number; y: number },
  padding: number,
) {
  const b = gmlBounds(v.length, pose.angle);
  return (
    p.x >= pose.x + b.left - padding &&
    p.x <= pose.x + b.right + padding &&
    p.y >= pose.y + b.top - padding &&
    p.y <= pose.y + b.bottom + padding
  );
}
