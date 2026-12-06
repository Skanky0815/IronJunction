import { circularArc, line } from '../simulation/geometry';
import { passengerFleet } from '../simulation/world';
import { PASSENGER_COACHES } from '../simulation/passenger';
import { PASSENGER_BAGGAGE } from '../simulation/passenger-baggage';
import { serviceLines, serviceLocomotive } from '../simulation/train-services';
import { falkenriedFleet, levelNetwork, levelState, parked } from './kit';
import type { Network, Point, Vehicle } from '../shared/types';

export const RADIUS = 127;
export const CURVE = 'bogen';
const SWEEP = Math.PI / 2;
const RUN = 60;
export const ARC_START = RUN;
export const ARC_LENGTH = RADIUS * SWEEP;

export function curveTrack(): Network {
  const start: Point = { x: 0, y: 0 },
    bend: Point = { x: RUN, y: 0 };
  const arc = circularArc({ x: RUN, y: -RADIUS }, RADIUS, Math.PI / 2, -SWEEP);
  const exit = arc[arc.length - 1][3];
  const end: Point = {
    x: exit.x + RUN * Math.cos(-SWEEP),
    y: exit.y + RUN * Math.sin(-SWEEP),
  };
  return levelNetwork({ start, end }, [
    {
      id: CURVE,
      name: 'Testgleis · Bogen',
      from: 'start',
      to: 'end',
      speed: 25,
      shuntOnly: true,
      segments: [line(start, bend), ...arc, line(exit, end)],
    },
  ]);
}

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
