import { createGame } from '../../src/simulation/fixed-timetable';
import {
  offerFor,
  buyVehicle,
  purchasedVehicle,
} from '../../src/simulation/procurement';
import { brakeEquipment } from '../../src/simulation/freight-brakes';
import { wagonEntries } from '../../src/ui/catalog/wagon-entries';
import { expect, it } from 'vitest';
import { otLevel } from '../../src/test-levels/levels/e2e-ot';
import {
  otAnchors,
  otClass,
  otTrackPose,
  placedOt,
} from '../../src/rendering/ot-model';
import { assemblyAnchor } from '../../src/rendering/modular/assembly';
import { nearest } from '../../src/simulation/geometry';

it('keeps buffers and wheel contacts on the same rigid chassis in both directions', () => {
  const state = otLevel(),
    edge = state.network.edges.bogen.geometry;
  for (const v of Object.values(state.vehicles).filter(
    (v) => v.model === otClass.model,
  )) {
    const pose = otTrackPose(state, v),
      parts = placedOt(v, pose.angle);
    const at = (key: string) => assemblyAnchor(parts, 'ot', key)!;
    const a = at('buffer:-1:1'),
      b = at('buffer:1:1');
    expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeCloseTo(5.75);
    for (const e of [-1, 1]) {
      const p = at('axle:' + e);
      expect(
        nearest(edge, { x: p.x + pose.x, y: p.y + pose.y }).separation,
      ).toBeLessThan(0.06);
      expect(at('wheel:' + e + ':1').z).toBe(0);
    }
    expect(parts.filter((p) => p.id.includes(':wheel-spokes:'))).toHaveLength(
      4,
    );
    expect(parts.some((p) => p.id.includes(':brakes:'))).toBe(false);
  }
});

it('opens four floor flaps about fixed pivots only for an empty demonstration', () => {
  const anchors = otAnchors();
  const flaps = (load: number, open: number) =>
    placedOt({ load, cargo: 'Schotter' }, 0, open).filter((p) =>
      p.id.startsWith('ot:flap:'),
    );
  const closed = flaps(0, 0),
    open = flaps(0, 1);
  expect(open).toHaveLength(4);
  expect(flaps(12.5, 1)).toEqual(closed);
  open.forEach((p, i) => {
    expect(p.position).toEqual(anchors['pivot:' + i]);
    expect(p.shapes).not.toEqual(closed[i].shapes);
    expect(Math.abs(anchors['outlet:' + i].y)).toBeLessThan(0.7175);
  });
});

it.each(otClass.loads)('draws %s only when cargo is booked', (cargo) => {
  const loaded = (load: number) =>
    placedOt({ cargo, load }).some((p) => p.id === 'ot:load');
  expect(loaded(0)).toBe(false);
  expect(loaded(12.5)).toBe(true);
});

it('uses the unbraked 1906 coal hopper for the catalogue Ot', () => {
  const anchors = otAnchors();
  const parts = placedOt({});
  expect(anchors['buffer:1:1'].x - anchors['buffer:-1:1'].x).toBeCloseTo(5.75);
  expect(
    parts.filter((p) => p.id.startsWith('ot:axle:')).map((p) => p.position.x),
  ).toEqual([-1.4, 1.4]);
  expect(parts.filter((p) => p.id.startsWith('ot:flap:'))).toHaveLength(4);
  expect(parts.some((p) => p.id.includes(':brakes:'))).toBe(false);
  expect(otClass).toMatchObject({
    pattern: 'II c 12',
    length: 5.75,
    axleBase: 2.8,
    capacity: 12.5,
    cab: 'none',
  });
  expect(otLevel().vehicles['ot-2']).toMatchObject({
    length: 5.75,
    weight: 6.5,
    capacity: 12.5,
    load: 12.5,
    brakeCab: false,
  });
});

it('offers the unbraked Ot from Prussia at its catalogued capacity', () => {
  const state = createGame();
  expect(offerFor(otClass.model)?.suppliers).toEqual(['preussen']);
  buyVehicle(state, otClass.model, 'preussen');
  const car = purchasedVehicle(state.purchases.at(-1)!);
  expect(car).toMatchObject({
    model: otClass.model,
    capacity: 12.5,
    length: 5.75,
    brakeCab: false,
  });
  expect(brakeEquipment(car)).toMatchObject({
    axles: 2,
    handWeight: 0,
    automaticWeight: 0,
  });
  expect(
    wagonEntries().find((entry) => entry.id === 'ot')?.portrait.model,
  ).toBe(car.model);
});
