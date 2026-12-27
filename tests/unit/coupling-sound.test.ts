import { expect, it } from 'vitest';
import { g10GameSetup } from '../../src/review/g10-game-setup';
import { couplerPoints } from '../../src/simulation/couplers';
import { applyCommand } from '../../src/simulation/engine';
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
