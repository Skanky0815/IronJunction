import { FISCHWAGEN as G } from '../shared/fischwagen-geometry';
import type { GameState, Vehicle } from '../shared/types';
import { bogieTrackPose } from './cc-track-pose';
import { point, project, transform } from './modular/assembly';

export const isFischwagen = (v: Pick<Vehicle, 'model' | 'kind'>) =>
  v.kind === 'wagon' && v.model === G.model;
export const fischwagenTrackPose = (s: GameState, v: Vehicle) =>
  bogieTrackPose(s, v, G.axleBase / 2);

export function fischwagenBounds(angle: number) {
  const p = [-G.length / 2, G.length / 2].flatMap((x) =>
    [-1.6, 1.6].flatMap((y) =>
      [0, G.eaves + G.rise + 0.16].map((z) =>
        project(transform(point(x, y, z), point(), angle)),
      ),
    ),
  );
  return {
    left: Math.min(...p.map((p) => p.x)),
    right: Math.max(...p.map((p) => p.x)),
    top: Math.min(...p.map((p) => p.y)),
    bottom: Math.max(...p.map((p) => p.y)),
  };
}

export function containsFischwagen(
  _v: Vehicle,
  pose: { x: number; y: number; angle: number },
  p: { x: number; y: number },
  padding: number,
) {
  const b = fischwagenBounds(pose.angle);
  return (
    p.x >= pose.x + b.left - padding &&
    p.x <= pose.x + b.right + padding &&
    p.y >= pose.y + b.top - padding &&
    p.y <= pose.y + b.bottom + padding
  );
}
