import { settleShunter } from '../helpers/uncouple';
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
  expect(s.reservations).toHaveLength(0);
  expect(s.preparedRoutes).toHaveLength(1);
  const route = s.preparedRoutes[0];
  expect(route.usedBy).toBe(c.id);
  expect(switchLockReason(s, 'W01')).toContain('Signal Fw · Hs W');
  expect(signalAspect(s, 'SpW')).toBe('proceed');
  const before = s.network.switches.map((sw) => sw.active);
  applyCommand(s, { type: 'switch', switchId: 'W01' });
  expect(s.network.switches.map((sw) => sw.active)).toEqual(before);
  applyCommand(s, { type: 'lockDetectedRoute', signalId: 'A' });
  expect(s.preparedRoutes).toHaveLength(1);
  applyCommand(s, { type: 'lockDetectedRoute', signalId: 'SpW' });
  expect(s.events.at(-1)?.message).toContain('bereits gesperrt');
  for (let i = 0; i < 200; i++) tick(s);
  expect(s.preparedRoutes[0].usedBy).toBe(c.id);
  expect(validateSave(JSON.parse(JSON.stringify(s)))).toEqual(s);
  applyCommand(s, { type: 'releasePreparedRoute', routeId: route.id });
  expect(s.events.at(-1)?.message).toContain('auf Halt stellen');
  expect(s.preparedRoutes).toHaveLength(1);
  expect(switchLockReason(s, 'W01')).toContain('Signal Fw · Hs W');
  applyCommand(s, { type: 'signal', signalId: 'SpW', enabled: false });
  expect(signalAspect(s, 'SpW')).toBe('halt');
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
  settleShunter(s);
  expect(c.vehicleIds).toHaveLength(4);
  applyCommand(s, { type: 'split', consistId: c.id, after: 1 });
  settleShunter(s);
  expect(
    occupancy(s)
      .filter((o) => o.edgeId === 'g2')
      .map((o) => o.consistId),
  ).toContain(c.id);
  expect(s.preparedRoutes[0]).toMatchObject({ usedBy: c.id, distance: stop });
  expect(validateSave(JSON.parse(JSON.stringify(s)))).toEqual(s);
});
