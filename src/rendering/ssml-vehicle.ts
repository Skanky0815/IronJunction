import { industrialKind } from './industrial-load';
import { isSsmlModel } from '../shared/ssml-geometry';
import type { Vehicle, GameState } from '../shared/types';
import { SSML } from './ssml-spec';
import { bogieTrackPose } from './cc-track-pose';
import { point, project, transform } from './modular/assembly';
import type { SsmlLoad } from './ssml-spec';
import { cargoSpec } from '../simulation/wagon-classes';
export const isSsmlVehicle = (v: Pick<Vehicle, 'model' | 'kind'>) =>
  v.kind === 'wagon' && isSsmlModel(v.model);
export function ssmlLoad(v: Pick<Vehicle, 'load' | 'cargo'>): SsmlLoad {
  if (v.load <= 0) return 'empty';
  const kind = industrialKind(v.cargo);
  if (kind) return kind;

  if (!/schnittholz|bretter/i.test(v.cargo)) return 'empty';
  const capacity = cargoSpec(SSML.model, 'Schnittholz')!.amount;
  return v.load < capacity * 0.75 ? 'boards-low' : 'boards';
}
export const ssmlTrackPose = (s: GameState, v: Vehicle) =>
  bogieTrackPose(s, v, SSML.pivot);
export function ssmlBounds(angle: number) {
  const corners = [-SSML.length / 2, SSML.length / 2].flatMap((x) =>
    [-1.56, 1.56].flatMap((y) =>
      [0, 3.1].map((z) => project(transform(point(x, y, z), point(), angle))),
    ),
  );
  return {
    left: Math.min(...corners.map((p) => p.x)),
    right: Math.max(...corners.map((p) => p.x)),
    top: Math.min(...corners.map((p) => p.y)),
    bottom: Math.max(...corners.map((p) => p.y)),
  };
}
export function containsSsml(
  _v: Vehicle,
  pose: { x: number; y: number; angle: number },
  p: { x: number; y: number },
  padding: number,
) {
  const b = ssmlBounds(pose.angle);
  return (
    p.x >= pose.x + b.left - padding &&
    p.x <= pose.x + b.right + padding &&
    p.y >= pose.y + b.top - padding &&
    p.y <= pose.y + b.bottom + padding
  );
}
