import type { TrackGeometry } from '../shared/types';
import { sample } from '../simulation/geometry';
import { EXPRESS as E } from '../rendering/express-coach-spec';
export function expressReviewPoses(
  geometry: TrackGeometry,
  head: number,
  locomotiveLength: number,
) {
  return [1, -1, 1, -1].map((facing, i) => {
    const distance = head - locomotiveLength - E.length * (i + 0.5);
    const back = sample(geometry, distance - E.bogieCenter);
    const front = sample(geometry, distance + E.bogieCenter);
    const yaw = Math.atan2(front.y - back.y, front.x - back.x);
    return {
      x: (front.x + back.x) / 2,
      y: (front.y + back.y) / 2,
      angle: yaw + (facing < 0 ? Math.PI : 0),
      facing,
      bogies:
        facing > 0
          ? [back.angle - yaw, front.angle - yaw]
          : [front.angle - yaw, back.angle - yaw],
    };
  });
}
