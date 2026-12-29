import { transferBusyReason } from '../../src/simulation/freight-request';
import { orderDestination } from '../../src/simulation/economy-wagons';
import { storeState } from '../../src/simulation/economy-state';
import { parkShunterInShed } from '../../src/simulation/fixed-timetable';
import { describe, expect, it } from 'vitest';
import { loadingWorld } from '../../src/test-levels/loading-world';
import { applyCommand, tick } from '../../src/simulation/engine';
import { occupancy } from '../../src/simulation/track';
import { validateSave } from '../../src/persistence/save';
import { readyReason } from '../../src/simulation/freight';
import type { CargoOrder, GameState } from '../../src/shared/types';
import { finishOrders } from '../helpers/cargo';

function until(s: GameState, done: () => boolean) {
  for (let i = 0; i < 120000 && !done(); i++) {
    tick(s);
    const c = s.consists.find((c) => c.id === s.freight?.consistId);
    const r = s.reservations.find((r) => r.consistId === c?.id);
    if (c?.target !== null && c?.movementMode === 'train') {
      expect(c?.vehicleIds.slice(0, 2)).toEqual([
        s.freight!.locomotiveId,
        'uebergabe-pw',
      ]);
    }
    if (
      c &&
      c.vehicleIds.length > 1 &&
      r?.phase === 'active' &&
      ['approaching', 'arriving', 'departing'].includes(s.freight!.phase)
    ) {
      expect(c.movementMode).toBe('train');
      expect(r.mode).toBe('train');
    }
  }
  expect(
    done(),
    JSON.stringify(s.freight) +
      ' ' +
      s.consists.find((c) => c.id === s.freight?.consistId)?.status,
  ).toBe(true);
}
function reopen(s: GameState, o: CargoOrder) {
  o.phase = 'pending';
  o.remaining = o.duration;
  s.vehicles[o.vehicleId].load = o.operation === 'load' ? 0 : o.amount;
  s.vehicles[o.vehicleId].cargo = o.operation === 'load' ? 'Leer' : o.commodity;
  s.vehicles[o.vehicleId].destination = orderDestination(o, s);
}
function clearWest(s: GameState) {
  parkShunterInShed(s);
}
describe('automatische Übergabe mit G 8.1', () => {
  it('bringt bedarfsgerechte persistente Wagen mit Pw, setzt um, kuppelt den gemeldeten Zug und fährt gesichert aus', () => {
    const s = loadingWorld();
    clearWest(s);
    applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
    applyCommand(s, { type: 'requestFreight' });
    const firstCount = s.freight!.incomingIds.length;
    expect(firstCount).toBeGreaterThan(0);
    expect(Object.keys(s.vehicles)).toHaveLength(
      9 + s.transfers.parkedWagons.length + firstCount,
    );
    expect(validateSave(s)).toEqual(s);
    until(s, () => s.freight?.phase === 'waiting');
    expect(validateSave(s)).toEqual(s);
    const delivered = s.consists.find((c) =>
      c.vehicleIds.includes('zug-wagen-1'),
    )!;
    expect(delivered.vehicleIds).toEqual(s.freight!.incomingIds);
    expect(
      occupancy(s)
        .filter((o) => delivered.vehicleIds.includes(o.vehicleId))
        .every((o) => o.edgeId === 'g4'),
    ).toBe(true);
    expect(readyReason(s, delivered)).toContain('Wagenaufträge');
    finishOrders(s, delivered.vehicleIds);
    expect(readyReason(s, delivered)).toBeNull();
    const ids = s.consists.flatMap((c) => c.vehicleIds).sort();
    applyCommand(s, { type: 'readyFreight', consistId: delivered.id });
    const invalid = structuredClone(s),
      invalidOrder = invalid.orders.find((o) =>
        delivered.vehicleIds.includes(o.vehicleId),
      )!;
    reopen(invalid, invalidOrder);
    expect(() => validateSave(invalid)).toThrow('Abholzug enthält unfertige');
    const shunter = s.consists[0],
      parkedPath = structuredClone(shunter.path),
      parkedHead = shunter.head;
    shunter.path = [{ edgeId: 'g4', direction: -1 }];
    shunter.head = s.network.edges.g4.geometry.length - 300;
    for (let i = 0; i < 80; i++) tick(s);
    expect(s.freight!.waitReason).toContain('anderen Verband');
    expect(
      s.consists.find((c) => c.id === s.freight?.consistId)!.vehicleIds,
    ).toEqual(['g8-01', 'uebergabe-pw']);
    expect(validateSave(s)).toEqual(s);
    shunter.path = parkedPath;
    shunter.head = parkedHead;
    const before = [...delivered.vehicleIds];
    applyCommand(s, { type: 'split', consistId: delivered.id, after: 2 });
    expect(delivered.vehicleIds).toEqual(before);
    until(s, () => s.freight?.phase === 'departing');
    expect(validateSave(s)).toEqual(s);
    const late = structuredClone(s);
    late.time = 23 * 3600;
    until(late, () => late.freight!.waitReason.includes('09:00–17:00'));
    expect(late.freight!.phase).toBe('departing');
    expect(late.freight!.history).toHaveLength(0);
    const resumed = validateSave(late);
    resumed.time = (24 + 10) * 3600;
    until(resumed, () => resumed.freight?.phase === 'complete');
    expect(resumed.freight!.history).toHaveLength(1);
    until(s, () => s.freight?.phase === 'complete');
    const train = s.consists.find((c) => c.id === s.freight?.consistId)!;
    expect(train.vehicleIds).toEqual([
      'g8-01',
      'uebergabe-pw',
      ...s.freight!.incomingIds.toReversed(),
    ]);
    expect(
      occupancy(s)
        .filter((o) => o.consistId === train.id)
        .every((o) => o.edgeId === 'approachEast'),
    ).toBe(true);
    expect(s.consists.flatMap((c) => c.vehicleIds).sort()).toEqual(ids);
    expect(new Set(ids).size).toBe(ids.length);
    expect(validateSave(s)).toEqual(s);
    expect(train.offstage).toBe('east');
    const firstIds = [...s.freight!.incomingIds];
    const store = storeState(s, 'saw', 'Rundholz')!;
    store.consumed += store.amount;
    store.amount = 0;
    s.freight!.enabled = true;
    s.freight!.interval = 60;
    s.freight!.nextDue = s.time;
    const next = s.time + 120;
    until(s, () => s.time >= next && !transferBusyReason(s));
    expect(s.freight).toMatchObject({ visit: 1, phase: 'complete' });
    applyCommand(s, { type: 'requestFreight' });
    expect(s.freight).toMatchObject({ visit: 2, enabled: false });
    expect(s.freight!.incomingIds.every((id) => !firstIds.includes(id))).toBe(
      true,
    );
    expect(
      s.consists
        .find((c) => c.id === 'lindenau-1')!
        .vehicleIds.slice()
        .sort(),
    ).toEqual(firstIds.slice().sort());
    expect(s.orders.every((o) => s.vehicles[o.vehicleId])).toBe(true);
    const secondCount = s.freight!.incomingIds.length;
    expect(Object.keys(s.vehicles)).toHaveLength(
      9 + s.transfers.parkedWagons.length + firstCount + secondCount,
    );
    expect(validateSave(s)).toEqual(s);
    until(s, () => s.freight!.phase === 'waiting');
    const second = s.consists.find((c) =>
      c.vehicleIds.includes(s.freight!.incomingIds[0]),
    )!;
    finishOrders(s, second.vehicleIds);
    applyCommand(s, { type: 'readyFreight', consistId: second.id });
    until(s, () => s.freight!.phase === 'complete');
    expect(s.freight!.history).toHaveLength(2);
    const departed = s.freight!.history.flatMap((h) => h.outboundIds);
    expect(departed).toHaveLength(firstCount + secondCount);
    expect(
      s.orders
        .filter((o) => departed.includes(o.vehicleId))
        .every((o) => o.phase === 'collected'),
    ).toBe(true);
    expect(departed.every((id) => s.vehicles[id].load === 0)).toBe(true);
    expect(validateSave(s)).toEqual(s);
  });
  it('wartet auf gesperrte Hauptsignale und setzt nach Laden deterministisch fort', () => {
    const s = loadingWorld();
    clearWest(s);
    applyCommand(s, { type: 'signal', signalId: 'N', enabled: false });
    applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
    applyCommand(s, { type: 'requestFreight' });
    until(s, () => s.freight?.phase === 'atSignal');
    for (let i = 0; i < 100; i++) tick(s);
    expect(s.freight?.phase).toBe('atSignal');
    expect(s.freight?.waitReason).toContain('Signal N');
    const train = s.consists.find((c) => c.id === s.freight?.consistId)!,
      head = train.head;
    applyCommand(s, {
      type: 'move',
      consistId: train.id,
      edgeId: 'g4',
      distance: 100,
    });
    expect(train.head).toBe(head);
    expect(train.target).toBeNull();
    applyCommand(s, { type: 'signal', signalId: 'N', enabled: true });
    until(s, () => s.freight?.phase === 'arriving');
    for (let i = 0; i < 300; i++) tick(s);
    const loaded = validateSave(s);
    for (let i = 0; i < 2000; i++) {
      tick(s);
      tick(loaded);
    }
    expect(loaded).toEqual(s);
    const broken = structuredClone(s);
    broken.freight!.incomingIds.pop();
    expect(() => validateSave(broken)).toThrow('Übergabedienst');
  });
});
