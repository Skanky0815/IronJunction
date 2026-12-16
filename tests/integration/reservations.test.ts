import { settleShunter } from '../helpers/uncouple';
import { yard } from '../helpers/yard';
import { describe, it, expect } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { applyCommand, FIXED_DT, tick } from '../../src/simulation/engine';
import {
  brakingDistance,
  SERVICE_BRAKE,
  SHUNTING_LIMIT,
} from '../../src/simulation/motion';
import {
  consistLength,
  locate,
  occupancy,
  vehiclePoses,
} from '../../src/simulation/track';
import { switchLockReason } from '../../src/simulation/signalling';
import { validateSave } from '../../src/persistence/save';
import type { GameState } from '../../src/shared/types';
function noOverlap(s: GameState) {
  const occ = occupancy(s);
  for (let i = 0; i < occ.length; i++)
    for (let j = i + 1; j < occ.length; j++) {
      const a = occ[i],
        b = occ[j];
      if (a.vehicleId !== b.vehicleId && a.edgeId === b.edgeId)
        expect(
          Math.min(a.high, b.high) - Math.max(a.low, b.low),
        ).toBeLessThanOrEqual(1e-6);
    }
}
function run(s: GameState) {
  for (let i = 0; i < 20000 && s.consists.some((c) => c.target !== null); i++) {
    tick(s);
    noOverlap(s);
  }
  expect(s.consists.every((c) => c.target === null)).toBe(true);
  for (const r of [...s.reservations])
    if (r.phase === 'held')
      applyCommand(s, { type: 'releaseRoute', routeId: r.id });
}
function start() {
  const s = createWorld();
  applyCommand(s, {
    type: 'move',
    consistId: 'c1',
    edgeId: 'g1',
    distance: 250,
  });
  return s;
}
function opposing() {
  const s = start();
  const c = s.consists[2];
  c.path = [{ edgeId: 'east', direction: -1 }];
  c.head = 200;
  const v = s.vehicles[c.vehicleIds[0]];
  v.kind = 'locomotive';
  v.power = 1000;
  v.tractiveEffort = 200;
  return s;
}
describe('Fahrdynamik und Fahrstraßensicherung', () => {
  it('fährt an, erreicht Rangiertempo und bremst vorausschauend bis zum Ziel', () => {
    const s = start(),
      c = s.consists[0];
    expect(c.speed).toBe(0);
    expect(s.reservations).toHaveLength(1);
    let accelerated = false,
      cruised = false,
      braked = false;
    for (let i = 0; i < 20000 && c.target !== null; i++) {
      const previous = c.speed;
      tick(s);
      noOverlap(s);
      expect(c.speed - previous).toBeLessThanOrEqual(0.6 * FIXED_DT + 1e-7);
      expect(previous - c.speed).toBeLessThanOrEqual(
        SERVICE_BRAKE * FIXED_DT + 1e-7,
      );
      if (c.acceleration > 0) accelerated = true;
      if (c.speed === SHUNTING_LIMIT) cruised = true;
      if (c.acceleration < 0) braked = true;
    }
    expect(accelerated && cruised && braked).toBe(true);
    expect(c.status).toBe('Ziel erreicht');
    expect(c.speed).toBe(0);
    expect(s.reservations[0].phase).toBe('held');
    applyCommand(s, { type: 'releaseRoute', routeId: s.reservations[0].id });
    expect(s.reservations).toEqual([]);
  });
  it('Anhalten behält Bewegung und Reservierung bis zum Ende des Bremswegs', () => {
    const s = start(),
      c = s.consists[0];
    for (let i = 0; i < 400 && c.speed < SHUNTING_LIMIT; i++) tick(s);
    expect(c.speed).toBe(SHUNTING_LIMIT);
    const head = c.head,
      stop = head + brakingDistance(c.speed);
    applyCommand(s, { type: 'stop', consistId: c.id });
    expect(c.speed).toBe(SHUNTING_LIMIT);
    expect(c.head).toBe(head);
    expect(c.target).toBeCloseTo(stop, 8);
    expect(s.reservations).toHaveLength(1);
    applyCommand(s, { type: 'reverse', consistId: c.id });
    expect(c.path[0].direction).toBe(1);
    const loaded = validateSave(JSON.parse(JSON.stringify(s)));
    expect(loaded).toEqual(s);
    tick(s);
    expect(c.speed).toBeLessThan(SHUNTING_LIMIT);
    expect(c.speed).toBeGreaterThan(0);
    expect(s.reservations).toHaveLength(1);
    run(s);
    expect(c.head).toBeCloseTo(stop, 6);
    expect(c.status).toBe('Angehalten');
    expect(s.reservations).toHaveLength(0);
  });
  it('gibt geräumte Weichen hinter dem letzten Wagen frei und behält den Restfahrweg', () => {
    const s = createWorld(),
      c = s.consists[0];
    const neighbourStock = new Set(
      s.transfers.parkedWagons.map((w) => w.vehicleId),
    );
    c.vehicleIds = Object.keys(s.vehicles).filter(
      (id) => !neighbourStock.has(id),
    );
    c.head = 210;
    s.consists = [c, ...s.consists.filter((other) => other.offstage)];
    applyCommand(s, {
      type: 'move',
      consistId: c.id,
      edgeId: 'g1',
      distance: 250,
    });
    expect(switchLockReason(s, 'W01')).toContain('Fahrstraße');
    while (c.head < 240) tick(s);
    expect(c.head).toBeGreaterThan(230);
    expect(c.head - consistLength(s, c)).toBeLessThan(230);
    applyCommand(s, { type: 'switch', switchId: 'W01' });
    expect(s.network.switches[0].active).toBe('g1w');
    while (
      c.head - consistLength(s, c) <
      230 + s.network.turnouts[0].clearance.ab + 0.1
    )
      tick(s);
    expect(c.target).not.toBeNull();
    expect(switchLockReason(s, 'W01')).toBeNull();
    expect(switchLockReason(s, 'W02')).toBeNull();
    expect(s.reservations[0].sections.some((x) => x.edgeId === 'west')).toBe(
      false,
    );
    applyCommand(s, { type: 'switch', switchId: 'W01' });
    expect(s.network.switches[0].active).toBe('ab');
    expect(validateSave(s)).toEqual(s);
    run(s);
    expect(c.status).toBe('Ziel erreicht');
    expect(switchLockReason(s, 'W01')).toBeNull();
    expect(s.network.switches[0].active).toBe('ab');
  });
  it('verriegelt eine am Ziel weiterhin belegte Weiche auch nach Auflösung des Auftrags', () => {
    const s = createWorld();
    applyCommand(s, {
      type: 'move',
      consistId: 'c1',
      edgeId: 'g1w',
      distance: 4,
    });
    run(s);
    expect(s.reservations).toHaveLength(0);
    expect(switchLockReason(s, 'W01')).toContain('belegt');
    applyCommand(s, { type: 'switch', switchId: 'W01' });
    expect(s.network.switches[0].active).toBe('g1w');
  });
  it('lehnt eine Gegenfahrt atomar ab und verändert den ersten Fahrweg nicht', () => {
    const s = opposing(),
      c = s.consists[2];
    const path = structuredClone(c.path),
      reservation = structuredClone(s.reservations);
    applyCommand(s, {
      type: 'move',
      consistId: c.id,
      edgeId: 'west',
      distance: 100,
    });
    expect(c.target).toBeNull();
    expect(c.path).toEqual(path);
    expect(s.reservations).toEqual(reservation);
    expect(s.events.at(-1)?.message).toContain('Fahrstraßenkonflikt');
    run(s);
    expect(s.consists[0].status).toBe('Ziel erreicht');
  });
  it('verhindert konfliktierende Weichenbereiche auch auf unterschiedlichen Gleiskanten', () => {
    const s = createWorld();
    applyCommand(s, {
      type: 'move',
      consistId: 'c1',
      edgeId: 'west',
      distance: 229,
    });
    const c = s.consists[2],
      length = s.network.edges.ab.geometry.length;
    c.path = [{ edgeId: 'ab', direction: -1 }];
    c.head = length - 30;
    s.vehicles[c.vehicleIds[0]].kind = 'locomotive';
    s.vehicles[c.vehicleIds[0]].power = 1000;
    s.vehicles[c.vehicleIds[0]].tractiveEffort = 200;
    applyCommand(s, {
      type: 'move',
      consistId: c.id,
      edgeId: 'ab',
      distance: 4,
    });
    expect(c.target).toBeNull();
    expect(s.reservations).toHaveLength(1);
    expect(s.events.at(-1)?.message).toContain('Fw · 1: Fahrstraßenkonflikt');
  });
  it('lässt zwei räumlich getrennte Fahrten gleichzeitig fahren', () => {
    const s = opposing(),
      c = s.consists[2];
    applyCommand(s, {
      type: 'move',
      consistId: c.id,
      edgeId: 'east',
      distance: 50,
    });
    expect(s.reservations).toHaveLength(2);
    run(s);
    expect(s.consists[0].status).toBe('Ziel erreicht');
    expect(c.status).toBe('Ziel erreicht');
  });
  it('reserviert vor abgestellten Wagen nur bis zum Kuppelhalt und bremst ohne Überschießen', () => {
    const s = createWorld();
    yard(s, 'g2');
    applyCommand(s, {
      type: 'move',
      consistId: 'c1',
      edgeId: 'g2',
      distance: 300,
    });
    const c = s.consists[0];
    expect(c.stopReason).toBe('occupied');
    let braked = false;
    for (let i = 0; i < 20000 && c.target !== null; i++) {
      const old = c.speed;
      tick(s);
      noOverlap(s);
      if (c.speed < old) braked = true;
      expect(old - c.speed).toBeLessThanOrEqual(
        SERVICE_BRAKE * FIXED_DT + 1e-7,
      );
    }
    expect(braked).toBe(true);
    expect(c.status).toBe('Halt vor belegtem Gleis');
    const before = vehiclePoses(s);
    applyCommand(s, { type: 'releaseRoute', routeId: s.reservations[0].id });
    applyCommand(s, { type: 'couple', consistId: c.id });
    settleShunter(s);
    expect(c.vehicleIds).toHaveLength(4);
    for (const p of before) {
      const q = vehiclePoses(s).find((q) => q.id === p.id)!;
      expect(q.x).toBeCloseTo(p.x, 6);
      expect(q.y).toBeCloseTo(p.y, 6);
    }
  });
  it('beachtet auch ein niedrigeres Limit auf einem späteren Gleis und lässt kein Anhalten im Pausezustand ablaufen', () => {
    const s = createWorld();
    s.network.edges.g1.speedLimit = 2;
    applyCommand(s, {
      type: 'move',
      consistId: 'c1',
      edgeId: 'g1',
      distance: 100,
    });
    const onG1 = () =>
      locate(s.network, s.consists[0].path, s.consists[0].head).edgeId === 'g1';
    for (let i = 0; i < 1200 && !onG1(); i++) {
      tick(s);
      if (onG1()) expect(s.consists[0].speed).toBeLessThanOrEqual(2 + 1e-9);
    }
    expect(onG1()).toBe(true);
    expect(s.consists[0].speed).toBeLessThanOrEqual(2 + 1e-9);
    applyCommand(s, { type: 'stop', consistId: 'c1' });
    applyCommand(s, { type: 'pause' });
    const before = structuredClone(s);
    for (let i = 0; i < 20; i++) tick(s);
    expect(s).toEqual(before);
  });
});
describe('Spielstandformat v4 und Migration', () => {
  it('setzt aktive Fahrt und Reservierung nach dem Laden deterministisch fort', () => {
    const s = start();
    for (let i = 0; i < 800; i++) tick(s);
    const loaded = validateSave(JSON.parse(JSON.stringify(s)));
    expect(loaded).toEqual(s);
    for (let i = 0; i < 500; i++) {
      tick(s);
      tick(loaded);
    }
    expect(loaded).toEqual(s);
  });
  it('weist fehlende oder manipulierte Fahrstraßen, falsche Weichen und zu kurze Bremswege ab', () => {
    const s = start();
    for (let i = 0; i < 220; i++) tick(s);
    const noRoute = structuredClone(s);
    noRoute.reservations = [];
    expect(() => validateSave(noRoute)).toThrow('ohne Fahrstraße');
    const removed = structuredClone(s);
    removed.reservations[0].switches = [];
    expect(() => validateSave(removed)).toThrow('manipulierte');
    const wrong = structuredClone(s);
    wrong.network.switches[0].active = 'ab';
    expect(() => validateSave(wrong)).toThrow();
    const unsafe = structuredClone(s);
    unsafe.consists[0].target = unsafe.consists[0].head + 1;
    expect(() => validateSave(unsafe)).toThrow('Bremsweg');
  });
});
