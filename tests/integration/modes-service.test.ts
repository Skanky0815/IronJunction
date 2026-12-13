import { coalCraneGoal } from '../../src/simulation/coal-crane-goal';
import { t3BeforeA, westEntry } from '../helpers/west-entry';
import { waterCraneGoal } from '../../src/simulation/water-crane-goal';
import { yard } from '../helpers/yard';
import { describe, expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { applyCommand, tick } from '../../src/simulation/engine';
import { signalAspect } from '../../src/simulation/signalling';
import { validateSave } from '../../src/persistence/save';
import { canService, SERVICE_DURATION } from '../../src/simulation/service';
import { locate, occupancy } from '../../src/simulation/track';
import type { ServiceKind } from '../../src/shared/types';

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
    t3BeforeA(s);
    s.interlockingMode = 'automatic';
    applyCommand(s, { type: 'movementMode', consistId: 'c1', mode: 'train' });
    applyCommand(s, { type: 'signal', signalId: 'A', enabled: false });
    applyCommand(s, {
      type: 'move',
      consistId: 'c1',
      edgeId: 'g1',
      distance: 200,
    });
    expect(s.consists[0].target).toBeCloseTo(westEntry(s).stop, 6);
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
    applyCommand(s, {
      type: 'move',
      consistId: 'c1',
      edgeId: 'g2',
      distance: 150,
    });
    expect(s.consists[0].target).toBeNull();
    expect(s.events.at(-1)?.message).toContain('Gleis 3');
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
      expect(signalAspect(s, `Sp${Number(edgeId.slice(1)) + 1}o`)).toBe(
        'proceed',
      );
      expect(validateSave(s)).toEqual(s);
    },
  );
});

describe('Lokstation mit erreichbarem Schuppengleis', () => {
  it('bietet am entfernten Bahnsteigkran keinen neuen Wasserdienst an und setzt alte bestätigte Dienste fort', () => {
    const s = createWorld(),
      c = s.consists[0];
    c.path = [{ edgeId: 'g1', direction: 1 }];
    c.head = 300 + s.vehicles['lok-01'].length / 2;
    s.vehicles['lok-01'].water = 100;
    expect(canService(s, c, 'water')).not.toBeNull();
    applyCommand(s, { type: 'service', consistId: c.id, kind: 'water' });
    expect(c.service).toBeUndefined();
    c.service = { kind: 'water', remaining: 10 };
    const loaded = validateSave(s);
    for (let i = 0; i < 201; i++) tick(loaded);
    expect(loaded.consists[0].service).toBeUndefined();
    expect(loaded.vehicles['lok-01'].water).toBe(5000);
  });
  it('fährt mit gesichertem Rangierweg über die EKW bis zum Schuppen ohne Überlappungen oder Identitätsverlust', () => {
    const s = createWorld(),
      c = s.consists[0];
    const settle = () => {
      for (
        let i = 0;
        i < 40000 && (c.journey || c.reverseGoal || c.target !== null);
        i++
      )
        tick(s);
      expect(c.target).toBeNull();
    };
    c.path = [{ edgeId: 'g0', direction: -1 }];
    c.head = 210;
    expect(canService(s, c)).not.toBeNull();
    applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
    applyCommand(s, {
      type: 'driveTo',
      consistId: 'c1',
      edgeId: 'shed',
      distance: s.network.edges.shed.geometry.length - 20,
    });
    expect(s.reservations[0].switches).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ switchId: 'W15', branch: 'ekwSlip' }),
        expect.objectContaining({ switchId: 'W17', branch: 'ekwSlip' }),
      ]),
    );
    settle();
    expect(locate(s.network, c.path, c.head).edgeId).toBe('shed');
    expect(canService(s, c, 'repair')).toBeNull();
    expect(occupancy(s)).toHaveLength(7);
    expect(validateSave(s)).toEqual(s);
    applyCommand(s, {
      type: 'driveTo',
      consistId: 'c1',
      edgeId: 'west',
      distance: 120,
    });
    for (let i = 0; i < 400 && signalAspect(s, 'SpD') !== 'proceed'; i++)
      tick(s);
    expect(signalAspect(s, 'SpD')).toBe('proceed');
    settle();
    expect(c.status).toBe('Ziel erreicht');
    expect(locate(s.network, c.path, c.head).edgeId).toBe('west');
  });
  it('bietet Wasser im Lokschuppen ohne passenden Krananschluss nicht an', () => {
    const s = createWorld(),
      c = s.consists[0];
    c.path = [{ edgeId: 'shed', direction: 1 }];
    c.head = s.network.edges.shed.geometry.length - 20;
    const water = s.vehicles['lok-01'].water;
    expect(canService(s, c, 'coal')).not.toBeNull();
    expect(canService(s, c, 'repair')).toBeNull();
    expect(canService(s, c, 'water')).toContain('Wasserkran');
    applyCommand(s, { type: 'service', consistId: c.id, kind: 'water' });
    expect(c.service).toBeUndefined();
    expect(s.vehicles['lok-01'].water).toBe(water);
  });
  it.each(['coal', 'water', 'repair'] as ServiceKind[])(
    'erledigt %s zeitgesteuert und setzt einen gespeicherten Lokdienst deterministisch fort',
    (kind) => {
      const s = createWorld(),
        c = s.consists[0],
        v = s.vehicles['lok-01'];
      applyCommand(s, { type: 'service', consistId: c.id, kind });
      expect(c.service).toBeUndefined();
      c.path = [{ edgeId: 'shed', direction: 1 }];
      c.head = s.network.edges.shed.geometry.length - 20;
      if (kind === 'coal') {
        c.head = 100;
        c.head = coalCraneGoal(s, v.id, 'bw')!.distance;
      }
      if (kind === 'water') {
        c.head = s.network.edges.shed.geometry.length - 110;
        c.head = waterCraneGoal(s, v.id, 'depot')!.distance;
      }
      v.fuel = 100;
      v.water = 200;
      v.condition = 80;
      applyCommand(s, { type: 'service', consistId: c.id, kind });
      const head = c.head;
      for (let i = 0; i < 100; i++) tick(s);
      expect(c.service!.remaining).toBeLessThan(
        c.service!.coal?.duration ?? SERVICE_DURATION[kind],
      );
      if (kind === 'coal') expect(v.fuel).toBe(100);
      if (kind === 'water')
        expect(v.water).toBeCloseTo(200 + ((5000 - 200) * 2) / 37, 7);
      if (kind === 'repair') expect(v.condition).toBe(80);

      applyCommand(s, { type: 'reverse', consistId: c.id });
      expect(c.head).toBe(head);
      const loaded = validateSave(s);
      for (let i = 0; i < 6000; i++) {
        tick(s);
        tick(loaded);
      }
      expect(loaded).toEqual(s);
      expect(c.service).toBeUndefined();
      expect(
        kind === 'coal' ? v.fuel : kind === 'water' ? v.water : v.condition,
      ).toBeCloseTo(kind === 'coal' ? 1900 : kind === 'water' ? 5000 : 100, 7);
      const bad = structuredClone(s);
      bad.consists[0].service = { kind, remaining: 10 };
      bad.consists[0].path = [{ edgeId: 'west', direction: 1 }];
      bad.consists[0].head = 160;
      expect(() => validateSave(bad)).toThrow(/Lokdienst|Kohledienst/);
    },
  );
});
