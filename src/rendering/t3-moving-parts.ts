import type { T3Region } from '../shared/t3-regional';
import { regionalParts } from './t3-regional';
import { point, placeAssembly, transform } from './modular/assembly';
import { t3WheelMoving } from './t3-wheel';
import { t3MotionGear } from './t3-motion-gear';
import { T3 } from './t3-spec';

export const isT3MovingPart = (p: { id: string }) =>
  /:(spokes|counterweight)$/.test(p.id) ||
  /^t3:(coupling-rod|connecting-rod|allan-gear|heusinger-gear):/.test(p.id);
export function placedT3MovingParts(
  angle: number,
  rotation: number,
  region?: T3Region,
) {
  const components = [
    ...T3.axles.flatMap((_, axle) =>
      [-1, 1].flatMap((side) => t3WheelMoving(axle, side, rotation)),
    ),
    ...t3MotionGear(rotation, region).filter(isT3MovingPart),
  ];
  return placeAssembly(
    {
      id: 't3',
      parts: [
        { id: 't3', origin: point(T3.center), shapes: [] },
        ...regionalParts(components, region),
      ],
    },
    {},
  ).map((p) => ({
    ...p,
    position: transform(p.position, point(), angle),
    angle: p.angle + angle,
  }));
}
