import { isOt, otTrackPose } from './ot-model';
import { topfSpec } from '../shared/topf';
import { topfTrackPose } from './topf-vehicle';
import { isA8, a8TrackPose } from './a8-model';
import { BAY243 } from '../shared/bay243';
import { bogieTrackPose } from './cc-track-pose';
import { isBeerWagon, beerTrackPose } from './beer-wagon-vehicle';
import { isFischwagen, fischwagenTrackPose } from './fischwagen-vehicle';
import { isShortWagon, shortTrackPose } from './short-wagon';
import { isNm, nmTrackPose } from './nm-vehicle';
import { isKessel, kesselTrackPose } from './kessel-model';
import { isGmlVehicle, gmlTrackPose } from './gml-vehicle';
import { isIic13Vehicle, iic13TrackPose } from './iic13-vehicle';
import { isPfwVehicle, pfwTrackPose } from './pfw-vehicle';
import { isSsmlVehicle, ssmlTrackPose } from './ssml-vehicle';
import { isFlatWagonVehicle } from './flat-wagon-vehicle';
import { flatWagonTrackPose } from './flat-wagon-track-pose';
import { isHrmzVehicle } from './hrmz-vehicle';
import { hrmzEndPose } from './hrmz-track-pair';
import type { GameState, Vehicle } from '../shared/types';
import { brakeCabMount, openBrakemanMount } from './brake-cab-interior';
import { mountedBrakeman } from './brake-cab-personnel';
import { vehicleEntry } from './vehicle-catalog';
import type { PlacedPart } from './modular/assembly';

const crews = new Map<string, PlacedPart[]>();

export function vehicleBrakemanParts(v: Vehicle, toward: 1 | -1) {
  const key = `${v.model}/${v.length}/${v.brakeCab}/${toward}`;
  let parts = crews.get(key);
  if (!parts) {
    const model = vehicleEntry(v)?.parts?.(v) ?? [];
    const cabin = brakeCabMount(model);
    const mount = cabin ?? openBrakemanMount(model);
    const angle = model.find((part) => !part.parent)?.angle ?? 0;
    parts = mount
      ? mountedBrakeman(
          mount,
          toward,
          angle,
          !cabin ||
            model.some(
              (p) =>
                p.id.endsWith(':brake-shelter-interior') ||
                p.id === 'short:brake-platform' ||
                p.id === 'local:hand-brake',
            ),
        )
      : [];
    if (crews.size >= 64) crews.delete(crews.keys().next().value!);
    crews.set(key, parts);
  }
  return parts;
}

export function vehicleBrakemanPose(
  s: GameState,
  v: Vehicle,
  pose: { x: number; y: number; angle: number },
) {
  if (v.model === BAY243.model)
    return bogieTrackPose(s, v, BAY243.axleBase / 2);
  if (isOt(v)) return otTrackPose(s, v);
  if (isA8(v)) return a8TrackPose(s, v);
  if (isBeerWagon(v)) return beerTrackPose(s, v);
  if (isFischwagen(v)) return fischwagenTrackPose(s, v);
  if (isNm(v)) return nmTrackPose(s, v);
  if (isShortWagon(v)) return shortTrackPose(s, v);
  if (topfSpec(v.model)) return topfTrackPose(s, v);
  if (isKessel(v)) return kesselTrackPose(s, v);
  if (isGmlVehicle(v)) return gmlTrackPose(s, v);
  if (isIic13Vehicle(v)) return iic13TrackPose(s, v);
  if (isPfwVehicle(v)) return pfwTrackPose(s, v);
  if (isSsmlVehicle(v)) return ssmlTrackPose(s, v);
  if (isFlatWagonVehicle(v)) return flatWagonTrackPose(s, v);
  return isHrmzVehicle(v) ? hrmzEndPose(s, v, -1) : pose;
}
