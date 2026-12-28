import { expect, it } from 'vitest';
import {
  placedExpressCoach,
  placedExpressDoors,
} from '../../src/rendering/express-coach-model';
import { expressAnchors } from '../../src/rendering/express-coach-anchors';
import { axlesOf } from '../../src/ui/sound/rolling-axles';
import { saxCoaches } from '../../src/shared/sax-express';
for (const key of ['sax09', 'sax10', 'sax503', 'sax250'] as const) {
  const car = saxCoaches[key];
  it(
    key + ' matches the rail joints to the wheelsets and coupling anchors',
    () => {
      const parts = placedExpressCoach(key);
      const xs = parts
        .filter((p) => p.id.includes(':axle:'))
        .map((p) => p.position.x)
        .sort((a, b) => a - b);
      expect(xs).toHaveLength(key === 'sax503' ? 3 : 4);
      expect(
        axlesOf({ kind: 'coach', model: car.model, length: car.length }),
      ).toEqual(xs);
      const anchors = expressAnchors(key);
      for (const end of [-1, 1]) {
        expect(anchors['coupling:' + end].x).toBeCloseTo(
          (end * car.length) / 2,
        );
        expect(anchors['couplingTrigger:' + end]).toEqual(
          anchors['coupling:' + end],
        );
        if (key === 'sax503') expect(anchors['bogie:' + end]).toBeUndefined();
        else expect(anchors['bogie:' + end].x).toBeCloseTo(end * car.pivot);
      }
    },
  );
  it.each([-1, 1])(key + ' opens just the two doors on side %i', (side) => {
    const doors = placedExpressDoors(key, 0, 1, side);
    expect(doors).toHaveLength(4);
    for (const d of doors)
      expect(Math.abs(d.angle)).toBeCloseTo(
        d.id.endsWith(':' + side) ? 0.48 * Math.PI : 0,
      );
  });
}
