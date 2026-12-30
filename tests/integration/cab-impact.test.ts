import { expect, it } from 'vitest';
import type { CabAction } from '../../src/shared/protocol';
import type { GameState } from '../../src/shared/types';
import { validateSave } from '../../src/persistence/save';
import { BUFFER_STOP_REPAIR } from '../../src/simulation/cab-impact';
import { applyCommand, tick } from '../../src/simulation/engine';
import { bufferCost } from '../../src/simulation/locomotive-condition';
import { mendAfter } from '../../src/simulation/locomotive-damage';
import { repairCost } from '../../src/simulation/settlement';
import { occupancy } from '../../src/simulation/track';
import { approach } from '../../src/test-levels/levels/lokschaden';

const id = 'lok-01';
const engine = (s: GameState) => s.vehicles[id];
const consist = (s: GameState) =>
  s.consists.find((c) => c.vehicleIds.includes(id))!;

function cab(s: GameState, ...actions: CabAction[]) {
  for (const action of actions)
    applyCommand(s, { type: 'cab', locomotiveId: id, action });
}

function start(s: GameState) {
  cab(
    s,
    { kind: 'take' },
    { kind: 'direction', value: 75 },
    { kind: 'brake', value: 0 },
    { kind: 'throttle', value: 60 },
  );
  s.paused = false;
}

function strike(s: GameState, kmh: number) {
  start(s);
  const c = consist(s);
  for (let i = 0; i < 4000; i++) {
    const rolling = c.speed > 0;
    tick(s);
    if (rolling && !c.speed) return;
    const value = c.speed * 3.6 < kmh ? 30 : 0;
    if (c.cab!.throttle !== value) cab(s, { kind: 'throttle', value });
  }
  throw Error('Kein Aufprall');
}

const warnings = (s: GameState, kind: string) =>
  s.events.filter(
    (e) =>
      e.radio?.line?.id === 'engine-warning' && e.radio.line.vars.kind === kind,
  );
const verdicts = (s: GameState) =>
  s.events.filter((e) => e.radio?.role === 'inspector');
const repairs = (s: GameState) =>
  s.ledger.entries.filter((e) => e.category === 'Reparatur');

function overlaps(s: GameState) {
  const parts = occupancy(s);
  return parts.some((a) =>
    parts.some(
      (b) =>
        a.consistId !== b.consistId &&
        a.edgeId === b.edgeId &&
        a.low < b.high - 1e-6 &&
        a.high > b.low + 1e-6,
    ),
  );
}

it.each(['wagon', 'buffer'] as const)(
  'bleibt bei langsamem Auffahren auf %s ohne Folgen',
  (target) => {
    const s = approach(target);
    strike(s, 4);
    expect(engine(s).trouble).toBeUndefined();
    expect(warnings(s, 'impact')).toHaveLength(0);
    expect(warnings(s, 'shock')).toHaveLength(0);
    expect(verdicts(s)).toHaveLength(0);
  },
);

it('meldet zwischen 5 und 10 km/h nur einen harten Stoß', () => {
  const s = approach('wagon');
  strike(s, 8);
  expect(warnings(s, 'shock')).toHaveLength(1);
  expect(engine(s).trouble).toBeUndefined();
  expect(repairs(s)).toHaveLength(0);
});

it('beschädigt ab 10 km/h die Puffer an Lok und Wagen und lässt die Lok fahrbereit', () => {
  const s = approach('wagon');
  const wagon = s.vehicles['wagen-06'];
  strike(s, 20);
  expect(warnings(s, 'impact')).toHaveLength(1);
  expect(engine(s).trouble).toMatchObject({ buffers: true });
  expect(repairs(s)).toEqual([
    expect.objectContaining({
      text: `Puffer beschädigt · ${wagon.number}`,
      amount: -Math.round(bufferCost(wagon)),
    }),
  ]);
  expect(verdicts(s)).toHaveLength(1);
  expect(overlaps(s)).toBe(false);
  const loaded = validateSave(JSON.parse(JSON.stringify(s)));
  expect(engine(loaded).trouble?.buffers).toBe(true);
  cab(s, { kind: 'direction', value: -75 }, { kind: 'throttle', value: 40 });
  for (let i = 0; i < 200; i++) tick(s);
  expect(consist(s).speed).toBeGreaterThan(0);
});

it('berechnet am Prellbock zusätzlich dessen Reparatur', () => {
  const s = approach('buffer');
  strike(s, 20);
  expect(repairs(s)).toEqual([
    expect.objectContaining({ amount: -BUFFER_STOP_REPAIR }),
  ]);
  expect(engine(s).trouble?.buffers).toBe(true);
});

it('warnt so früh, dass eine volle Bremsung noch reicht', () => {
  const s = approach('wagon');
  start(s);
  const c = consist(s);
  for (let i = 0; i < 4000 && !c.cab!.hasty; i++) tick(s);
  for (let i = 0; i < 40; i++) tick(s);
  cab(
    s,
    { kind: 'throttle', value: 0 },
    { kind: 'brake', value: 100 },
    { kind: 'locoBrake', value: 100 },
  );
  for (let i = 0; i < 800 && c.speed; i++) tick(s);
  expect(c.speed).toBe(0);
  expect(engine(s).trouble).toBeUndefined();
  expect(warnings(s, 'impact')).toHaveLength(1);
});

it('bremst ohne Führerstand weiterhin selbst vor den Wagen', () => {
  const s = approach('wagon');
  applyCommand(s, {
    type: 'move',
    consistId: consist(s).id,
    edgeId: 'saw',
    distance: 180,
  });
  s.paused = false;
  for (let i = 0; i < 2000; i++) tick(s);
  expect(consist(s).stopReason).toBe('occupied');
  expect(engine(s).trouble).toBeUndefined();
});

it('behält Pufferschäden bei anderen Diensten und behebt sie erst mit der Reparatur', () => {
  const v = engine(approach('wagon'));
  const before = repairCost(v);
  v.trouble = { defect: 'dry', warned: [], dryMeters: 300, buffers: true };
  expect(repairCost(v)).toBeCloseTo(before + bufferCost(v));
  mendAfter(v, 'water');
  expect(v.trouble).toMatchObject({ buffers: true });
  expect(v.trouble?.defect).toBeUndefined();
  mendAfter(v, 'repair');
  expect(v.trouble).toBeUndefined();
});
