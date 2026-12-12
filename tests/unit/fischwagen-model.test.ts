import { expect, it } from 'vitest';
import { FISCHWAGEN as G } from '../../src/shared/fischwagen-geometry';
import {
  fischwagenAnchors,
  placedFischwagen,
} from '../../src/rendering/fischwagen-model';
import { fischwagenTrackPose } from '../../src/rendering/fischwagen-vehicle';
import { assemblyFaces } from '../../src/rendering/modular/mesh';
import { nearest } from '../../src/simulation/geometry';
import { offerFor } from '../../src/simulation/procurement';
import { wagonClass } from '../../src/simulation/wagon-classes';
import { fischwagenLevel } from '../../src/test-levels/levels/e2e-fischwagen';
import { wagonEntries } from '../../src/ui/catalog/wagon-entries';

it('presents the documented guest wagon without enabling procurement or scheduled freight', () => {
  expect(wagonClass(G.model)).toMatchObject({
    length: 11.5,
    axleBase: 6.5,
    axles: 3,
    weight: 17.5,
    capacity: 17.15,
    suppliers: [],
  });
  const entry = wagonEntries().find((w) => w.id === 'fischwagen');
  expect(entry?.portrait.model).toBe(G.model);
  expect(entry?.subtitle).toContain('Gastbauart');
  expect(offerFor(G.model)).toBeNull();
  expect(wagonClass(G.model)?.goods).toBeUndefined();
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
