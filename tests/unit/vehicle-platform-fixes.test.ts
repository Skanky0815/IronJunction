import { describe, expect, it } from 'vitest';
import type { Box } from '../../src/rendering/modular/assembly';
import { deckPart } from '../../src/rendering/platform-deck';
import { PW3_AXLES, pw3SpokesPart } from '../../src/rendering/pw3-wheels';
import { placedPw3Parts } from '../../src/rendering/pw3-model';

const boxes = (paved: boolean) =>
  deckPart(paved).shapes.filter((s): s is Box => s.kind === 'box');

describe('Pw3-Räder und Sandbahnsteig', () => {
  it('führt alle drei Pw3-Achsen als drehbare Speichen', () => {
    expect([...PW3_AXLES].sort((a, b) => a - b)).toEqual([-3.85, 0, 3.85]);
    expect(placedPw3Parts(0).filter(pw3SpokesPart)).toHaveLength(6);
  });

  it('lässt die Holzbohlen des Sandbahnsteigs die Seitenflächen bilden', () => {
    const [body, , ...edges] = boxes(false);
    const planks = edges.filter((b) => b.material === 'platformWeatheredWood');
    expect(planks.length).toBeGreaterThan(0);
    const outer = Math.max(...planks.map((b) => b.from.y + b.size.y));
    const inner = Math.min(
      ...planks.filter((b) => b.from.y > 0).map((b) => b.from.y),
    );
    expect(body.from.y + body.size.y).toBeCloseTo(inner, 6);
    expect(outer).toBeGreaterThan(body.from.y + body.size.y);
    expect(boxes(true)[0].size.y).toBe(4);
  });
});
