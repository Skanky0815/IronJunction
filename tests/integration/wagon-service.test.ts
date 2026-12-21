import { settleShunter, splitAndWait } from '../helpers/uncouple';
import { T3_GEOMETRY } from '../../src/shared/t3-geometry';
import { startWork } from '../helpers/cargo-work';
import { sawHead } from '../helpers/saw-zone';
import { describe, expect, it } from 'vitest';
import { loadingWorld } from '../../src/test-levels/loading-world';
import { applyCommand, tick } from '../../src/simulation/engine';
import { wagonClasses } from '../../src/simulation/wagon-classes';
import { wagonVehicle } from '../../src/simulation/wagon-vehicles';
import { standardVariant } from '../../src/simulation/vehicle-variants';
import { consistLength, COUPLER_GAP, locate } from '../../src/simulation/track';
import { storeState } from '../../src/simulation/economy-state';
import { assignTransportWagon } from '../../src/simulation/wagon-assignment';
import { planEconomy } from '../../src/simulation/economy';
import {
  createWagonOrder,
  loadAtNeighbour,
  syncCargoVehicle,
  wagonAmount,
} from '../../src/simulation/economy-wagons';
import type { Commodity, Consist, GameState } from '../../src/shared/types';
import { cargoReason } from '../../src/simulation/cargo';

const byKey = (key: string) => wagonClasses.find((c) => c.key === key)!;

function replace(s: GameState, id: string, key: string, brakeCab = false) {
  const old = s.vehicles[id];
  const order = s.orders.find((o) => o.vehicleId === id);
  const t = s.economy.transports.find((x) => x.id === order?.transportId);
  if (order?.operation === 'unload') {
    storeState(s, 'lindenau', order.commodity)!.amount += old.load;
    if (t) t.loaded -= old.load;
  }
  if (t && order) t.assigned -= order.amount;
  s.orders = s.orders.filter((o) => o.vehicleId !== id);
  s.vehicles[id] = wagonVehicle(
    byKey(key),
    { id, number: old.number, owner: old.owner },
    { ...standardVariant, brakeCab },
  );
  syncCargoVehicle(s.vehicles[id], null);
}

function produce(s: GameState, commodity: Commodity, amount: number) {
  const store = storeState(
    s,
    commodity === 'Schotter' ? 'mine' : 'saw',
    commodity,
  )!;
  store.amount += amount;
  store.produced += amount;
}

function assign(s: GameState, id: string, commodity: Commodity) {
  const v = s.vehicles[id];
  if (commodity === 'Rundholz') return loadAtNeighbour(s, v);
  if (commodity === 'Schnittholz') {
    produce(s, commodity, 20);
    planEconomy(s);
    const t = s.economy.transports.find((x) => x.commodity === commodity)!;
    return assignTransportWagon(s, t.id, v.id, wagonAmount(v, t));
  }
  const t = s.economy.transports.find((x) => x.commodity === commodity)!;
  produce(s, commodity, v.capacity);
  t.amount += v.capacity;
  syncCargoVehicle(v, createWagonOrder(s, v, t, wagonAmount(v, t)), s);
}

function deliver(site: 'mine' | 'saw', keys: [string, boolean, Commodity][]) {
  const s = loadingWorld();
  const group = s.consists[site === 'mine' ? 1 : 2];
  group.vehicleIds.forEach((id, i) => replace(s, id, keys[i][0], keys[i][1]));
  group.vehicleIds.forEach((id, i) => assign(s, id, keys[i][2]));
  const c = s.consists[0];
  c.vehicleIds = [...group.vehicleIds, ...c.vehicleIds];
  s.consists = s.consists.filter((x) => x !== group);
  applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
  moveTo(s, c, site);
  return { s, c };
}

function moveTo(s: GameState, c: Consist, site: string, distance?: number) {
  applyCommand(s, {
    type: 'planMove',
    consistId: c.id,
    edgeId: site,
    distance:
      distance ??
      (site === 'saw'
        ? sawHead(s, 10)
        : s.network.edges[site].geometry.length - 10),
  });
  applyCommand(s, { type: 'setRoute', consistId: c.id });
  applyCommand(s, { type: 'startRoute', routeId: `F-${c.id}` });
  for (let i = 0; i < 30000 && c.target !== null; i++) tick(s);
  expect(c.target, s.events.at(-1)?.message).toBeNull();
  applyCommand(s, { type: 'releaseRoute', routeId: `F-${c.id}` });
}

function switchTrack(
  s: GameState,
  c: Consist,
  site: string,
  distance?: number,
) {
  applyCommand(s, { type: 'reverse', consistId: c.id });
  moveTo(s, c, 'sawLead', 30);
  applyCommand(s, { type: 'switch', switchId: 'W19' });
  applyCommand(s, { type: 'reverse', consistId: c.id });
  moveTo(s, c, site, distance);
}

