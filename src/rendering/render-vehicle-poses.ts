import { topfSpec } from '../shared/topf';
import { topfTrackPose } from './topf-vehicle';
import { GT44 } from '../shared/gt44-geometry';
import { malletPose } from './gt44-track';
import { ITV } from '../shared/itv-geometry';
import { gangwayTrackPose } from './express-coach-track';
import { isBeerWagon, beerTrackPose } from './beer-wagon-vehicle';
import { isPostVehicle } from './pwpost-vehicle';
import { POST } from './post-model';
import { vehicleGrade } from './vehicle-grade';
import { isShortWagon, shortTrackPose } from './short-wagon';
import { isNm, nmTrackPose } from './nm-vehicle';
import { isKessel, kesselTrackPose } from './kessel-model';
import { poseCache } from './pose-cache';
import { isGmlVehicle, gmlTrackPose } from './gml-vehicle';
import { isIic13Vehicle, iic13TrackPose } from './iic13-vehicle';
import { isA8, a8TrackPose } from './a8-model';
import { isOt, otTrackPose } from './ot-model';
import { isFischwagen, fischwagenTrackPose } from './fischwagen-vehicle';
import { isPfwVehicle, pfwTrackPose } from './pfw-vehicle';
import { isSsmlVehicle, ssmlTrackPose } from './ssml-vehicle';
import { isPw4Vehicle } from './pw4-vehicle';

import { bogieTrackPose } from './cc-track-pose';
import { isExpressVehicle } from './express-coach-vehicle';
import type { GameState } from '../shared/types';
import { vehiclePoses } from '../simulation/track';
import { isCcVehicle } from './cc-vehicle';
import { ccTrackPose } from './cc-track-pose';

export function renderVehiclePoses(
  s: GameState,
): ReturnType<typeof computeVehiclePoses> {
  const cache = poseCache(s);
  if (!cache) return computeVehiclePoses(s);
  return (cache.vehicles ??= computeVehiclePoses(s));
}

function computeVehiclePoses(s: GameState) {
  return vehiclePoses(s).map((pose) => {
    const result = alignedPose(s, pose);
    return {
      ...result,
      ...vehicleGrade(s, result, s.vehicles[pose.id].length),
    };
  });
}
function alignedPose(s: GameState, p: ReturnType<typeof vehiclePoses>[number]) {
  if (p.offstage) return p;
  const v = s.vehicles[p.id];
  if (v.model === GT44.model) return { ...p, ...malletPose(s, v) };
  if (v.model === ITV.model)
    return { ...p, ...bogieTrackPose(s, v, ITV.pivot) };
  if (isPostVehicle(v))
    return { ...p, ...bogieTrackPose(s, v, POST.axleBase / 2) };
  if (isShortWagon(v)) return { ...p, ...shortTrackPose(s, v) };
  if (topfSpec(v.model)) return { ...p, ...topfTrackPose(s, v) };
  if (isKessel(v)) return { ...p, ...kesselTrackPose(s, v) };
  if (isNm(v)) return { ...p, ...nmTrackPose(s, v) };
  if (isA8(v)) return { ...p, ...a8TrackPose(s, v) };
  if (isOt(v)) return { ...p, ...otTrackPose(s, v) };
  if (isBeerWagon(v)) return { ...p, ...beerTrackPose(s, v) };
  if (isFischwagen(v)) return { ...p, ...fischwagenTrackPose(s, v) };
  return otherVehiclePose(s, p);
}

function otherVehiclePose(
  s: GameState,
  p: ReturnType<typeof vehiclePoses>[number],
) {
  return isGmlVehicle(s.vehicles[p.id])
    ? { ...p, ...gmlTrackPose(s, s.vehicles[p.id]) }
    : isIic13Vehicle(s.vehicles[p.id])
      ? { ...p, ...iic13TrackPose(s, s.vehicles[p.id]) }
      : isPfwVehicle(s.vehicles[p.id])
        ? { ...p, ...pfwTrackPose(s, s.vehicles[p.id]) }
        : isSsmlVehicle(s.vehicles[p.id])
          ? { ...p, ...ssmlTrackPose(s, s.vehicles[p.id]) }
          : isPw4Vehicle(s.vehicles[p.id]) || isExpressVehicle(s.vehicles[p.id])
            ? { ...p, ...gangwayTrackPose(s, s.vehicles[p.id]) }
            : isCcVehicle(s.vehicles[p.id])
              ? { ...p, ...ccTrackPose(s, s.vehicles[p.id]) }
              : p;
}
