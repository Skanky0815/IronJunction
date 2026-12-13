import { settleShunter } from '../helpers/uncouple';
import removedWorks from '../../src/persistence/fixtures/works-v4.json';
import { findCrossings } from '../../src/simulation/trackwork';
import { yard } from '../helpers/yard';
import { t3BeforeA, westEntry } from '../helpers/west-entry';
import { describe, it, expect } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { applyCommand, tick } from '../../src/simulation/engine';
import { consistLength } from '../../src/simulation/track';
import {
  crossingLockReason,
  crossingOccupants,
  signalAspect,
  signalLocked,
} from '../../src/simulation/signalling';
import { validateSave } from '../../src/persistence/save';
import type { GameState } from '../../src/shared/types';
function run(s: GameState) {
  for (let i = 0; i < 15000 && s.consists.some((c) => c.target !== null); i++)
    tick(s);
  expect(s.consists.every((c) => c.target === null)).toBe(true);
  for (const r of [...s.reservations])
    if (r.phase === 'held')
      applyCommand(s, { type: 'releaseRoute', routeId: r.id });
}
function crossingWorld() {
  const s = createWorld();
  s.network.edges.works = structuredClone(
    removedWorks,
  ) as unknown as GameState['network']['edges'][string];
  s.network.crossings = findCrossings(s.network);
  return s;
}
function worksCrossing(s: GameState) {
  return s.network.crossings.find((c) =>
    c.members.some((m) => m.edgeId === 'works'),
  )!;
}
function two() {
  const s = crossingWorld(),
    a = s.consists[0],
    b = s.consists[2];
  a.path = [{ edgeId: 'east', direction: 1 }];
  a.head = 310;
  b.path = [{ edgeId: 'works', direction: 1 }];
  b.head = 250;
  const v = s.vehicles[b.vehicleIds[0]];
  v.kind = 'locomotive';
  v.power = 213;
  v.tractiveEffort = 70;
  return s;
}
describe('gemeinsamer Kreuzungsbereich', () => {
  it('verhindert kreuzende Fahrten auf verschiedenen Gleisen und gibt erst hinter dem letzten Wagen frei', () => {
    const s = two(),
      a = s.consists[0],
      b = s.consists[2],
      crossing = worksCrossing(s),
      m = crossing.members.find((member) => member.edgeId === 'east')!;
    applyCommand(s, {
      type: 'move',
      consistId: a.id,
      edgeId: 'east',
      distance: 410,
    });
    expect(s.reservations[0].crossings).toHaveLength(1);
    applyCommand(s, {
      type: 'move',
      consistId: b.id,
      edgeId: 'works',
      distance: 450,
    });
    expect(b.target).toBeNull();
    expect(s.events.at(-1)?.message).toContain(
      `${crossing.id}: Fahrstraßenkonflikt`,
    );
    while (a.head < m.high + consistLength(s, a) - 0.5) tick(s);
    expect(crossingLockReason(s, crossing.id)).not.toBeNull();
    expect(a.target).not.toBeNull();
    while (a.head - consistLength(s, a) < m.high + 0.1) tick(s);
    expect(crossingOccupants(s, crossing)).toEqual([]);
    expect(crossingLockReason(s, crossing.id)).toBeNull();
    applyCommand(s, { type: 'releaseRoute', routeId: s.reservations[0].id });
    expect(s.reservations).toHaveLength(1);
    run(s);
    expect(crossingLockReason(s, crossing.id)).toBeNull();
    applyCommand(s, {
      type: 'move',
      consistId: b.id,
      edgeId: 'works',
      distance: 450,
    });
    expect(b.target).not.toBeNull();
    expect(
      s.reservations.find((r) => r.consistId === b.id)?.crossings,
    ).toHaveLength(1);
    run(s);
    expect(a.status).toBe('Ziel erreicht');
    expect(b.status).toBe('Ziel erreicht');
  });
  it('schützt auch vor abgestellten Fahrzeugen und verwirft kollidierende gespeicherte Verbände', () => {
    const s = two(),
      a = s.consists[0],
      b = s.consists[2],
      c = worksCrossing(s);
    a.head = c.members[0].distance + 4;
    applyCommand(s, {
      type: 'move',
      consistId: b.id,
      edgeId: 'works',
      distance: 450,
    });
    expect(b.target).toBeNull();
    expect(s.events.at(-1)?.message).toContain('Kreuzungsbereich belegt');
    const saved = crossingWorld();
    saved.consists[0].path = [{ edgeId: 'east', direction: 1 }];
    saved.consists[0].head = c.members[0].distance + 4;
    saved.consists[2].path = [{ edgeId: 'works', direction: 1 }];
    saved.consists[2].head = c.members[1].distance + 4;
    expect(
      new Set(
        crossingOccupants(saved, worksCrossing(saved)).map((o) => o.consistId),
      ).size,
    ).toBe(2);
  });
  it('führt in der vorbereiteten Betriebsstelle nur die Kreuzung der EKW', () => {
    const s = createWorld();
    expect(s.network.crossings.map((c) => c.name)).toEqual(['EKW Westkopf']);
    expect(s.network.edges.works).toBeUndefined();
  });
});
describe('Formhaupt- und Gleissperrsignale um 1920', () => {
  it('zeigt ohne Fahrstraße Halt, verweigert Haltanforderungen und stellt erst nach Reservierung auf Fahrt', () => {
    const s = createWorld();
    const entry = westEntry(s);
    t3BeforeA(s);
    s.interlockingMode = 'automatic';
    s.consists[0].movementMode = 'train';
    expect(signalAspect(s, 'A')).toBe('halt');
    applyCommand(s, { type: 'signal', signalId: 'A', enabled: false });
    applyCommand(s, {
      type: 'move',
      consistId: 'c1',
      edgeId: 'g1',
      distance: 200,
    });
    expect(s.consists[0].target).toBeCloseTo(entry.stop, 6);
    expect(s.reservations).toHaveLength(1);
    run(s);
    expect(s.consists[0].head).toBeCloseTo(entry.stop, 6);
    applyCommand(s, { type: 'signal', signalId: 'A', enabled: true });
    expect(signalAspect(s, 'A')).toBe('halt');
    applyCommand(s, {
      type: 'move',
      consistId: 'c1',
      edgeId: 'g1',
      distance: 200,
    });
    expect(signalAspect(s, 'A')).toBe('proceed');
    expect(signalLocked(s, 'A')).toBe(true);
    applyCommand(s, { type: 'signal', signalId: 'A', enabled: false });
    expect(s.network.signals.find((x) => x.id === 'A')!.enabled).toBe(true);
    while (s.consists[0].head <= entry.signal + 0.1) tick(s);
    expect(signalAspect(s, 'A')).toBe('halt');
    expect(signalLocked(s, 'A')).toBe(true);
    while (
      s.consists[0].head - consistLength(s, s.consists[0]) <
      entry.signal + 1.1
    )
      tick(s);
    expect(signalLocked(s, 'A')).toBe(false);
    expect(switchReservationPresent(s)).toBe(true);
    const loaded = validateSave(s);
    expect(loaded).toEqual(s);
  });
  it('bildet den Abzweig am zweiflügeligen Hauptsignal und 14a an einem freigegebenen Gleissperrsignal ab', () => {
    const train = createWorld();
    t3BeforeA(train);
    train.consists[0].movementMode = 'train';
    yard(train, 'g4');
    applyCommand(train, {
      type: 'move',
      consistId: 'c1',
      edgeId: 'g4',
      distance: 150,
    });
    expect(signalAspect(train, 'A')).toBe('diverging');
    const s = createWorld();
    yard(s, 'g2');
    applyCommand(s, {
      type: 'move',
      consistId: 'c1',
      edgeId: 'g2',
      distance: 300,
    });
    run(s);
    applyCommand(s, { type: 'couple', consistId: 'c1' });
    settleShunter(s);
    applyCommand(s, { type: 'reverse', consistId: 'c1' });
    applyCommand(s, {
      type: 'move',
      consistId: 'c1',
      edgeId: 'west',
      distance: 80,
    });
    expect(signalAspect(s, 'Sp3w')).toBe('proceed');
    run(s);
    expect(signalAspect(s, 'Sp3w')).toBe('halt');
  });
  it('erhält Signal-Haltanforderung beim Speichern und verhindert manipulierte Durchfahrterlaubnisse', () => {
    const s = createWorld();
    t3BeforeA(s);
    s.interlockingMode = 'automatic';
    s.consists[0].movementMode = 'train';
    applyCommand(s, { type: 'signal', signalId: 'A', enabled: false });
    expect(validateSave(s)).toEqual(s);
    applyCommand(s, { type: 'signal', signalId: 'A', enabled: true });
    applyCommand(s, {
      type: 'move',
      consistId: 'c1',
      edgeId: 'g1',
      distance: 200,
    });
    const bad = structuredClone(s);
    bad.reservations[0].signals = [];
    expect(() => validateSave(bad)).toThrow('manipulierte');
  });
});
function switchReservationPresent(s: GameState) {
  return s.reservations.some((r) => r.switches.length > 0);
}

