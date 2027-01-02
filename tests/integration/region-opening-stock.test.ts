import { parked } from '../../src/simulation/level-kit';
import { loadingZone } from '../../src/simulation/loading-zones';
import { releaseUnloadedWagons } from '../../src/simulation/cargo-release';
import { expect, it } from 'vitest';
import { validateSave } from '../../src/persistence/save';
import type { GameState } from '../../src/shared/types';
import { startRegion } from '../../src/simulation/region-start';
import {
  planCollection,
  collectOrders,
} from '../../src/simulation/collection-plan';
import { advanceRegionalLoads } from '../../src/simulation/regional-loads';
import {
  reservedAt,
  stock,
  storeState,
} from '../../src/simulation/economy-state';
import { tickProduction } from '../../src/simulation/economy-production';
import { produceOvernight } from '../../src/simulation/night-production';
import { regionalBalance } from '../../src/simulation/regional-balance';
import { cargoSpec } from '../../src/simulation/wagon-classes';
import { tickCargo } from '../../src/simulation/cargo';
import {
  PARKED_CARGO_DELAY,
  tickParkedCargo,
} from '../../src/simulation/parked-cargo';
import { stockAt } from '../../src/simulation/transfer-wagon-need';
import { DAY } from '../../src/simulation/service-day';
import { allVehicles } from '../helpers/collection';
import { assignLoad } from '../helpers/freight-orders';

const reload = (s: GameState) => validateSave(JSON.parse(JSON.stringify(s)));
const fish = (s: GameState) => storeState(s, 'k1', 'Seefisch')!;
const cold = (s: GameState) =>
  Object.values(s.vehicles).filter((v) => cargoSpec(v.model, 'Seefisch'));
const hour = 3600;
function shift(s: GameState) {
  for (let i = 8; i < 18; i++) {
    tickProduction(s, hour);
    s.time += hour;
  }
}

it.each(['westhafen', 'falkenried', 'kleinwalde'] as const)(
  'trennt Fischbestand, Anlandung und Import in %s',
  (id) => {
    const s = startRegion(id);
    expect(fish(s)).toMatchObject({ amount: 30, produced: 15 });
    expect(
      regionalBalance(s).find((x) => x.commodity === 'Seefisch'),
    ).toMatchObject({ demand: 64, supply: 90, imports: 0, surplus: 26 });
    expect(
      s
        .region!.district!.trains.find((t) => t.number === 6102)!
        .wagons.some((w) => w.commodity === 'Seefisch'),
    ).toBe(false);
    expect(cold(s)).toHaveLength(6);
    expect(new Set(cold(s).map((v) => v.number)).size).toBe(6);
    expect(cold(s).every((v) => v.load === 0 && v.capacity >= 15)).toBe(true);
    allVehicles(reload(s), Object.keys(s.vehicles));
  },
);

it('hält die Anlandung bei vollem Lager auch über Nacht an', () => {
  let s = startRegion('westhafen');
  shift(s);
  expect(fish(s)).toMatchObject({ amount: 90, produced: 75 });
  s = reload(s);
  produceOvernight(s, s.time, DAY + 8 * hour);
  s.time = DAY + 8 * hour;
  shift(s);
  expect(fish(s)).toMatchObject({ amount: 90, produced: 75 });
});

it('schafft mit einem echten Vollwagen Platz für zwölf Anlandungen', () => {
  const s = startRegion('westhafen');
  assignLoad(s, 'hafen-nm', 'k1', 'g4', 'Seefisch');
  const o = s.orders.find((x) => x.vehicleId === 'hafen-nm')!;
  expect(o.duration).toBe(900);
  tickParkedCargo(s, 0.05);
  s.time += PARKED_CARGO_DELAY;
  tickParkedCargo(s, 1);
  tickCargo(s, o.duration);
  expect(s.vehicles['hafen-nm'].load).toBe(15);
  shift(s);
  expect(fish(s)).toMatchObject({ amount: 90, produced: 90 });
});

