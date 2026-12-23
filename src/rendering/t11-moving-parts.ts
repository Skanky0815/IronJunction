import { cityFinish } from './t9-wuerttemberg';
import { cityBase, type CityVariant } from './t11-layout';
import { cityHatches } from './t11-variants';
import { point, placeAssembly, transform } from './modular/assembly';
import { t11WheelParts } from './t11-running-gear';
import { t11MovingGear } from './t11-motion-gear';
import { t11Hatches } from './t11-hatches';
import type { T11Motion } from './t11-motion';

export const isT11MovingPart = (p: { id: string }) =>
  /:(spokes|counterweight)$/.test(p.id) ||
  /^t11:(coupling-rod|connecting-rod|heusinger-gear|hatch):/.test(p.id);
export function placedT11MovingParts(
  angle: number,
  motion: T11Motion,
  chassis: boolean,
  variant: CityVariant = 't11',
) {
  const key = cityBase(variant);
  const components = [
    ...t11WheelParts(motion.rotation, true, key),
    ...[-1, 1].flatMap((side) => t11MovingGear(side, motion.rotation, key)),
    ...(!chassis ? cityHatches(key, t11Hatches(motion)) : []),
  ];
  return cityFinish(
    placeAssembly(
      {
        id: 't11',
        parts: [{ id: 't11', origin: point(), shapes: [] }, ...components],
      },
      {},
    )
      .slice(1)
      .map((p) => ({
        ...p,
        position: transform(p.position, point(), angle),
        angle: p.angle + angle,
      })),
    variant,
  );
}
