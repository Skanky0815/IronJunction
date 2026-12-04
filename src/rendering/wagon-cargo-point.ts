import type { Vehicle } from '../shared/types';
import {
  VEHICLE_ART_LAYOUTS,
  artPlacement,
  uprightArtworkTransform,
} from './vehicle-art-layout';
import { point, transform } from './modular/assembly';

export function wagonCargoPoint(
  v: Vehicle,
  pose: { x: number; y: number; angle: number },
) {
  const layout = VEHICLE_ART_LAYOUTS.open,
    inside = layout.interior!;
  const p = artPlacement(layout, v.length),
    t = uprightArtworkTransform(pose.angle);
  const center = p.toLocal({
    x: inside.x + inside.width / 2,
    y: inside.y + inside.height / 2,
  });
  return transform(
    point(center.x * t.scaleX, center.y + p.visualOffsetY),
    point(pose.x, pose.y),
    t.rotation,
  );
}
