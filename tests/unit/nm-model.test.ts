import { gangParts, FILL_STEPS } from '../../src/rendering/unload-gang-model';
import { expect, it } from 'vitest';
import { NM, nmAnchors, placedNm } from '../../src/rendering/nm-model';
import { nmTrackPose } from '../../src/rendering/nm-vehicle';
import { nmHinge } from '../../src/rendering/nm-body';
import { point, transform } from '../../src/rendering/modular/assembly';
import { vehicleTailAnchors } from '../../src/rendering/vehicle-tail-anchors';
import { nearest } from '../../src/simulation/geometry';
import { nmLevel } from '../../src/test-levels/levels/e2e-nm';
import { wagonClass } from '../../src/simulation/wagon-classes';

it('keeps the short frame, brake cab and two braked wheelsets', () => {
  const parts = placedNm(),
    a = nmAnchors();
  expect(wagonClass(NM.model)).toMatchObject({
    length: 8.8,
    cab: 'always',
    axles: 2,
  });
  expect(a['buffer:1:1'].x - a['buffer:-1:1'].x).toBeCloseTo(NM.length);
  expect(parts.filter((p) => p.id.includes(':brakes:'))).toHaveLength(4);
  expect(parts.find((p) => p.id === 'nm:brake-cab')).toBeDefined();
  const house = parts.find((p) => p.id === 'nm:brake-cab')!;
  expect(house.shapes.some((s) => s.material === 'wagonWhite')).toBe(true);
  expect(house.shapes.some((s) => s.material === 'wagonCabWood')).toBe(false);
  expect(parts.filter((p) => p.id.includes(':door:'))).toHaveLength(4);
  expect(parts.find((p) => p.id === 'nm:ice-box')?.position.x).toBeLessThan(0);
});

it('keeps both wheelsets on the straight and curve in both directions', () => {
  const s = nmLevel(),
    a = nmAnchors();
  for (const id of ['nm-1', 'nm-2', 'nm-3']) {
    const v = s.vehicles[id],
      pose = nmTrackPose(s, v);
    for (const i of [0, 1]) {
      const axle = placedNm().find((p) => p.id === 'nm:axle:' + i)!;
      expect(axle.position.x).toBe(a['axle:' + i].x);
      const at = transform(axle.position, point(pose.x, pose.y), pose.angle);
      expect(
        nearest(s.network.edges.bogen.geometry, at).separation,
      ).toBeLessThan(0.01);
    }
    for (const end of [-1, 1] as const) {
      const tail = vehicleTailAnchors(v, end);
      expect(tail.disc.x).toBeCloseTo(a['tail:round:' + end].x);
      expect(tail.disc.y).toBe(-end * 0.875);
      expect(tail.upper).toEqual(
        [-1, 1].map((side) => a[`tail:${end}:${side}`]),
      );
    }
  }
});

it.each([-1, 1])('keeps the hinge fixed on loading side %s', (s) => {
  for (const d of [-1, 1]) {
    for (const fraction of [0, 0.5, 1]) {
      const { origin, yaw } = nmHinge(s, d, fraction);
      const pivot = transform(point(d * 0.724, s * 0.13), origin, yaw);
      expect(pivot.x).toBeCloseTo(d * 0.724);
      expect(pivot.y).toBeCloseTo(s * 1.47);
    }
    const parts = placedNm(0, false, true, s);
    expect(parts.find((p) => p.id === `nm:door:${-s}:${d}`)?.angle).toBeCloseTo(
      0,
    );
    expect(parts.find((p) => p.id === `nm:door:${s}:${d}`)?.angle).toBeCloseTo(
      (-s * d * Math.PI) / 2,
    );
  }
});

it('unloads the same iced fish baskets from the Nm onto the ramp', () => {
  const cargo = (loaded: boolean) =>
    placedNm(0, false, loaded).filter((p) => p.id.startsWith('nm:basket:'));
  const ramp = (fill: number) =>
    gangParts('brakeman', 'fish', true, fill).filter((p) =>
      p.id.startsWith('gang:basket:'),
    );
  expect(cargo(false)).toHaveLength(0);
  const loaded = cargo(true);
  for (const side of [-1, 1]) {
    expect(
      loaded.some(
        (p) => side * p.position.y > 0 && Math.abs(p.position.x) < 0.71,
      ),
    ).toBe(true);
  }
  expect(ramp(1 / FILL_STEPS)).toHaveLength(1);
  expect(ramp(1)).toHaveLength(FILL_STEPS);
  expect(ramp(1)[0].shapes).toEqual(loaded[0].shapes);
});
