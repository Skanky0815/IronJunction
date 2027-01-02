import {
  regionalExpress as badExpress,
  regionalExpressKeys,
} from '../shared/bad-express';
import { threeAxle } from '../shared/three-axle-coaches';
import {
  sax122,
  sax959,
  sax961,
  sax24,
  sax1047,
  sax64,
  sax1808,
  sax09,
  sax10,
  sax250,
  sax503,
} from '../shared/sax-express';
import { bavarianCoaches } from '../shared/bay-express';
import { CORRIDOR_COACH_TEMPLATES } from '../shared/corridor-coach-templates';
import type { Vehicle } from '../shared/types';
import type { ExpressModel } from './express-coach-spec';
const threeKeys = Object.keys(threeAxle) as (keyof typeof threeAxle)[];
export function expressVehicleVariant(
  v: Pick<Vehicle, 'model'>,
): ExpressModel | undefined {
  const bad = regionalExpressKeys.find((k) => badExpress[k].model === v.model);
  if (bad) return bad;
  const regional = threeKeys.find((k) => threeAxle[k].model === v.model);
  if (regional) return regional;
  if (v.model === sax122.model) return 'sax122';
  if (v.model === sax961.model) return 'sax961';
  if (v.model === sax959.model) return 'sax959';
  if (v.model === sax24.model) return 'sax24';
  if (v.model === sax1047.model) return 'sax1047';
  if (v.model === sax64.model) return 'sax64';
  if (v.model === sax1808.model) return 'sax1808';
  if (v.model === sax250.model) return 'sax250';
  if (v.model === sax503.model) return 'sax503';
  if (v.model === sax10.model) return 'sax10';
  if (v.model === sax09.model) return 'sax09';
  if (v.model === bavarianCoaches.bay11.model) return 'bay11';
  if (v.model === bavarianCoaches.bay01.model) return 'bay01';
  if (v.model === bavarianCoaches.bay08.model) return 'bay08';
  return corridorVariant(v.model);
}
function corridorVariant(model: string) {
  return (
    Object.keys(
      CORRIDOR_COACH_TEMPLATES,
    ) as (keyof typeof CORRIDOR_COACH_TEMPLATES)[]
  ).find((key) => {
    const spec = CORRIDOR_COACH_TEMPLATES[key];
    return model === `${spec.mark} · ${spec.name}`;
  });
}
export const isExpressVehicle = (v: Pick<Vehicle, 'model' | 'kind'>) =>
  v.kind === 'coach' && expressVehicleVariant(v) !== undefined;
