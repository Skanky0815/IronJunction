import { prussianKeys } from '../../src/shared/prussian-three-axle';
import { expect, it } from 'vitest';
import {
  placedExpressCoach,
  placedExpressDoors,
} from '../../src/rendering/express-coach-model';
import { expressAnchors } from '../../src/rendering/express-coach-anchors';
import { axlesOf } from '../../src/ui/sound/rolling-axles';
import { saxCoaches } from '../../src/shared/sax-express';
import { threeAxle, isThreeAxle } from '../../src/shared/three-axle-coaches';
for (const key of [
  ...prussianKeys,
  'bay1270',
  'sax09',
  'sax10',
  'sax503',
  'sax122',
  'sax250',
  'sax1808',
  'sax64',
  'sax1047',
  'sax24',
  'sax959',
  'sax961',
] as const) {
  const car = isThreeAxle(key) ? threeAxle[key] : saxCoaches[key];
  const fixed = key === 'sax503' || key === 'sax122' || isThreeAxle(key);
  it(
    key + ' matches the rail joints to the wheelsets and coupling anchors',
    () => {
      const parts = placedExpressCoach(key);
      const xs = parts
        .filter((p) => p.id.includes(':axle:'))
        .map((p) => p.position.x)
        .sort((a, b) => a - b);
      expect(xs).toHaveLength(fixed ? 3 : 4);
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
        if (fixed) expect(anchors['bogie:' + end]).toBeUndefined();
        else expect(anchors['bogie:' + end].x).toBeCloseTo(end * car.pivot);
      }
    },
  );
  it.each([-1, 1])(
    key + ' opens only the available doors on side %i',
    (side) => {
      const doors = placedExpressDoors(key, 0, 1, side);
      expect(doors).toHaveLength(key === 'sax959' || key === 'sax961' ? 6 : 4);
      if (key === 'sax959' || key === 'sax961') {
        const middle = doors.find(
          (d) => d.id === 'express:entry-door:middle:' + side,
        )!;
        const anchor = expressAnchors(key)['boarding:0:' + side];
        expect(anchor.x).toBeCloseTo(
          middle.position.x + middle.anchors!.threshold.x,
        );
        expect(anchor.y).toBeCloseTo(middle.position.y);
        expect(anchor.z).toBeCloseTo(1.3);
      }
      const closed = placedExpressDoors(key, 0, 0, side);
      for (const [i, d] of doors.entries())
        expect(Math.abs(d.angle - closed[i].angle)).toBeCloseTo(
          d.id.endsWith(':' + side) ? 0.48 * Math.PI : 0,
        );
    },
  );
}
