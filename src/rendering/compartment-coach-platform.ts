import type { GameState } from '../shared/types';
import type { ArtworkPose } from './vehicle-art-layout';
import { stationPlatform } from './platform-station';
import { PASSENGER_DWELL } from '../simulation/passenger';

export const COACH_DOOR_SECONDS = 2.5;
export function coachPlatformDoors(s: GameState, pose: ArtworkPose) {
  const c = s.consists.find((c) => c.vehicleIds.includes(pose.id)),
    p =
      c?.id === s.counterPassenger?.consistId
        ? s.counterPassenger
        : s.passenger;
  const doorSide = platformDoorSide(s, pose);
  if (
    !p ||
    c?.id !== p.consistId ||
    c.offstage ||
    c.speed !== 0 ||
    c.movementMode !== 'train' ||
    p.phase !== 'boarding' ||
    doorSide === 0
  )
    return { door: 0, doorSide };
  const t = Math.max(
    0,
    Math.min(
      1,
      (PASSENGER_DWELL - p.dwellRemaining) / COACH_DOOR_SECONDS,
      p.dwellRemaining / COACH_DOOR_SECONDS,
    ),
  );
  return { door: t * t * (3 - 2 * t), doorSide };
}
export function platformDoorSide(s: GameState, pose: ArtworkPose) {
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
