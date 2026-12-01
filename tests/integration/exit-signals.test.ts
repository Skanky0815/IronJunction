import { expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { applyCommand, tick } from '../../src/simulation/engine';
import { locate } from '../../src/simulation/track';
import { signalAspect } from '../../src/simulation/signalling';
import { validateSave } from '../../src/persistence/save';
import { yard } from '../helpers/yard';
import { oldExitSignals } from '../helpers/legacy';
import type { GameState } from '../../src/shared/types';
function until(s: GameState, done: () => boolean) {
  for (let i = 0; i < 20000 && !done(); i++) tick(s);
  expect(done(), s.consists[0].status).toBe(true);
}
it('stellt Bahnsteig- und Gruppenausfahrsignale beidseitig vor die Einmündungsweichen', () => {
  const s = createWorld(),
    n = s.network;
  for (const [id, edgeId, direction, swId] of [
    ['Q', 'ab', -1, 'W01'],
    ['P', 'cd2', 1, 'W04'],
    ['Q1', 'g1', -1, 'W01'],
    ['P1', 'g1', 1, 'W04'],
  ] as const) {
    const sig = n.signals.find((sig) => sig.id === id)!,
      t = n.turnouts.find((t) => t.switchId === swId)!;
    expect(sig.position.edgeId).toBe(edgeId);
    expect(sig.position.direction).toBe(direction);
    expect(sig.position.distance).toBeGreaterThan(0);
    expect(sig.position.distance).toBeLessThan(n.edges[edgeId].geometry.length);
    const before =
      direction === -1
        ? sig.position.distance
        : n.edges[edgeId].geometry.length - sig.position.distance;
    expect(before).toBeGreaterThan(t.clearance[edgeId]);
  }
  expect(
    n.signals.find((sig) => sig.id === 'Q1')!.position.distance,
  ).toBeLessThan(220);
  expect(
    n.signals.find((sig) => sig.id === 'P1')!.position.distance,
  ).toBeGreaterThan(400);
});
it.each([1, -1] as const)(
  'gibt auf Gleis 1 nur das eigene Ausfahrsignal in Richtung %s frei und hält davor',
  (direction) => {
    const s = createWorld(),
      c = s.consists[0],
      id = direction === 1 ? 'P1' : 'Q1';
    s.interlockingMode = 'automatic';
    c.movementMode = 'train';
    c.path = [{ edgeId: 'g1', direction }];
    c.head = direction === 1 ? 500 : s.network.edges.g1.geometry.length - 500;
    applyCommand(s, { type: 'signal', signalId: 'P', enabled: false });
    applyCommand(s, { type: 'signal', signalId: 'Q', enabled: false });
    applyCommand(s, { type: 'signal', signalId: id, enabled: false });
    applyCommand(s, {
      type: 'driveTo',
      consistId: c.id,
      edgeId: direction === 1 ? 'east' : 'west',
      distance: direction === 1 ? 200 : 80,
    });
    until(s, () => c.target === null);
    const sig = s.network.signals.find((sig) => sig.id === id)!;
    expect(locate(s.network, c.path, c.head).edgeId).toBe('g1');
    expect(locate(s.network, c.path, c.head).distance).toBeCloseTo(
      sig.position.distance - direction * 5,
      6,
    );
    expect(validateSave(s)).toEqual(s);
    applyCommand(s, { type: 'signal', signalId: id, enabled: true });
    tick(s);
    expect(signalAspect(s, id)).toBe('proceed');
    expect(signalAspect(s, 'P')).toBe('halt');
    expect(signalAspect(s, 'Q')).toBe('halt');
    until(s, () => !c.journey);
    expect(c.status).toBe('Ziel erreicht');
    expect(validateSave(s)).toEqual(s);
  },
);
it.each(['g2', 'g3', 'g4'] as const)(
  'verwendet für %s beide Gruppensignale und keine Bahnsteigausfahrsignale',
  (edgeId) => {
    for (const direction of [1, -1] as const) {
      const s = createWorld(),
        c = s.consists[0],
        other = edgeId === 'g2' ? 'g3' : 'g2';
      s.interlockingMode = 'automatic';
      c.movementMode = 'train';
      c.path = [{ edgeId, direction }];
      c.head = s.network.edges[edgeId].geometry.length - 100;
      s.consists[1].path = [{ edgeId: other, direction: 1 }];
      s.consists[1].head = 110;
      s.consists[2].path = [{ edgeId: other, direction: 1 }];
      s.consists[2].head = 235;
      yard(s, edgeId);
      applyCommand(s, {
        type: 'move',
        consistId: c.id,
        edgeId: direction === 1 ? 'de' : 'west',
        distance: direction === 1 ? 140 : 80,
      });
      expect(c.target).not.toBeNull();
      expect(signalAspect(s, direction === 1 ? 'P' : 'Q')).toBe('proceed');
      expect(signalAspect(s, 'P1')).toBe('halt');
      expect(signalAspect(s, 'Q1')).toBe('halt');
      expect(validateSave(s)).toEqual(s);
    }
  },
);
it('migriert v9-Signalhalte am versetzten P mit erhaltenem Ziel und löst dessen alte Vorbereitung auf', () => {
  const s = createWorld(),
    c = s.consists[0];
  oldExitSignals(s);
  c.movementMode = 'train';
  c.path = [{ edgeId: 'g1', direction: 1 }];
  c.head = 700;
  applyCommand(s, { type: 'signal', signalId: 'P', enabled: false });
  applyCommand(s, {
    type: 'driveTo',
    consistId: c.id,
    edgeId: 'east',
    distance: 200,
  });
  until(s, () => c.target === null);
  expect(c.signalWait?.signalId).toBe('P');
  const head = c.head;
  const loaded = validateSave({ ...s, version: 9 });
  expect(loaded.consists[0].head).toBe(head);
  expect(loaded.consists[0].journey).toEqual({ edgeId: 'east', distance: 200 });
  expect(loaded.consists[0].signalWait).toBeUndefined();
  expect(validateSave(loaded)).toEqual(loaded);
  until(
    loaded,
    () =>
      loaded.consists[0].signalWait?.signalId === 'SpI' &&
      loaded.consists[0].target === null,
  );
  expect(loaded.consists[0].journey).toEqual({ edgeId: 'east', distance: 200 });
  applyCommand(loaded, { type: 'setRoute', consistId: 'c1' });
  applyCommand(loaded, { type: 'startRoute', routeId: 'F-c1' });
  until(loaded, () => !loaded.consists[0].journey);
  expect(loaded.consists[0].status).toBe('Ziel erreicht');
  const staged = createWorld();
  oldExitSignals(staged);
  applyCommand(staged, {
    type: 'prepareRoute',
    signalId: 'P',
    edgeId: 'east',
    distance: 200,
  });
  expect(staged.preparedRoutes).toHaveLength(1);
  expect(validateSave({ ...staged, version: 9 }).preparedRoutes).toHaveLength(
    0,
  );
});
it.each([1, -1] as const)(
  'hält eine Zugfahrt aus der Übergabegruppe vor dem Gruppensignal in Richtung %s',
  (direction) => {
    const s = createWorld(),
      c = s.consists[0],
      id = direction === 1 ? 'P' : 'Q',
      edgeId = 'g4';
    s.interlockingMode = 'automatic';
    c.movementMode = 'train';
    c.path = [{ edgeId, direction }];
    c.head = s.network.edges.g4.geometry.length - 100;
    yard(s, 'g4');
    applyCommand(s, { type: 'signal', signalId: id, enabled: false });
    applyCommand(s, {
      type: 'driveTo',
      consistId: c.id,
      edgeId: direction === 1 ? 'de' : 'west',
      distance: direction === 1 ? 140 : 80,
    });
    until(s, () => c.target === null);
    const sig = s.network.signals.find((sig) => sig.id === id)!,
      front = locate(s.network, c.path, c.head);
    expect(front.edgeId).toBe(direction === 1 ? 'cd2' : 'ab');
    expect(front.distance).toBeCloseTo(
      sig.position.distance - direction * 5,
      6,
    );
    expect(c.signalWait?.signalId).toBe(id);
    expect(validateSave(s)).toEqual(s);
    applyCommand(s, { type: 'signal', signalId: id, enabled: true });
    until(s, () => !c.journey);
    expect(c.status).toBe('Ziel erreicht');
    expect(validateSave(s)).toEqual(s);
  },
);
