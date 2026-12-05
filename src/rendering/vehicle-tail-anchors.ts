import {
  isExpressVehicle,
  expressVehicleVariant,
} from './express-coach-vehicle';
import { placedExpressCoach } from './express-coach-model';
import { isPwPostVehicle } from './pwpost-vehicle';
import { placedPwPostParts } from './pwpost-model';
import { isCcVehicle, ccVehicleVariant } from './cc-vehicle';
import { placedCcParts } from './cc-model';
import { isPwVehicle } from './pw-vehicle';
import { placedPwParts } from './pw-model';
import { smlAnchors } from './sml-anchors';
import { isSmlVehicle } from './sml-vehicle';
import { placedSmlParts } from './sml-model';
import type { Vehicle } from '../shared/types';
import { point, assemblyAnchor } from './modular/assembly';
import type { Vec3, PlacedPart } from './modular/assembly';
import { placedG10Parts } from './g10-model';
import { placedOmkParts } from './omk-model';
import { placedCoachParts } from './compartment-coach-model';
import { placedPw3Parts } from './pw3-model';
import { isG10Vehicle } from './g10-vehicle-layout';
import { isOmkVehicle } from './omk-vehicle-layout';
import {
  isCompartmentCoach,
  coachVehicleLivery,
} from './compartment-coach-vehicle';
import { isPw3Vehicle } from './pw3-vehicle';

export type VehicleTailAnchors = {
  upper: Vec3[];
  disc: Vec3;
  evidence: 'model' | 'provisional';
};
const STEM_BEHIND_PLATE = 0.12;
const STEM_TOP = 0.06;
const stemHook = (buffer: Vec3, end: 1 | -1) =>
  point(buffer.x - end * STEM_BEHIND_PLATE, buffer.y, buffer.z + STEM_TOP);
const cache = new Map<string, VehicleTailAnchors>();

export function vehicleTailAnchors(
  v: Vehicle,
  end: 1 | -1,
): VehicleTailAnchors {
  const key = `${v.model}/${v.length}/${v.brakeCab}/${end}`;
  let anchors = cache.get(key);
  if (!anchors) {
    anchors = isSmlVehicle(v)
      ? smlTailAnchors(v, end)
      : (modelAnchors(v, end) ?? provisionalAnchors(v, end));
    cache.set(key, anchors);
  }
  return anchors;
}

export function vehicleTailModelParts(v: Vehicle): PlacedPart[] | null {
  if (isExpressVehicle(v)) return placedExpressCoach(expressVehicleVariant(v)!);
  if (isCcVehicle(v)) return placedCcParts(ccVehicleVariant(v));
  if (isSmlVehicle(v)) return placedSmlParts(v.brakeCab, 'empty');
  if (isG10Vehicle(v)) return placedG10Parts(v.brakeCab ? 'closed' : 'plain');
  if (isOmkVehicle(v)) return placedOmkParts(v.brakeCab ? 'cab' : 'platform');
  if (isPwPostVehicle(v)) return placedPwPostParts();
  if (isPwVehicle(v)) return placedPwParts();
  if (isPw3Vehicle(v)) return placedPw3Parts();
  if (isCompartmentCoach(v))
    return placedCoachParts(coachVehicleLivery(v), 0, v.length);
  return null;
}

function modelAnchors(v: Vehicle, end: 1 | -1): VehicleTailAnchors | null {
  const parts = vehicleTailModelParts(v);
  if (!parts) return null;
  const root = parts[0].id;
  const oldNames = isG10Vehicle(v) || isOmkVehicle(v);
  const prefix = end === 1 ? 'Front' : 'Rear';
  const upper = [-1, 1].map((side) =>
    assemblyAnchor(
      parts,
      root,
      oldNames
        ? `tail${prefix}${side < 0 ? 'Left' : 'Right'}`
        : `tail:${end}:${side}`,
    )!,
  );
  const buffer = assemblyAnchor(
    parts,
    root,
    oldNames
      ? `buffer${prefix}${end < 0 ? 'Right' : 'Left'}`
      : `buffer:${end}:${-end}`,
  )!;
  return {
    upper,
    disc: stemHook(buffer, end),
    evidence: 'model',
  };
}

function provisionalAnchors(v: Vehicle, end: 1 | -1): VehicleTailAnchors {
  return {
    upper: [-1, 1].map((side) =>
      point(
        end * (v.length / 2 - 0.65),
        side * 1.05,
        v.kind === 'wagon' ? 2.45 : 3.4,
      ),
    ),
    disc: point(
      end * (v.length / 2 - STEM_BEHIND_PLATE),
      -end * 0.875,
      1.04 + STEM_TOP,
    ),
    evidence: 'provisional',
  };
}

function smlTailAnchors(v: Vehicle, end: 1 | -1): VehicleTailAnchors {
  const anchors = smlAnchors(v.brakeCab);
  const buffer = anchors[`buffer:${end}:${-end}`];
  return {
    upper: [-1, 1].map((side) => anchors[`tail:${end}:${side}`]),
    disc: stemHook(buffer, end),
    evidence: 'model',
  };
}
