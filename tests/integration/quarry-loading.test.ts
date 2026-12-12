import { voiceText } from '../../src/shared/voice-lines';
import { accelerationLimit } from '../../src/simulation/motion';
import { expect, it } from 'vitest';
import { quarryGameSetup } from '../../src/review/quarry-game-setup';
import { applyCommand, tick } from '../../src/simulation/engine';
import { validateSave } from '../../src/persistence/save';
import { storeState } from '../../src/simulation/economy-state';
import { occupancy } from '../../src/simulation/track';
import { underQuarry } from '../../src/simulation/quarry-site';
import { quarryWorldFrame } from '../../src/rendering/quarry-world-frame';
import type { GameState } from '../../src/shared/types';

const starts = (s: GameState) =>
  s.events.filter((e) => e.radio?.line?.id === 'quarry-loading');

function setup() {
  const s = quarryGameSetup();
  s.paused = false;
  return s;
}
function until(s: GameState, done: () => boolean, max = 8000) {
  for (let i = 0; i < max && !done(); i++) tick(s);
  expect(done(), s.consists[0].status).toBe(true);
}
function mass(s: GameState) {
  return (
    storeState(s, 'mine', 'Schotter')!.amount +
    Object.values(s.vehicles).reduce(
      (sum, v) => sum + (v.cargo === 'Schotter' ? v.load : 0),
      0,
    )
  );
}

for (const reverse of [false, true])
  it(`loads one stationary wagon at a time without losing goods or vehicles, reverse=${reverse}`, () => {
    const s = setup(),
      c = s.consists[0],
      ids = Object.keys(s.vehicles).sort();
    if (reverse) applyCommand(s, { type: 'reverse', consistId: c.id });
    const total = mass(s),
      emptyAcceleration = accelerationLimit(s, c);
    applyCommand(s, { type: 'loadQuarry', consistId: c.id });
    expect(c.quarry).toBeDefined();
    const phases = new Set<string>();
    for (let i = 0; i < 8000 && c.quarry; i++) {
      tick(s);
      if (c.quarry && !phases.has(c.quarry.phase)) {
        phases.add(c.quarry.phase);
        expect(() => validateSave(s)).not.toThrow();
      }
      const working = s.orders.filter((o) => o.phase === 'working');
      expect(working.length).toBeLessThanOrEqual(1);
      for (const o of working) {
        expect(underQuarry(s, o.vehicleId)).toBe(true);
        expect(c.speed).toBe(0);
        expect(c.target).toBeNull();
        expect(s.reservations).toHaveLength(0);
      }
    }
    expect(c.quarry).toBeUndefined();
    for (const id of ['wagen-01', 'wagen-02', 'wagen-03'])
      expect(s.vehicles[id].load).toBeCloseTo(15, 6);
    expect(accelerationLimit(s, c)).toBeLessThan(emptyAcceleration);
    expect(mass(s)).toBeCloseTo(total, 6);
    expect(Object.keys(s.vehicles).sort()).toEqual(ids);
    expect(occupancy(s).filter((o) => o.consistId === c.id)).toHaveLength(4);
    expect(() => validateSave(s)).not.toThrow();
  });

it('closes before releasing a stopped loading job and resumes its preserved partial load after saving', () => {
  let s = setup();
  applyCommand(s, { type: 'loadQuarry', consistId: 'c1' });
  until(s, () => s.vehicles['wagen-01'].load >= 2);
  const loaded = s.vehicles['wagen-01'].load,
    total = mass(s);
  applyCommand(s, { type: 'stop', consistId: 'c1' });
  expect(s.consists[0].quarry?.phase).toBe('close');
  expect(quarryWorldFrame(s).flow).toBe(0);
  applyCommand(s, { type: 'reverse', consistId: 'c1' });
  expect(s.events.at(-1)?.kind).toBe('warning');
  until(s, () => !s.consists[0].quarry);
  expect(s.vehicles['wagen-01'].load).toBe(loaded);
  s = validateSave(s);
  applyCommand(s, { type: 'loadQuarry', consistId: 'c1' });
  expect(starts(s)).toHaveLength(1);
  until(s, () => s.vehicles['wagen-01'].load > loaded);
  expect(starts(s)).toHaveLength(2);
  until(s, () => s.vehicles['wagen-01'].load === 15);
  expect(mass(s)).toBeCloseTo(total, 6);
});

it('waits with no material flow outside opening hours and rejects a displaced loading save', () => {
  const s = setup(),
    c = s.consists[0];
  s.time = 23 * 3600;
  applyCommand(s, { type: 'loadQuarry', consistId: c.id });
  for (let i = 0; i < 40; i++) tick(s);
  expect(quarryWorldFrame(s).flow).toBe(0);
  expect(s.vehicles['wagen-01'].load).toBe(0);
  expect(c.quarry?.phase).toBe('position');
  s.time = 10 * 3600;
  until(s, () => c.quarry?.phase === 'load');
  const corrupt = structuredClone(s);
  corrupt.consists[0].head += 1;
  expect(() => validateSave(corrupt)).toThrow();
});

it('preserves partial cargo when its transport is cancelled', () => {
  const s = setup();
  applyCommand(s, { type: 'loadQuarry', consistId: 'c1' });
  until(s, () => s.vehicles['wagen-01'].load >= 2);
  applyCommand(s, { type: 'stop', consistId: 'c1' });
  until(s, () => !s.consists[0].quarry);
  const total = mass(s),
    order = s.orders.find((o) => o.vehicleId === 'wagen-01')!;
  applyCommand(s, { type: 'cancelTransport', transportId: order.transportId });
  expect(mass(s)).toBeCloseTo(total, 6);
  expect(s.orders).toContain(order);
  expect(() => validateSave(s)).not.toThrow();
});

