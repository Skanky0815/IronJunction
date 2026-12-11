import { locoShuntingSteps } from './loco-shunting-steps';
import { t3AttachmentAnchors } from './t3-attachment-anchors';
import { t3AirPump } from './t3-air-pump';
import { t3HatchParts } from './t3-hatches';
import { point, placeAssembly, transform } from './modular/assembly';
import { T3 } from './t3-spec';
import { t3Frame } from './t3-frame';
import { t3RunningGear } from './t3-running-gear';
import { t3MotionGear } from './t3-motion-gear';
import { t3Boiler } from './t3-boiler';
import { t3Cab } from './t3-cab';
import { t3Details } from './t3-details';

export function t3Parts(chassis = false) {
  return [
    {
      id: 't3',
      origin: point(T3.center),
      shapes: [],
      anchors: t3AttachmentAnchors(),
    },
    ...t3Frame(),
    ...locoShuntingSteps('Preußische T 3', 't3', false),
    ...t3RunningGear(),
    ...t3MotionGear(),
    ...(chassis
      ? []
      : [
          ...t3Boiler(),
          ...t3Cab(),
          ...t3Details(),
          ...t3HatchParts(),
          t3AirPump(),
        ]),
  ];
}
export function placedT3Parts(angle = 0, chassis = false) {
  return placeAssembly({ id: 't3', parts: t3Parts(chassis) }, {}).map((p) => ({
    ...p,
    position: transform(p.position, point(), angle),
    angle: p.angle + angle,
  }));
}
