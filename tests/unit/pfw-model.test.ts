import { expect, it } from 'vitest';
import { wagonPersonnelAnchor } from '../../src/rendering/personnel-wagon-anchors';
import { wagonCurve } from '../helpers/wagon-levels';
import { pfwTrackPose } from '../../src/rendering/pfw-vehicle';
import { nearest } from '../../src/simulation/geometry';
import { placedPfw } from '../../src/rendering/pfw-model';
import { pfwAnchors } from '../../src/rendering/pfw-anchors';
import { pfwAxleX } from '../../src/rendering/pfw-spec';
import { PFW_LANTERN } from '../../src/rendering/pfw-roof-profile';
import { brakeCabMount } from '../../src/rendering/brake-cab-interior';
import { PFW_GEOMETRY as G } from '../../src/shared/pfw-geometry';
import { wagonClass } from '../../src/simulation/wagon-classes';
import { assemblyFaces } from '../../src/rendering/modular/mesh';
import type { PfwMotion } from '../../src/rendering/pfw-spec';

const ids = (motion?: PfwMotion) => placedPfw(0, motion).map((p) => p.id);
const points = (id: string, motion: PfwMotion) =>
  assemblyFaces(placedPfw(0, motion).filter((p) => p.id === id)).flatMap(
    (f) => f.points,
  );

it('keeps buffers, couplings and simulation length on the drawing dimensions', () => {
  const a = pfwAnchors();
  expect(a['buffer:1:1'].x - a['buffer:-1:1'].x).toBeCloseTo(10.2);
  expect(a['couplingTrigger:1'].x).toBeCloseTo(G.length / 2);
  expect(wagonClass(G.model)).toMatchObject({
    mark: 'Gnfwl',
    length: 10.2,
    axles: 3,
    axleBase: 6,
    cab: 'always',
    loads: ['Pferde'],
  });
  expect(a.cargo.z).toBe(G.floor);
});
it('carries three wheelsets 3 m apart under the frame centre', () => {
  const a = pfwAnchors(),
    parts = placedPfw();
  expect([-1, 0, 1].map((i) => a['axle:' + i].x)).toEqual([-3, 0, 3]);
  for (const i of [0, 1, 2]) {
    const axle = parts.find((p) => p.id === 'pfw:axle:' + i)!;
    expect(axle.position.x).toBeCloseTo(pfwAxleX(i === 2 ? 0 : i * 2 - 1));
  }
});
it('raises a cab as wide as the clerestory over an open stand', () => {
  const parts = placedPfw(),
    still: PfwMotion = { door: 0, hatch: 1 };
  expect(brakeCabMount(parts)).toBeTruthy();
  const cab = points('pfw:cab', still);
  const half = Math.max(...cab.map((p) => Math.abs(p.y)));
  expect(half).toBeGreaterThanOrEqual(PFW_LANTERN.half);
  expect(half).toBeLessThan(PFW_LANTERN.half + 0.1);
  expect(Math.min(...cab.map((p) => p.z))).toBeGreaterThan(2);
  expect(ids()).toEqual(
    expect.arrayContaining(['pfw:cab-stand', 'pfw:cab-ladder:-1']),
  );
});
it('opens flaps, wings and attendant door only on the loading side', () => {
  const closed: PfwMotion = { door: 0, hatch: 1 },
    open: PfwMotion = { door: 1, doorSide: -1, hatch: 1 };
  const reach = (id: string, m: PfwMotion) =>
    Math.max(...points(id, m).map((p) => Math.abs(p.y)));
  expect(reach('pfw:flap:0:-1', open)).toBeGreaterThan(2.4);
  expect(reach('pfw:flap:0:1', open)).toBeCloseTo(
    reach('pfw:flap:0:1', closed),
  );
  const door = (m: PfwMotion, side: number) =>
    placedPfw(0, m).find((p) => p.id === 'pfw:attendant-door:' + side)!;
  expect(door(open, -1).angle).not.toBeCloseTo(0);
  expect(door(open, 1).angle).toBeCloseTo(0);
});
it('shows horse heads only while the hatches are open', () => {
  const heads = (hatch: number) =>
    ids({ door: 0, hatch }).filter((id) => id.startsWith('pfw:horse:'));
  expect(heads(1)).toHaveLength(4);
  expect(heads(0)).toHaveLength(0);
});
it('keeps personnel on the boards and outer wheels on the rails in both orientations', () => {
  const { s, vehicles } = wagonCurve('e2e-wagen-pfw');
  const wagons = vehicles.filter((v) => v.model === G.model);
  expect(wagons.map((v) => v.facing).sort()).toEqual([-1, 1]);
  for (const v of wagons) {
    for (const end of [-1, 1] as const)
      expect(wagonPersonnelAnchor(v, end)).toEqual(
        pfwAnchors()['shunter:' + end],
      );
    const pose = pfwTrackPose(s, v);
    for (const end of [-1, 1]) {
      const x = pfwAxleX(end);
      expect(
        nearest(s.network.edges.bogen.geometry, {
          x: pose.x + Math.cos(pose.angle) * x,
          y: pose.y + Math.sin(pose.angle) * x,
        }).separation,
      ).toBeLessThan(0.05);
    }
  }
});
