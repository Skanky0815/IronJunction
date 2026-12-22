import { brakeEquipment } from '../../src/simulation/freight-brakes';
import { rideStyle } from '../../src/rendering/shunter-ride';
import {
  vehicleBrakemanPose,
  vehicleBrakemanParts,
} from '../../src/rendering/vehicle-brakeman';
import { assemblyAnchor } from '../../src/rendering/modular/assembly';
import { wagonPersonnelAnchor } from '../../src/rendering/personnel-wagon-anchors';
import { expect, it } from 'vitest';
import { FISCHWAGEN as G } from '../../src/shared/fischwagen-geometry';
import {
  fischwagenAnchors,
  placedFischwagen,
  stillFish,
} from '../../src/rendering/fischwagen-model';
import { fischwagenTrackPose } from '../../src/rendering/fischwagen-vehicle';
import { assemblyFaces } from '../../src/rendering/modular/mesh';
import { nearest } from '../../src/simulation/geometry';
import { offerFor } from '../../src/simulation/procurement';
import { wagonClass } from '../../src/simulation/wagon-classes';
import { fischwagenLevel } from '../../src/test-levels/levels/e2e-fischwagen';
import { wagonEntries } from '../../src/ui/catalog/wagon-entries';

it('offers the Saxon private wagon exclusively for fish', () => {
  expect(wagonClass(G.model)).toMatchObject({
    length: 11.5,
    axleBase: 6.5,
    axles: 3,
    weight: 17.5,
    capacity: 15,
    cab: 'always',
    suppliers: ['sachsen'],
    loads: ['Seefisch'],
  });
  const entry = wagonEntries().find((w) => w.id === 'fischwagen');
  expect(entry?.portrait.model).toBe(G.model);
  expect(entry?.suppliers).toEqual(['sachsen']);
  expect(fischwagenLevel().vehicles['fischwagen-1'].administration).toBe(
    'sachsen',
  );
  expect(offerFor(G.model)).toMatchObject({
    kind: 'wagon',
    suppliers: ['sachsen'],
  });
  expect(wagonClass(G.model)?.goods).toEqual([
    { commodity: 'Seefisch', amount: 15, duration: 5760 },
  ]);
});

it('places the white Gml cab and its grey roof on the brake end', () => {
  const parts = placedFischwagen();
  const walls = parts.find((p) => p.id === 'fischwagen:cab-walls')!;
  const roof = parts.find((p) => p.id === 'fischwagen:cab-roof')!;
  expect(walls.position.x).toBeCloseTo(G.cabX);
  expect(walls.angle).toBeCloseTo(Math.PI);
  expect(walls.shapes[0]).toMatchObject({
    color: G.wallColor,
    material: 'wagonWhite',
  });
  expect(roof.shapes.every((shape) => shape.color === G.roofColor)).toBe(true);
  expect(fischwagenLevel().vehicles['fischwagen-1'].brakeCab).toBe(true);
});

it('aligns the axle parts and buffers with their anchors', () => {
  const anchors = fischwagenAnchors();
  const parts = placedFischwagen();
  expect(anchors['buffer:1:1'].x - anchors['buffer:-1:1'].x).toBeCloseTo(
    G.length,
  );
  for (const i of [0, 1, 2]) {
    const part = parts.find((p) => p.id === 'fischwagen:axle:' + i)!;
    expect(anchors['axle:' + i].x).toBeCloseTo(part.position.x);
  }
  expect(parts.filter((p) => p.id.includes(':wheel-spokes:'))).toHaveLength(6);
});

function hatchPoints(side: number, open: number) {
  return assemblyFaces(
    placedFischwagen(0, open).filter(
      (p) => p.id === 'fischwagen:hatch:0:' + side,
    ),
  ).flatMap((f) => f.points);
}