function work(s: GameState, consistId: string) {
  startWork(s, consistId);
  const c = s.consists.find((c) => c.id === consistId)!;
  expect(!!c.quarry || s.orders.some((o) => o.phase === 'working')).toBe(true);
  for (
    let i = 0;
    i < 200000 && (c.quarry || s.orders.some((o) => o.phase === 'working'));
    i++
  )
    tick(s);
  expect(c.quarry).toBeUndefined();
}

describe('Neue Wagenbauarten im Betrieb', () => {
  it('stellt Ommk und Ot ins Schotterwerk zu und belädt sie mit ihrem Ladegewicht', () => {
    const { s, c } = deliver('mine', [
      ['ommk', false, 'Schotter'],
      ['ot', false, 'Schotter'],
      ['ommk', true, 'Schotter'],
    ]);
    expect(s.vehicles['wagen-03'].length).toBeCloseTo(9.8, 6);
    expect(consistLength(s, c)).toBeCloseTo(
      T3_GEOMETRY.length + 9.1 + 5.75 + 9.8 + 3 * COUPLER_GAP,
      6,
    );
    work(s, c.id);
    expect(
      ['wagen-01', 'wagen-02', 'wagen-03'].map((id) => s.vehicles[id].load),
    ).toEqual([20, 12.5, 20]);
    expect(s.vehicles['wagen-02'].cargo).toBe('Schotter');
  });

  it.each([
    ['hh', false],
    ['hhcab', true],
  ] as const)('belädt Rungenwagen und entlädt Rundholz aus %s', (key, cab) => {
    const { s, c } = deliver('saw', [
      ['smlru', false, 'Schnittholz'],
      [key, cab, 'Rundholz'],
      ['smlru', true, 'Schnittholz'],
    ]);
    const timber = storeState(s, 'saw', 'Rundholz')!,
      before = timber.amount + timber.consumed;
    const load = s.vehicles['wagen-05'].load;
    expect(load).toBeGreaterThan(0);
    expect(load).toBeLessThanOrEqual(30);
    work(s, c.id);
    expect(
      ['wagen-04', 'wagen-05', 'wagen-06'].map((id) => s.vehicles[id].load),
    ).toEqual([14, load, 0]);
    const last = s.orders.find((o) => o.vehicleId === 'wagen-06')!;
    expect(cargoReason(s, last)).toContain('Ladezone');
    expect(s.vehicles['wagen-04'].cargo).toBe('Schnittholz');
    const logs = s.orders.find((o) => o.vehicleId === 'wagen-05')!;
    expect(cargoReason(s, logs)).toContain('Rundholzgleis');
    switchTrack(s, c, 'sawLogs');
    work(s, c.id);
    expect(s.vehicles['wagen-05'].load).toBe(0);
    expect(timber.amount + timber.consumed - before).toBeCloseTo(load, 6);
  });

  it('entlädt Rundholz am Rundholzgleis, während die Lok am Schnittholzgleis Wagen abholt', () => {
    const { s, c } = deliver('saw', [
      ['smlru', false, 'Schnittholz'],
      ['hh', false, 'Rundholz'],
      ['smlru', true, 'Schnittholz'],
    ]);
    work(s, c.id);
    splitAndWait(s, c.id, 1);
    const loco = s.consists.at(-1)!;
    switchTrack(s, loco, 'sawLogs');
    startWork(s, loco.id);
    splitAndWait(s, loco.id, 1);
    const logs = s.orders.find((o) => o.vehicleId === 'wagen-05')!;
    expect(logs.phase).toBe('working');
    const shunter = s.consists.at(-1)!;
    switchTrack(
      s,
      shunter,
      'saw',
      locate(s.network, c.path, c.head).distance -
        consistLength(s, c) -
        COUPLER_GAP,
    );
    applyCommand(s, { type: 'couple', consistId: shunter.id });
    settleShunter(s);
    expect(shunter.vehicleIds).toContain('wagen-04');
    expect(logs.phase).toBe('working');
    expect(logs.remaining).toBeGreaterThan(0);
    for (let i = 0; i < 200000 && logs.phase === 'working'; i++) tick(s);
    expect(s.vehicles['wagen-05'].load).toBe(0);
  });

  it('baut jede Bauart des Katalogs als kuppelbares Fahrzeug', () => {
    for (const c of wagonClasses) {
      const v = wagonVehicle(c, {
        id: `test-${c.key}`,
        number: 'X',
        owner: 'Test',
      });
      expect(v.model).toBe(c.model);
      expect(v.kind).toBe(c.group === 'Person' ? 'coach' : 'wagon');
      expect(v.length).toBe(c.length);
      expect(v.brakeCab).toBe(c.cab === 'always');
    }
    expect(new Set(wagonClasses.map((c) => c.model)).size).toBe(
      wagonClasses.length,
    );
  });
});
