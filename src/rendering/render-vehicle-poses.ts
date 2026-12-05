import type { GameState } from '../shared/types';
import { vehiclePoses } from '../simulation/track';
import { isCcVehicle } from './cc-vehicle';
import { ccTrackPose } from './cc-track-pose';
export function renderVehiclePoses(s: GameState) {
  return vehiclePoses(s).map((p) =>
    isCcVehicle(s.vehicles[p.id]) && !p.offstage
      ? { ...p, ...ccTrackPose(s, s.vehicles[p.id]) }
      : p,
  );
}