it('holt nur den tatsächlich bereitgestellten Nm ab und ersetzt ihn nicht vor seiner Rückkehr', () => {
  const s = startRegion('falkenried');
  const peer = 'westhafen';
  const [v] = cold(s);
  const place = s.transfers.parkedWagons.find((w) => w.vehicleId === v.id)!;
  const identity = {
    id: v.id,
    number: v.number,
    owner: v.owner,
    homeStation: v.homeStation,
  };
  const here = s.consists.find((c) => c.vehicleIds.includes(v.id))!;
  const groups = s.consists.filter((c) =>
    cold(s).some((x) => c.vehicleIds.includes(x.id)),
  );
  s.consists = s.consists.filter((c) => !groups.includes(c));
  const order = s.economy.transports.find(
    (t) => t.from === peer && t.commodity === 'Seefisch',
  )!;
  const offered = () =>
    planCollection(s, peer, false).wagons.filter((w) => w.order === order);
  const before = stock(s, peer, 'Seefisch');
  const fleet = Object.keys(s.vehicles);
  expect(collectOrders(s, peer, offered())).toEqual([]);
  expect(stock(s, peer, 'Seefisch')).toBe(before);
  s.consists.push(here);
  expect(collectOrders(s, peer, offered())).toEqual([v.id]);
  expect(s.vehicles[v.id]).toMatchObject({ ...identity, load: 15 });
  expect(stock(s, peer, 'Seefisch')).toBe(before - 15);
  const delivery = s.orders.find((o) => o.vehicleId === v.id)!;
  const cut = parked(
    'zustellung',
    [v.id],
    delivery.site,
    loadingZone(s.network, delivery.site).high - 2,
    'Zustellung',
  );
  s.consists.push(cut);
  s.time = 9 * hour;
  order.amount += 5;
  expect(offered()).toEqual([]);
  expect(Object.keys(s.vehicles)).toEqual(fleet);
  expect(s.transfers.pickups).toEqual([]);
  tickParkedCargo(s, 1);
  s.time += PARKED_CARGO_DELAY;
  tickParkedCargo(s, 1);
  tickCargo(s, delivery.duration);
  releaseUnloadedWagons(s);
  expect(v.load).toBe(0);
  expect(order.delivered).toBe(15);
  expect(offered()).toEqual([]);
  s.consists = s.consists.filter((c) => c !== cut);
  here.vehicleIds = [v.id];
  s.consists.push(here);
  s.transfers.parkedWagons.push(place);
  expect(collectOrders(s, peer, offered())).toEqual([v.id]);
  expect(s.vehicles[v.id]).toMatchObject({ ...identity, load: 5 });
  expect(stock(s, peer, 'Seefisch')).toBe(before - 20);
});

it('bindet denselben Nm bei virtueller Zustellung bis nach der gespeicherten Leerrückfahrt', () => {
  let s = startRegion('falkenried');
  const fleet = Object.keys(s.vehicles);
  const initial = stock(s, 'g4', 'Seefisch');
  s.time = s.region!.nextCollection!;
  advanceRegionalLoads(s);
  const run = s.region!.loads!.find(
    (w) => w.source === 'k1' && w.target === 'g4',
  )!;
  expect(run.amount).toBe(15);
  expect(stock(s, 'g4', 'Seefisch')).toBe(initial);
  s = reload(s);
  s.time = run.arrival;
  advanceRegionalLoads(s);
  expect(stock(s, 'g4', 'Seefisch')).toBeCloseTo(initial + run.amount);
  expect(s.vehicles[run.vehicleId].load).toBe(0);
  s = reload(s);
  expect(stockAt(s, 'westhafen')).not.toContain(run.vehicleId);
  s.time = run.returnAt;
  advanceRegionalLoads(s);
  expect(stockAt(s, 'westhafen')).toContain(run.vehicleId);
  allVehicles(reload(s), fleet);
});

it('bilanziert zwei Schichten in Kleinwalde mit virtuellem K1 und endlichem Umlauf', () => {
  let s = startRegion('kleinwalde');
  const fleet = Object.keys(s.vehicles);
  const ids = new Set(cold(s).map((v) => v.id));
  const balance = () =>
    s.economy.industries
      .flatMap((i) => i.stores)
      .filter((x) => x.commodity === 'Seefisch')
      .reduce(
        (n, x) => n + x.amount + x.consumed + (x.sold ?? 0) - x.produced,
        0,
      ) + cold(s).reduce((sum, v) => sum + v.load, 0);
  const opening = balance();
  for (let day = 0; day < 2; day++) {
    if (day) {
      produceOvernight(s, s.time, DAY + 8 * hour);
      s.time = DAY + 8 * hour;
    }
    const until = day * DAY + 21 * hour;
    while (s.time < until) {
      tickProduction(s, 60);
      s.time += 60;
      advanceRegionalLoads(s);
    }
    expect(fish(s).produced).toBe((day + 1) * 90);
    expect(balance()).toBeCloseTo(opening);
    expect(new Set(cold(s).map((v) => v.id))).toEqual(ids);
    s = reload(s);
    allVehicles(s, fleet);
  }
});

it('schützt die fürs Bw reservierte Kohle vor dem Ortsverbrauch in Eichenfeld', () => {
  const s = startRegion('westhafen', false);
  const held = reservedAt(s, 'eichenfeld', 'Kohle');
  expect(held).toBeGreaterThan(0);
  const coal = storeState(s, 'eichenfeld', 'Kohle')!;
  coal.amount = held;
  tickProduction(s, hour);
  expect(coal.amount).toBe(held);
  produceOvernight(s, s.time + hour, s.time + 2 * hour);
  expect(coal.amount).toBe(held);
  coal.amount += 1;
  tickProduction(s, hour);
  expect(coal.amount).toBeLessThan(held + 1);
  expect(coal.amount).toBeGreaterThanOrEqual(held);
});
