import { importOrigin, offerImport, receiveCar } from './port-imports';
import type {
  DistrictFreight,
  DistrictWagon,
} from '../shared/district-freight';
import type { GameState } from '../shared/types';
import { syncCargoVehicle } from './economy-wagons';
import { createTransport, updateTransports } from './economy-transport';
import { addDemand, demandMatched } from './economy-demand';
import {
  freeCapacity,
  inboundTo,
  stock,
  storeState,
  transfer,
} from './economy-state';
import { activeIndustries, industry, storeConfig } from './industries';
import { operatingRegion, isDistributor } from '../levels/regions';
import { scheduleDeliveries } from './district-deliveries';
function outstanding(plan: DistrictFreight, id: string, w: DistrictWagon) {
  let total = 0;
  for (const train of plan.trains)
    for (const car of train.wagons)
      if (
        car.destination === id &&
        car.commodity === w.commodity &&
        car.delivered === undefined
      )
        total += car.amount;
  return total;
}

function space(s: GameState, id: string, w: DistrictWagon) {
  const config = storeConfig(id, w.commodity, s)!;
  if (config.role === 'input') return freeCapacity(s, id, w.commodity);
  return (
    config.capacity - stock(s, id, w.commodity) - inboundTo(s, id, w.commodity)
  );
}

function receivesStock(s: GameState, id: string) {
  const { stores, replenishable } = operatingRegion(s).distribution;
  return replenishable.includes(id) || stores.includes(id);
}
function candidate(
  s: GameState,
  id: string,
  w: DistrictWagon,
  plan: DistrictFreight,
) {
  const config = storeConfig(id, w.commodity, s);
  if (!config) return;
  if (config.role === 'output' && !receivesStock(s, id)) return;
  const reserved =
    !s.region && config.role === 'output' ? outstanding(plan, id, w) : 0;
  if (space(s, id, w) - reserved < w.amount) return;
  const target = config.role === 'input' ? config.target : config.initial;
  const covered =
    stock(s, id, w.commodity) + inboundTo(s, id, w.commodity) + reserved;
  if (covered >= target) return;
  return {
    id,
    local: false,
    priority:
      (target - covered) / target + (target - covered >= w.amount ? 1 : 0),
    name: industry(id, s).name,
  };
}

function book(s: GameState, id: string, w: DistrictWagon) {
  const existing = s.economy.demands.find(
    (d) =>
      d.status === 'open' &&
      d.kind === 'receive' &&
      d.industryId === id &&
      d.commodity === w.commodity,
  );
  const d = existing ?? addDemand(s, id, w.commodity, 'receive', w.amount);
  d.amount = Math.max(d.amount, demandMatched(s, d) + w.amount);
  const { hub } = operatingRegion(s).distribution;
  const origin = s.region && isDistributor(s) ? importOrigin(s, w) : hub;
  const t = createTransport(s, d, origin, w.amount);
  t.assigned = t.loaded = w.amount;
  w.transport = t.id;
  updateTransports(s);
}

function localCandidate(s: GameState, plan: DistrictFreight, w: DistrictWagon) {
  if (!s.region?.dispatch) return;
  const r = operatingRegion(s);
  const site = r.places[s.levelId!].economy;
  const { hub } = r.distribution;
  if (storeConfig(hub, w.commodity, s)?.role !== 'output') return;
  const target =
    site.kind === 'sites'
      ? site.exchange[w.commodity]
      : activeIndustries(s).find(
          (x) =>
            !x.external &&
            x.siding &&
            storeConfig(x.id, w.commodity, s)?.role === 'input',
        )?.id;
  if (!target || storeConfig(target, w.commodity, s)?.role !== 'input') return;
  const option = candidate(s, target, w, plan);
  if (option)
    return { ...option, local: true, name: r.places[s.levelId!].name };
}
function destinations(
  home: GameState,
  port: GameState,
  plan: DistrictFreight,
  w: DistrictWagon,
) {
  const { paths, stores } = operatingRegion(home).distribution;
  const towns = activeIndustries(home).filter(
    (site) =>
      paths[site.id] && (!home.region?.dispatch || site.id !== home.levelId),
  );
  const options = [
    localCandidate(home, plan, w),
    ...towns.map(({ id }) => candidate(home, id, w, plan)),
    ...stores.map((id) => candidate(port, id, w, plan)),
  ];
  return options
    .filter((x) => x !== undefined)
    .sort((a, b) => b.priority - a.priority);
}
function forward(
  home: GameState,
  port: GameState,
  plan: DistrictFreight,
  w: DistrictWagon,
) {
  const { paths, wait } = operatingRegion(home).distribution;
  const to = destinations(home, port, plan, w)[0];
  if (!to) return;
  if (
    (to.local || ((!home.region || isDistributor(home)) && paths[to.id])) &&
    storeConfig(to.id, w.commodity, home)?.role === 'input'
  )
    book(home, to.id, w);
  w.destination = to.local ? home.levelId! : to.id;
  w.label = to.name;
  w.ready = Math.floor(home.time) + wait;
  if (!paths[w.destination]) w.due = w.ready;
  return true;
}

