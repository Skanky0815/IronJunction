import type { Vehicle } from '../shared/types';
import { hrmzUnitParts, hrmzUnitAnchors, hrmzUnitOffset } from './hrmz-unit';
export const HRMZ_MODEL = 'HH · Langholzwagen (Drehschemelpaar)';
export const isHrmzVehicle = (v: Pick<Vehicle, 'model' | 'kind'>) =>
  v.kind === 'wagon' &&
  (v.model === HRMZ_MODEL ||
    v.model === 'HH · Langholzwagen (Drehschemelpaar mit Bremserhaus)');
export const hrmzCenterOffset = (v: Pick<Vehicle, 'brakeCab'>) =>
  hrmzUnitOffset(v.brakeCab);
export const hrmzVehicleParts = (v: Vehicle) =>
  hrmzUnitParts(v.brakeCab, false);
export const hrmzVehicleAnchors = (v: Vehicle) => hrmzUnitAnchors(v.brakeCab);
