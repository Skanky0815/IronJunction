import type { T3Region } from '../shared/t3-regional';
import { regionalPlates } from './t3-regional';
import { attachWorkshop, fixedBoilerPart } from './workshop-animation';
import { isT3MovingPart } from './t3-moving-parts';
import { gpuActive } from './gpu/gpu-routing';
import { addLocoPlates } from './loco-plate-lettering';
import type { Plaque } from './loco-plate-lettering';
import { attachT3Drive } from './t3-drive-animation';
import { T3 } from './t3-spec';
import { attachT3Hatches } from './t3-hatch-animation';
import { t3WheelPlanes } from './t3-wheel-planes';
import { Container } from './scene';
import type { MaterialPalette } from './coal-materials';
import { coachLayer } from './compartment-coach-paint';
import { placedT3Parts } from './t3-model';

export function createT3(
  materials: MaterialPalette,
  angle = 0,
  side = false,
  chassis = false,
  number = 'T 3 · 6101',
  region?: T3Region,
) {
  const object = new Container({ label: 'vehicle:t3:modular' }),
    parts = placedT3Parts(angle, chassis, region).filter(
      (p) => !p.id.startsWith('t3:hatch:'),
    );
  const gpu = gpuActive() && !side;
  const body = coachLayer(
    gpu ? parts.filter((p) => fixedBoilerPart(p) && !isT3MovingPart(p)) : parts,
    { ...materials, locomotivePaint: materials.iron },
    side,
    t3WheelPlanes(parts),
  );
  object.addChild(body);
  if (gpu) attachWorkshop(object, parts, materials);
  attachT3Drive(object, body, parts, materials, angle, side, undefined, region);
  if (!chassis) attachT3Hatches(object, materials, angle, side, region);
  const plates = region ? regionalPlates(region, number) : T3_PLAQUES;
  const placement = { angle, side, offset: T3.center };
  if (!chassis) addLocoPlates(object, plates, number, placement);
  return object;
}
export const T3_PLAQUES: Plaque[] = [
  ['front', 2.42, 0.69, 2.25],
  ['emblem', -2.211, 1.275, 1.981, 0.089],
  ['cab', -2.211, 1.275, 1.659, 0.086],
];
