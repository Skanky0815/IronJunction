import { oldExitSignals } from '../helpers/legacy';
import { expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { applyCommand, tick } from '../../src/simulation/engine';
import {
  signalAspect,
  switchLockReason,
} from '../../src/simulation/signalling';
import { validateSave } from '../../src/persistence/save';
function prepared() {
  const s = createWorld();
  applyCommand(s, {
    type: 'prepareRoute',
    signalId: 'SpW',
    edgeId: 'g1',
    distance: 300,
  });
  return s;
}
it('bereitet ohne Lokauftrag eine Signal-Gleis-Fahrstraße vor und verriegelt den wirklichen Fahrweg', () => {
  const s = prepared(),
    c = s.consists[0];
  expect(c.plan).toBeUndefined();
  expect(c.target).toBeNull();
  expect(s.consists).toHaveLength(3);
  expect(s.preparedRoutes).toHaveLength(1);
  expect(s.preparedRoutes[0].signalId).toBe('SpW');
  expect(s.preparedRoutes[0].edgeId).toBe('g1');
  expect(switchLockReason(s, 'W01')).toContain('V-SpW');
  expect(signalAspect(s, 'SpW')).toBe('proceed');
  expect(signalAspect(s, 'A')).toBe('halt');
  applyCommand(s, { type: 'switch', switchId: 'W01' });
  expect(s.network.switches[0].active).toBe('g1');
  for (let i = 0; i < 100; i++) tick(s);
  expect(c.head).toBe(160);
  expect(validateSave(s)).toEqual(s);
  applyCommand(s, { type: 'releasePreparedRoute', routeId: 'V-SpW' });
  expect(switchLockReason(s, 'W01')).toBeNull();
  expect(signalAspect(s, 'SpW')).toBe('halt');
});
it('übernimmt die vorbereitete Fahrstraße atomar in eine passende spätere Fahrt mit anderem Haltepunkt', () => {
  const s = prepared();
  applyCommand(s, {
    type: 'planMove',
    consistId: 'c1',
    edgeId: 'g1',
    distance: 250,
  });
  applyCommand(s, { type: 'setRoute', consistId: 'c1' });
  expect(s.preparedRoutes.map((p) => p.usedBy)).toEqual(['c1']);
  expect(s.reservations[0].phase).toBe('set');
  expect(switchLockReason(s, 'W01')).toContain('F-c1');
  expect(s.consists[0].head).toBe(160);
  expect(validateSave(s)).toEqual(s);
  applyCommand(s, { type: 'startRoute', routeId: 'F-c1' });
  for (let i = 0; i < 15000 && s.consists[0].target !== null; i++) tick(s);
  expect(s.consists[0].status).toBe('Ziel erreicht');
  expect(validateSave(s)).toEqual(s);
});
it('blockiert widersprüchliche Vorbereitungen und übernimmt eine Fahrstraße bei Ablehnung nicht', () => {
  const s = prepared();
  applyCommand(s, {
    type: 'prepareRoute',
    signalId: 'A',
    edgeId: 'g1',
    distance: 200,
  });
  expect(s.preparedRoutes).toHaveLength(1);
  expect(s.events.at(-1)?.kind).toBe('warning');
  applyCommand(s, { type: 'movementMode', consistId: 'c1', mode: 'train' });
  applyCommand(s, {
    type: 'planMove',
    consistId: 'c1',
    edgeId: 'g1',
    distance: 250,
  });
  applyCommand(s, { type: 'setRoute', consistId: 'c1' });
  expect(s.reservations).toHaveLength(0);
  expect(s.preparedRoutes).toHaveLength(1);
  expect(s.consists[0].target).toBeNull();
  expect(validateSave(s)).toEqual(s);
});
it('prüft den ganzen später verlängerten Fahrweg und behält die Vorbereitung bei Fremdbelegung', () => {
  const s = createWorld();
  applyCommand(s, {
    type: 'prepareRoute',
    signalId: 'A',
    edgeId: 'g1',
    distance: 150,
  });
  const blocker = s.consists[2];
  blocker.path = [{ edgeId: 'g1', direction: 1 }];
  blocker.head = 280;
  applyCommand(s, { type: 'movementMode', consistId: 'c1', mode: 'train' });
  applyCommand(s, {
    type: 'planMove',
    consistId: 'c1',
    edgeId: 'g1',
    distance: 300,
  });
  applyCommand(s, { type: 'setRoute', consistId: 'c1' });
  expect(s.reservations).toHaveLength(0);
  expect(s.preparedRoutes).toHaveLength(1);
  expect(s.events.at(-1)?.message).toContain('freien Fahrweg');
});
it('stellt automatisch unter Sperrprüfung, rollt bei belegtem Ziel alle Weichen zurück und erlaubt manuelles Signalstellen', () => {
  const s = createWorld();
  applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
  const points = s.network.switches.map((sw) => sw.active);
  // Train route into the occupied Gl2 block: rejected, points restored.
  applyCommand(s, {
    type: 'prepareRoute',
    signalId: 'A',
    edgeId: 'g2',
    distance: 150,
  });
  expect(s.preparedRoutes).toHaveLength(0);
  expect(s.events.at(-1)?.message).toContain('Gleis 2');
  expect(s.network.switches.map((sw) => sw.active)).toEqual(points);
  applyCommand(s, { type: 'signal', signalId: 'SpW', enabled: false });
  applyCommand(s, {
    type: 'prepareRoute',
    signalId: 'SpW',
    edgeId: 'g2',
    distance: 150,
  });
  expect(s.preparedRoutes).toHaveLength(1);
  expect(switchLockReason(s, 'W02')).toContain('V-SpW');
  expect(signalAspect(s, 'SpW')).toBe('halt');
  applyCommand(s, { type: 'signal', signalId: 'SpW', enabled: true });
  expect(signalAspect(s, 'SpW')).toBe('proceed');
  expect(validateSave(s)).toEqual(s);
});
it('speichert Vorbereitungen deterministisch und verwirft manipulierte Ressourcen oder Weichenlagen', () => {
  const s = prepared();
  expect(validateSave(s)).toEqual(s);
  const bad = structuredClone(s);
  bad.preparedRoutes[0].reservation.switches = [];
  expect(() => validateSave(bad)).toThrow('vorbereitete Fahrstraße');
  const wrong = structuredClone(s);
  wrong.network.switches[0].active = 'ab';
  expect(() => validateSave(wrong)).toThrow();
  const duplicate = structuredClone(s);
  duplicate.preparedRoutes.push(structuredClone(duplicate.preparedRoutes[0]));
  expect(() => validateSave(duplicate)).toThrow('vorbereitete Fahrstraße');
});
it('migriert v7-Spielstände ohne Vorbereitung oder Positionsänderung nach v8', () => {
  const s = createWorld();
  applyCommand(s, {
    type: 'move',
    consistId: 'c1',
    edgeId: 'g1',
    distance: 300,
  });
  for (let i = 0; i < 100; i++) tick(s);
  oldExitSignals(s);
  const old: Record<string, unknown> = { ...structuredClone(s), version: 7 };
  delete old.preparedRoutes;
  const before = structuredClone(old),
    loaded = validateSave(old);
  expect(old).toEqual(before);
  expect(loaded.preparedRoutes).toEqual([]);
  expect(loaded.consists).toEqual(s.consists);
  expect(loaded.reservations).toEqual(s.reservations);
});

import { entryClear } from '../../src/simulation/traffic';
it('lässt die T11 trotz vorbereiteter westlicher Einfahrt bis zum Signal heranfahren und den Weg übernehmen', () => {
  const outbound = createWorld();
  applyCommand(outbound, {
    type: 'prepareRoute',
    signalId: 'B',
    edgeId: 'lead',
    distance: 320,
  });
  expect(outbound.preparedRoutes).toHaveLength(1);
  expect(entryClear(outbound, 'west')).toBe(false);
  const s = createWorld(),
    shunter = s.consists[0];
  shunter.path = [{ edgeId: 'depot', direction: 1 }];
  shunter.head = s.network.edges.depot.geometry.length - 20;
  applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
  applyCommand(s, {
    type: 'prepareRoute',
    signalId: 'V',
    edgeId: 'g1',
    distance: 300,
  });
  expect(s.preparedRoutes).toHaveLength(1);
  expect(entryClear(s, 'west')).toBe(true);
  applyCommand(s, { type: 'passengerSchedule', enabled: true, interval: 900 });
  const c = s.consists.find((c) => c.id === 'personenzug')!;
  s.passenger!.direction = 'eastbound';
  c.offstage = 'west';
  c.path = [{ edgeId: 'lead', direction: -1 }];
  expect(validateSave(s)).toEqual(s);
  for (let i = 0; i < 30000 && s.passenger!.phase !== 'boarding'; i++) tick(s);
  expect(s.passenger!.phase).toBe('boarding');
  expect(s.preparedRoutes).toHaveLength(0);
  expect(validateSave(s)).toEqual(s);
});
