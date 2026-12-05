import { bogieTrackPose } from './cc-track-pose';
import { isExpressVehicle } from './express-coach-vehicle';
import type { GameState } from '../shared/types';
import { vehiclePoses } from '../simulation/track';
import { isCcVehicle } from './cc-vehicle';
import { ccTrackPose } from './cc-track-pose';
export function renderVehiclePoses(s: GameState) {
  return vehiclePoses(s).map((p) =>
    (isCcVehicle(s.vehicles[p.id]) || isExpressVehicle(s.vehicles[p.id])) &&
    !p.offstage
      ? {
          ...p,
          ...(isExpressVehicle(s.vehicles[p.id])
            ? bogieTrackPose(s, s.vehicles[p.id], 6.5)
            : ccTrackPose(s, s.vehicles[p.id])),
        }
      : p,
  );
}
