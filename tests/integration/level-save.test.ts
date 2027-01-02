import { assignLoad } from '../helpers/freight-orders';
import { expect, it } from 'vitest';
import { stationKeys } from '../../src/shared/district';
import { freshStation } from '../helpers/stations';
import { validateSave } from '../../src/persistence/save';
import { assignableWagons } from '../../src/simulation/wagon-assignment';
import { tick } from '../../src/simulation/engine';
import { tickCargo } from '../../src/simulation/cargo';
import { dispatchLocalLoads } from '../../src/simulation/local-delivery';
import { updateTransports } from '../../src/simulation/economy-transport';
import type { GameState } from '../../src/shared/types';

function prepareOrder(s: GameState) {
  for (const t of s.economy.transports) {
    const [option] = assignableWagons(s, t);
    if (!option) continue;
    assignLoad(s, option.vehicle.id, t.from, t.to, t.commodity);
    break;
  }
}

function stored(s: GameState) {
  return validateSave(JSON.parse(JSON.stringify(s)));
}

it.each(stationKeys)(
  'prüft in %s Lager, Warenbilanz, Aufträge und Übergaben',
  (id) => {
    const s = freshStation(id);
    const store = s.economy.industries[0].stores[0];
    const amount = store.amount;
    store.amount = -1;
    expect(() => stored(s)).toThrow(/Lagerbestand/);
    store.amount = amount;
    store.produced += 1;
    expect(() => stored(s)).toThrow(/Warenbilanz/);
    store.produced -= 1;
    s.transfers.serial = -1;
    expect(() => stored(s)).toThrow(/Übergabefahrt/);
    s.transfers.serial = 0;
    if (!s.orders.length) {
      s.interlockingMode = 'automatic';
      s.paused = false;
      for (
        let tickIndex = 0;
        tickIndex < 72000 && !s.orders.length;
        tickIndex++
      ) {
        if (tickIndex % 100 === 0) prepareOrder(s);
        tick(s);
      }
      stored(s);
    }
    const order = s.orders[0];
    expect(order).toBeDefined();
    order.amount += 100;
    expect(() => stored(s)).toThrow(/Wagenauftrag/);
  },
  90000,
);

it('akzeptiert im Hafen den Wechsel von Beladung zu örtlicher Entladung', () => {
  const s = freshStation('westhafen');
  assignLoad(s, 'hafen-nm', 'k1', 'g4');
  const order = s.orders.find((o) => o.to === 'g4' || o.to === 'bw')!;
  order.phase = 'working';
  tickCargo(s, order.duration);
  dispatchLocalLoads(s);
  updateTransports(s);
  expect(order.operation).toBe('unload');
  expect(stored(s).orders).toEqual(s.orders);
  order.site = 'kwRamp';
  expect(() => stored(s)).toThrow(/Wagenauftrag/);
}, 60000);
it('prüft in Kleinwalde den im Level festgelegten Partner und die Richtzeiten', () => {
  const s = freshStation('kleinwalde');
  expect(stored(s).orders).toEqual(s.orders);
  s.guideTimes = { arrival: s.time + 1 };
  expect(() => stored(s)).toThrow(/Richtzeiten/);
  s.guideTimes = {};
  s.orders[0].from = 'westhafen';
  expect(() => stored(s)).toThrow(/Wagenauftrag/);
});
it('verwirft fremde Dienste und Betriebsdaten auch ohne Fahrplan', () => {
  const s = freshStation('westhafen', false);
  s.passenger = freshStation('falkenried').passenger;
  expect(() => stored(s)).toThrow(/Zugdienste/);
  const other = freshStation('falkenried', false);
  other.guideTimes = {};
  expect(() => stored(other)).toThrow(/Betriebsdaten/);
}, 60000);
it('lädt den getrennten Wagenzug beim Lokumlauf und erkennt falsche Verweise', () => {
  const s = freshStation('westhafen');
  s.interlockingMode = 'automatic';
  const r = s.scheduledRuns!.find(
    (r) => r.service === 'passenger' && !r.counter,
  )!;
  s.time = r.due;
  s.paused = false;
  for (let i = 0; i < 60000 && !r.coachId; i++) tick(s);
  expect(r.coachId).toBeTruthy();
  const loaded = stored(s);
  expect(loaded.interlockingMode).toBe('automatic');
  expect(loaded.scheduledRuns).toEqual(s.scheduledRuns);
  const copy = loaded.scheduledRuns!.find((x) => x.consistId === r.consistId)!;
  copy.track = 'g1';
  expect(() => stored(loaded)).toThrow(/Zuglauf/);
  r.coachId = 'fremd';
  expect(() => stored(s)).toThrow(/Zuglauf/);
}, 90000);
