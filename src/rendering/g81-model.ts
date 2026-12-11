import { locoShuntingSteps } from './loco-shunting-steps';
import { G81_ENGINE_CENTER, G81_TENDER_CENTER } from '../shared/g81-geometry';
import { optimizeG81Parts } from './g81-render-detail';
import { g81Anchors } from './g81-anchors';
export { g81Anchors } from './g81-anchors';
import { G81_REST } from './g81-motion';
import type { G81Motion } from './g81-motion';
import type { Part } from './modular/assembly';
import { point, placeAssembly, transform } from './modular/assembly';
import { g81Frame } from './g81-frame';
import { g81Boiler } from './g81-boiler';
import { g81Cab } from './g81-cab';
import { g81Tender } from './g81-tender';
import { g81Details } from './g81-details';
import { g81MotionGear } from './g81-motion-gear';

export const G81_CAB_REAR = -2.45;
export type G81Variant =
  'model' | 'side' | 'front' | 'rear' | 'engine' | 'tender' | 'chassis';
export function g81Parts(
  variant: G81Variant = 'model',
  motion: G81Motion = G81_REST,
) {
  const parts: Part[] = [
    { id: 'g81', origin: point(), shapes: [], anchors: g81Anchors(variant) },
    { id: 'g81:engine', parent: 'g81', origin: point(), shapes: [] },
    { id: 'g81:tender', parent: 'g81', origin: point(), shapes: [] },
    ...g81Frame(motion.rotation),
    ...locoShuntingSteps('Preußische G 8.1', 'g81', true),
    ...g81MotionGear(motion.rotation),
    ...(variant === 'chassis'
      ? []
      : [
          ...g81Boiler(motion.sand),
          ...g81Cab(G81_CAB_REAR, false),
          ...g81Tender(),
          ...g81Details(),
        ]),
  ];
  return optimizeG81Parts(parts).filter((p) =>
    variant === 'engine'
      ? p.parent !== 'g81:tender'
      : variant === 'tender'
        ? p.parent !== 'g81:engine'
        : true,
  );
}
export function placedG81Parts(angle = 0, variant: G81Variant = 'model') {
  return placeAssembly({ id: 'g81', parts: g81Parts(variant) }, {}).map(
    (p) => ({
      ...p,
      position: transform(
        point(
          p.position.x + g81DisplayOffset(variant),
          p.position.y,
          p.position.z,
        ),
        point(),
        angle,
      ),
      angle: p.angle + angle,
    }),
  );
}
export const g81DisplayOffset = (variant: G81Variant) =>
  variant === 'engine'
    ? -G81_ENGINE_CENTER
    : variant === 'tender'
      ? -G81_TENDER_CENTER
      : 0;
