import { throughTrains } from '../levels/network/through-trains';
import type { RegionalTrain } from '../shared/regional-train';
import type { Consist, GameState } from '../shared/types';
import { replaceCars } from './linked-fleet';
import { throughVehicles } from './through-fleet';

const west = { station: 'Westmark', seconds: 300 };
const east = { station: 'Ostheide', seconds: 360 };
const dwell = 60;

export function districtCars(
  state: GameState,
  consist: Consist,
  eastbound: boolean,
) {
  replaceCars(state, consist, districtCoaches(eastbound));
}

export function districtCoaches(eastbound: boolean) {
  const plan = throughTrains.express;
  const keys = eastbound
    ? [undefined, 'bay11', 'bay01', 'saxC13']
    : [undefined, 'saxC13', 'saxBC97', 'bay11'];
  const cars = plan.cars.map((car, i) =>
    keys[i] ? { ...car, key: keys[i] } : car,
  );
  return throughVehicles(plan, cars);
}

export function extendDistrictRun(train: RegionalTrain, eastbound: boolean) {
  const [from, to] = eastbound ? [west, east] : [east, west];
  const first = train.calls[0];
  const last = train.calls[3];
  first.arrival = first.departure! - dwell;
  last.departure = last.arrival! + dwell;
  const departure = first.arrival - from.seconds;
  train.calls.unshift({
    station: from.station,
    departure,
    departed: departure,
  });
  train.calls.push({
    station: to.station,
    arrival: last.departure + to.seconds,
  });
  train.section = 1;
}

export function advanceDistrictRun(train: RegionalTrain, now: number) {
  const [, entry, , , exit, end] = train.calls;
  if (now >= entry.arrival!) entry.arrived ??= now;
  if (exit.arrived === undefined) return;
  if (now >= Math.max(exit.departure!, exit.arrived + dwell))
    exit.departed ??= now;
  if (exit.departed === undefined) return;
  const duration = end.arrival! - exit.departure!;
  if (now >= exit.departed + duration) end.arrived ??= now;
}
