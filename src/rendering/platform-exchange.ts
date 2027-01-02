import type { GameState, Vehicle } from '../shared/types';
import { wagonClass } from '../simulation/wagon-classes';
import { operatingRuns } from '../simulation/operating-runs';
import { stopClock } from '../simulation/passenger-exchange';
import { bayPost } from '../shared/bay-local-spec';
import { saxBaggage } from '../shared/sax-baggage';
import {
  platformDoorOpening,
  platformDoorSide,
} from './compartment-coach-platform';
import { PWPOST_DOORS } from './pwpost-spec';
import { postalAnchors } from './post4-model';
import { bayBaggageAnchors } from './bay-baggage';
import { pw4Doors } from './pw4-spec';
import { pw4VehicleVariant } from './pw4-vehicle';
import { expressVehicleVariant } from './express-coach-vehicle';
import { expressAnchors } from './express-coach-anchors';
import {
  isCompartmentCoach,
  coachVehicleLivery,
} from './compartment-coach-vehicle';
import { doorCenter } from './compartment-coach-spec';
import { isCcVehicle, ccVehicleVariant } from './cc-vehicle';
import { ccCells } from './cc-spec';
import { stationPlatform, isBoardingSegment } from './platform-station';
import {
  PLATFORM_HEIGHT,
  PLATFORM_WIDTH,
  PLATFORM_SEGMENT,
} from './platform-deck';
import { point } from './modular/assembly';
import { BED_TOP } from './track-style';
import type { VehiclePose } from './vehicle-layout';

export type Duty = 'mail' | 'luggage' | 'traveller';
type Door = { x: number; duty: Duty };
function carriage(v: Vehicle): Door | undefined {
  const key = wagonClass(v.model)?.key;
  if (v.model === bayPost.name) return { x: bayPost.door, duty: 'mail' };
  if (key === 'post' || key === 'pwpost')
    return { x: PWPOST_DOORS[0], duty: 'mail' };
  if (key === 'pw3' || key === 'mffepw3') return { x: 0.75, duty: 'luggage' };
  const variant = pw4VehicleVariant(v);
  if (variant === 'postal')
    return { x: postalAnchors()['loading:0:1'].x, duty: 'mail' };
  if (variant === 'bay06')
    return { x: bayBaggageAnchors()['loading:1:0'].x, duty: 'luggage' };
  if (variant)
    return {
      x: variant.startsWith('sax') ? saxBaggage.doors[0] : pw4Doors[0],
      duty: 'luggage',
    };
  return coachExchange(v);
}
function coachExchange(v: Vehicle): Door | undefined {
  const model = expressVehicleVariant(v);
  if (model)
    return { x: expressAnchors(model)['boarding:-1:1'].x, duty: 'traveller' };
  if (isCompartmentCoach(v))
    return {
      x: (doorCenter(2, coachVehicleLivery(v)) * v.length) / 12,
      duty: 'traveller',
    };
  if (isCcVehicle(v)) {
    const cells = ccCells(ccVehicleVariant(v)).filter((c) => !c.abort);
    return { x: cells[Math.floor(cells.length / 2)].x, duty: 'traveller' };
  }
}
const doors = new Map<string, Door | undefined>();
function destination(s: GameState, p: VehiclePose) {
  const v = s.vehicles[p.id];
  if (!doors.has(v.model)) doors.set(v.model, carriage(v));
  const door = doors.get(v.model);
  if (!door) return;
  const side = platformDoorSide(s, p);
  if (!side) return;
  const x = p.x + Math.cos(p.angle) * door.x;
  const y = p.y + Math.sin(p.angle) * door.x;
  const sign = Math.sign(Math.cos(p.angle) * side);
  const decks = stationPlatform(s.network);
  const deck = decks.find(
    (d) =>
      isBoardingSegment(d) &&
      Math.abs(d.origin.x - x) <= PLATFORM_SEGMENT / 2 &&
      (d.origin.y - y) * sign > PLATFORM_WIDTH / 2 &&
      (d.origin.y - y) * sign < 5 &&
      Math.abs(d.origin.z - (p.trackHeight ?? 0)) < 0.5,
  );
  if (!deck) return;
  const at = point(
    x,
    deck.origin.y - sign * (PLATFORM_WIDTH / 2 - 0.62),
    deck.origin.z + BED_TOP + PLATFORM_HEIGHT,
  );
  const dir = approach(decks, deck.origin, x, sign);
  const gap = Math.abs(at.y - y) - 1.44;
  if (dir && gap > 0.6 && gap < 1.6)
    return { id: p.id, duty: door.duty, at, dir, sign, gap };
}
function approach(
  decks: ReturnType<typeof stationPlatform>,
  origin: ReturnType<typeof point>,
  x: number,
  sign: number,
) {
  const space = (dir: number) =>
    decks.some(
      (d) =>
        isBoardingSegment(d) &&
        d.origin.y === origin.y &&
        Math.abs(d.origin.x - x - 4.1 * dir) <= PLATFORM_SEGMENT / 2 &&
        Math.abs(d.origin.z - origin.z) < 0.1,
    );
  return space(-sign) ? -sign : space(sign) ? sign : 0;
}
export function platformExchange(s: GameState, poses: VehiclePose[]) {
  const stops = [];
  for (const trip of operatingRuns(s)) {
    if (
      !['boarding', 'unloading'].includes(trip.phase) ||
      platformDoorOpening(s, trip.consistId) < 1
    )
      continue;
    const clock = stopClock(s, trip);
    if (clock.remaining <= 0) continue;
    const train = s.consists.find((c) => c.id === trip.consistId)!;
    let visitors = 0,
      staff = 0;
    for (const pose of poses) {
      if (pose.offstage || !train.vehicleIds.includes(pose.id)) continue;
      const site = destination(s, pose);
      if (!site) continue;
      if (site.duty === 'traveller' ? visitors++ >= 3 : staff++ >= 4) continue;
      stops.push({
        ...site,
        time:
          clock.elapsed +
          (site.duty === 'traveller' ? visitors - 1 : staff - 1) * 2.8,
        remaining: clock.remaining,
      });
    }
  }
  return stops;
}
export type PlatformJob = ReturnType<typeof platformExchange>[number];
