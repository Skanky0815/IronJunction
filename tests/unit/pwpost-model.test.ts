import { expect, it } from 'vitest';
import {
  placedPwPostParts,
  placedPwPostDoors,
} from '../../src/rendering/pwpost-model';
import { assemblyAnchor } from '../../src/rendering/modular/assembly';
import { assemblyFaces } from '../../src/rendering/modular/mesh';
import { PWPOST } from '../../src/rendering/pwpost-spec';
import { barrelRoofHeight } from '../../src/rendering/compartment-coach-roof-profile';
import { pwPostGameSetup } from '../../src/review/pwpost-game-setup';
import { vehicleCosts } from '../../src/simulation/prices';
import { wagonClasses } from '../../src/simulation/wagon-classes';

it.each([0, Math.PI / 4, Math.PI, Math.PI * 1.25])(
  'keeps buffers, wheel contact and broad-end tail anchors fixed at yaw %s',
  (angle) => {
    const parts = placedPwPostParts(angle);
    const a = assemblyAnchor(parts, 'pwpost', 'buffer:-1:1')!;
    const b = assemblyAnchor(parts, 'pwpost', 'buffer:1:1')!;
    expect(Math.hypot(b.x - a.x, b.y - a.y)).toBeCloseTo(PWPOST.length);
    const tail = assemblyAnchor(parts, 'pwpost', 'tail:-1:1')!;
    expect(tail.x * Math.cos(angle) + tail.y * Math.sin(angle)).toBeCloseTo(
      PWPOST.cabEnd - 0.08,
    );
    expect(-tail.x * Math.sin(angle) + tail.y * Math.cos(angle)).toBeCloseTo(
      1.15,
    );
    expect(tail.z).toBe(3.19);
    expect(assemblyAnchor(parts, 'pwpost', 'wheel:-1:1')!.z).toBe(0);
  },
);
it('hinges leaves without moving their pivots or changing the closed model', () => {
  const closed = placedPwPostDoors(0, 0),
    opened = placedPwPostDoors(0, 1);
  expect(closed).toHaveLength(8);
  for (const leaf of closed) {
    expect(assemblyAnchor(opened, leaf.id, 'hinge')).toEqual(
      assemblyAnchor(closed, leaf.id, 'hinge'),
    );
    expect(opened.find((p) => p.id === leaf.id)!.angle).not.toBe(leaf.angle);
  }
  expect(placedPwPostDoors(0, 0)).toEqual(closed);
});
it('keeps every parcel inside the body and removes all parcels when empty', () => {
  const empty = placedPwPostParts(),
    loaded = placedPwPostParts(0, 1, true);
  expect(empty.some((p) => p.id.startsWith('post-parcel:'))).toBe(false);
  const cargo = assemblyFaces(
    loaded.filter((p) => p.id.startsWith('post-parcel:')),
  );
  expect(cargo.length).toBeGreaterThan(0);
  for (const p of cargo.flatMap((f) => f.points)) {
    expect(Math.abs(p.y)).toBeLessThan(1.35);
    expect(p.z).toBeGreaterThanOrEqual(PWPOST.floor - 0.001);
    expect(p.z).toBeLessThan(PWPOST.eaves);
  }
});
it('keeps end caps below the roof surface', () => {
  const ends = placedPwPostParts().filter((p) =>
    p.id.startsWith('pwpost:roof-end:'),
  );
  for (const p of assemblyFaces(ends).flatMap((f) => f.points)) {
    const upper = p.z > 3.93;
    const top = barrelRoofHeight(
      p.y,
      upper ? 0.59 : 1.51,
      upper ? 3.93 : 3.35,
      upper ? 0.065 : 0.27,
    );
    if (p.z < 3.59 || upper) expect(p.z).toBeLessThan(top - 0.002);
  }
});
it('delivers the purchased PwPost without losing stock and preserves its price and empty load', () => {
  const state = pwPostGameSetup(),
    spec = wagonClasses.find((c) => c.key === 'pwpost')!;
  const purchase = state.purchases.at(-1)!;
  expect(state.consists.find((c) => c.id === 'c3')!.vehicleIds[1]).toBe(
    purchase.id,
  );
  expect(state.vehicles[purchase.id]).toMatchObject({
    model: spec.model,
    load: 0,
    capacity: 5.2,
    length: 11.85,
    facing: -1,
  });
  expect(vehicleCosts(spec.model, 'coach')).toEqual({
    purchase: 17400,
    upkeep: 5,
  });
  const ids = state.consists.flatMap((c) => c.vehicleIds);
  expect(new Set(ids).size).toBe(ids.length);
  expect(Object.keys(state.vehicles).sort()).toEqual(ids.sort());
});
