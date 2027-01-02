import { advanceRegionalLoads } from './regional-loads';
import { tickCollection } from './collection-run';
import { operatingRegion } from '../levels/regions';
import type { DistrictFreight } from '../shared/district-freight';
import type { Commodity, GameState } from '../shared/types';
import { distributeImports, forecastTransfers } from './district-distribution';
import { districtFormations } from './district-formation';
import { regionalBalance } from './regional-balance';
import { DAY, dayOf, SERVICE_START } from './service-day';

function inventory(home: GameState, port: GameState) {
  const rows = regionalBalance(home);
  const vehicles = [
    ...Object.values(home.vehicles),
    ...(home === port ? [] : Object.values(port.vehicles)),
  ];
  for (const row of rows)
    for (const v of vehicles)
      if (v.cargo === row.commodity) row.stock += v.load;
  return rows;
}

export function districtReserve(
  home: GameState,
  port: GameState,
): DistrictFreight {
  const reserve: DistrictFreight['reserve'] = {};
  for (const row of inventory(home, port)) reserve[row.commodity] = row.stock;
  return { reserve, day: -1, trains: [], coal: 0, next: home.time };
}

function orders(home: GameState, port: GameState, plan: DistrictFreight) {
  const demand = new Map<Commodity, number>();
  for (const row of inventory(home, port)) {
    const target = (plan.reserve[row.commodity] ?? 0) + row.imports;
    let covered = row.stock;
    for (const train of plan.trains)
      for (const w of train.wagons)
        if (
          w.commodity === row.commodity &&
          w.delivered === undefined &&
          !w.vehicleId
        )
          covered += w.amount;
    if (row.imports)
      demand.set(
        row.commodity,
        Math.max(0, Math.floor(target - covered + 1e-6)),
      );
  }
  return demand;
}

function dispatch(home: GameState, port: GameState, plan: DistrictFreight) {
  const { trains, coal } = districtFormations(
    orders(home, port, plan),
    Math.floor(home.time),
    operatingRegion(home),
    plan.trains
      .filter((t) => t.visit && t.visit.completed === undefined)
      .map((t) => t.number),
  );
  plan.trains = plan.trains.filter(
    (t) =>
      (t.visit && t.visit.completed === undefined) ||
      t.wagons.some((w) => w.delivered === undefined),
  );
  plan.trains.push(...trains);
  plan.coal = coal;
  forecastTransfers(home, port, plan);
  plan.day = dayOf(home.time);
}

export function advanceDistrictFreight(home: GameState, port: GameState) {
  const plan = home.region?.district ?? home.linked?.freightRun?.district;
  if (!plan || home.time < plan.next) return;
  if (dayOf(home.time) > plan.day && home.time % DAY >= SERVICE_START)
    dispatch(home, port, plan);
  distributeImports(home, port, plan);
  if (home.region) advanceRegionalLoads(home);
  if (home.region?.dispatch) tickCollection(home);
  plan.next = Math.floor(home.time) + 1;
}
