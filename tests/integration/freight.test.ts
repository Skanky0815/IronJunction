import { syncCargoVehicle } from '../../src/simulation/cargo';
import { describe, expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { applyCommand, tick } from '../../src/simulation/engine';
import { occupancy } from '../../src/simulation/track';
import { validateSave } from '../../src/persistence/save';
import { readyReason } from '../../src/simulation/freight';
import type { GameState } from '../../src/shared/types';

function until(s: GameState, done: () => boolean) {
  for (let i = 0; i < 50000 && !done(); i++) {
    tick(s);
    const c = s.consists.find((c) => c.id === s.freight?.consistId);
    const r = s.reservations.find((r) => r.consistId === c?.id);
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
      s.consists.find((c) => c.id === 'uebergabe')?.status,
  ).toBe(true);
}
function clearWest(s: GameState) {
  applyCommand(s, { type: 'reverse', consistId: 'c1' });
  applyCommand(s, { type: 'switch', switchId: 'W07' });
  applyCommand(s, {
    type: 'move',
    consistId: 'c1',
    edgeId: 'depot',
    distance: s.network.edges.depot.geometry.length - 20,
  });
  until(s, () => s.consists[0].target === null);
  applyCommand(s, { type: 'releaseRoute', routeId: 'F-c1' });
}
describe('automatische Übergabe mit G 8.1', () => {
  it('bringt sechs persistente Wagen, setzt um, kuppelt den gemeldeten Zug und fährt gesichert aus', () => {
    const s = createWorld();
    clearWest(s);
    applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
    applyCommand(s, { type: 'requestFreight' });
    expect(Object.keys(s.vehicles)).toHaveLength(14);
    expect(validateSave(s)).toEqual(s);
    until(s, () => s.freight?.phase === 'waiting');
    expect(validateSave(s)).toEqual(s);
    const delivered = s.consists.find((c) =>
      c.vehicleIds.includes('zug-wagen-1'),
    )!;
    expect(delivered.vehicleIds).toHaveLength(6);
    expect(
      occupancy(s)
        .filter((o) => delivered.vehicleIds.includes(o.vehicleId))
        .every((o) => o.edgeId === 'g4'),
    ).toBe(true);
    expect(readyReason(s, delivered)).toContain('Wagenaufträge');
    for (const o of s.orders.filter((o) =>
      delivered.vehicleIds.includes(o.vehicleId),
    )) {
      o.phase = 'ready';
      o.remaining = 0;
      s.vehicles[o.vehicleId].load = o.amount;
      syncCargoVehicle(s.vehicles[o.vehicleId], o);
    }
    expect(readyReason(s, delivered)).toBeNull();
    const ids = s.consists.flatMap((c) => c.vehicleIds).sort();
    applyCommand(s, { type: 'readyFreight', consistId: delivered.id });
    const invalid = structuredClone(s),
      invalidOrder = invalid.orders.find(
        (o) => o.vehicleId === delivered.vehicleIds[0],
      )!;
    invalidOrder.phase = 'pending';
    invalidOrder.remaining = invalidOrder.duration;
    invalid.vehicles[invalidOrder.vehicleId].load = 0;
    syncCargoVehicle(invalid.vehicles[invalidOrder.vehicleId], invalidOrder);
    expect(() => validateSave(invalid)).toThrow('Abholzug enthält unfertige');
    const shunter = s.consists[0],
      parkedPath = structuredClone(shunter.path),
      parkedHead = shunter.head;
    shunter.path = [{ edgeId: 'g4', direction: -1 }];
    shunter.head = s.network.edges.g4.geometry.length - 300;
    for (let i = 0; i < 80; i++) tick(s);
    expect(s.freight!.waitReason).toContain('anderen Verband');
    expect(s.consists.find((c) => c.id === 'uebergabe')!.vehicleIds).toEqual([
      'g8-01',
    ]);
    expect(validateSave(s)).toEqual(s);
    shunter.path = parkedPath;
    shunter.head = parkedHead;
    const before = [...delivered.vehicleIds];
    applyCommand(s, { type: 'split', consistId: delivered.id, after: 2 });
    expect(delivered.vehicleIds).toEqual(before);
    until(s, () => s.freight?.phase === 'departing');
    expect(validateSave(s)).toEqual(s);
    until(s, () => s.freight?.phase === 'complete');
    const train = s.consists.find((c) => c.id === 'uebergabe')!;
    expect(train.vehicleIds).toEqual([
      'g8-01',
      ...s.freight!.incomingIds.toReversed(),
    ]);
    expect(
      occupancy(s)
        .filter((o) => o.consistId === train.id)
        .every((o) => o.edgeId === 'approachEast'),
    ).toBe(true);
    expect(s.consists.flatMap((c) => c.vehicleIds).sort()).toEqual(ids);
    expect(new Set(ids).size).toBe(14);
    expect(validateSave(s)).toEqual(s);
    expect(train.offstage).toBe('east');
    const firstIds = [...s.freight!.incomingIds];
    until(s, () => s.freight!.visit === 2);
    expect(s.freight!.incomingIds.every((id) => !firstIds.includes(id))).toBe(
      true,
    );
    expect(
      s.consists
        .find((c) => c.id === 'lindenau-1')!
        .vehicleIds.slice()
        .sort(),
    ).toEqual(firstIds.slice().sort());
    expect(s.orders).toHaveLength(18);
    expect(Object.keys(s.vehicles)).toHaveLength(20);
    expect(validateSave(s)).toEqual(s);
    until(s, () => s.freight!.phase === 'waiting');
    const second = s.consists.find((c) =>
      c.vehicleIds.includes(s.freight!.incomingIds[0]),
    )!;
    for (const o of s.orders.filter((o) =>
      second.vehicleIds.includes(o.vehicleId),
    )) {
      o.phase = 'ready';
      o.remaining = 0;
      s.vehicles[o.vehicleId].load = o.amount;
      syncCargoVehicle(s.vehicles[o.vehicleId], o);
    }
    applyCommand(s, { type: 'readyFreight', consistId: second.id });
    until(s, () => s.freight!.phase === 'complete');
    expect(s.freight!.history).toHaveLength(2);
    expect(s.orders.filter((o) => o.phase === 'collected')).toHaveLength(12);
    expect(validateSave(s)).toEqual(s);
  });
  it('wartet auf gesperrte Hauptsignale und setzt nach Laden deterministisch fort', () => {
    const s = createWorld();
    clearWest(s);
    applyCommand(s, { type: 'signal', signalId: 'N', enabled: false });
    applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
    applyCommand(s, { type: 'requestFreight' });
    until(s, () => s.freight?.phase === 'atSignal');
    for (let i = 0; i < 100; i++) tick(s);
    expect(s.freight?.phase).toBe('atSignal');
    expect(s.freight?.waitReason).toContain('Signal N');
    const train = s.consists.find((c) => c.id === 'uebergabe')!,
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
