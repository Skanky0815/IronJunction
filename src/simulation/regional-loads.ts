import type { GameState, Commodity, Vehicle } from '../shared/types';
import type { RegionalLoad } from '../shared/district-freight';
import { operatingRegion } from '../levels/regions';
import { distance } from '../levels/regions/network';
import { activeIndustries, industry, openAt, storeConfig } from './industries';
import {
  available,
  freeCapacity,
  inboundTo,
  stock,
  transfer,
  storeState,
  receive,
} from './economy-state';
import { plannedLimit } from './district-deliveries';
import { cargoSpec } from './wagon-classes';
import { heldEmpties } from './transfer-stock-loading';
import { inServiceHours } from './service-day';
import { manBrakes } from './brake-manning';
import { DEFAULT_FREIGHT_BRAKES } from './freight-brakes';
import { collectionFleet } from './collection-plan';
import { remoteId } from '../levels/network/regional-sites';

type Site = { station: string; id: string };
type Offer = { from: Site; to: Site; commodity: Commodity; amount: number };
function virtualSites(s: GameState) {
  const sites: Site[] = [];
  for (const [station, { economy }] of Object.entries(
    operatingRegion(s).places,
  )) {
    if (station === s.levelId) continue;
    if (economy.kind === 'town') sites.push({ station, id: station });
    else
      for (const site of economy.sites)
        sites.push({ station, id: remoteId(economy, site.id) });
  }
  return sites.filter((x) => openAt(industry(x.id, s).loading, s.time));
}

function path(s: GameState, from: string, to: string) {
  const d = operatingRegion(s).distribution;
  const branch = (id: string) => [d.hub, ...(d.paths[id] ?? [])];
  const a = branch(from),
    b = branch(to);
  while (a.length > 1 && a[1] === b[1]) {
    a.shift();
    b.shift();
  }
  return [...a.reverse(), ...b.slice(1)];
}

function offers(s: GameState, sites: Site[], from: Site) {
  const result: Offer[] = [];
  for (const output of industry(from.id, s).stores) {
    const c = output.commodity;
    if (output.role !== 'output') continue;
    const source = storeState(s, from.id, c);
    const alias = activeIndustries(s).find(
      (i) => i.regionalStores?.[c] === from.id,
    );
    let left = available(s, alias?.id ?? from.id, c);
    if (!source || left < 1) continue;
    for (const to of sites) {
      const input = storeConfig(to.id, c, s);
      if (
        input?.role !== 'input' ||
        path(s, from.station, to.station).includes(s.levelId!)
      )
        continue;
      const need = input.target - stock(s, to.id, c) - inboundTo(s, to.id, c);
      const amount = Math.floor(
        Math.min(left, need, freeCapacity(s, to.id, c)) + 1e-6,
      );
      if (amount < 1) continue;
      result.push({ from, to, commodity: c, amount });
      left -= amount;
    }
  }
  return result.length ? result : tradeOffers(s, sites, from);
}

function tradeOffers(s: GameState, sites: Site[], from: Site) {
  const result: Offer[] = [];
  for (const to of sites) {
    if (path(s, from.station, to.station).includes(s.levelId!)) continue;
    for (const { commodity, tradeOutlet } of industry(to.id, s).stores) {
      if (!tradeOutlet) continue;
      const alias = activeIndustries(s).find(
        (i) => i.regionalStores?.[commodity] === from.id,
      );
      const amount = available(s, alias?.id ?? from.id, commodity);
      if (amount >= 1) result.push({ from, to, commodity, amount });
    }
  }
  return result;
}

function pool(s: GameState, station: string) {
  const held = heldEmpties(s, station);
  return s.transfers.parkedWagons
    .filter(
      (w) => w.neighbourId === station && !w.move && !held.has(w.vehicleId),
    )
    .map((w) => s.vehicles[w.vehicleId])
    .filter(
      (v) =>
        !v.orderId &&
        !v.load &&
        !inRegionalService(s, v.id) &&
        !s.transfers.wagonDestinations[v.id] &&
        v.id.startsWith('reserve-'),
    );
}