it.each([-1, 1])(
  'raises only the selected inward-opening loading side %s',
  (side) => {
    const open = hatchPoints(side, side);
    const closed = hatchPoints(side, 0);
    expect(Math.min(...open.map((p) => p.z))).toBeGreaterThan(
      G.hatchFloor + 0.5,
    );
    expect(Math.min(...open.map((p) => Math.abs(p.y)))).toBeLessThan(
      G.halfWidth - 0.5,
    );
    expect(Math.min(...closed.map((p) => p.z))).toBeLessThan(
      G.hatchFloor + 0.05,
    );
    expect(hatchPoints(-side, side)).toEqual(hatchPoints(-side, 0));
  },
);

it('plots the three wheelsets on a curve in both wagon orientations', () => {
  const state = fischwagenLevel();
  const edge = state.network.edges.bogen.geometry;
  for (const id of ['fischwagen-2', 'fischwagen-3']) {
    const p = fischwagenTrackPose(state, state.vehicles[id]);
    for (const x of G.wheels) {
      expect(
        nearest(edge, {
          x: p.x + Math.cos(p.angle) * x,
          y: p.y + Math.sin(p.angle) * x,
        }).separation,
      ).toBeLessThan(0.06);
    }
  }
});

it.each([-1, 1] as const)(
  'moves the hatch edge and cab handle around fixed hinges on side %s',
  (side) => {
    const pose = (f: number) =>
      placedFischwagen(0, side, { ...stillFish, cabDoor: f, hatch: f });
    const closed = pose(0),
      mid = pose(0.5),
      open = pose(1);
    const hatch = 'fischwagen:hatch:0:' + side;
    const cab = 'fischwagen:cab-door:' + side;
    for (const id of [hatch, cab]) {
      expect(assemblyAnchor(open, id, 'hinge')).toEqual(
        assemblyAnchor(closed, id, 'hinge'),
      );
    }
    const hinge = assemblyAnchor(mid, hatch, 'hinge')!;
    const edge = assemblyAnchor(mid, hatch, 'edge')!;
    expect(hinge).toEqual(fischwagenAnchors()['hatch:0:' + side]);
    expect(hinge.z - edge.z).toBeCloseTo(G.hatchHeight * Math.SQRT1_2);
    expect((hinge.y - edge.y) * side).toBeCloseTo(G.hatchHeight * Math.SQRT1_2);
    expect(Math.abs(assemblyAnchor(open, cab, 'handle')!.y)).toBeGreaterThan(
      Math.abs(assemblyAnchor(closed, cab, 'handle')!.y),
    );
    expect(
      wagonPersonnelAnchor(fischwagenLevel().vehicles['fischwagen-1'], side),
    ).toEqual(fischwagenAnchors()['shunter:' + side]);
  },
);

it('turns the six spoke sets around their fixed axle centres', () => {
  const spokes = (wheel: number) =>
    placedFischwagen(0, 0, { ...stillFish, wheel }).filter((p) =>
      p.id.includes(':wheel-spokes:'),
    );
  const forward = spokes(-0.1),
    reverse = spokes(0.1);
  expect(forward).toHaveLength(6);
  for (const [i, p] of forward.entries()) {
    expect(p.position).toEqual(reverse[i].position);
    const a = p.shapes[0],
      b = reverse[i].shapes[0];
    if (a.kind !== 'tube' || b.kind !== 'tube') throw Error('Speiche fehlt');
    expect(a.to.z).toBeLessThan(0.5);
    expect(b.to.z).toBeGreaterThan(0.5);
  }
});

it('uses the cab step, hand brake and curved track pose for the crew', () => {
  const s = fischwagenLevel();
  for (const id of ['fischwagen-2', 'fischwagen-3']) {
    const v = s.vehicles[id];
    expect(brakeEquipment(v).handWeight).toBe(10);
    expect(rideStyle(v, -1)).toBe('access');
    expect(rideStyle(v, 1)).toBe('front');
    expect(vehicleBrakemanParts(v, 1).length).toBeGreaterThan(0);
    expect(vehicleBrakemanPose(s, v, { x: 0, y: 0, angle: 0 })).toEqual(
      fischwagenTrackPose(s, v),
    );
  }
});
