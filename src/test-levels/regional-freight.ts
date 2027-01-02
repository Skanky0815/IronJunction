import {
  advanceDistrictFreight,
  districtReserve,
} from '../simulation/district-freight';
import { assignTransportWagon } from '../simulation/wagon-assignment';
import { regionalSites } from '../levels/network/regional-sites';
import { addBranches } from './branch-stock';
import { stockVehicle } from '../simulation/station-stock';
import { selectPair } from '../levels/network/linked-pair';
import { startLinkedStations } from '../linked/start';
import { globalId } from '../linked/vehicle-ids';
import { demandMatched } from '../simulation/economy-demand';
import {
  createTransport,
  updateTransports,
} from '../simulation/economy-transport';
import { storeState, freeCapacity } from '../simulation/economy-state';
import { syncCargoVehicle } from '../simulation/cargo';
import { parked } from '../simulation/level-kit';

import type { GameState } from '../shared/types';
import type { RegionalFreight } from '../shared/regional-freight';
import type { FreightRegion } from '../simulation/regional-freight';

function formation(s: GameState, wagon: string) {
  const units = [
    stockVehicle({ id: 'holz-pwg-1', wagon: 'pwg', number: 'Pwg 41301' }),
    stockVehicle({ id: 'holz-pwg-2', wagon: 'pwg', number: 'Pwg 41302' }),
    stockVehicle({
      id: 'holz-t3',
      engine: 'Preußische T 3',
      number: 'T 3 · 6102',
    }),
  ];
  for (const v of units) s.vehicles[v.id] = v;
  return ['lok-01', units[0].id, wagon, units[1].id, units[2].id];
}

function timberDelivery(s: GameState, wagon: string) {
  const delivery = s.economy.transports.find(
    (t) =>
      !t.cancelled &&
      t.from === 'saw' &&
      t.to === 'westhafen' &&
      t.commodity === 'Schnittholz',
  )!;
  assignTransportWagon(s, delivery.id, wagon, delivery.amount);
  return delivery;
}

function prepareTimber(s: GameState) {
  const wagon = 'rungenwagen';
  const transport = timberDelivery(s, wagon);
  const order = s.orders.find((o) => o.vehicleId === wagon)!;
  const store = storeState(s, 'saw', order.commodity)!;
  if (store.amount < order.amount)
    throw Error('Zu wenig Schnittholz am Sägewerk.');
  store.amount -= order.amount;
  transport.loaded = order.amount;
  order.remaining = 0;
  order.phase = 'ready';
  s.vehicles[wagon].load = order.amount;
  syncCargoVehicle(s.vehicles[wagon], order, s);
  updateTransports(s);
  const loco = s.consists.find((c) => c.vehicleIds.includes('lok-01'))!;
  const car = s.consists.find((c) => c.vehicleIds.includes(wagon))!;
  if (loco.vehicleIds.length !== 1 || car.vehicleIds.length !== 1)
    throw Error('Übergabe nicht frei.');
  s.consists = s.consists.filter((c) => c !== car);
  Object.assign(
    loco,
    parked(loco.id, formation(s, wagon), 'g4', 180, 'Bereit zur Übergabe'),
  );
  return { wagon, amount: order.amount };
}

function reserveTimber(s: GameState, amount: number) {
  const d = s.economy.demands.find(
    (d) =>
      d.industryId === 'g4' &&
      d.kind === 'receive' &&
      d.commodity === 'Schnittholz' &&
      d.status === 'open',
  );
  if (
    !d ||
    d.amount - demandMatched(s, d) < amount ||
    freeCapacity(s, 'g4', 'Schnittholz') < amount
  )
    throw Error('Kein offener Holzbedarf am Ladehof.');
  return createTransport(s, d, 'falkenried', amount);
}

export function freightPreview(): FreightRegion {
  const pair = selectPair('falkenried', 'westhafen');
  const [home, port] = startLinkedStations(pair, false, regionalSites());
  const { state: s } = home;
  const run = timberRun(home, port);
  for (const station of [home, port]) {
    station.state.linked!.freightRun = run;
    station.state.interlockingMode = 'automatic';
  }
  run.port = {
    sites: port.state.linked!.regionalSites!,
    economy: port.state.economy,
  };
  addBranches(s);
  s.paused = true;
  s.speed = 64;
  return { home, port, run, transfers: [] };
}

function timberRun(
  home: FreightRegion['home'],
  port: FreightRegion['port'],
): RegionalFreight {
  const s = home.state;
  const { wagon, amount } = prepareTimber(s);
  const transport = reserveTimber(port.state, amount);
  return {
    wagon: globalId(wagon, home.id),
    number: s.vehicles[wagon].number,
    amount,
    load: amount,
    phase: 'ready',
    homeward: false,
    delivered: 0,
    reserved: false,
    times: {},
    transportId: transport.id,
    demand: port.state.economy.demands.find((d) => d.id === transport.demandId)!
      .amount,
    stock: storeState(port.state, 'g4', 'Schnittholz')!.amount,
  };
}

export function districtPreview(shortage = false) {
  const region = freightPreview();
  const home = region.home.state;
  const port = region.port.state;
  storeState(home, 'kleinwalde', 'Salz')!.amount += 11;
  region.run.district = districtReserve(home, port);
  if (shortage) {
    storeState(home, 'grossstadt', 'Kohle')!.amount -= 205;
    storeState(home, 'oststadt', 'Kohle')!.amount -= 72;
    storeState(home, 'rosenburg', 'Kohle')!.amount -= 20;
  }
  advanceDistrictFreight(home, port);
  return region;
}
