import type { Vehicle } from '../shared/types';
import type { CcVariant } from './cc-spec';
export const ABC4_MODEL = 'ABC4 · Vierachsiger Abteilwagen I./II./III. Klasse';
export const AB4_MODEL = 'AB4 · Vierachsiger Abteilwagen I./II. Klasse';
export const CC_MODEL = 'CC · Vierachsiger Abteilwagen III. Klasse';
export function isCcVehicle(v: Pick<Vehicle, 'kind' | 'model'>) {
  return (
    v.kind === 'coach' && [CC_MODEL, ABC4_MODEL, AB4_MODEL].includes(v.model)
  );
}
export function ccVehicleVariant(v: Pick<Vehicle, 'model'>): CcVariant {
  return v.model === AB4_MODEL ? 'ab4' : v.model === ABC4_MODEL ? 'abcc' : 'cc';
}
