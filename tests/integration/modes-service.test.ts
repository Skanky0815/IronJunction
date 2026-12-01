import { oldAuthorities, prunedReservation } from '../helpers/legacy';
import { yard } from '../helpers/yard';
import { describe, expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { applyCommand, tick } from '../../src/simulation/engine';
import { signalAspect } from '../../src/simulation/signalling';
import { validateSave } from '../../src/persistence/save';
import { canService, SERVICE_DURATION } from '../../src/simulation/service';
import { occupancy } from '../../src/simulation/track';
import networkV3 from '../../src/persistence/fixtures/network-v3.json';
import type { GameState, ServiceKind } from '../../src/shared/types';

function finish(s: GameState) {
  for (let i = 0; i < 20000 && s.consists[0].target !== null; i++) tick(s);
  expect(s.consists[0].target).toBeNull();
  applyCommand(s, { type: 'releaseRoute', routeId: 'F-c1' });
}
describe('Rangier- und Zugfahrten', () => {
  it('ignoriert Haltanforderung des Hauptsignals beim Rangieren und gibt nur den Sperrsignal-Fahrweg frei', () => {
    const s = createWorld();
    applyCommand(s, { type: 'signal', signalId: 'A', enabled: false });
    applyCommand(s, {
      type: 'planMove',
      consistId: 'c1',
      edgeId: 'g1',
      distance: 200,
    });
    applyCommand(s, { type: 'setRoute', consistId: 'c1' });
    expect(s.reservations[0].mode).toBe('shunt');
    expect(signalAspect(s, 'A')).toBe('halt');
    expect(signalAspect(s, 'P')).toBe('halt');
    expect(signalAspect(s, 'SpW')).toBe('proceed');
    const before = structuredClone(s);
    applyCommand(s, { type: 'movementMode', consistId: 'c1', mode: 'train' });
    expect(s.consists[0].movementMode).toBe('shunt');
    expect(s.reservations).toEqual(before.reservations);
    expect(validateSave(before)).toEqual(before);
    applyCommand(s, { type: 'releaseRoute', routeId: 'F-c1' });
    expect(signalAspect(s, 'SpW')).toBe('halt');
    applyCommand(s, { type: 'signal', signalId: 'SpW', enabled: false });
    applyCommand(s, { type: 'setRoute', consistId: 'c1' });
    expect(s.reservations[0].phase).toBe('set');
    expect(signalAspect(s, 'SpW')).toBe('halt');
    applyCommand(s, { type: 'signal', signalId: 'SpW', enabled: true });
    expect(signalAspect(s, 'SpW')).toBe('proceed');
  });
  it('fordert für Zugfahrten Hauptsignalfreigabe und einen vollständig freien Fahrweg', () => {
    const s = createWorld();
    s.interlockingMode = 'automatic';
    applyCommand(s, { type: 'movementMode', consistId: 'c1', mode: 'train' });
    applyCommand(s, { type: 'signal', signalId: 'A', enabled: false });
    applyCommand(s, {
      type: 'move',
      consistId: 'c1',
      edgeId: 'g1',
      distance: 200,
    });
    expect(s.consists[0].target).toBe(180);
    for (let i = 0; i < 10000 && s.consists[0].target !== null; i++) tick(s);
    applyCommand(s, { type: 'releaseRoute', routeId: 'F-c1' });
    applyCommand(s, { type: 'signal', signalId: 'A', enabled: true });
    yard(s, 'g2');
    applyCommand(s, {
      type: 'move',
      consistId: 'c1',
      edgeId: 'g2',
      distance: 300,
    });
    expect(s.consists[0].target).toBeNull();
    expect(s.events.at(-1)?.message).toContain('freien Fahrweg');
    // Wagons stand further down Gl2: the whole block must be clear (#16).
    applyCommand(s, {
      type: 'move',
      consistId: 'c1',
      edgeId: 'g2',
      distance: 150,
    });
    expect(s.consists[0].target).toBeNull();
    expect(s.events.at(-1)?.message).toContain('Gleis 2');
    yard(s, 'g4');
    applyCommand(s, {
      type: 'move',
      consistId: 'c1',
      edgeId: 'g4',
      distance: 150,
    });
    expect(signalAspect(s, 'A')).toBe('diverging');
    for (let i = 0; i < 700; i++) tick(s);
    const loaded = validateSave(s);
    for (let i = 0; i < 500; i++) {
      tick(s);
      tick(loaded);
    }
    expect(loaded).toEqual(s);
  });
  it.each(['g2', 'g3', 'g4'])(
    'hält Gruppensignal P beim Rangieren aus %s auf Hp 0',
    (edgeId) => {
      const s = createWorld(),
        c = s.consists[0];
      c.path = [{ edgeId, direction: 1 }];
      c.head = s.network.edges[edgeId].geometry.length - 90;
      // Both parked groups stay behind the moving locomotive.
      s.consists[1].head = 80;
      s.consists[2].head = 100;
      yard(s, edgeId as 'g2' | 'g3' | 'g4');
      applyCommand(s, {
        type: 'move',
        consistId: 'c1',
        edgeId: 'de',
        distance: 140,
      });
      expect(s.reservations).toHaveLength(1);
      expect(signalAspect(s, 'P')).toBe('halt');
      expect(signalAspect(s, `Sp${edgeId.slice(1)}o`)).toBe('proceed');
      expect(validateSave(s)).toEqual(s);
    },
  );
});

describe('Lokstation mit erreichbarem Schuppengleis', () => {
  it('versorgt die Lok am Bahnsteig-Wasserkran auch mit Wagen und lässt dort keine Bekohlung zu', () => {
    const s = createWorld(),
      c = s.consists[0];
    c.vehicleIds.push(...s.consists[1].vehicleIds);
    s.consists.splice(1, 1);
    c.path = [{ edgeId: 'g1', direction: 1 }];
    c.head = 300 + s.vehicles['lok-01'].length / 2;
    s.vehicles['lok-01'].water = 100;
    expect(canService(s, c, 'water')).toBeNull();
    expect(canService(s, c, 'coal')).not.toBeNull();
    applyCommand(s, { type: 'service', consistId: c.id, kind: 'water' });
    expect(validateSave(s)).toEqual(s);
    for (let i = 0; i < 901; i++) tick(s);
    expect(s.vehicles['lok-01'].water).toBe(4000);
    expect(c.vehicleIds).toHaveLength(4);
    c.head += 20;
    expect(canService(s, c, 'water')).not.toBeNull();
  });
  it('fährt mit gesichertem Rangierweg bis zum Schuppen ohne Überlappungen oder Identitätsverlust', () => {
    const s = createWorld();
    expect(canService(s, s.consists[0])).not.toBeNull();
    applyCommand(s, { type: 'reverse', consistId: 'c1' });
    applyCommand(s, { type: 'switch', switchId: 'W07' });
    applyCommand(s, {
      type: 'move',
      consistId: 'c1',
      edgeId: 'depot',
      distance: s.network.edges.depot.geometry.length - 20,
    });
    expect(s.reservations[0].switches.some((l) => l.switchId === 'W07')).toBe(
      true,
    );
    expect(signalAspect(s, 'SpDw')).toBe('proceed');
    finish(s);
    expect(canService(s, s.consists[0])).toBeNull();
    expect(occupancy(s)).toHaveLength(7);
    expect(validateSave(s)).toEqual(s);
    applyCommand(s, { type: 'reverse', consistId: 'c1' });
    applyCommand(s, {
      type: 'move',
      consistId: 'c1',
      edgeId: 'west',
      distance: 120,
    });
    expect(signalAspect(s, 'SpD')).toBe('proceed');
    finish(s);
    expect(s.consists[0].status).toBe('Ziel erreicht');
  });
  it.each(['coal', 'water', 'repair'] as ServiceKind[])(
    'erledigt %s zeitgesteuert und setzt einen gespeicherten Lokdienst deterministisch fort',
    (kind) => {
      const s = createWorld(),
        c = s.consists[0],
        v = s.vehicles['lok-01'];
      applyCommand(s, { type: 'service', consistId: c.id, kind });
      expect(c.service).toBeUndefined();
      c.path = [{ edgeId: 'depot', direction: 1 }];
      c.head = s.network.edges.depot.geometry.length - 20;
      v.fuel = 100;
      v.water = 200;
      v.condition = 50;
      applyCommand(s, { type: 'service', consistId: c.id, kind });
      const head = c.head;
      for (let i = 0; i < 100; i++) tick(s);
      expect(c.service!.remaining).toBeLessThan(SERVICE_DURATION[kind]);
      applyCommand(s, { type: 'reverse', consistId: c.id });
      expect(c.head).toBe(head);
      const loaded = validateSave(s);
      for (let i = 0; i < 2500; i++) {
        tick(s);
        tick(loaded);
      }
      expect(loaded).toEqual(s);
      expect(c.service).toBeUndefined();
      expect(
        kind === 'coal' ? v.fuel : kind === 'water' ? v.water : v.condition,
      ).toBe(kind === 'coal' ? 1000 : kind === 'water' ? 4000 : 100);
      const bad = structuredClone(s);
      bad.consists[0].service = { kind, remaining: 10 };
      bad.consists[0].path = [{ edgeId: 'west', direction: 1 }];
      bad.consists[0].head = 160;
      expect(() => validateSave(bad)).toThrow('Lokdienst');
    },
  );
  it('migriert einen aktiven v3-Spielstand ohne Änderung der Bewegungsposition oder des Originals', () => {
    const current = createWorld();
    // Historical v3 world: no depot, mode or water fields. Its authorities
    // released both main and ground signals, now represented by train mode.
    const old = structuredClone(current) as unknown as Record<string, unknown>;
    const s = old as unknown as GameState;
    s.network = structuredClone(networkV3) as unknown as GameState['network'];
    s.consists[0].movementMode = 'train';
    applyCommand(s, {
      type: 'move',
      consistId: 'c1',
      edgeId: 'g1',
      distance: 200,
    });
    for (let i = 0; i < 300; i++) tick(s);
    oldAuthorities(s);
    for (const c of s.consists) delete (c as Partial<typeof c>).movementMode;
    for (const v of Object.values(s.vehicles)) {
      delete (v as Partial<typeof v>).water;
      v.destination = null;
      v.orderId = null;
    }
    for (const r of s.reservations) delete (r as Partial<typeof r>).mode;
    old.version = 3;
    const original = structuredClone(old),
      head = s.consists[0].head;
    const loaded = validateSave(old);
    expect(old).toEqual(original);
    expect(loaded.version).toBe(19);
    expect(loaded.consists[0].head).toBe(head);
    expect(loaded.consists[0].movementMode).toBe('train');
    expect(loaded.reservations[0]).toEqual(
      prunedReservation(
        loaded,
        loaded.consists[0],
        loaded.reservations[0].start,
        loaded.reservations[0].headAtStart,
      ),
    );
    expect(loaded.network.edges.depot).toBeDefined();
    expect(validateSave(loaded)).toEqual(loaded);
    const bad = structuredClone(original) as unknown as GameState;
    bad.reservations[0].signals = [];
    expect(() => validateSave(bad)).toThrow('Manipulierte');
  });
});
