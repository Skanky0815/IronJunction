import { assignLoad } from '../helpers/freight-orders';
import { tickCargo } from '../../src/simulation/cargo';
import {
  tickParkedCargo,
  PARKED_CARGO_DELAY,
} from '../../src/simulation/parked-cargo';
import { expect, it } from 'vitest';
import { validateSave } from '../../src/persistence/save';
import type { GameState } from '../../src/shared/types';
import { storeState } from '../../src/simulation/economy-state';
import { applyCommand } from '../../src/simulation/engine';
import { parked } from '../../src/simulation/level-kit';
import { freeLineEngine } from '../../src/simulation/line-engine-plan';
import { locate } from '../../src/simulation/track';
import { transferBook } from '../../src/simulation/transfer-book';
import { wagonLockedForTransfer } from '../../src/simulation/transfer-wagon-note';
import { afterDistrictImports, allVehicles } from '../helpers/collection';
import {
  ENGINE,
  lineJob,
  lineTrain,
  runFor,
} from '../helpers/distribution-yard';

const timber = 'hafen-sml';
const trip = (s: GameState) => s.transfers.trips[0];
const reload = (s: GameState) => validateSave(JSON.parse(JSON.stringify(s)));
const order = (s: GameState, id: string) =>
  s.orders.find((o) => o.vehicleId === id)!;
const transport = (s: GameState, id: string) =>
  s.economy.transports.find((t) => t.id === id)!;

function timberBalance(s: GameState, site: string) {
  const store = storeState(s, site, 'Schnittholz')!;
  return store.amount + store.consumed - store.produced;
}

function assemble(s: GameState, local?: string) {
  const rows = transferBook(s);
  const wagon = (station: string) =>
    rows
      .find((r) => r.id === station)!
      .ready.find((id) => s.vehicles[id].brakeCab)!;
  const van = Object.keys(s.vehicles).find((id) => /^dg-.*-0$/.test(id))!;
  const ids = [van, timber, wagon('lindenau'), local ?? wagon('falkenried')];
  applyCommand(s, {
    type: 'cancelTransport',
    transportId: s.economy.transports.find(
      (t) => t.from === 'f1' && t.to === 'g4' && !t.cancelled,
    )!.id,
  });
  for (const c of s.consists)
    c.vehicleIds = c.vehicleIds.filter((id) => !ids.includes(id));
  s.consists = s.consists.filter((c) => c.vehicleIds.length);
  s.consists.push(parked('uebergabe', ids, 'g2', 300, 'Bereit'));
  return ids;
}

function handOver(s: GameState, van: string) {
  applyCommand(s, {
    type: 'handToLineEngine',
    locomotiveId: ENGINE,
    vehicleId: van,
    neighbourId: 'falkenried',
  });
  expect(lineJob(s)?.phase, s.events.at(-1)?.message).toBe('leavingShed');
  expect(wagonLockedForTransfer(s, timber)).toBe(true);
  expect(runFor(s, () => lineJob(s)?.phase === 'brakeTest', 15)).toBe(true);
  expect(s.vehicles[timber].orderId).toBeNull();
  expect(
    runFor(s, () => trip(s)?.served === 1, 30),
    lineJob(s)?.waitReason,
  ).toBe(true);
}

function deliverTimber(s: GameState, wagonIds: string[]) {
  const locomotiveId = 'hafen-t16';
  applyCommand(s, {
    type: 'planShunting',
    locomotiveId,
    steps: [
      { kind: 'couple', wagonIds, label: 'Rückfahrt übernehmen' },
      { kind: 'drive', edgeId: 'g4', distance: 280, label: 'Ladehof' },
      { kind: 'detach', wagonIds, label: 'Abstellen' },
    ],
  });
  applyCommand(s, { type: 'startShunting', locomotiveId });
  const plan = s.shunting.find((job) => job.locomotiveId === locomotiveId)!;
  expect(
    runFor(s, () => plan.status === 'done', 20),
    plan.reason,
  ).toBe(true);
  expect(runFor(s, () => s.vehicles[timber].load === 0, 20)).toBe(true);
}

