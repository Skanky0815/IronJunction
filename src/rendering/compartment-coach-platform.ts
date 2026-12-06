import type { Consist, GameState, PassengerTraffic } from '../shared/types';
import type { VehiclePose } from './vehicle-layout';
import { stationPlatform } from './platform-station';
import { PASSENGER_DWELL } from '../simulation/passenger';
import { DOOR_SECONDS } from '../simulation/passenger-doors';

export const COACH_DOOR_SECONDS = DOOR_SECONDS;

const smooth = (t: number) => {
  const x = Math.max(0, Math.min(1, t));
  return x * x * (3 - 2 * x);
};

function stopOpening(p: PassengerTraffic, c: Consist, time: number) {
  if (p.phase === 'boarding')
    return (PASSENGER_DWELL - p.dwellRemaining) / COACH_DOOR_SECONDS;
  if (c.doorHold === undefined) return 1;
  return (c.doorHold - time) / COACH_DOOR_SECONDS;
}

export function platformDoorOpening(s: GameState, consistId?: string) {
  const c = s.consists.find((c) => c.id === consistId),
    p =
      consistId === s.counterPassenger?.consistId
        ? s.counterPassenger
        : s.passenger;
  if (
    !c ||
    !p ||
    p.consistId !== c.id ||
    c.offstage ||
    c.speed !== 0 ||
    c.movementMode !== 'train' ||
    (p.phase !== 'boarding' && p.phase !== 'departing')
  )
    return 0;
  return smooth(stopOpening(p, c, s.time));
}

export function coachPlatformDoors(s: GameState, pose: VehiclePose) {
  const c = s.consists.find((c) => c.vehicleIds.includes(pose.id));
  const doorSide = platformDoorSide(s, pose);
  const door = doorSide === 0 ? 0 : platformDoorOpening(s, c?.id);
  return { door, doorSide };
}
export function platformDoorSide(s: GameState, pose: VehiclePose) {
  if (pose.offstage) return 0;
  const deck = stationPlatform(s.network).find(
    (p) =>
      (p.kind === 'gravel' || p.kind === 'gravel-access') &&
      Math.abs(p.origin.x - pose.x) <= 5,
  );
  if (!deck) return 0;
  const normal =
    -(deck.origin.x - pose.x) * Math.sin(pose.angle) +
    (deck.origin.y - pose.y) * Math.cos(pose.angle);
  return Math.abs(normal) > 1 && Math.abs(normal) < 5 ? Math.sign(normal) : 0;
}
