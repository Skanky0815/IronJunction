import { expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { applyCommand, tick } from '../../src/simulation/engine';
import { occupancy } from '../../src/simulation/track';
import { blockReports, blockTouches } from '../../src/simulation/blocks';
import {
  admissionConflict,
  switchLockReason,
} from '../../src/simulation/signalling';
import { detectRoute } from '../../src/simulation/detected-routes';
import { validateSave } from '../../src/persistence/save';
import { yard } from '../helpers/yard';
import type { GameState } from '../../src/shared/types';

function release(s: GameState) {
  for (const r of [...s.reservations])
    applyCommand(s, { type: 'releaseRoute', routeId: r.id });
}
function run(s: GameState) {
  for (let i = 0; i < 20000 && s.consists.some((c) => c.target !== null); i++)
    tick(s);
  release(s);
}

it('hält jeden tatsächlich belegten Block eines langen Verbandes besetzt, bis der letzte Wagen ihn geräumt hat', () => {
  const s = createWorld(),
    c = s.consists[0];
  // T3 couples the three wagons on Gl2 ...
  yard(s, 'g2');
  applyCommand(s, {
    type: 'move',
    consistId: c.id,
    edgeId: 'g2',
    distance: 300,
  });
  run(s);
  applyCommand(s, { type: 'couple', consistId: c.id });
  applyCommand(s, { type: 'reverse', consistId: c.id });
  // ... and pulls the train out to the western approach.
  applyCommand(s, {
    type: 'move',
    consistId: c.id,
    edgeId: 'west',
    distance: 60,
  });
  const seen = new Set<string>();
  for (let i = 0; i < 20000 && c.target !== null; i++) {
    tick(s);
    const parts = occupancy(s).filter((o) => o.consistId === c.id);
    for (const report of blockReports(s)) {
      const touched = parts.some((o) => blockTouches(report.block, o));
      // Occupied exactly while any vehicle of the train is inside.
      expect(report.occupants.includes(c.id)).toBe(touched);
      if (touched) {
        expect(report.state).toBe('occupied');
        seen.add(report.block.id);
      }
    }
  }
  expect(c.target).toBeNull();
  // The train crossed several blocks, including the turnout areas.
  expect(seen.has('block-W02')).toBe(true);
  expect(seen.has('block-W01')).toBe(true);
  const g2 = blockReports(s).find((r) =>
    r.block.ranges.some((x) => x.edgeId === 'g2' && x.low > 40),
  )!;
  expect(g2.occupants).not.toContain(c.id);
});

it('nennt Verband und Gegenfahrstraße als Wartegrund, ohne dass die Anzeige etwas auflöst', () => {
  const s = createWorld();
  yard(s, 'g2');
  // Train route into Gl2: names the parked wagons.
  const train = detectRoute(s, 'A')!;
  expect(admissionConflict(s, train.reservation)).toContain(
    'belegt durch Om 41201 + 2 Fahrzeuge',
  );
  // Prepared SpW route; A now conflicts with that concrete route.
  applyCommand(s, { type: 'lockDetectedRoute', signalId: 'SpW' });
  const before = structuredClone(s);
  const reason = admissionConflict(s, detectRoute(s, 'A')!.reservation)!;
  expect(reason).toContain('Fahrstraßenkonflikt mit V-SpW');
  expect(reason).toContain('Signal SpW');
  expect(switchLockReason(s, 'W01')).toContain('V-SpW (Signal SpW');
  // Reading the display never changes reservations or routes.
  blockReports(s);
  expect(s).toEqual(before);
  expect(validateSave(s)).toEqual(s);
});

it('zeigt manuell und automatisch dieselben Belegungs- und Wartegründe', () => {
  const reasons = (['manual', 'automatic'] as const).map((mode) => {
    const s = createWorld(),
      c = s.consists[0];
    applyCommand(s, { type: 'interlockingMode', mode });
    yard(s, 'g2');
    applyCommand(s, { type: 'movementMode', consistId: c.id, mode: 'train' });
    applyCommand(s, { type: 'signal', signalId: 'A', enabled: true });
    applyCommand(s, {
      type: 'move',
      consistId: c.id,
      edgeId: 'g2',
      distance: 150,
    });
    expect(c.target).toBeNull();
    return {
      message: s.events.at(-1)!.message,
      blocks: blockReports(s).map((r) => [r.block.id, r.state, r.occupants]),
    };
  });
  expect(reasons[0]).toEqual(reasons[1]);
  expect(reasons[0].message).toContain('belegt durch');
});
