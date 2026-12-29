import { describe, expect, it } from 'vitest';
import {
  freeRampShapes,
  rampEndWall,
} from '../../src/rendering/village-goods-ramp';
import type { Shape } from '../../src/rendering/asset-params';
import { createWorld } from '../../src/simulation/world';
import { mapYards } from '../../src/rendering/terrain/map-yards';
import { rampGround } from '../../src/levels/falkenried/ramp-yard';

const span = { x0: 0, length: 20, back: -2, front: 6, height: 1.1 };

const slope = (shapes: Shape[]) =>
  shapes.flatMap((s) =>
    s.kind === 'surface' && s.points.length === 4 ? s.points : [],
  );

describe('Freiladerampe', () => {
  it.each([
    { from: 'end' as const, foot: 26, wall: [-0.25, 0] },
    { from: 'start' as const, foot: -6, wall: [20, 20.25] },
  ])('mauert die Seite gegenüber der Auffahrt ($from)', (c) => {
    const r = { ...span, slope: c.from };
    const low = slope(freeRampShapes(r)).filter((p) => p.z < 0.1);
    expect(low.length).toBeGreaterThan(0);
    for (const p of low) expect(p.x).toBe(c.foot);
    const wall = rampEndWall(r)[0];
    if (wall.kind !== 'box') throw Error('Wand fehlt');
    expect([wall.from.x, wall.from.x + wall.size.x]).toEqual(c.wall);
    expect(wall.size.z).toBe(span.height);
  });

  it('malt den Rampenplatz auf das Gelände, ohne ihn anzuheben', () => {
    const outlines = mapYards(createWorld().network).areas.map(
      (a) => a.outline,
    );
    for (const yard of rampGround) expect(outlines).toContainEqual(yard);
  });
});
