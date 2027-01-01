import { expect, it } from 'vitest';
import { bricks } from '../../src/rendering/ramp-life';

it('behält beim Stapeln und Fahren alle acht Ziegel und bewegt die Karre ohne Sprünge', () => {
  let previous = 0;
  for (let frame = 0; frame <= bricks.period * 4; frame++) {
    const parts = bricks.moving(frame / 4);
    const stock = parts.filter((p) => /^masonry:(held|cart|in|out)/.test(p.id));
    expect(stock).toHaveLength(8);
    const barrow = parts.find((p) => p.id === 'gravel-life:barrow')!;
    const x = barrow.position.x;
    expect(Math.abs(x - previous)).toBeLessThan(0.21);
    previous = x;
    const load = stock.filter((p) => p.id.startsWith('masonry:cart'));
    for (const piece of load) expect(piece.position.x).toBeCloseTo(x);
    if (frame === 80) expect(load).toHaveLength(0);
    if (frame === 176) expect(load).toHaveLength(4);
  }
  expect(previous).toBeCloseTo(0);
});
