import { poseCache } from './pose-cache';
import { isGmlVehicle, gmlTrackPose } from './gml-vehicle';
import { isIic13Vehicle, iic13TrackPose } from './iic13-vehicle';
import { isFischwagen, fischwagenTrackPose } from './fischwagen-vehicle';
import { isPfwVehicle, pfwTrackPose } from './pfw-vehicle';
import { isSsmlVehicle, ssmlTrackPose } from './ssml-vehicle';
import { isPw4Vehicle } from './pw4-vehicle';
import { PW4 } from './pw4-spec';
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
  return vehiclePoses(s).map((p) =>
    !p.offstage && isFischwagen(s.vehicles[p.id])
      ? { ...p, ...fischwagenTrackPose(s, s.vehicles[p.id]) }
      : otherVehiclePose(s, p),
  );
}

function otherVehiclePose(
  s: GameState,
  p: ReturnType<typeof vehiclePoses>[number],
) {
  return !p.offstage && isGmlVehicle(s.vehicles[p.id])
    ? { ...p, ...gmlTrackPose(s, s.vehicles[p.id]) }
    : !p.offstage && isIic13Vehicle(s.vehicles[p.id])
      ? { ...p, ...iic13TrackPose(s, s.vehicles[p.id]) }
      : !p.offstage && isPfwVehicle(s.vehicles[p.id])
        ? { ...p, ...pfwTrackPose(s, s.vehicles[p.id]) }
        : !p.offstage && isSsmlVehicle(s.vehicles[p.id])
          ? { ...p, ...ssmlTrackPose(s, s.vehicles[p.id]) }
          : !p.offstage && isPw4Vehicle(s.vehicles[p.id])
            ? { ...p, ...bogieTrackPose(s, s.vehicles[p.id], PW4.bogie) }
            : (isCcVehicle(s.vehicles[p.id]) ||
                  isExpressVehicle(s.vehicles[p.id])) &&
                !p.offstage
              ? {
                  ...p,
                  ...(isExpressVehicle(s.vehicles[p.id])
                    ? bogieTrackPose(s, s.vehicles[p.id], 6.5)
                    : ccTrackPose(s, s.vehicles[p.id])),
                }
              : p;
}
