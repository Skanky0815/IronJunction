import type { Vehicle } from '../shared/types';
import { omkRoot } from './omk-model';
import { point, transform } from './modular/assembly';

export function wagonCargoPoint(
  v: Vehicle,
  pose: { x: number; y: number; angle: number },
) {
  const root = omkRoot(),
    local = root.anchors!.cargo;
  const angle = pose.angle + (v.facing < 0 ? Math.PI : 0);
  return transform(
    point(local.x + root.origin.x, local.y, local.z),
    point(pose.x, pose.y),
    angle,
  );
}
