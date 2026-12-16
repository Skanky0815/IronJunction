import { settleShunter } from '../helpers/uncouple';
import { T3_GEOMETRY } from '../../src/shared/t3-geometry';
import { yard } from '../helpers/yard';
import { describe, it, expect } from 'vitest';
import type { GameState } from '../../src/shared/types';
import { createWorld } from '../../src/simulation/world';
import { applyCommand, tick } from '../../src/simulation/engine';
import {
  consistLength,
  COUPLER_GAP,
  occupancy,
  vehiclePoses,
} from '../../src/simulation/track';
import { validateSave } from '../../src/persistence/save';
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
function approach() {
  const s = createWorld();
  yard(s, 'g2');
  applyCommand(s, {
    type: 'move',
    consistId: 'c1',
    edgeId: 'g2',
    distance: 300,
  });
  run(s);
  return s;
}
function poses(s: GameState) {
  return Object.fromEntries(
    vehiclePoses(s).map((p) => [p.id, { x: p.x, y: p.y, angle: p.angle }]),
  );
}
function samePositions(
  a: ReturnType<typeof poses>,
  b: ReturnType<typeof poses>,
) {
  for (const id of Object.keys(a)) {
    expect(a[id].x).toBeCloseTo(b[id].x, 6);
    expect(a[id].y).toBeCloseTo(b[id].y, 6);
    expect(Math.cos(a[id].angle)).toBeCloseTo(Math.cos(b[id].angle), 6);
    expect(Math.sin(a[id].angle)).toBeCloseTo(Math.sin(b[id].angle), 6);
  }
}
describe('echter Einzelwagen-Rangierablauf', () => {
  it('hält vor Belegung, kuppelt ohne Teleportation, zieht über Weichen und stellt Wagen auf einem anderen Gleis ab', () => {
    const s = approach();
    expect(s.consists[0].status).toBe('Halt vor belegtem Gleis');
    const before = poses(s);
    applyCommand(s, { type: 'couple', consistId: 'c1' });
    settleShunter(s);
    expect(s.consists.filter((c) => !c.offstage)).toHaveLength(2);
    expect(s.consists[0].vehicleIds).toEqual([
      'wagen-01',
      'wagen-02',
      'wagen-03',
      'lok-01',
    ]);
    samePositions(before, poses(s));
    expect(consistLength(s, s.consists[0])).toBeCloseTo(
      T3_GEOMETRY.length + 3 * 8.8 + 3 * COUPLER_GAP,
    );
    applyCommand(s, { type: 'reverse', consistId: 'c1' });
    samePositions(before, poses(s));
    expect(s.consists[0].vehicleIds[0]).toBe('lok-01');
    applyCommand(s, {
      type: 'move',
      consistId: 'c1',
      edgeId: 'west',
      distance: 80,
    });
    run(s);
    const p = vehiclePoses(s).filter((p) =>
      s.consists[0].vehicleIds.includes(p.id),
    );
    expect(p.every((v) => v.edgeId === 'west')).toBe(true);
    yard(s, 'g3');
    expect(s.network.switches[0].active).toBe('ab');
    applyCommand(s, { type: 'reverse', consistId: 'c1' });
    applyCommand(s, {
      type: 'move',
      consistId: 'c1',
      edgeId: 'g3',
      distance: 220,
    });
    run(s);
    expect(s.consists[0].status).toBe('Ziel erreicht');
    expect(
      vehiclePoses(s)
        .filter((p) => s.consists[0].vehicleIds.includes(p.id))
        .every((p) => p.edgeId === 'g3'),
    ).toBe(true);
    const parked = poses(s);
    applyCommand(s, { type: 'split', consistId: 'c1', after: 3 });
    settleShunter(s);
    expect(s.consists.filter((c) => !c.offstage)).toHaveLength(3);
    samePositions(parked, poses(s));
    const loco = s.consists.find((c) => c.vehicleIds.includes('lok-01'))!;
    applyCommand(s, { type: 'reverse', consistId: loco.id });
    applyCommand(s, {
      type: 'move',
      consistId: loco.id,
      edgeId: 'west',
      distance: 100,
    });
    run(s);
    for (const id of ['wagen-01', 'wagen-02', 'wagen-03']) {
      expect(poses(s)[id].x).toBeCloseTo(parked[id].x, 6);
      expect(poses(s)[id].y).toBeCloseTo(parked[id].y, 6);
    }
    expect(
      s.consists.filter((c) => !c.offstage).flatMap((c) => c.vehicleIds),
    ).toHaveLength(7);
    expect(validateSave(JSON.parse(JSON.stringify(s)))).toEqual(s);
  });
  it('hält Fahrzeugabstände eines langen Verbandes über einen Weichenübergang', () => {
    const s = approach();
    applyCommand(s, { type: 'couple', consistId: 'c1' });
    settleShunter(s);
    applyCommand(s, { type: 'reverse', consistId: 'c1' });
    applyCommand(s, {
      type: 'move',
      consistId: 'c1',
      edgeId: 'west',
      distance: 80,
    });
    let straddled = false;
    for (let i = 0; i < 2000 && s.consists[0].target !== null; i++) {
      tick(s);
      noOverlap(s);
      const c = s.consists[0];
      const intervals = occupancy(s).filter((o) => o.consistId === c.id);
      if (new Set(intervals.map((o) => o.edgeId)).size > 1) straddled = true;
      expect(intervals.reduce((sum, o) => sum + o.high - o.low, 0)).toBeCloseTo(
        c.vehicleIds.reduce((sum, id) => sum + s.vehicles[id].length, 0),
        6,
      );
    }
    expect(straddled).toBe(true);
  });
  it('sperrt Weichen unter Fahrzeugen und während einer Fahrt', () => {
    const s = createWorld();
    s.consists[0].head = 228;
    applyCommand(s, { type: 'switch', switchId: 'W01' });
    expect(s.network.switches[0].active).toBe('g1w');
    expect(s.events.at(-1)?.kind).toBe('warning');
    s.consists[0].head = 160;
    applyCommand(s, {
      type: 'move',
      consistId: 'c1',
      edgeId: 'g1',
      distance: 200,
    });
    applyCommand(s, { type: 'switch', switchId: 'W01' });
    expect(s.network.switches[0].active).toBe('g1w');
  });
  it('verhindert Bewegungen ohne Lok und ungültige Ziele', () => {
    const s = createWorld(),
      before = poses(s);
    applyCommand(s, {
      type: 'move',
      consistId: 'c2',
      edgeId: 'g2',
      distance: 300,
    });
    applyCommand(s, {
      type: 'move',
      consistId: 'c1',
      edgeId: 'g2',
      distance: 300,
    });
    applyCommand(s, { type: 'split', consistId: 'c1', after: 1 });
    settleShunter(s);
    applyCommand(s, {
      type: 'move',
      consistId: 'c1',
      edgeId: 'west',
      distance: NaN,
    });
    samePositions(before, poses(s));
    expect(s.consists[0].target).toBeNull();
    expect(s.consists.filter((c) => !c.offstage)).toHaveLength(3);
  });
  it('kuppelt nach dem Teilen erneut und bewahrt alle Identitäten', () => {
    const s = approach();
    applyCommand(s, { type: 'couple', consistId: 'c1' });
    settleShunter(s);
    const before = poses(s);
    applyCommand(s, { type: 'split', consistId: 'c1', after: 3 });
    settleShunter(s);
    const loco = s.consists.find((c) => c.vehicleIds.includes('lok-01'))!;
    applyCommand(s, { type: 'couple', consistId: loco.id });
    settleShunter(s);
    expect(loco.vehicleIds).toHaveLength(4);
    samePositions(before, poses(s));
    expect(s.consists.flatMap((c) => c.vehicleIds).sort()).toEqual(
      Object.keys(s.vehicles).sort(),
    );
  });
  it('bewahrt Positionen bei wiederholtem Richtungswechsel', () => {
    const s = approach();
    applyCommand(s, { type: 'couple', consistId: 'c1' });
    settleShunter(s);
    const before = poses(s);
    for (let i = 0; i < 10; i++) {
      applyCommand(s, { type: 'reverse', consistId: 'c1' });
      samePositions(before, poses(s));
    }
    noOverlap(s);
  });
  it('pausiert und liefert bei gleicher Tickfolge identischen Zustand', () => {
    const s = createWorld(),
      other = createWorld();
    for (const x of [s, other])
      applyCommand(x, {
        type: 'move',
        consistId: 'c1',
        edgeId: 'g1',
        distance: 100,
      });
    for (let i = 0; i < 100; i++) {
      tick(s);
      tick(other);
    }
    expect(s).toEqual(other);
    applyCommand(s, { type: 'pause' });
    const saved = structuredClone(s);
    for (let i = 0; i < 100; i++) tick(s);
    expect(s).toEqual(saved);
    applyCommand(s, { type: 'speed', speed: 4 });
    expect(s.speed).toBe(4);
  });
  it('weist defekte und überlappende Spielstände zurück', () => {
    const s = createWorld();
    expect(() => validateSave({ ...s, version: 999 })).toThrow(
      'nicht unterstützt',
    );
    expect(() => validateSave({ ...s, consists: [] })).toThrow();
    const damaged = structuredClone(s);
    damaged.consists[1].vehicleIds.push('lok-01');
    expect(() => validateSave(damaged)).toThrow();
    expect(() => validateSave({ version: 1 })).toThrow();
    expect(validateSave(s)).toEqual(s);
    expect(() => validateSave({ ...s, events: [] })).toThrow();
    const nan = structuredClone(s);
    nan.consists[0].target = NaN;
    expect(() => validateSave(nan)).toThrow();
  });
  it('kuppelt auch an die entgegen orientierte Spitze einer Wagengruppe', () => {
    const s = approach();
    applyCommand(s, { type: 'reverse', consistId: 'c2' });
    const before = poses(s);
    applyCommand(s, { type: 'couple', consistId: 'c1' });
    settleShunter(s);
    expect(s.consists[0].vehicleIds).toEqual([
      'wagen-01',
      'wagen-02',
      'wagen-03',
      'lok-01',
    ]);
    samePositions(before, poses(s));
    expect(validateSave(s)).toEqual(s);
  });
  it('bewegt alle sieben Fahrzeuge durch mehrere Weichen und bewahrt die volle Belegungslänge', () => {
    const s = approach();
    applyCommand(s, { type: 'couple', consistId: 'c1' });
    settleShunter(s);
    applyCommand(s, { type: 'reverse', consistId: 'c1' });
    applyCommand(s, {
      type: 'move',
      consistId: 'c1',
      edgeId: 'west',
      distance: 80,
    });
    run(s);
    yard(s, 'g3');
    applyCommand(s, { type: 'reverse', consistId: 'c1' });
    applyCommand(s, {
      type: 'move',
      consistId: 'c1',
      edgeId: 'g3',
      distance: 450,
    });
    run(s);
    expect(s.consists[0].status).toBe('Halt vor belegtem Gleis');
    const before = poses(s);
    applyCommand(s, { type: 'couple', consistId: 'c1' });
    settleShunter(s);
    expect(s.consists.filter((c) => !c.offstage)).toHaveLength(1);
    expect(s.consists[0].vehicleIds).toHaveLength(7);
    samePositions(before, poses(s));
    applyCommand(s, { type: 'reverse', consistId: 'c1' });
    applyCommand(s, {
      type: 'move',
      consistId: 'c1',
      edgeId: 'west',
      distance: 50,
    });
    run(s);
    expect(
      vehiclePoses(s)
        .filter((p) => !p.offstage)
        .every((p) => p.edgeId === 'west'),
    ).toBe(true);
    yard(s, 'g1');
    applyCommand(s, { type: 'reverse', consistId: 'c1' });
    applyCommand(s, {
      type: 'move',
      consistId: 'c1',
      edgeId: 'g1',
      distance: 160,
    });
    const localLength = s.consists[0].vehicleIds.reduce(
      (sum, id) => sum + s.vehicles[id].length,
      0,
    );
    let spanning = false;
    for (let i = 0; i < 5000 && s.consists[0].target !== null; i++) {
      tick(s);
      noOverlap(s);
      const occ = occupancy(s);
      if (new Set(occ.map((o) => o.edgeId)).size >= 2) spanning = true;
      expect(occ.reduce((sum, o) => sum + o.high - o.low, 0)).toBeCloseTo(
        localLength,
        5,
      );
    }
    expect(spanning).toBe(true);
    expect(s.consists[0].status).toBe('Ziel erreicht');
    expect(validateSave(s)).toEqual(s);
  });
  it('weist wirkliche Überlappungen und nicht zusammenhängende Pfade im Spielstand ab', () => {
    const s = createWorld();
    s.consists[2].path = structuredClone(s.consists[1].path);
    s.consists[2].head = s.consists[1].head;
    expect(() => validateSave(s)).toThrow('Überlappende');
    const broken = createWorld();
    broken.consists[0].path.push({ edgeId: 'g2', direction: 1 });
    expect(() => validateSave(broken)).toThrow('Unterbrochener');
  });
});
