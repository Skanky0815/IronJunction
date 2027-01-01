import { strasbourgParts } from './t9el-details';
import { schwerinParts } from './t4m-model';
import { dresdenIvParts } from './sivt-model';
import { berggeistParts } from './svt-model';
import { hartmannXiParts } from './xiht-model';
import { werraParts } from './t43-model';
import { halleParts } from './t42-model';
import { stadtbahnParts } from './t41-model';
import { magdeburgParts } from './t2-model';
import { brombergParts } from './t1-model';
import { omnibusParts } from './t0-model';
import { borsigBody } from './t20-model';
import { borsigGear } from './t20-frame';
import { erfurtBody, erfurtGear } from './t16-model';
import { hagansBody } from './t15-model';
import { hagansGear } from './t15-gear';
import { t141Body } from './t141-model';
import { t14Body } from './t14-model';
import { t10Body } from './t10-model';
import { t8Anchors } from './t8-coal';
import { t8Body } from './t8-model';
import { t7Body } from './t7-model';
import { cityLining } from './t11-lining';
import { isT13 } from '../shared/t13-layout';
import { placedUnion } from './t13-model';
import { cityFinish } from './t9-wuerttemberg';
import {
  cityLayouts,
  cityRunners,
  cityBase,
  type CityVariant,
  type CityKey,
} from './t11-layout';
import { cityAnchors, cityFrame, cityBody, cityHatches } from './t11-variants';
import { t11Hatches } from './t11-hatches';
import { T11_REST } from './t11-motion';
import type { T11Motion } from './t11-motion';
import { point, placeAssembly, transform, type Part } from './modular/assembly';
import { t11Anchors } from './t11-anchors';
import { t11Frame } from './t11-frame';
import { t11RunningGear } from './t11-running-gear';
import { t11MotionGear } from './t11-motion-gear';
import { t11Boiler } from './t11-boiler';
import { t11Cab } from './t11-cab';
import { t11Tanks } from './t11-tanks';
import { t11Lamps } from './t11-lamps';
import { t11Details } from './t11-details';

function modelAnchors(key: CityKey, drive: typeof cityLayouts.t16) {
  const anchors = cityAnchors(
    key,
    t11Anchors([...cityLayouts[key].axles, ...cityRunners(key)]),
  );
  if (key === 't16') {
    anchors['smoke:chimney'] = point(drive.chimney, 0, drive.height);
    anchors['motion:drive-axle'] = point(
      drive.axles[drive.driveIndex],
      0,
      drive.radius,
    );
  }
  return key === 't8' ? t8Anchors(anchors) : anchors;
}
export function t11Parts(
  chassis = false,
  motion: T11Motion = T11_REST,
  key: CityKey = 't11',
) {
  if (key === 'sivt') return dresdenIvParts(motion, chassis);
  if (key === 'svt') return berggeistParts(motion, chassis);
  if (key === 'xiht') return hartmannXiParts(motion, chassis);
  if (key === 't43') return werraParts(motion, chassis);
  if (key === 't42') return halleParts(motion, chassis);
  if (key === 't41') return stadtbahnParts(motion, chassis);
  if (key === 't2') return magdeburgParts(motion, chassis);
  if (key === 't1') return brombergParts(motion, chassis);
  if (key === 't0') return omnibusParts(motion.rotation, chassis, motion);
  return standardParts(key, motion, chassis);
}
function standardParts(
  key: CityKey,
  motion: T11Motion,
  chassis: boolean,
  drive = cityLayouts.t16,
) {
  const anchors = modelAnchors(key, drive);
  return [
    { id: 't11', origin: point(), shapes: [], anchors },
    ...cityFrame(key, t11Frame(key)),
    ...(key === 't20'
      ? borsigGear(motion.rotation, false)
      : key === 't16'
        ? erfurtGear(motion.rotation, false, drive)
        : key === 't15'
          ? hagansGear(motion)
          : [
              ...t11RunningGear(motion.rotation, key),
              ...t11MotionGear(motion.rotation, key),
            ]),
    ...(chassis
      ? []
      : [
          ...upperBody(key, drive === cityLayouts.t16el),
          ...cityHatches(key, t11Hatches(motion, key)),
        ]),
  ] satisfies Part[];
}
export function placedT11Parts(
  angle = 0,
  chassis = false,
  motion: T11Motion = T11_REST,
  variant: CityVariant = 't11',
) {
  if (isT13(variant)) return placedUnion(variant, angle, motion, chassis);
  const key = cityBase(variant);
  const parts =
    variant === 't4m'
      ? schwerinParts(motion, chassis)
      : variant === 't16el'
        ? standardParts('t16', motion, chassis, cityLayouts.t16el)
        : t11Parts(chassis, motion, key);
  return cityFinish(
    placeAssembly(
      { id: 't11', parts: variant === 't9el' ? strasbourgParts(parts) : parts },
      {},
    ).map((p) => ({
      ...p,
      position: transform(p.position, point(), angle),
      angle: p.angle + angle,
    })),
    variant,
  );
}

function upperBody(key: CityKey, el: boolean) {
  if (key === 't20') return borsigBody();
  if (key === 't16') return erfurtBody(el);
  if (key === 't15') return hagansBody();
  if (key === 't141') return t141Body();
  if (key === 't14') return t14Body();
  if (key === 't10') return t10Body();
  if (key === 't8') return t8Body();
  if (key === 't7') return t7Body();
  return cityBody(key, [
    ...(key === 't51' || key === 't52' ? [] : t11Boiler()),
    ...t11Cab(key === 't91' || key === 't92' ? 0.165 : undefined),
    ...t11Tanks(),
    ...t11Lamps(),
    ...(key === 't51' || key === 't52' ? [] : t11Details(key)),
    ...cityLining(key),
  ]);
}
