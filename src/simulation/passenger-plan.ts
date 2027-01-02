import type {
  Roster as DutyPlan,
  RegionDefinition,
} from '../levels/regions/definition';
import { defaultRegion, operatingRegion } from '../levels/regions';
import { distance, location } from '../levels/regions/network';
import type { GameState } from '../shared/types';
import { isSaloon } from '../shared/three-axle-coaches';
import { locomotiveClasses } from './locomotive-classes';
import { locomotiveVehicle } from './locomotive-vehicle';
import { wagonClasses } from './wagon-classes';
import { throughVehicles } from './through-fleet';
import { DAY, dayOf } from './service-day';
import { MAINTENANCE, tractionUse } from './maintenance';

function plannedCar(key: string) {
  const { mark } = wagonClasses.find((c) => c.key === key)!;
  if (isSaloon(key))
    return { key, mark, cargo: 'Reisende', load: 0, facing: -1 as const };
  const cargo = mark.includes('Post')
    ? 'Post'
    : mark.startsWith('Pw')
      ? 'Gepäck'
      : 'Reisende';
  return { key, mark, cargo, load: cargo === 'Reisende' ? 3 : 2 };
}
function formation(plan: DutyPlan) {
  const serial = plan.pairs[0][0];
  const prefix = 'reise-' + serial;
  const engine = locomotiveClasses.find((c) => c.key === plan.engine)!;
  const loco = locomotiveVehicle(
    engine,
    prefix,
    plan.cars.some(isSaloon) ? engine.number : engine.short + ' · ' + serial,
  );
  loco.owner = plan.cars.some(isSaloon)
    ? 'Oldenburgischer Sonderzug'
    : 'Reisezugdienst';
  const cars = plan.cars.map(plannedCar);
  const coaches = throughVehicles({
    formation: 'passenger',
    prefix,
    owner: loco.owner,
    serial: 60000 + serial * 10,
    cars,
  });
  return [loco, ...Object.values(coaches)];
}

function stopTime(
  r: RegionDefinition,
  plan: DutyPlan,
  number: number,
  id: string,
) {
  const { lines, exceptions, dwell } = r.passengers;
  const { stops } = lines[plan.line];
  return (
    exceptions?.[number]?.[id] ?? (stops && !stops.includes(id) ? 0 : dwell)
  );
}
function pathFor(
  r: RegionDefinition,
  plan: DutyPlan,
  number: number,
  slot: number,
  back: boolean,
) {
  const {
    route: [nodes, sections],
    category,
  } = r.passengers.lines[plan.line];
  const reverse = back !== !!plan.fromEast;
  const ids: string[] = reverse ? [...nodes].reverse() : [...nodes];
  const times = reverse ? [...sections].reverse() : sections;
  let time = slot;
  const calls = ids.map((id, i) => {
    const due = time;
    if (i) time += times[i - 1];
    const arrival = i ? time : null;
    if (i && i < ids.length - 1) time += stopTime(r, plan, number, id);
    const departure = i === ids.length - 1 ? null : time;
    return { id, name: location(r, id).name, due, arrival, departure };
  });
  const route = calls.map((c) => c.name).join(' → ');
  return { calls, slot, number, category, route };
}

function departure(day: number, clock: string) {
  const [h, m] = clock.split(':').map(Number);
  return day * DAY + h * 3600 + m * 60;
}

function dutyFor(r: RegionDefinition, plan: DutyPlan, day: number) {
  const vehicles = formation(plan);
  const [engine, ...cars] = vehicles;
  const returning = [engine, ...cars.reverse()];
  const path = (n: number, time: string, back: boolean) => ({
    ...pathFor(r, plan, n, departure(day, time), back),
    engine: engine.number,
  });
  const runs = plan.pairs.flatMap(([n, out, back]) => [
    { path: path(n, out, false), vehicles },
    { path: path(n + 1, back, true), vehicles: returning },
  ]);
  const [nodes, times] = r.passengers.lines[plan.line].route;
  const meters = distance(r, nodes);
  const seconds = times.reduce<number>((sum, t) => sum + t, 0);
  const home = runs[0].path.calls[0].name;
  const km = (meters * runs.length) / 1000;
  const use = tractionUse(meters * runs.length);
  const stops = serviceStops(plan, engine, meters, seconds);
  return {
    home,
    homeId: runs[0].path.calls[0].id,
    engine,
    runs,
    km,
    ...use,
    stops,
  };
}

function serviceStops(
  plan: DutyPlan,
  engine: ReturnType<typeof locomotiveVehicle>,
  meters: number,
  seconds: number,
) {
  const stops: { index: number; reasons: string[] }[] = [];
  let pairs = 0;
  for (let i = 0; i < plan.pairs.length; i++) {
    const count = (pairs + 1) * 2;
    const use = tractionUse(meters * count);
    const reasons: string[] = [];
    if (
      meters * count > MAINTENANCE.km * 1000 ||
      seconds * count > engine.maintenanceInterval * 3600
    )
      reasons.push('Wartung');
    if (use.water > engine.water) reasons.push('Wasser');
    if (use.fuel > engine.fuel) reasons.push('Kohle');
    if (reasons.length) {
      if (!pairs) throw Error('Umlauf zu lang für ' + engine.number);
      stops.push({ index: i * 2, reasons });
      pairs = 0;
    }
    pairs++;
  }
  return stops;
}

export type PassengerDuty = ReturnType<typeof dutyFor>;

const plans = new WeakMap<
  RegionDefinition,
  { day: number; duties: PassengerDuty[] }
>();
export function passengerPlan(time: number, r = defaultRegion()) {
  const day = dayOf(time);
  const cached = plans.get(r);
  if (cached?.day === day) return cached.duties;
  const duties = r.passengers.duties.map((plan) => dutyFor(r, plan, day));
  plans.set(r, { day, duties });
  return duties;
}
function terminalServices(s: GameState) {
  const pairs = passengerPlan(s.time, operatingRegion(s)).flatMap((d) =>
    d.runs.flatMap(({ path, vehicles }, i) =>
      path.calls.at(-1)?.id === s.levelId &&
      d.runs[i + 1]?.path.calls[0].id === s.levelId
        ? [{ inbound: path, outbound: d.runs[i + 1].path, vehicles }]
        : [],
    ),
  );
  return pairs.sort(
    (a, b) =>
      a.inbound.calls.at(-1)!.arrival! - b.inbound.calls.at(-1)!.arrival!,
  );
}
const terminals = new WeakMap<
  RegionDefinition,
  Map<string, { day: number; pairs: ReturnType<typeof terminalServices> }>
>();
export function terminalPairs(s: GameState) {
  const region = operatingRegion(s);
  const index =
    terminals.get(region) ??
    new Map<
      string,
      { day: number; pairs: ReturnType<typeof terminalServices> }
    >();
  terminals.set(region, index);
  const id = s.levelId!;
  const entry = index.get(id);
  if (entry?.day === dayOf(s.time)) return entry.pairs;
  const pairs = terminalServices(s);
  if (!pairs.length) throw Error('Kein Wendezug für ' + id);
  index.set(id, { day: dayOf(s.time), pairs });
  return pairs;
}
export function terminalPair(s: GameState) {
  return terminalPairs(s)[s.region?.forestIndex ?? 0];
}
