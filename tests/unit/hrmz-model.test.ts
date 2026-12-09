import { point, transform } from '../../src/rendering/modular/assembly';
import { expect, it } from 'vitest';
import { hrmzUnitAnchors, hrmzUnitParts } from '../../src/rendering/hrmz-unit';
import { hrmzLongLogs } from '../../src/rendering/hrmz-cargo';
import {
  hrmzTrackPair,
  hrmzEndPose,
} from '../../src/rendering/hrmz-track-pair';
import { wagonCurve } from '../helpers/wagon-levels';
import { reverseConsist } from '../../src/simulation/engine-coupling';
import { LOG_BARK } from '../../src/rendering/round-log';
it.each([false, true])(
  'keeps the outer couplers, buffers and crew anchors on the %s cab unit',
  (cab) => {
    const a = hrmzUnitAnchors(cab),
      length = cab ? 19.33 : 18.6;
    for (const end of [-1, 1]) {
      expect(a[`coupling:${end}`].x).toBeCloseTo(end * (length / 2 - 0.2), 8);
      expect(a[`couplingTrigger:${end}`].x).toBeCloseTo((end * length) / 2, 8);
      expect(a[`buffer:${end}:${-end}`].y).toBeCloseTo(-end * 0.875);
      expect(a[`tail:round:${end}`].y).toBeCloseTo(-end * 0.875);
      expect(a[`shunter:${end}`].x * end).toBeGreaterThan(length / 2 - 1);
      for (const side of [-1, 1])
        expect(a[`tail:${end}:${side}`].y).toBeCloseTo(side * 1.21);
    }
    expect(
      hrmzUnitParts(cab).filter((p) => p.id.endsWith('hrmz:bolster')),
    ).toHaveLength(2);
  },
);
it('keeps both wheelsets on each rigid frame and the shared load axis valid through reversal', () => {
  const { s, c } = wagonCurve('e2e-wagen-hrmz');
  const positions = () =>
    c.vehicleIds.slice(1).map((id) => {
      const p = hrmzTrackPair(s, s.vehicles[id]);
      for (const frame of [p.front, p.rear])
        expect(
          Math.hypot(
            frame.front.x - frame.rear.x,
            frame.front.y - frame.rear.y,
          ),
        ).toBeCloseTo(4.5, 5);
      expect(
        Math.abs(
          Math.sin(
            p.angle - Math.atan2(p.front.y - p.rear.y, p.front.x - p.rear.x),
          ),
        ),
      ).toBeLessThan(1e-8);
      return { id, x: p.x, y: p.y };
    });
  const before = positions();
  reverseConsist(s, c);
  for (const p of before) {
    const after = hrmzTrackPair(s, s.vehicles[p.id]);
    expect(Math.hypot(after.x - p.x, after.y - p.y)).toBeLessThan(0.001);
  }
});
it('increases one common stack with its actual loading fraction', () => {
  const count = (fraction: number) =>
    hrmzLongLogs(0, fraction)[0].shapes.filter(
      (s) => s.kind === 'tube' && s.color === LOG_BARK,
    ).length;
  expect([0, 0.25, 0.5, 1].map(count)).toEqual([0, 3, 6, 12]);
});

it('keeps the end-mounted signals and shunter tied to each outer frame in the curve', () => {
  const { s, vehicles } = wagonCurve('e2e-wagen-hrmz');
  for (const v of vehicles.filter((v) => v.kind === 'wagon')) {
    const pair = hrmzTrackPair(s, v),
      anchors = hrmzUnitAnchors(v.brakeCab);
    for (const end of [-1, 1] as const) {
      const p = hrmzEndPose(s, v, end),
        frame = end > 0 ? pair.front : pair.rear;
      const at = transform(
        anchors[`coupling:${end}`],
        point(p.x, p.y),
        p.angle,
      );
      const offset = end > 0 ? 4.45 : v.brakeCab ? 5.18 : 4.45;
      expect(Math.hypot(at.x - frame.x, at.y - frame.y)).toBeCloseTo(offset, 7);
    }
  }
});
