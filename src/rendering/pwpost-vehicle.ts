import type { Vehicle } from '../shared/types';
import { wagonClass } from '../simulation/wagon-classes';
export const isPwPostVehicle = (v: Pick<Vehicle, 'model' | 'kind'>) =>
  (v.kind === 'coach' || v.kind === 'wagon') &&
  wagonClass(v.model)?.key === 'pwpost';

export { pwPostBounds } from './pwpost-bounds';
export { containsPwPost } from './pwpost-bounds';
