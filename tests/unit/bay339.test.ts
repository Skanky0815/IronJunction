import { trainBrakemen } from '../../src/simulation/train-brakemen';
import { vehicleBrakemanParts } from '../../src/rendering/vehicle-brakeman';
import { shunterAnchor } from '../../src/rendering/shunter-anchors';
import {
  mountAlong,
  shunterWagon,
} from '../../src/simulation/shunter-uncoupling';
import { expect, it } from 'vitest';
import { bay339Anchors, placedBay339 } from '../../src/rendering/bay339';
import { brakeCabMount } from '../../src/rendering/brake-cab-interior';
import { hrmzUnitAnchors, hrmzUnitParts } from '../../src/rendering/hrmz-unit';
import { hrmzPairPoses, placedHrmzPair } from '../../src/rendering/hrmz-pair';
import { hrmzTrackPair } from '../../src/rendering/hrmz-track-pair';
import { levels } from '../../src/test-levels/levels/bay339';
import { reverseConsist } from '../../src/simulation/engine-coupling';
it.each([false, true])(
  'Blatt 339 hält Länge, Radsatzabstand und Bremsstand ein (Haus %s)',
  (cab) => {
    const a = bay339Anchors(cab),
      length = cab ? 9.224 : 8.824;
    expect(a['buffer:1:1'].x - a['buffer:-1:1'].x).toBeCloseTo(length, 6);
    const parts = placedBay339(false, 0, 0, cab);
    const axles = parts.filter((p) => p.id.startsWith('bay339:axle:'));
    expect(axles.map((p) => p.position.x)).toEqual([-2, 2]);
    expect(!!brakeCabMount(parts)).toBe(cab);
    const anchors = hrmzUnitAnchors(cab, true);
    for (const d of [-1, 1])
      expect(anchors['couplingTrigger:' + d].x).toBeCloseTo(
        (d * (length + 8.824)) / 2,
        6,
      );
    const pair = hrmzUnitParts(cab, true, true);
    expect(pair.filter((p) => p.base === 'bay339:cab')).toHaveLength(
      cab ? 1 : 0,
    );
    if (cab) expect(brakeCabMount(pair)!.position.x).toBeLessThan(-7.8);
  },
);
it('richtet beide Drehschemel auf dieselbe Langholzladung aus', () => {
  const parts = placedHrmzPair(
    hrmzPairPoses(Math.PI / 12, true, 8.824),
    true,
    0,
    true,
  );
  const beams = parts.filter((p) => p.base === 'bay339:bolster');
  expect(beams).toHaveLength(2);
  for (const beam of beams) expect(Math.sin(beam.angle)).toBeCloseTo(0, 6);
  expect(parts.filter((p) => p.id === 'hrmz:cargo:logs')).toHaveLength(1);
});
it('hält die Rahmen von Blatt 339 bei Richtungswechsel im Bogen an Ort und Stelle', () => {
  const s = levels()[0].build();
  const positions = () =>
    [s.vehicles.holz, s.vehicles.leer].map((v) => hrmzTrackPair(s, v));
  const before = positions();
  reverseConsist(s, s.consists[0]);
  positions().forEach((p, i) => {
    for (const end of ['front', 'rear'] as const) {
      const frame = p[end];
      expect(
        Math.hypot(frame.front.x - frame.rear.x, frame.front.y - frame.rear.y),
      ).toBeCloseTo(4, 5);
      expect(
        Math.hypot(frame.x - before[i][end].x, frame.y - before[i][end].y),
      ).toBeLessThan(0.001);
    }
  });
});

it('besetzt nur das äußere Bremserhaus von Blatt 339', () => {
  const s = levels()[0].build();
  expect(trainBrakemen(s, s.consists[0]).map((b) => b.vehicleId)).toContain(
    'holz',
  );
  expect(vehicleBrakemanParts(s.vehicles.holz, 1).length).toBeGreaterThan(0);
  expect(vehicleBrakemanParts(s.vehicles.leer, 1)).toHaveLength(0);
});
it.each([
  [1, 'holz', -1, 0.685],
  [2, 'leer', 1, 0.6],
] as const)('verwendet den äußeren Rangierertritt %i', (index, id, end, z) => {
  const s = levels()[index].build(),
    c = s.consists[0],
    v = s.vehicles[id];
  const m = shunterWagon(s, c)!;
  expect(m).toMatchObject({ id, end });
  const a = shunterAnchor(v, end)!;
  expect(a.z).toBeCloseTo(z);
  expect(mountAlong(s, c.vehicleIds, m)).toBeCloseTo(
    v.length / 2 - a.x * v.facing,
  );
});