it('freezes loading and gate state during pause and continues identically after restoring', () => {
  const s = setup();
  applyCommand(s, { type: 'loadQuarry', consistId: 'c1' });
  until(s, () => s.vehicles['wagen-01'].load >= 2);
  applyCommand(s, { type: 'pause' });
  const restored = validateSave(s),
    before = structuredClone(s);
  for (let i = 0; i < 80; i++) {
    tick(s);
    tick(restored);
  }
  expect(s).toEqual(before);
  expect(restored).toEqual(before);
  for (const state of [s, restored]) applyCommand(state, { type: 'pause' });
  for (let i = 0; i < 200; i++) {
    tick(s);
    tick(restored);
  }
  expect(restored).toEqual(s);
  expect(starts(restored)).toHaveLength(1);
});

it.each(['Bestand', 'Verladezeit'])(
  'meldet erst die erste Menge bei blockierter Verladung durch %s',
  (reason) => {
    let s = setup();
    applyCommand(s, { type: 'loadQuarry', consistId: 'c1' });
    until(s, () => s.consists[0].quarry?.phase === 'open');
    const store = storeState(s, 'mine', 'Schotter')!;
    const stock = store.amount;
    if (reason === 'Bestand') store.amount = 0;
    else s.time = 17 * 3600 - 0.5;
    for (let i = 0; i < 60; i++) tick(s);
    if (reason === 'Verladezeit') {
      expect(s.consists[0].quarry?.phase).toBe('open');
      expect(s.orders.find((o) => o.vehicleId === 'wagen-01')?.phase).toBe(
        'pending',
      );
    }
    expect(s.vehicles['wagen-01'].load).toBe(0);
    expect(starts(s)).toHaveLength(0);
    store.amount = stock;
    s = validateSave(JSON.parse(JSON.stringify(s)));
    if (reason === 'Verladezeit') s.time = (24 + 10) * 3600;
    until(s, () => s.consists[0].quarry?.phase === 'load');
    tick(s);
    expect(s.vehicles['wagen-01'].load).toBeGreaterThan(0);
    expect(starts(s)).toHaveLength(1);
    const call = starts(s)[0].radio!;
    expect(call.speaker).toBe('emil-kroll');
    expect(call.targets).toEqual([
      { kind: 'vehicle', id: 'wagen-01' },
      { kind: 'industry', id: 'mine' },
    ]);
    for (const dialect of ['standard', 'falkenried'] as const)
      expect(voiceText(call.line, call.speaker, dialect)).toContain(
        'Emil vom Schotterwerk',
      );
    expect(s.events.some((e) => e.radio?.line?.id === 'cargo-loaded')).toBe(
      false,
    );
  },
);

it('bleibt beim Abbruch vor dem ersten Schotter stumm', () => {
  const s = setup();
  applyCommand(s, { type: 'loadQuarry', consistId: 'c1' });
  until(s, () => s.consists[0].quarry?.phase === 'open');
  applyCommand(s, { type: 'stop', consistId: 'c1' });
  until(s, () => !s.consists[0].quarry);
  expect(starts(s)).toHaveLength(0);
});

it('meldet einen leeren Bunker erst im laufenden Auftrag und die Wiederaufnahme einmal', () => {
  let s = setup();
  applyCommand(s, { type: 'loadQuarry', consistId: 'c1' });
  until(s, () => s.vehicles['wagen-01'].load >= 1);
  const store = storeState(s, 'mine', 'Schotter')!;
  const amount = store.amount;
  store.amount = 0;
  for (let i = 0; i < 60; i++) tick(s);
  const calls = () =>
    s.events
      .filter((e) => e.radio?.speaker === 'emil-kroll')
      .map((e) => e.radio?.line?.id);
  expect(calls()).toEqual(['quarry-loading', 'stock-empty']);
  store.amount = amount;
  s = validateSave(structuredClone(s));
  for (let i = 0; i < 40; i++) tick(s);
  expect(calls()).toEqual(['quarry-loading', 'stock-empty', 'stock-resumed']);
});

it('meldet den leeren Bunker auch beim Wagenwechsel und wartet auf echten Nachschub', () => {
  const s = setup();
  applyCommand(s, { type: 'loadQuarry', consistId: 'c1' });
  until(s, () => s.vehicles['wagen-01'].load === 15);
  const store = storeState(s, 'mine', 'Schotter')!;
  const stock = store.amount;
  store.amount = 0;
  until(
    s,
    () => s.events.some((e) => e.radio?.line?.id === 'stock-empty'),
    800,
  );
  expect(underQuarry(s, 'wagen-02')).toBe(true);
  expect(s.vehicles['wagen-02'].load).toBe(0);
  store.amount = stock;
  until(s, () => s.consists[0].quarry?.phase === 'open');
  expect(s.events.some((e) => e.radio?.line?.id === 'stock-resumed')).toBe(
    false,
  );
  until(s, () => s.vehicles['wagen-02'].load > 0);
  expect(
    s.events
      .filter((e) => e.radio?.speaker === 'emil-kroll')
      .map((e) => e.radio?.line?.id),
  ).toEqual(['quarry-loading', 'stock-empty', 'stock-resumed']);
});