function selectGroup(s: GameState, offer: Offer, cars: Vehicle[]) {
  const r = operatingRegion(s);
  const { from, to, commodity } = offer;
  const route = path(s, from.station, to.station);
  const group: Vehicle[] = [];
  for (const v of cars) {
    const load = Math.min(
      offer.amount,
      cargoSpec(v.model, commodity)?.amount ?? 0,
      v.capacity,
    );
    if (!load) continue;
    const train = [...group, { ...v, load }];
    if (
      plannedLimit(
        r,
        route,
        train.map((wagon) => ({ to: to.station, wagon })),
      )
    )
      continue;
    group.push({ ...v, load });
    offer.amount -= load;
    if (!offer.amount) break;
  }
  return group;
}

function loadingTime(s: GameState, offer: Offer, group: Vehicle[]) {
  const config = industry(offer.from.id, s);
  const gangs = config.workGangs ?? 1;
  const seconds = config.secondsPerTonne?.[offer.commodity] ?? 60;
  const times = Array<number>(gangs).fill(0);
  for (const v of group) {
    const i = times.indexOf(Math.min(...times));
    times[i] += Math.ceil(seconds * v.load);
  }
  return Math.max(...times);
}

function dispatch(s: GameState, offer: Offer, cars: Vehicle[]) {
  const r = operatingRegion(s),
    d = r.distribution;
  const route = path(s, offer.from.station, offer.to.station);
  const group = selectGroup(s, offer, cars);
  if (
    !group.length ||
    !manBrakes([...collectionFleet(s), ...group], DEFAULT_FREIGHT_BRAKES)
  )
    return false;
  const journey =
    Math.ceil((distance(r, route) * 3.6) / d.transferSpeed) +
    d.wait * route.length;
  const ready = s.time + loadingTime(s, offer, group);
  if (!openAt(industry(offer.from.id, s).loading, ready - 1)) return false;
  for (const v of group) send(s, offer, v, journey, ready + journey);
  return true;
}

function send(
  s: GameState,
  { from, to, commodity }: Offer,
  v: Vehicle,
  journey: number,
  arrival: number,
) {
  const vehicle = s.vehicles[v.id];
  vehicle.load = v.load;
  vehicle.cargo = commodity;
  vehicle.destination = industry(to.id, s).name;
  transfer(storeState(s, from.id, commodity)!, -v.load);
  (s.region!.loads ??= []).push({
    vehicleId: v.id,
    source: from.id,
    target: to.id,
    amount: v.load,
    commodity,
    arrival,
    returnAt: arrival + journey,
    unloaded: false,
  });
}

export function inRegionalService(s: GameState, id: string) {
  return s.region?.loads?.some((x) => x.vehicleId === id) ?? false;
}

function underway(s: GameState, w: RegionalLoad) {
  if (!w.unloaded && s.time >= w.arrival) {
    const target = industry(w.target, s);
    if (!openAt(target.loading, s.time)) return true;
    if (
      !storeConfig(w.target, w.commodity, s)?.tradeOutlet &&
      stock(s, w.target, w.commodity) + w.amount >
        storeConfig(w.target, w.commodity, s)!.capacity + 1e-6
    )
      return true;
    receive(s, w.target, w.commodity, w.amount);
    w.returnAt += s.time - w.arrival;
    const v = s.vehicles[w.vehicleId];
    v.cargo = 'Leer';
    v.load = 0;
    v.destination = null;
    w.unloaded = true;
  }
  return !w.unloaded || s.time < w.returnAt;
}

export function advanceRegionalLoads(s: GameState) {
  const region = s.region;
  if (!region) return;
  if (region.loads?.length)
    region.loads = region.loads.filter((w) => underway(s, w));
  const d = operatingRegion(s).distribution;
  if (region.nextCollection === undefined)
    region.nextCollection = s.time + d.collectionWindow;
  if (s.time < region.nextCollection || !inServiceHours(s.time)) return;
  region.nextCollection = s.time + d.collectionWindow;
  const sites = virtualSites(s);
  for (const from of sites) {
    const cars = pool(s, from.station);
    if (!cars.length) continue;
    for (const offer of offers(s, sites, from))
      if (dispatch(s, offer, cars)) break;
  }
}
