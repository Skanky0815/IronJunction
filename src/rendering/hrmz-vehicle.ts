import { isBay339 } from '../shared/bay339';
import type { Vehicle } from '../shared/types';
import { hrmzUnitParts, hrmzUnitAnchors, hrmzUnitOffset } from './hrmz-unit';
export const HRMZ_MODEL = 'HH · Langholzwagen (Drehschemelpaar)';
export const isHrmzVehicle = (v: Pick<Vehicle, 'model' | 'kind'>) =>
  v.kind === 'wagon' &&
  (v.model === HRMZ_MODEL ||
    isBay339(v.model) ||
    v.model === 'HH · Langholzwagen (Drehschemelpaar mit Bremserhaus)');
export const hrmzCenterOffset = (v: Pick<Vehicle, 'brakeCab' | 'model'>) =>
  hrmzUnitOffset(v.brakeCab, isBay339(v.model));
export const hrmzVehicleParts = (v: Vehicle) =>
  hrmzUnitParts(v.brakeCab, false, isBay339(v.model));
export const hrmzVehicleAnchors = (v: Vehicle) =>
  hrmzUnitAnchors(v.brakeCab, isBay339(v.model));
