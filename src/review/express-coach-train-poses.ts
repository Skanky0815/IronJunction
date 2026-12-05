import type { TrackGeometry } from '../shared/types';
import { sample } from '../simulation/geometry';
import type { ExpressVariant } from '../rendering/express-coach-spec';
import { EXPRESS as E } from '../rendering/express-coach-spec';
export const EXPRESS_REVIEW_COACHES: {
  variant: ExpressVariant;
  facing: number;
}[] = [
  { variant: 'bc4u', facing: 1 },
  { variant: 'ab4u', facing: -1 },
  { variant: 'bc4u', facing: -1 },
];
export function expressReviewPoses(
  geometry: TrackGeometry,
  head: number,
  leadingLength: number,
) {
  return EXPRESS_REVIEW_COACHES.map(({ facing }, i) => {
    const distance = head - leadingLength - E.length * (i + 0.5);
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
