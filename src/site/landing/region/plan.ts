import { defaultRegion } from '../../../levels/regions';
import { location } from '../../../levels/regions/network';
import { menuAvailable } from '../../../levels/menu-availability';
import { stationLevels } from '../../../levels/catalog';
import type {
  DistrictFreight,
  DistrictWagon,
} from '../../../shared/district-freight';
import { depotPlan } from '../../../simulation/depot-plan';
import {
  deliveryRuns,
  transferEngine,
} from '../../../simulation/district-deliveries';
import {
  passengerPlan,
  type PassengerDuty,
} from '../../../simulation/passenger-plan';
import { startRegion } from '../../../simulation/region-start';
import { SERVICE_END, SERVICE_START } from '../../../simulation/service-day';
import { clockMinutes } from '../../../ui/app/derive';
import { districtScene } from '../../../ui/line-overview/map-scene';
import type { Journey } from '../../../ui/line-overview/regional-journeys';
import { millScenario } from './timber';
import { production } from './production';

export const region = defaultRegion();
export const scene = districtScene(region);
export const playable = stationLevels
  .filter((l) => region.places[l.id] && menuAvailable(l.menu))
  .map((l) => l.id as string);
export const nameOf = (id: string) => location(region, id).name;
export type Stop = {
  id: string;
  arrival: number | null;
  departure: number | null;
};
export type Run = {
  id: string;
  label: string;
  category: string;
  calls: Stop[];
  engine: string;
  cars: number;
  duty?: PassengerDuty;
  loads?: { wagon: DistrictWagon; to: string }[];
};

function passengerRuns(time: number): Run[] {
  return passengerPlan(time, region).flatMap((duty) =>
    duty.runs.map(({ path, vehicles }) => {
      const { category, number, calls } = path;
      return {
        id: category + number,
        label: category + ' ' + number,
        category:
          category === 'P'
            ? 'Personenzug'
            : category === 'S'
              ? 'Schnellzug'
              : 'D-Zug',
        calls,
        duty,
        engine: duty.engine.model,
        cars: vehicles.length - 1,
      };
    }),
  );
}

function inbound(plan: DistrictFreight): Run[] {
  return plan.trains.map((t) => ({
    id: 'dg-' + t.number,
    label: 'Dg ' + t.number,
    category:
      region.distribution.imports.find((i) => i.number === t.number)?.label ??
      'Durchgangsgüterzug',
    calls: t.calls.map(({ station: id, time }) => ({
      id,
      arrival: time,
      departure: time,
    })),
    engine: t.engine,
    cars: t.wagons.length,
    loads: t.wagons.map((wagon) => ({ wagon, to: region.distribution.hub })),
  }));
}

function transfers(plan: DistrictFreight): Run[] {
  return deliveryRuns(plan, true, region).map(({ calls, loads }) => ({
    id: 'ueb-' + loads[0].wagon.id,
    label: 'Üb ' + nameOf(calls.at(-1)!.station),
    category: 'Geplante Übergabe',
    engine: transferEngine(region).model,
    calls: calls.map(({ station: id, time, departure }) => ({
      id,
      arrival: time,
      departure,
    })),
    cars: loads.length,
    loads,
  }));
}

export const departure = (r: Run) => r.calls[0].departure!;
export const arrival = (r: Run) => r.calls.at(-1)!.arrival!;

export function position(run: Run, time: number): Journey | undefined {
  if (time < departure(run) || time >= arrival(run)) return;
  const i = run.calls.findIndex((c) => c.arrival !== null && c.arrival > time);
  const a = run.calls[i - 1],
    b = run.calls[i];
  const waiting = time < a.departure!;
  const status = waiting
    ? 'Halt in ' + nameOf(a.id) + ' bis ' + clockMinutes(a.departure!)
    : nameOf(b.id) + ' an ' + clockMinutes(b.arrival!);
  return {
    id: run.id,
    label: run.label,
    category: run.category,
    from: a.id,
    to: b.id,
    waiting,
    fraction: waiting ? 0 : (time - a.departure!) / (b.arrival! - a.departure!),
    route: run.calls.map((c) => nameOf(c.id)).join(' → '),
    status,
    vehicles: [],
    manifest: run.loads
      ? { engine: run.engine, wagons: run.loads.map((l) => l.wagon) }
      : undefined,
  };
}
export function journeys(runs: Run[], time: number) {
  return runs.map((r) => position(r, time)).filter((j) => j !== undefined);
}

export function previewPlan() {
  const state = startRegion('falkenried');
  const district = state.region!.district!;
  const passengers = passengerRuns(state.time);
  const goods = [...inbound(district), ...transfers(district)];
  const runs = [...passengers, ...goods].sort(
    (a, b) => departure(a) - departure(b),
  );
  const mill = millScenario(state, runs);
  return {
    name: region.name,
    start: SERVICE_START,
    end: SERVICE_END,
    runs,
    passengers: passengers.length,
    depots: depotPlan(state),
    mill,
    stocks: production(state),
  };
}
export type Plan = ReturnType<typeof previewPlan>;
