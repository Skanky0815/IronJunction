import { expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { applyCommand, tick } from '../../src/simulation/engine';
import { locate, occupancy } from '../../src/simulation/track';
import {
  signalAspect,
  switchLockReason,
} from '../../src/simulation/signalling';
import { validateSave } from '../../src/persistence/save';
import { yard } from '../helpers/yard';
import type { GameState } from '../../src/shared/types';

function until(s: GameState, done: () => boolean, max = 30000) {
  for (let i = 0; i < max && !done(); i++) tick(s);
  expect(done(), s.consists[0].status).toBe(true);
}
// SpW → Gl1 with the current points, then the T3 drives through it.
function passSpWRoute(mode: 'manual' | 'automatic') {
  const s = createWorld(),
    c = s.consists[0];
  applyCommand(s, { type: 'interlockingMode', mode });
  applyCommand(s, { type: 'lockDetectedRoute', signalId: 'SpW' });
  expect(s.preparedRoutes).toHaveLength(1);
  applyCommand(s, { type: 'signal', signalId: 'SpW', enabled: true });
  applyCommand(s, {
    type: 'driveTo',
    consistId: c.id,
    edgeId: 'g1',
    distance: 300,
  });
  until(s, () => !c.journey && c.target === null);
  expect(locate(s.network, c.path, c.head)).toMatchObject({
    edgeId: 'g1',
    distance: 300,
  });
  return { s, c };
}

it('hält die Fahrstraße im manuellen Modus nach vollständiger Durchfahrt bis zur Auflösung durch den Spieler', () => {
  const { s, c } = passSpWRoute('manual');
  // The movement itself is finished and released its own reservation ...
  expect(s.reservations).toHaveLength(0);
  // ... but the interlocking route stays locked as used route.
  expect(s.preparedRoutes).toHaveLength(1);
  const route = s.preparedRoutes[0];
  expect(route.usedBy).toBe(c.id);
  expect(switchLockReason(s, 'W01')).toContain(route.id);
  // The passed signal shows Halt and grants no further movement.
  expect(signalAspect(s, 'SpW')).toBe('halt');
  // Points and conflicting routes stay locked.
  const before = s.network.switches.map((sw) => sw.active);
  applyCommand(s, { type: 'switch', switchId: 'W01' });
  expect(s.network.switches.map((sw) => sw.active)).toEqual(before);
  applyCommand(s, { type: 'lockDetectedRoute', signalId: 'A' });
  expect(s.preparedRoutes).toHaveLength(1);
  applyCommand(s, { type: 'lockDetectedRoute', signalId: 'SpW' });
  expect(s.events.at(-1)?.message).toContain('bereits gesperrt');
  // Pause and save/load keep the used route.
  for (let i = 0; i < 200; i++) tick(s);
  expect(s.preparedRoutes[0].usedBy).toBe(c.id);
  expect(validateSave(JSON.parse(JSON.stringify(s)))).toEqual(s);
  // Explicit release by the player frees the points again.
  applyCommand(s, { type: 'releasePreparedRoute', routeId: route.id });
  expect(s.preparedRoutes).toHaveLength(0);
  expect(switchLockReason(s, 'W01')).toBeNull();
  applyCommand(s, { type: 'switch', switchId: 'W01' });
  expect(s.network.switches.map((sw) => sw.active)).not.toEqual(before);
  expect(validateSave(s)).toEqual(s);
});

it('löst die Fahrstraße im Automatikmodus unverändert nach der Durchfahrt auf', () => {
  const { s } = passSpWRoute('automatic');
  expect(s.reservations).toHaveLength(0);
  expect(s.preparedRoutes).toHaveLength(0);
  expect(switchLockReason(s, 'W01')).toBeNull();
  expect(validateSave(s)).toEqual(s);
});

it('speichert eine befahrene Rangierfahrstraße mit darin abgestellten Wagen konsistent', () => {
  const s = createWorld(),
    c = s.consists[0];
  applyCommand(s, { type: 'interlockingMode', mode: 'manual' });
  yard(s, 'g2');
  applyCommand(s, {
    type: 'prepareRoute',
    signalId: 'SpW',
    edgeId: 'g2',
    distance: 400,
  });
  const stop = s.preparedRoutes[0].distance;
  applyCommand(s, { type: 'signal', signalId: 'SpW', enabled: true });
  applyCommand(s, {
    type: 'driveTo',
    consistId: c.id,
    edgeId: 'g2',
    distance: 400,
  });
  until(s, () => !c.journey && c.target === null);
  applyCommand(s, { type: 'couple', consistId: c.id });
  expect(c.vehicleIds).toHaveLength(4);
  // Set down one wagon inside the used route.
  applyCommand(s, { type: 'split', consistId: c.id, after: 1 });
  expect(
    occupancy(s)
      .filter((o) => o.edgeId === 'g2')
      .map((o) => o.consistId),
  ).toContain(c.id);
  expect(s.preparedRoutes[0]).toMatchObject({ usedBy: c.id, distance: stop });
  expect(validateSave(JSON.parse(JSON.stringify(s)))).toEqual(s);
});

it('migriert v19-Spielstände ohne befahrene Fahrstraßen nach v21 und weist manipulierte v19-Stände ab', () => {
  const s = createWorld();
  applyCommand(s, { type: 'lockDetectedRoute', signalId: 'SpW' });
  const old = { ...structuredClone(s), version: 19 },
    before = structuredClone(old);
  const loaded = validateSave(old);
  expect(old).toEqual(before);
  expect(loaded.version).toBe(22);
  expect(loaded.preparedRoutes).toEqual(s.preparedRoutes);
  const bad = structuredClone(old);
  (bad.preparedRoutes[0] as { usedBy?: string }).usedBy = 'c1';
  expect(() => validateSave(bad)).toThrow('vorbereitete Fahrstraße');
});
