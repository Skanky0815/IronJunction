import { renderVehiclePoses } from '../../src/rendering/render-vehicle-poses';
import { vehiclePartPoses } from '../../src/simulation/vehicle-part-poses';
import type { GameState } from '../../src/shared/types';

const BODY_LIFT = 1.2;

export function vehicleTargets(s: GameState) {
  const seen = new Set<string>();
  return renderVehiclePoses(s).filter((p) => {
    const v = s.vehicles[p.id];
    if (p.offstage) return false;
    const facing = v.kind === 'locomotive' ? v.facing : 0;
    const key = [v.model, !!v.brakeCab, facing].join('|');
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function hitPoints(
  s: GameState,
  pose: ReturnType<typeof vehicleTargets>[number],
) {
  const parts = vehiclePartPoses(s, pose.id).filter((p) => p.partId !== 'body');
  const z = pose.trackHeight + BODY_LIFT;
  return (parts.length ? parts : [pose]).map((p) => ({ x: p.x, y: p.y, z }));
}
