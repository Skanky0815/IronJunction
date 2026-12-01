import { oldExitSignals } from '../helpers/legacy';
import { expect, it } from 'vitest';
import { applyCommand, tick } from '../../src/simulation/engine';
import { createWorld } from '../../src/simulation/world';
import { locate, occupancy } from '../../src/simulation/track';
import { validateSave } from '../../src/persistence/save';
import { yard } from '../helpers/yard';
import type { GameState } from '../../src/shared/types';
function until(s: GameState, done: () => boolean) {
  for (let i = 0; i < 30000 && !done(); i++) tick(s);
  expect(done(), s.consists[0].status).toBe(true);
}
it('fährt nach Zielwahl sofort und hält am Ziel ohne Festlegen, Starten oder manuelle Auflösung', () => {
  const s = createWorld(),
    c = s.consists[0];
  s.interlockingMode = 'automatic';
  applyCommand(s, {
    type: 'driveTo',
    consistId: c.id,
    edgeId: 'g1',
    distance: 300,
  });
  expect(c.target).not.toBeNull();
  expect(s.reservations[0].phase).toBe('active');
  expect(c.journey).toEqual({ edgeId: 'g1', distance: 300 });
  expect(validateSave(s)).toEqual(s);
  until(s, () => !c.journey);
  expect(c.target).toBeNull();
  expect(c.speed).toBe(0);
  expect(c.status).toBe('Ziel erreicht');
  expect(s.reservations).toHaveLength(0);
  applyCommand(s, {
    type: 'driveTo',
    consistId: c.id,
    edgeId: 'g1',
    distance: 350,
  });
  until(s, () => !c.journey);
  expect(locate(s.network, c.path, c.head).distance).toBe(350);
});
it('wartet manuell am roten Rangiersignal und übernimmt nach Freigabe eine passende Vorbereitung ohne weitere Befehle', () => {
  const s = createWorld(),
    c = s.consists[0];
  applyCommand(s, { type: 'signal', signalId: 'SpW', enabled: false });
  applyCommand(s, {
    type: 'driveTo',
    consistId: c.id,
    edgeId: 'g1',
    distance: 300,
  });
  until(s, () => c.target === null);
  expect(c.head).toBe(175);
  expect(c.journey?.distance).toBe(300);
  expect(s.reservations).toHaveLength(0);
  expect(validateSave(s)).toEqual(s);
  applyCommand(s, {
    type: 'prepareRoute',
    signalId: 'SpW',
    edgeId: 'g1',
    distance: 250,
  });
  for (let i = 0; i < 100; i++) tick(s);
  expect(c.head).toBe(175);
  expect(s.preparedRoutes).toHaveLength(1);
  applyCommand(s, { type: 'signal', signalId: 'SpW', enabled: true });
  tick(s);
  expect(c.target).not.toBeNull();
  expect(s.preparedRoutes.map((p) => p.usedBy)).toEqual([c.id]);
  expect(s.reservations[0].phase).toBe('active');
  until(s, () => !c.journey);
  expect(locate(s.network, c.path, c.head).distance).toBe(300);
  expect(validateSave(s)).toEqual(s);
});
it('merkt den Auftrag bei falschen manuellen Weichen und fährt nach Korrektur weiter', () => {
  const s = createWorld(),
    c = s.consists[0];
  applyCommand(s, {
    type: 'driveTo',
    consistId: c.id,
    edgeId: 'g2',
    distance: 150,
  });
  until(s, () => c.target === null);
  expect(c.head).toBe(175);
  expect(c.journey?.edgeId).toBe('g2');
  yard(s, 'g2');
  applyCommand(s, { type: 'lockDetectedRoute', signalId: 'SpW' });
  applyCommand(s, { type: 'signal', signalId: 'SpW', enabled: true });
  tick(s);
  expect(c.target).not.toBeNull();
  until(s, () => !c.journey);
  expect(locate(s.network, c.path, c.head).edgeId).toBe('g2');
  expect(validateSave(s)).toEqual(s);
});
it('behält Haltanforderungen und Gegenfahrtsperren trotz vorbereiteter Fahrstraße bei', () => {
  const s = createWorld(),
    c = s.consists[0];
  applyCommand(s, { type: 'signal', signalId: 'SpW', enabled: false });
  applyCommand(s, {
    type: 'prepareRoute',
    signalId: 'SpW',
    edgeId: 'g1',
    distance: 150,
  });
  applyCommand(s, {
    type: 'driveTo',
    consistId: c.id,
    edgeId: 'g1',
    distance: 300,
  });
  until(s, () => c.target === null);
  const other = s.consists[2];
  other.path = [{ edgeId: 'g1', direction: -1 }];
  other.head = s.network.edges.g1.geometry.length - 250;
  applyCommand(s, { type: 'signal', signalId: 'SpW', enabled: true });
  tick(s);
  // Shunting ends at a physical coupling halt; it must never enter a wagon.
  until(s, () => !c.journey);
  expect(c.stopReason).toBe('occupied');
  const o = occupancy(s);
  for (let i = 0; i < o.length; i++)
    for (let j = i + 1; j < o.length; j++)
      if (o[i].vehicleId !== o[j].vehicleId && o[i].edgeId === o[j].edgeId)
        expect(
          Math.min(o[i].high, o[j].high) - Math.max(o[i].low, o[j].low),
        ).toBeLessThanOrEqual(1e-6);
});
it('beachtet für Zugfahrten Hauptsignale, ignoriert Hp0 beim Rangieren und bricht einen Warteauftrag ab', () => {
  const s = createWorld(),
    c = s.consists[0];
  s.interlockingMode = 'automatic';
  applyCommand(s, { type: 'movementMode', consistId: c.id, mode: 'train' });
  applyCommand(s, { type: 'signal', signalId: 'A', enabled: false });
  applyCommand(s, {
    type: 'driveTo',
    consistId: c.id,
    edgeId: 'g1',
    distance: 300,
  });
  until(s, () => c.target === null);
  expect(c.head).toBe(180);
  applyCommand(s, { type: 'stop', consistId: c.id });
  expect(c.journey).toBeUndefined();
  applyCommand(s, { type: 'signal', signalId: 'A', enabled: true });
  for (let i = 0; i < 100; i++) tick(s);
  expect(c.head).toBe(180);
  applyCommand(s, { type: 'movementMode', consistId: c.id, mode: 'shunt' });
  applyCommand(s, { type: 'signal', signalId: 'A', enabled: false });
  applyCommand(s, {
    type: 'driveTo',
    consistId: c.id,
    edgeId: 'g1',
    distance: 300,
  });
  until(s, () => !c.journey);
  expect(locate(s.network, c.path, c.head).distance).toBe(300);
});
it('speichert einen Signalwarteauftrag deterministisch und migriert vorgemerkte v8-Ziele', () => {
  const s = createWorld();
  applyCommand(s, { type: 'signal', signalId: 'SpW', enabled: false });
  applyCommand(s, {
    type: 'driveTo',
    consistId: 'c1',
    edgeId: 'g1',
    distance: 300,
  });
  until(s, () => s.consists[0].target === null);
  const loaded = validateSave(s);
  applyCommand(s, { type: 'lockDetectedRoute', signalId: 'SpW' });
  applyCommand(loaded, { type: 'lockDetectedRoute', signalId: 'SpW' });
  applyCommand(s, { type: 'signal', signalId: 'SpW', enabled: true });
  applyCommand(loaded, { type: 'signal', signalId: 'SpW', enabled: true });
  for (let i = 0; i < 1000; i++) {
    tick(s);
    tick(loaded);
  }
  expect(loaded).toEqual(s);
  const base = createWorld();
  applyCommand(base, {
    type: 'planMove',
    consistId: 'c1',
    edgeId: 'g1',
    distance: 300,
  });
  oldExitSignals(base);
  const raw = { ...base, version: 8 };
  const next = validateSave(raw);
  expect(next.consists[0].journey).toEqual({ edgeId: 'g1', distance: 300 });
  tick(next);
  expect(next.consists[0].target).not.toBeNull();
});
it('bricht einen fahrenden Auftrag mit endlicher Betriebsbremsung ab und setzt ihn nachher nicht fort', () => {
  const s = createWorld(),
    c = s.consists[0];
  s.interlockingMode = 'automatic';
  applyCommand(s, {
    type: 'driveTo',
    consistId: c.id,
    edgeId: 'g1',
    distance: 300,
  });
  for (let i = 0; i < 220; i++) tick(s);
  const head = c.head;
  applyCommand(s, { type: 'stop', consistId: c.id });
  expect(c.speed).toBeGreaterThan(0);
  expect(s.reservations).toHaveLength(1);
  expect(validateSave(s)).toEqual(s);
  until(s, () => c.target === null);
  expect(c.head).toBeGreaterThan(head);
  expect(c.journey).toBeUndefined();
  expect(s.reservations).toHaveLength(0);
  const stopped = c.head;
  for (let i = 0; i < 100; i++) tick(s);
  expect(c.head).toBe(stopped);
  expect(c.status).toBe('Angehalten');
});