it('fährt die gemeinsame Übergabe ab Westhafen über Falkenried nach Lindenau und stellt die Rückladung am Ladehof zu', () => {
  let s = afterDistrictImports('westhafen', false);
  s.interlockingMode = 'automatic';
  s.paused = false;
  const fleet = Object.keys(s.vehicles);
  const ids = assemble(s);
  const [van, , onward, local] = ids;
  const coal = order(s, onward);
  const fish = order(s, local);
  const source = timberBalance(s, 'falkenried');
  const yard = timberBalance(s, 'g4');
  handOver(s, van);
  expect(trip(s).calls!.map((c) => c.station)).toEqual([
    'falkenried',
    'lindenau',
    'falkenried',
  ]);
  const cut = trip(s).calls![0].parked;
  expect(s.consists.find((c) => c.id === cut)?.vehicleIds).toEqual([local]);
  expect(transport(s, fish.transportId).delivered).toBe(fish.amount);
  expect(transport(s, coal.transportId).delivered).toBe(0);
  expect(s.vehicles[onward].load).toBe(coal.amount);
  allVehicles(s, fleet);

  s = reload(s);
  expect(runFor(s, () => trip(s)?.served === 2, 30)).toBe(true);
  expect(transport(s, coal.transportId).delivered).toBe(coal.amount);
  expect(s.vehicles[timber].load).toBe(0);
  expect(timberBalance(s, 'falkenried')).toBeCloseTo(source);
  expect(runFor(s, () => trip(s)?.served === 3, 30)).toBe(true);
  expect(s.consists.some((c) => c.id === cut)).toBe(false);
  expect(lineTrain(s).vehicleIds.toSorted()).toEqual(
    [ENGINE, ...ids].toSorted(),
  );
  expect(timberBalance(s, 'falkenried')).toBeCloseTo(source - 8);
  const load = order(s, timber);
  expect(load).toMatchObject({
    from: 'falkenried',
    to: 'g4',
    commodity: 'Schnittholz',
    amount: 8,
    operation: 'unload',
    phase: 'pending',
  });
  expect(
    runFor(s, () => trip(s)?.phase === 'returning', 45),
    lineJob(s)?.waitReason,
  ).toBe(true);
  expect(transport(s, load.transportId)).toMatchObject({
    loaded: 8,
    delivered: 0,
  });
  allVehicles(s, fleet);

  s = reload(s);
  expect(
    runFor(s, () => !lineJob(s), 30),
    lineTrain(s).status,
  ).toBe(true);
  expect(s.transfers.trips).toHaveLength(0);
  const engine = lineTrain(s);
  expect(engine.vehicleIds).toEqual([ENGINE]);
  expect(locate(s.network, engine.path, engine.head).edgeId).toBe('stall3');
  expect(freeLineEngine(s)).toBe(ENGINE);
  expect(wagonLockedForTransfer(s, timber)).toBe(false);
  const returned = s.consists.find((c) => c.vehicleIds.includes(van))!;
  expect(returned.vehicleIds.toSorted()).toEqual(ids.toSorted());
  expect(s.vehicles[timber].load).toBe(8);
  expect(timberBalance(s, 'g4')).toBeCloseTo(yard);
  deliverTimber(s, [...returned.vehicleIds]);
  expect(transport(s, load.transportId).status).toBe('fulfilled');
  expect(transport(s, load.transportId).delivered).toBeCloseTo(8);
  expect(timberBalance(s, 'g4')).toBeCloseTo(yard + 8);
  expect(timberBalance(s, 'falkenried')).toBeCloseTo(source - 8);
  expect(transport(s, fish.transportId).delivered).toBe(fish.amount);
  expect(transport(s, coal.transportId).delivered).toBe(coal.amount);
  allVehicles(reload(s), fleet);
}, 120000);

it('liefert Fisch ohne Dg-Fischimport und behält den Nm beim Speichern auf der Leerrückfahrt', () => {
  let s = afterDistrictImports('westhafen', false);
  s.interlockingMode = 'automatic';
  s.paused = false;
  const id = 'hafen-nm';
  const fleet = Object.keys(s.vehicles);
  const number = s.vehicles[id].number;
  const ledger = () => {
    const store = storeState(s, 'falkenried', 'Seefisch')!;
    return store.amount + store.consumed;
  };
  const initial = ledger();
  assignLoad(s, id, 'k1', 'falkenried', 'Seefisch');
  tickParkedCargo(s, 1);
  s.time += PARKED_CARGO_DELAY;
  tickParkedCargo(s, 1);
  const o = order(s, id);
  tickCargo(s, o.duration);
  expect(o.phase).toBe('ready');
  const load = s.vehicles[id].load;
  expect(load).toBeGreaterThan(0);
  const [van] = assemble(s, id);
  handOver(s, van);
  expect(ledger()).toBeCloseTo(initial + load);
  expect(transport(s, o.transportId).delivered).toBeCloseTo(load);
  expect(runFor(s, () => trip(s)?.served === 3, 60)).toBe(true);
  expect(runFor(s, () => trip(s)?.phase === 'returning', 45)).toBe(true);
  s = reload(s);
  expect(lineTrain(s).vehicleIds).toContain(id);
  expect(s.vehicles[id]).toMatchObject({ number, load: 0, cargo: 'Leer' });
  expect(runFor(s, () => !lineJob(s), 30)).toBe(true);
  allVehicles(reload(s), fleet);
}, 120000);