function receive(s: GameState, w: DistrictWagon) {
  const id = w.destination!;
  if (
    !w.transport &&
    stock(s, id, w.commodity) + w.amount >
      storeConfig(id, w.commodity, s)!.capacity
  )
    return;
  const store = storeState(s, id, w.commodity)!;
  transfer(store, w.amount);
  if (w.vehicleId && isDistributor(s)) {
    const v = s.vehicles[w.vehicleId];
    v.load = 0;
    syncCargoVehicle(v, null);
  } else if (s.region) store.produced += w.amount;
  w.delivered = s.time;
  if (!w.transport) return;
  const t = s.economy.transports.find((x) => x.id === w.transport)!;
  t.delivered = w.amount;
  updateTransports(s);
}

function assignImport(
  home: GameState,
  port: GameState,
  plan: DistrictFreight,
  w: DistrictWagon,
) {
  if (w.delivered !== undefined) return;
  const manual = isDistributor(home);
  if (!w.destination) {
    if (!forward(home, port, plan, w)) return;
    if (manual && w.transport) receiveCar(home, w);
    return true;
  }
  if ((manual || w.transfer) && w.transport) {
    if (
      w.vehicleId &&
      !home.economy.transports.some(
        (t) => t.id === w.transport && t.delivered < t.amount,
      )
    )
      w.delivered = home.time;
  } else if (!w.transfer && home.time >= w.due!) {
    const { stores } = operatingRegion(home).distribution;
    receive(stores.includes(w.destination) ? port : home, w);
  }
}

export function distributeImports(
  home: GameState,
  port: GameState,
  plan: DistrictFreight,
) {
  const manual = isDistributor(home);
  let changed = false;
  for (const train of plan.trains) {
    if (manual) {
      offerImport(home, train);
      if (train.arrived === undefined) continue;
    } else if (home.time < train.calls.at(-1)!.time) continue;
    train.arrived ??= home.time;
    for (const w of train.wagons) {
      if (assignImport(home, port, plan, w)) changed = true;
    }
  }
  if (changed) {
    updateTransports(home);
    releaseGroups(home, plan);
  }
}
function releaseGroups(home: GameState, plan: DistrictFreight) {
  const r = operatingRegion(home);
  const stop = home.region?.dispatch ? home.levelId : undefined;
  const prefer =
    !!stop &&
    (home.economy.transports.some(
      (t) =>
        t.from === r.distribution.hub && !t.cancelled && t.amount > t.assigned,
    ) ||
      plan.trains.some((t) =>
        t.wagons.some(
          (w) => w.destination === stop && w.delivered === undefined,
        ),
      ));
  scheduleDeliveries(plan, r, stop ?? undefined, prefer);
}
export function forecastTransfers(
  home: GameState,
  port: GameState,
  plan: DistrictFreight,
) {
  const draft = { ...home, economy: structuredClone(home.economy) };
  const copy = structuredClone(plan);
  if (home.region) draft.region = { ...home.region, district: copy };
  for (const [i, t] of copy.trains.entries()) {
    if (t.arrived !== undefined) continue;
    for (const w of t.wagons) if (!w.destination) forward(draft, port, copy, w);
    for (const [j, w] of t.wagons.entries())
      plan.trains[i].wagons[j].forecast = w.destination;
  }
}
