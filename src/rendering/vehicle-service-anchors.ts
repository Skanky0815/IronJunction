import type { Point } from '../shared/types';
import { point, transform } from './modular/assembly';
import type { Vec3 } from './modular/assembly';
export type ServiceAnchor = {
  id: string;
  position: Vec3;
  evidence: 'provisional' | 'verified';
};
const WATER_ANCHORS: Readonly<Record<string, readonly ServiceAnchor[]>> = {
  'Preußische T 3': [
    {
      id: 'water-left',
      position: point(0.45, -0.6, 2.35),
      evidence: 'provisional',
    },
    {
      id: 'water-right',
      position: point(0.45, 0.6, 2.35),
      evidence: 'provisional',
    },
  ],
};
export function waterFillingAnchors(
  model: string,
  pose: Point & { angle: number },
) {
  return (WATER_ANCHORS[model] ?? []).map((anchor) => ({
    ...anchor,
    position: transform(anchor.position, point(pose.x, pose.y, 0), pose.angle),
  }));
}
export function nearestWaterAnchor(
  model: string,
  pose: Point & { angle: number },
  crane: Point,
) {
  return (
    waterFillingAnchors(model, pose).sort(
      (a, b) =>
        Math.hypot(a.position.x - crane.x, a.position.y - crane.y) -
        Math.hypot(b.position.x - crane.x, b.position.y - crane.y),
    )[0] ?? null
  );
}
