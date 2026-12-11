import { locoShuntingSteps } from './loco-shunting-steps';
import { t11Hatches } from './t11-hatches';
import { T11_REST } from './t11-motion';
import type { T11Motion } from './t11-motion';
import { point, placeAssembly, transform } from './modular/assembly';
import { t11Anchors } from './t11-anchors';
import { t11Frame } from './t11-frame';
import { t11RunningGear } from './t11-running-gear';
import { t11MotionGear } from './t11-motion-gear';
import { t11Boiler } from './t11-boiler';
import { t11Cab } from './t11-cab';
import { t11Tanks } from './t11-tanks';
import { t11Lamps } from './t11-lamps';
import { t11Details } from './t11-details';

export function t11Parts(chassis = false, motion: T11Motion = T11_REST) {
  return [
    { id: 't11', origin: point(), shapes: [], anchors: t11Anchors() },
    ...t11Frame(),
    ...locoShuntingSteps('Preußische T 11', 't11', false),
    ...t11RunningGear(motion.rotation),
    ...t11MotionGear(motion.rotation),
    ...(chassis
      ? []
      : [
          ...t11Boiler(),
          ...t11Cab(),
          ...t11Tanks(),
          ...t11Lamps(),
          ...t11Details(),
          ...t11Hatches(motion),
        ]),
  ];
}
export function placedT11Parts(
  angle = 0,
  chassis = false,
  motion: T11Motion = T11_REST,
) {
  return placeAssembly({ id: 't11', parts: t11Parts(chassis, motion) }, {}).map(
    (p) => ({
      ...p,
      position: transform(p.position, point(), angle),
      angle: p.angle + angle,
    }),
  );
}
