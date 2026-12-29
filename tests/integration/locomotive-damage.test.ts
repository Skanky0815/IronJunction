import { expect, it } from 'vitest';
import type { GameState, LocomotiveDefect } from '../../src/shared/types';
import type { CabAction } from '../../src/shared/protocol';
import { validateSave } from '../../src/persistence/save';
import { applyCommand, tick } from '../../src/simulation/engine';
import { defectOf } from '../../src/simulation/locomotive-condition';
import { CONDENSATE, defectCost } from '../../src/simulation/locomotive-damage';
import { replenish } from '../../src/simulation/locomotive-classes';
import { workshopGoal } from '../../src/simulation/workshop-goal';
import {
  brokenEngine,
  engineOnTrack,
} from '../../src/test-levels/levels/lokschaden';

const id = 'lok-01';
const engine = (s: GameState) => s.vehicles[id];
const consist = (s: GameState) =>
  s.consists.find((c) => c.vehicleIds.includes(id))!;

function run(s: GameState, seconds: number) {
  s.paused = false;
  for (let i = 0; i < seconds * 20; i++) tick(s);
}
function cab(s: GameState, ...actions: CabAction[]) {
  for (const action of actions)
    applyCommand(s, { type: 'cab', locomotiveId: id, action });
}
function drive(s: GameState, distance: number) {
  applyCommand(s, {
    type: 'driveTo',
    consistId: consist(s).id,
    edgeId: 'g4',
    distance,
  });
}
const warnings = (s: GameState, kind: string) =>
  s.events.filter(
    (e) =>
      e.radio?.line?.id === 'engine-warning' && e.radio.line.vars.kind === kind,
  );
const verdicts = (s: GameState) =>
  s.events.filter((e) => e.radio?.role === 'inspector');

it.each([
  ['slag', 'slagKg', 19.999, 39.999, 'clinker'],
  ['smokebox', 'smokeboxKg', 3.9999, 7.9999, 'smokebox'],
] as const)(
  'warnt vor %s und lässt die Lok erst an der Grenze liegen',
  (kind, field, early, late, defect) => {
    const s = engineOnTrack();
    engine(s)[field] = early;
    drive(s, 230);
    run(s, 30);
    expect(warnings(s, kind)).toHaveLength(1);
    expect(defectOf(engine(s))).toBeUndefined();
    engine(s)[field] = late;
    drive(s, 330);
    run(s, 60);
    expect(defectOf(engine(s))).toBe(defect);
    expect(consist(s).speed).toBe(0);
    expect(verdicts(s)).toHaveLength(1);
    drive(s, 200);
    expect(s.events.at(-1)!.message).toContain('liegen geblieben');
  },
);

it('lässt nach dem letzten Wasser 300 m Reserve', () => {
  const s = engineOnTrack();
  engine(s).water = 0;
  drive(s, 330);
  run(s, 60);
  expect(warnings(s, 'empty')).toHaveLength(1);
  expect(defectOf(engine(s))).toBeUndefined();
  engine(s).trouble!.dryMeters = 299;
  drive(s, 200);
  run(s, 60);
  expect(defectOf(engine(s))).toBe('dry');
  expect(defectCost(engine(s))).toBe(0);
});

it('beschädigt den Kessel nur bei Selbstfahrt', () => {
  const s = engineOnTrack();
  engine(s).water = 0;
  engine(s).trouble = { warned: ['water', 'empty'], dryMeters: 299 };
  cab(
    s,
    { kind: 'take' },
    { kind: 'direction', value: 60 },
    { kind: 'brake', value: 0 },
    { kind: 'throttle', value: 40 },
  );
  run(s, 40);
  expect(defectOf(engine(s))).toBe('boiler');
  expect(consist(s).cab?.throttle ?? 0).toBe(0);
});

function start(s: GameState, drains: boolean) {
  consist(s).cab!.condensate = CONDENSATE.limit;
  if (consist(s).cab!.drainsOpen !== drains) cab(s, { kind: 'drains' });
  cab(
    s,
    { kind: 'direction', value: 60 },
    { kind: 'brake', value: 0 },
    { kind: 'throttle', value: 40 },
  );
  run(s, 15);
  cab(s, { kind: 'throttle', value: 0 }, { kind: 'brake', value: 100 });
  run(s, 20);
}

it('bricht den Zylinderdeckel erst beim zweiten Wasserschlag', () => {
  const s = engineOnTrack();
  cab(s, { kind: 'take' });
  start(s, false);
  expect(warnings(s, 'cylinder')).toHaveLength(1);
  expect(defectOf(engine(s))).toBeUndefined();
  start(s, false);
  expect(defectOf(engine(s))).toBe('cylinder');
});

it('bleibt mit offenen Zylinderhähnen heil', () => {
  const s = engineOnTrack();
  cab(s, { kind: 'take' });
  start(s, true);
  start(s, true);
  expect(warnings(s, 'cylinder')).toHaveLength(0);
  expect(defectOf(engine(s))).toBeUndefined();
});

it.each<LocomotiveDefect>(['dry', 'clinker', 'boiler', 'smokebox', 'cylinder'])(
  'behält den Schaden %s beim Laden und repariert ihn genau einmal',
  (defect) => {
    let s = brokenEngine(defect);
    s = validateSave(JSON.parse(JSON.stringify(s)));
    expect(defectOf(engine(s))).toBe(defect);
    const goal = workshopGoal(s.network, 'shed')!;
    Object.assign(consist(s), {
      path: [{ edgeId: goal.edgeId, direction: 1 }],
      head: goal.distance,
    });
    applyCommand(s, {
      type: 'service',
      consistId: consist(s).id,
      kind: 'repair',
    });
    expect(defectOf(engine(s))).toBe(defect);
    s = validateSave(JSON.parse(JSON.stringify(s)));
    s.paused = false;
    for (let i = 0; i < 40000 && consist(s).service; i++) tick(s);
    expect(defectOf(engine(s))).toBeUndefined();
    const paid = s.ledger.entries.filter((e) => e.category === 'Reparatur');
    expect(paid.length).toBeLessThanOrEqual(1);
    if (defectCost(engine(brokenEngine(defect))) > 0)
      expect(paid).toHaveLength(1);
  },
);

it('weist unbekannte Schäden im Spielstand ab', () => {
  const s = JSON.parse(JSON.stringify(brokenEngine('boiler')));
  s.vehicles[id].trouble.defect = 'explosion';
  expect(() => validateSave(s)).toThrow();
});

it('entschlackt Loks im Streckendienst bei jeder Versorgung', () => {
  const s = engineOnTrack();
  Object.assign(engine(s), { slagKg: 35, smokeboxKg: 7 });
  replenish(engine(s));
  expect(engine(s)).toMatchObject({ slagKg: 0, smokeboxKg: 0 });
});
