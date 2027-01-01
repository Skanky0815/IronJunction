import { expect, it } from 'vitest';
import { grainRun, potatoRun } from '../../src/rendering/sack-run';

for (const run of [grainRun, potatoRun]) {
  it(run.key + ' übergibt die Säcke und fährt mit leerer Karre zurück', () => {
    const pos = (t: number, id: string) =>
      run.moving(t).find((p) => p.id === id)!.position;
    const cart = 'ramp:sackkarre';
    const load = 'bags:load';
    expect(pos(7, load)).toEqual(pos(7, cart));
    expect(pos(23, load)).toEqual(pos(27, load));
    expect(pos(23, cart).x).toBeGreaterThan(pos(27, cart).x);
    expect(pos(31.9375, cart)).toEqual(pos(0, cart));
    expect(run.idle().some((p) => p.id === load)).toBe(false);
  });
}
it('füllt nur an der Landrampe Getreide ab', () => {
  const pouring = (parts: ReturnType<typeof grainRun.moving>) =>
    parts.some((p) => p.id === 'bags:grain');
  expect(pouring(grainRun.moving(24))).toBe(true);
  expect(pouring(grainRun.moving(8))).toBe(false);
  expect(pouring(grainRun.idle())).toBe(false);
  expect(pouring(potatoRun.moving(24))).toBe(false);
});
