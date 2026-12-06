import { expect, it } from 'vitest';
import { omkParts } from '../../src/rendering/omk-model';

it('keeps every Omk brake cab box outside the wagon end wall', () => {
  for (const variant of ['cab', 'cabCoal', 'cabOpen'] as const) {
    const cab = omkParts(variant).find((p) => p.id === 'omk:brake-cab')!;
    const boxes = cab.shapes.filter((s) => s.kind === 'box');
    expect(boxes.length).toBeGreaterThan(10);
    for (const b of boxes) {
      expect(b.from.x).toBeGreaterThanOrEqual(3.405);
      expect(b.from.x + b.size.x).toBeLessThanOrEqual(4.13);
    }
  }
});
