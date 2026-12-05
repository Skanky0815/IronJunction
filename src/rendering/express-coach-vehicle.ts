import { CORRIDOR_COACH_TEMPLATES } from '../shared/corridor-coach-templates';
import type { Vehicle } from '../shared/types';
import type { ExpressVariant } from './express-coach-spec';
export function expressVehicleVariant(v: Pick<Vehicle, 'model'>) {
  return (Object.keys(CORRIDOR_COACH_TEMPLATES) as ExpressVariant[]).find(
    (key) => {
      const spec = CORRIDOR_COACH_TEMPLATES[key];
      return v.model === `${spec.mark} · ${spec.name}`;
    },
  );
}
export const isExpressVehicle = (v: Pick<Vehicle, 'model' | 'kind'>) =>
  v.kind === 'coach' && expressVehicleVariant(v) !== undefined;
