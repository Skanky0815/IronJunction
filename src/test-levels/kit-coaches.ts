import { passengerFleet } from '../simulation/world';
import { PASSENGER_COACHES } from '../simulation/passenger';
import { PASSENGER_BAGGAGE } from '../simulation/passenger-baggage';
import { serviceLines, serviceLocomotive } from '../simulation/train-services';
import {
  CURVE_RADIUS,
  curvedSiding,
  falkenriedFleet,
  levelState,
  parked,
} from './kit';
import type { Network, Vehicle } from '../shared/types';

export const RADIUS = CURVE_RADIUS;
export const CURVE = 'bogen';
const SWEEP = Math.PI / 2;
const RUN = 60;
export const ARC_START = RUN;
export const ARC_LENGTH = RADIUS * SWEEP;

export const curveTrack = () => curvedSiding(RUN, SWEEP);

export function passengerTrain(): Vehicle[] {
  const fleet = falkenriedFleet();
  const locomotive = serviceLocomotive(fleet, serviceLines.passenger);
  const coaches = passengerFleet(fleet);
  coaches['personenwagen-1'].facing = 1;
  coaches['personenwagen-2'].facing = -1;
  coaches['personenwagen-3'].facing = 1;
  const ids = [PASSENGER_BAGGAGE, ...PASSENGER_COACHES];
  return [locomotive, ...ids.map((id) => coaches[id])];
}

export function passengerLevel(
  network: Network,
  edgeId: string,
  head: (trainLength: number) => number,
) {
  const vehicles = passengerTrain();
  const length = vehicles.reduce((sum, v) => sum + v.length, 0);
  return levelState(network, vehicles, [
    parked(
      'personenzug',
      vehicles.map((v) => v.id),
      edgeId,
      head(length),
      'Bereit',
    ),
  ]);
}
