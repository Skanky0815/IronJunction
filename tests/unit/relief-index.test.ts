import { it, expect } from 'vitest';
import { reliefIndex } from '../../src/rendering/terrain/relief-index';

const columns = 38,
  rows = 25;
function terrain() {
  const position = new Float32Array(columns * rows * 3);
  for (let i = 0; i < columns * rows; i++)
    position.set([i % columns, Math.floor(i / columns), 0.5], 3 * i);
  return { position, columns, rows };
}
it('preserves every border vertex while reducing a flat grid', () => {
  const index = reliefIndex(terrain());
  const border = 2 * (columns + rows - 2);
  expect(index.length).toBe(3 * border);
  const used = new Set(index);
  for (let i = 0; i < columns * rows; i++)
    if (
      i % columns === 0 ||
      i % columns === columns - 1 ||
      i < columns ||
      i >= columns * (rows - 1)
    )
      expect(used.has(i)).toBe(true);
});

it('keeps the original triangles around a height change and covers the grid once', () => {
  const g = terrain(),
    peak = columns * 13 + 17;
  g.position[peak * 3 + 2] = 0.7;
  const index = reliefIndex(g);
  let area = 0,
    adjacent = 0;
  for (let i = 0; i < index.length; i += 3) {
    const [a, b, c] = index.subarray(i, i + 3);
    const twice =
      ((b % columns) - (a % columns)) *
        (Math.floor(c / columns) - Math.floor(a / columns)) -
      ((c % columns) - (a % columns)) *
        (Math.floor(b / columns) - Math.floor(a / columns));
    expect(twice).toBeGreaterThan(0);
    area += twice / 2;
    if ([a, b, c].includes(peak)) {
      expect(twice).toBe(1);
      adjacent++;
    }
  }
  expect(adjacent).toBe(6);
  expect(area).toBe((columns - 1) * (rows - 1));
});
