import type { GameState } from '../shared/types';
import { operatingRegion } from '../levels/regions';
import type { RegionDefinition } from '../levels/regions/definition';
import { segment, location } from '../levels/regions/network';
import { passengerPlan } from './passenger-plan';
import { freightDuties } from './depot-freight';
import { locomotiveShort } from './locomotive-classes';
import { MAINTENANCE, tractionUse } from './maintenance';

type Role = 'passenger' | 'goods' | 'yard' | 'reserve';
type Assignment = {
  role: Role;
  model: string;
  task: string;
  meters: number;
  services: number;
  times?: number[];
};
type Depot = {
  id: string;
  home: string;
  external: boolean;
  duties: Assignment[];
};
function yards(r: RegionDefinition, withImports: boolean): Depot[] {
  return r.depots.map(({ home: id, shifts }) => {
    const duties: Assignment[] = [];
    for (const shift of shifts ?? []) {
      const { model, task, role } = shift;
      if (shift.role === 'yard' && shift.importsOnly && !withImports) continue;
      const meters =
        shift.role === 'yard'
          ? shift.hours * 4000
          : 2 * segment(r, id, shift.to).meters + shift.shuntingMeters;
      const services =
        shift.role === 'yard'
          ? Math.ceil(shift.hours / MAINTENANCE.hours) - 1
          : 0;
      duties.push({ model, task, role, meters, services });
    }
    return { id, home: location(r, id).name, external: !r.places[id], duties };
  });
}
function reserves(r: RegionDefinition, at: (id: string) => Assignment[]) {
  for (const b of r.depots) {
    for (const { groups, per, model, task } of b.reserves ?? []) {
      let count = 0;
      for (const [role, homes] of groups)
        for (const id of homes)
          count += at(id).filter((d) => d.role === role).length;
      for (let i = 0; i < Math.ceil(count / per); i++)
        at(b.home).push({
          role: 'reserve',
          model,
          task,
          meters: 0,
          services: 0,
        });
    }
  }
}
function summary({ home, external, duties }: Depot) {
  const meters = duties.reduce((sum, d) => sum + d.meters, 0);
  const count = (role: Role) => duties.filter((d) => d.role === role).length;
  return {
    home,
    external,
    duties,
    passenger: count('passenger'),
    goods: count('goods'),
    yard: count('yard'),
    reserve: count('reserve'),
    services: duties.reduce((sum, d) => sum + d.services, 0),
    ...tractionUse(meters),
  };
}

export function depotPlan(s: GameState) {
  const run = s.region ?? s.linked?.freightRun;
  return run ? regionalDepotPlan(operatingRegion(s), run, s.time) : [];
}
export function regionalDepotPlan(
  r: RegionDefinition,
  run: Parameters<typeof freightDuties>[0],
  time: number,
) {
  const freight = freightDuties(run, time, r);
  const bases = yards(
    r,
    freight.some((d) => d.trips.some((t) => t.inbound)),
  );
  const at = (home: string) => bases.find((b) => b.id === home)!.duties;
  addPassengers(time, at, r);
  for (const d of freight)
    at(d.home).push({
      role: 'goods',
      model: d.model.short,
      task: d.trips.map((t) => t.name + (t.estimate ? ' *' : '')).join(' · '),
      times: d.trips.map((t) => t.start),
      meters: d.total,
      services: d.services,
    });
  reserves(r, at);
  return bases.map(summary);
}
export type DepotRow = ReturnType<typeof summary>;

function addPassengers(
  time: number,
  at: (name: string) => Assignment[],
  r: RegionDefinition,
) {
  for (const d of passengerPlan(time, r))
    at(d.homeId).push({
      role: 'passenger',
      model: locomotiveShort(d.engine),
      task:
        d.runs[0].path.category +
        ' ' +
        d.runs.map((r) => r.path.number).join(' · '),
      meters: d.km * 1000,
      services: d.stops.length,
    });
}
