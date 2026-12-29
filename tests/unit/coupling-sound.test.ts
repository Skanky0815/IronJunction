import { expect, it } from 'vitest';
import { g10GameSetup } from '../../src/review/g10-game-setup';
import { couplerPoints } from '../../src/simulation/couplers';
import { level } from '../../src/test-levels/levels/hoerprobe-kuppeln';
import { bufferContacts } from '../../src/ui/sound/buffer-contact';
import { applyCommand, tick } from '../../src/simulation/engine';
import {
  bufferSounds,
  couplingSounds,
} from '../../src/ui/sound/coupling-sounds';

const split = { type: 'split', consistId: 'c3', after: 1 } as const;

it('spielt beim Trennen und Wiederverbinden je einmal an der Kupplung', () => {
  const state = g10GameSetup();
  const joined = structuredClone(state);
  const point = couplerPoints(state).find((p) => p.key === 'split:c3:1')!;
  const at = expect.objectContaining({
    x: expect.closeTo(point.x, 6),
    y: expect.closeTo(point.y, 6),
  });
  applyCommand(state, split, true);
  expect(couplingSounds(joined, state)).toEqual([{ name: 'uncouple', at }]);
  const apart = structuredClone(state);
  applyCommand(state, { type: 'couple', consistId: 'c3', at: 'rear' }, true);
  expect(couplingSounds(apart, state)).toEqual([{ name: 'couple', at }]);
  expect(couplingSounds(state, structuredClone(state))).toEqual([]);
});

it('bleibt bei ungültiger Trennstelle und Zeitsprung still', () => {
  const state = g10GameSetup();
  const before = structuredClone(state);
  applyCommand(state, { ...split, after: 99 }, true);
  expect(couplingSounds(before, state)).toEqual([]);
  applyCommand(state, split, true);
  state.time += 60;
  expect(couplingSounds(before, state)).toEqual([]);
});

it.each([true, false])(
  'lässt die Puffer von der Lok aus anschlagen, Lok vorne %s',
  (front) => {
    const s = g10GameSetup();
    const c = s.consists.find((c) => c.id === 'c3')!;
    if (!front) c.vehicleIds.reverse();
    const prev = structuredClone(s);
    s.time += 0.05;
    c.speed = 0.1;
    const hits = bufferSounds(prev, s);
    const first = couplerPoints(s).find(
      (p) => p.key === (front ? 'split:c3:1' : 'split:c3:3'),
    )!;
    expect(hits).toHaveLength(3);
    expect(hits[0].at).toMatchObject({
      x: expect.closeTo(first.x, 6),
      y: expect.closeTo(first.y, 6),
    });
    expect(hits[0].delay).toBe(0);
    expect(hits[1].delay).toBeGreaterThan(0);
    expect(hits[2].delay).toBeGreaterThan(hits[1].delay);
    const moving = structuredClone(s);
    s.time += 0.05;
    expect(bufferSounds(moving, s)).toEqual([]);
    c.vehicleIds = ['lok-01'];
    expect(bufferSounds(prev, s)).toEqual([]);
  },
);

it('trennt beim Rangieren den ersten Stoß vom späteren Einhängen', () => {
  const state = level.build();
  state.paused = false;
  const impacts: number[] = [];
  const joins: number[] = [];
  for (let i = 0; i < 120; i++) {
    const prev = structuredClone(state);
    for (let j = 0; j < 5; j++) tick(state);
    for (const hit of bufferContacts(prev, state)) {
      expect(hit.strength).toBeGreaterThan(0);
      impacts.push(state.time);
    }
    for (const change of couplingSounds(prev, state)) {
      expect(change.name).toBe('couple');
      joins.push(state.time);
    }
  }
  expect(impacts).toHaveLength(1);
  expect(joins).toHaveLength(1);
  expect(joins[0] - impacts[0]).toBeGreaterThan(1);
});

it.each([1, -1] as const)(
  'erkennt nur echte Annäherung in Richtung %i',
  (direction) => {
    const state = level.build();
    const [wagon, train] = state.consists;
    wagon.path[0].direction = train.path[0].direction = direction;
    const length = state.vehicles[wagon.vehicleIds[0]].length;
    train.head = wagon.head - length - 0.02;
    const prev = structuredClone(state);
    state.time += 0.1;
    expect(bufferContacts(prev, state)).toEqual([]);
    train.head += 0.02;
    for (const id of train.vehicleIds)
      state.vehicles[id].mileage += 0.02 / 1000;
    const hits = bufferContacts(prev, state);
    expect(hits).toHaveLength(1);
    expect(hits[0].strength).toBeLessThan(1);
    expect(couplingSounds(prev, state)).toEqual([]);
    const stopped = structuredClone(state);
    state.time += 0.1;
    expect(bufferContacts(stopped, state)).toEqual([]);
    state.time += 10;
    expect(bufferContacts(prev, state)).toEqual([]);
  },
);
