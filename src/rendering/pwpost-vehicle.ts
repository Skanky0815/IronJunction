import type { Vehicle } from '../shared/types';
import { wagonClass, wagonClasses } from '../simulation/wagon-classes';
export const isPwPostVehicle = (v: Pick<Vehicle, 'model' | 'kind'>) =>
  (v.kind === 'coach' || v.kind === 'wagon') &&
  wagonClass(v.model)?.key === 'pwpost';

const postModel = wagonClasses.find((c) => c.key === 'post')!.model;
export const isPostVehicle = (v: Pick<Vehicle, 'model' | 'kind'>) =>
  (v.kind === 'coach' || v.kind === 'wagon') && v.model === postModel;
export { pwPostBounds } from './pwpost-bounds';
export { containsPwPost } from './pwpost-bounds';
