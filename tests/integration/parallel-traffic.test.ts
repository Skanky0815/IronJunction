import { describe, expect, it } from 'vitest';
import type { GameState } from '../../src/shared/types';
import { createWorld } from '../../src/simulation/world';
import { applyCommand, tick } from '../../src/simulation/engine';
import { requestFreight } from '../../src/simulation/freight';
import { configurePassenger } from '../../src/simulation/passenger';
import { syncCargoVehicle } from '../../src/simulation/cargo';
import { occupancy } from '../../src/simulation/track';
import {
  deadlockRisk,
  entryConflict,
  type Itinerary,
} from '../../src/simulation/station-conflicts';
import { validateSave } from '../../src/persistence/save';
import { runCommands, runUntil } from '../helpers/scenario';

function clearWest() {
  const s = createWorld();
  runCommands(s, [
    { type: 'reverse', consistId: 'c1' },
    { type: 'switch', switchId: 'W07' },
    {
      type: 'move',
      consistId: 'c1',
      edgeId: 'depot',
      distance: s.network.edges.depot.geometry.length - 20,
    },
  ]);
  runUntil(s, (s) => s.consists[0].target === null);
  applyCommand(s, { type: 'releaseRoute', routeId: 'F-c1' });
  applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
  return s;
}

const inside = (s: GameState, id: string) =>
  s.consists.some((c) => c.id === id && !c.offstage);

function noOverlap(s: GameState) {
  const o = occupancy(s);
  for (let i = 0; i < o.length; i++)
    for (let j = i + 1; j < o.length; j++)
      if (o[i].vehicleId !== o[j].vehicleId && o[i].edgeId === o[j].edgeId)
        expect(
          Math.min(o[i].high, o[j].high) - Math.max(o[i].low, o[j].low),
        ).toBeLessThanOrEqual(1e-6);
}

function run(s: GameState, done: () => boolean, seen: { both: boolean }) {
  for (let i = 0; i < 400000 && !done(); i++) {
    tick(s);
    if (i % 20 === 0) noOverlap(s);
    if (inside(s, 'personenzug') && inside(s, 'uebergabe')) seen.both = true;
  }
  expect(done(), JSON.stringify([s.passenger, s.freight])).toBe(true);
}

function finishOrders(s: GameState, ids: string[]) {
  for (const o of s.orders.filter((o) => ids.includes(o.vehicleId))) {
    o.phase = 'ready';
    o.remaining = 0;
    s.vehicles[o.vehicleId].load = o.amount;
    syncCargoVehicle(s.vehicles[o.vehicleId], o);
  }
}

const move = (passes: string[], stand: string[]) => ({ passes, stand });
const passengerWestAtPlatform: Itinerary = {
  moves: [
    move(['approachEast', 'east'], ['east']),
    move(['east', 'ef', 'de', 'g1'], ['g1']),
    move(['g1', 'west', 'lead'], []),
  ],
  index: 2,
  current: ['g1'],
};
const passengerEastAtPlatform: Itinerary = {
  moves: [
    move(['lead'], ['lead']),
    move(['lead', 'west', 'g1'], ['g1']),
    move(['g1', 'de', 'ef', 'east', 'approachEast'], []),
  ],
  index: 2,
  current: ['g1'],
};
const freightInbound: Itinerary = {
  moves: [
    move(['approachEast', 'east'], ['east']),
    move(['east', 'ef', 'de', 'cd2', 'cd', 'g4'], ['g4']),
    move(['g4', 'ab2', 'ab', 'west'], ['west']),
    move(['west', 'g1'], ['g1']),
    move(['g1', 'de', 'ef', 'east', 'approachEast'], []),
  ],
  index: 0,
  current: [],
};

describe('parallele Streckendienste ohne Festfahren', () => {
  it('erkennt das gegenseitige Blockieren am Westkopf', () => {
    const atWestHead = { ...freightInbound, index: 3, current: ['west'] };
    expect(deadlockRisk(atWestHead, passengerWestAtPlatform)?.sort()).toEqual([
      'g1',
      'west',
    ]);
    const onTransferTrack = { ...freightInbound, index: 2, current: ['g4'] };
    expect(deadlockRisk(onTransferTrack, passengerWestAtPlatform)).toBeNull();
  });

  it('erlaubt die Übergabe neben einem Personenzug Richtung Lindenau', () => {
    expect(deadlockRisk(freightInbound, passengerEastAtPlatform)).toBeNull();
  });

  it('lässt den zweiten Zug einfahren und hält ihn erst vor dem gefährlichen Abschnitt', () => {
    const s = clearWest();
    configurePassenger(s, true, 1800);
    requestFreight(s);
    runUntil(s, (s) => s.passenger!.phase === 'boarding');
    const freight = s.consists.find((c) => c.id === 'uebergabe')!;
    expect(entryConflict(s, freight)).toBeNull();
    s.passenger!.dwellRemaining = 100000;
    runUntil(s, (s) => /P 802/.test(s.freight!.waitReason));
    expect(s.freight!.phase).toBe('clearingWest');
    expect(s.freight!.waitReason).toBe(
      'Gemeinsame Gleise mit P 802 (Gleis 1 · Durchfahrt, Westliche Zufahrt).',
    );
  });

  it.each([300, 420, 660])(
    'fährt Personenzüge im %i-s-Takt und Übergaben dauerhaft gemeinsam ohne Überlappung',
    { timeout: 120000 },
    (interval) => {
      const s = clearWest();
      configurePassenger(s, true, interval);
      requestFreight(s);
      const seen = { both: false };
      run(
        s,
        () =>
          s.freight!.phase === 'waiting' && s.passenger!.completedVisits >= 3,
        seen,
      );
      const delivered = s.consists.find((c) =>
        c.vehicleIds.includes('zug-wagen-1'),
      )!;
      finishOrders(s, delivered.vehicleIds);
      applyCommand(s, { type: 'readyFreight', consistId: delivered.id });
      run(
        s,
        () =>
          s.freight!.history.length === 1 && s.passenger!.completedVisits >= 6,
        seen,
      );
      expect(seen.both).toBe(true);
      expect(s.freight!.history[0].outboundIds).toHaveLength(6);
      expect(validateSave(structuredClone(s))).toEqual(s);
    },
  );
});
