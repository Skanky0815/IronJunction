import { schwerinParts } from './t4m-model';
import { dresdenIvMoving } from './sivt-model';
import { berggeistMoving } from './svt-model';
import { hartmannXiMoving } from './xiht-model';
import { werraMoving } from './t43-model';
import { halleMoving } from './t42-model';
import { stadtbahnMoving } from './t41-model';
import { magdeburgMoving } from './t2-model';
import { brombergMoving } from './t1-model';
import { omnibusHatches } from './t0-sand';
import { omnibusGear } from './t0-model';
import { borsigGear } from './t20-frame';
import { erfurtGear } from './t16-model';
import { hagansGear } from './t15-gear';
import { isT13 } from '../shared/t13-layout';
import { placedUnion } from './t13-model';
import { cityFinish } from './t9-wuerttemberg';
import { cityBase, cityLayouts, type CityVariant } from './t11-layout';
import { cityHatches } from './t11-variants';
import { point, placeAssembly, transform } from './modular/assembly';
import { t11WheelParts } from './t11-running-gear';
import { t11MovingGear } from './t11-motion-gear';
import { t11Hatches } from './t11-hatches';
import type { T11Motion } from './t11-motion';

export const isT11MovingPart = (p: { id: string }) =>
  /^t11:(erfurt|borsig|hartmannXi):(cranks|coupling-rods|connecting-rod|valve):/.test(
    p.id,
  ) ||
  p.id.startsWith('t11:hagans:') ||
  /:(spokes|counterweight)$/.test(p.id) ||
  /^t1[13]:(coupling-rod|connecting-rod|allan-gear|heusinger-gear|hatch):/.test(
    p.id,
  );
export function placedT11MovingParts(
  angle: number,
  motion: T11Motion,
  chassis: boolean,
  variant: CityVariant = 't11',
) {
  if (isT13(variant))
    return placedUnion(variant, angle, motion, chassis, true).slice(1);
  const components = cityComponents(variant, motion, chassis);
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

function cityComponents(
  variant: CityVariant,
  motion: T11Motion,
  chassis: boolean,
) {
  if (variant === 't4m') return schwerinParts(motion, chassis, true);
  const key = cityBase(variant);
  if (key === 'sivt') return dresdenIvMoving(motion, chassis);
  if (key === 'svt') return berggeistMoving(motion, chassis);
  if (key === 'xiht') return hartmannXiMoving(motion, chassis);
  if (key === 't43') return werraMoving(motion, chassis);
  if (key === 't42') return halleMoving(motion, chassis);
  if (key === 't41') return stadtbahnMoving(motion, chassis);
  if (key === 't2') return magdeburgMoving(motion, chassis);
  if (key === 't1') return brombergMoving(motion, chassis);
  if (key === 't0')
    return [
      ...omnibusGear(motion.rotation, true),
      ...(chassis ? [] : omnibusHatches(motion)),
    ];
  return standardMotion(
    key,
    motion,
    chassis,
    variant === 't16el' ? cityLayouts.t16el : cityLayouts.t16,
  );
}
function standardMotion(
  key: ReturnType<typeof cityBase>,
  motion: T11Motion,
  chassis: boolean,
  drive: typeof cityLayouts.t16,
) {
  if (key === 't20')
    return [
      ...borsigGear(motion.rotation, true),
      ...(!chassis ? cityHatches(key, t11Hatches(motion, key)) : []),
    ];
  return [
    ...(key === 't16'
      ? erfurtGear(motion.rotation, true, drive)
      : key === 't15'
        ? hagansGear(motion)
        : [
            ...t11WheelParts(motion.rotation, true, key),
            ...[-1, 1].flatMap((side) =>
              t11MovingGear(side, motion.rotation, key),
            ),
          ]),
    ...(!chassis ? cityHatches(key, t11Hatches(motion, key)) : []),
  ];
}
