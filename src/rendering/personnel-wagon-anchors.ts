import {
  isExpressVehicle,
  expressVehicleVariant,
} from './express-coach-vehicle';
import { placedExpressCoach } from './express-coach-model';
import { isCcVehicle, ccVehicleVariant } from './cc-vehicle';
import { placedCcParts } from './cc-model';
import { isPwPostVehicle } from './pwpost-vehicle';
import { placedPwPostParts } from './pwpost-model';
import { isPwVehicle } from './pw-vehicle';
import { placedPwParts } from './pw-model';
import { assemblyAnchor } from './modular/assembly';
import type { Vec3 } from './modular/assembly';
import type { Vehicle } from '../shared/types';
import { placedG10Parts } from './g10-model';
import { placedOmkParts } from './omk-model';
import { placedSmlParts } from './sml-model';
import { placedCoachParts } from './compartment-coach-model';
import { placedPw3Parts } from './pw3-model';
import { isG10Vehicle } from './g10-vehicle-layout';
import { isOmkVehicle } from './omk-vehicle-layout';
import { isSmlVehicle } from './sml-vehicle';
import { isPw3Vehicle } from './pw3-vehicle';
import {
  isCompartmentCoach,
  coachVehicleLivery,
} from './compartment-coach-vehicle';
const anchors = new Map<string, { front: Vec3 | null; rear: Vec3 | null }>();
export function wagonPersonnelAnchor(v: Vehicle, end: 1 | -1) {
  const key = `${v.model}/${v.length}/${v.brakeCab}`;
  let pair = anchors.get(key);
  if (!pair) {
    const parts = wagonPersonnelModel(v);
    if (!parts) return null;
    pair = {
      front: personnelAnchor(parts, v, 1),
      rear: personnelAnchor(parts, v, -1),
    };
    if (anchors.size >= 32) anchors.delete(anchors.keys().next().value!);
    anchors.set(key, pair);
  }
  const stand = end > 0 ? pair.front : pair.rear;
  return stand ? { ...stand } : null;
}
function personnelAnchor(
  parts: NonNullable<ReturnType<typeof wagonPersonnelModel>>,
  v: Vehicle,
  end: 1 | -1,
) {
  const name =
    isSmlVehicle(v) ||
    isPw3Vehicle(v) ||
    isPwVehicle(v) ||
    isPwPostVehicle(v) ||
    isExpressVehicle(v) ||
    isCcVehicle(v)
      ? `shunter:${end}`
      : end > 0
        ? 'shunterFrontRight'
        : 'shunterRearRight';
  return assemblyAnchor(parts, parts[0].id, name);
}
function wagonPersonnelModel(v: Vehicle) {
  if (isExpressVehicle(v)) return placedExpressCoach(expressVehicleVariant(v)!);
  if (isCcVehicle(v)) return placedCcParts(ccVehicleVariant(v));
  if (isG10Vehicle(v)) return placedG10Parts(v.brakeCab ? 'closed' : 'plain');
  if (isOmkVehicle(v)) return placedOmkParts(v.brakeCab ? 'cab' : 'platform');
  if (isSmlVehicle(v)) return placedSmlParts(v.brakeCab, 'empty');
  if (isPw3Vehicle(v)) return placedPw3Parts();
  if (isPwVehicle(v)) return placedPwParts();
  if (isPwPostVehicle(v)) return placedPwPostParts();
  if (isCompartmentCoach(v))
    return placedCoachParts(coachVehicleLivery(v), 0, v.length);
  return null;
}

export function hasWagonPersonnel(v: Vehicle) {
  return (
    isG10Vehicle(v) ||
    isOmkVehicle(v) ||
    isSmlVehicle(v) ||
    isPw3Vehicle(v) ||
    isPwVehicle(v) ||
    isPwPostVehicle(v) ||
    isCompartmentCoach(v) ||
    isExpressVehicle(v) ||
    isCcVehicle(v)
  );
}
