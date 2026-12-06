import { describe, expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import {
  TELEGRAPH,
  telegraphLines,
  telegraphParts,
} from '../../src/rendering/telegraph-line';
import { nearestSample } from '../../src/rendering/terrain/track-index';

const network = createWorld().network;
const lines = telegraphLines(network);

describe('telegraph line', () => {
  it('runs on both sides of the station with evenly spaced poles', () => {
    expect(lines).toHaveLength(2);
    for (const line of lines)
      for (let i = 1; i < line.length; i++) {
        const gap = Math.hypot(
          line[i].x - line[i - 1].x,
          line[i].y - line[i - 1].y,
        );
        expect(gap).toBeGreaterThan(TELEGRAPH.spacing * 0.6);
        expect(gap).toBeLessThan(TELEGRAPH.spacing * 1.05);
      }
  });

  it('keeps every pole north of the line and clear of the tracks', () => {
    for (const pole of lines.flat()) {
      const { sample, gap } = nearestSample(network, pole);
      expect(pole.y).toBeLessThan(sample.y);
      expect(gap).toBeGreaterThan(8);
    }
  });

  it('strings eight wires between neighbouring poles', () => {
    const parts = telegraphParts(lines[0].slice(0, 2));
    const wires = parts[0].shapes.filter(
      (s) => s.kind === 'tube' && s.radius < 0.01,
    );
    expect(wires).toHaveLength(8 * 3);
    expect(
      parts[1].shapes.some((s) => s.kind === 'tube' && s.radius < 0.01),
    ).toBe(false);
  });
});
