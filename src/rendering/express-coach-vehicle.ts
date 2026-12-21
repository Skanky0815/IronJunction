import { bavarianCoaches } from '../shared/bay-express';
import { CORRIDOR_COACH_TEMPLATES } from '../shared/corridor-coach-templates';
import type { Vehicle } from '../shared/types';
import type { ExpressModel, ExpressVariant } from './express-coach-spec';
export function expressVehicleVariant(
  v: Pick<Vehicle, 'model'>,
): ExpressModel | undefined {
  if (v.model === bavarianCoaches.bay11.model) return 'bay11';
  if (v.model === bavarianCoaches.bay01.model) return 'bay01';
  if (v.model === bavarianCoaches.bay08.model) return 'bay08';
  return (Object.keys(CORRIDOR_COACH_TEMPLATES) as ExpressVariant[]).find(
    (key) => {
      const spec = CORRIDOR_COACH_TEMPLATES[key];
      return v.model === `${spec.mark} · ${spec.name}`;
    },
  );
}
export const isExpressVehicle = (v: Pick<Vehicle, 'model' | 'kind'>) =>
  v.kind === 'coach' && expressVehicleVariant(v) !== undefined;