describe('Fahrstraßenfestlegung, manueller Start und Auflösung', () => {
  it('verriegelt bis zur bewussten Auflösung und erhält festgelegte Fahrstraßen im Spielstand', () => {
    const s = createWorld(),
      c = s.consists[0];
    applyCommand(s, {
      type: 'move',
      consistId: c.id,
      edgeId: 'g1',
      distance: 200,
    });
    applyCommand(s, { type: 'releaseRoute', routeId: 'F-c1' });
    expect(s.reservations).toHaveLength(1);
    for (let i = 0; i < 10000 && c.target !== null; i++) tick(s);
    expect(s.reservations[0].phase).toBe('held');
    expect(validateSave(s)).toEqual(s);
    const head = c.head;
    applyCommand(s, { type: 'reverse', consistId: c.id });
    expect(c.head).toBe(head);
    applyCommand(s, { type: 'switch', switchId: 'W01' });
    expect(s.network.switches[0].active).toBe('ab');
    applyCommand(s, { type: 'releaseRoute', routeId: 'F-c1' });
    expect(s.reservations).toHaveLength(0);
  });
  it('plant einen Fahrweg, legt ihn ohne Bewegung fest und löst ihn vor Abfahrt wieder auf', () => {
    const s = createWorld(),
      c = s.consists[0],
      head = c.head;
    applyCommand(s, {
      type: 'planMove',
      consistId: c.id,
      edgeId: 'g1',
      distance: 200,
    });
    expect(c.target).toBeNull();
    expect(s.reservations).toHaveLength(0);
    expect(c.plan?.edgeId).toBe('g1');
    applyCommand(s, { type: 'setRoute', consistId: c.id });
    expect(s.reservations[0].phase).toBe('set');
    expect(signalAspect(s, 'A')).toBe('halt');
    expect(signalAspect(s, 'SpW')).toBe('proceed');
    for (let i = 0; i < 100; i++) tick(s);
    expect(c.head).toBe(head);
    expect(c.speed).toBe(0);
    expect(validateSave(s)).toEqual(s);
    applyCommand(s, { type: 'releaseRoute', routeId: 'F-c1' });
    expect(s.reservations).toHaveLength(0);
    expect(c.target).toBeNull();
    expect(signalAspect(s, 'A')).toBe('halt');
    expect(c.head).toBe(head);
    applyCommand(s, { type: 'setRoute', consistId: c.id });
    applyCommand(s, { type: 'startRoute', routeId: 'F-c1' });
    tick(s);
    expect(c.head).toBeGreaterThan(head);
    expect(s.reservations[0].phase).toBe('active');
  });
  it.each(['g2', 'g3', 'g4'])(
    'sichert die Ausfahrt von Übergabegleis %s mit dem gemeinsamen Gruppensignal P',
    (edgeId) => {
      const s = createWorld(),
        c = s.consists[0],
        other = edgeId === 'g2' ? 'g3' : 'g2';
      c.movementMode = 'train';
      c.path = [{ edgeId, direction: 1 }];
      c.head = 180;
      s.consists[1].path = [{ edgeId: other, direction: 1 }];
      s.consists[1].head = 110;
      s.consists[2].path = [{ edgeId: other, direction: 1 }];
      s.consists[2].head = 235;
      yard(s, edgeId as 'g2' | 'g3' | 'g4');
      applyCommand(s, {
        type: 'move',
        consistId: c.id,
        edgeId: 'de',
        distance: 140,
      });
      expect(c.target).not.toBeNull();
      expect(signalAspect(s, 'P')).toBe('proceed');
      expect(signalAspect(s, `Sp${Number(edgeId.slice(1)) + 1}o`)).toBe(
        'proceed',
      );
      expect(signalAspect(s, edgeId === 'g2' ? 'Sp4o' : 'Sp3o')).toBe('halt');
      const p = s.network.signals.find((x) => x.id === 'P')!;
      expect(p.groupEdges).toEqual(['g2', 'g3', 'g4']);
      expect(p.arms).toBe(1);
      run(s);
      expect(signalAspect(s, 'P')).toBe('halt');
    },
  );
});
