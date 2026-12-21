import type { GameState } from '../shared/types';
import { operatingRuns } from '../simulation/operating-runs';
import { passengerCall, stopClock } from '../simulation/passenger-exchange';
import type { VehiclePose } from './vehicle-layout';
import { stationPlatform, isBoardingSegment } from './platform-station';

import { DOOR_SECONDS } from '../simulation/passenger-doors';

export const COACH_DOOR_SECONDS = DOOR_SECONDS;

const smooth = (t: number) => {
  const x = Math.max(0, Math.min(1, t));
  return x * x * (3 - 2 * x);
};

export function platformDoorOpening(s: GameState, consistId?: string) {
  const c = s.consists.find((c) => c.id === consistId);
  if (!c || c.offstage || c.speed !== 0 || c.movementMode !== 'train') return 0;
  const trip = operatingRuns(s).find((t) => t.consistId === c.id);
  if (!trip || !passengerCall(s, trip)) return 0;
  if (
    trip.phase !== 'boarding' &&
    trip.phase !== 'unloading' &&
    trip.phase !== 'departing'
  )
    return 0;
  if (c.doorHold !== undefined)
    return smooth((c.doorHold - s.time) / COACH_DOOR_SECONDS);
  if (trip.phase === 'departing') return 1;
  return smooth(stopClock(s, trip).elapsed / COACH_DOOR_SECONDS);
}

export function coachPlatformDoors(s: GameState, pose: VehiclePose) {
  const c = s.consists.find((c) => c.vehicleIds.includes(pose.id));
  const doorSide = platformDoorSide(s, pose);
  const door = doorSide === 0 ? 0 : platformDoorOpening(s, c?.id);
  return { door, doorSide };
}
export function platformDoorSide(s: GameState, pose: VehiclePose) {
  if (pose.offstage) return 0;
  let normal = Infinity;
  for (const p of stationPlatform(s.network)) {
    if (!isBoardingSegment(p)) continue;
    if (
      pose.trackHeight !== undefined &&
      Math.abs(p.origin.z - pose.trackHeight) > 0.5
    )
      continue;
    const dx = p.origin.x - pose.x,
      dy = p.origin.y - pose.y;
    if (Math.abs(dx) > 5) continue;
    const offset = -dx * Math.sin(pose.angle) + dy * Math.cos(pose.angle);
    if (Math.abs(offset) > 1 && Math.abs(offset) < Math.abs(normal))
      normal = offset;
  }
  return Math.abs(normal) > 1 && Math.abs(normal) < 5 ? Math.sign(normal) : 0;
}
