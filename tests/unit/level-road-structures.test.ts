import { expect, it } from 'vitest';
import { composite, line, sample } from '../../src/simulation/geometry';
import { portal, terrain } from '../../src/levels/westhafen/terrain';
import { access, street } from '../../src/levels/westhafen/roads';
import {
  ROAD_PORTAL,
  WESTHAFEN_ROAD_BRIDGE,
  WESTHAFEN_ACCESS,
} from '../../src/levels/westhafen/landmarks';
import { structureParts } from '../../src/rendering/structure-models';
import { previewGates } from '../../src/rendering/westhafen-gates';
import { streetShapes } from '../../src/rendering/street-model';
import type { StreetPlan } from '../../src/levels/road-structures';

it('hält die Fahrbahn beidseitig des Portals und verbindet die Ladehofzufahrt', () => {
  const y = ROAD_PORTAL.y - WESTHAFEN_ROAD_BRIDGE.y;
  expect(terrain.terrace?.openings).toContainEqual(
    expect.objectContaining({
      ...ROAD_PORTAL,
      halfWidth: portal.halfWidth,
      halfDepth: portal.halfDepth + 1,
    }),
  );
  expect(street.width / 2).toBeLessThan(portal.halfWidth);
  expect(sample(street.axis, 0).y).toBeLessThan(y - portal.halfDepth);
  expect(sample(street.axis, street.axis.length).y).toBeGreaterThan(
    y + portal.halfDepth,
  );
  const [entry, exit] = access.streets;
  const link = sample(entry.axis, 0);
  expect(WESTHAFEN_ACCESS.x + link.x).toBeCloseTo(WESTHAFEN_ROAD_BRIDGE.x);
  expect(WESTHAFEN_ACCESS.y + link.y).toBeCloseTo(
    WESTHAFEN_ROAD_BRIDGE.y + 17.5,
  );
  const { spacing, paving } = access.crossing!;
  expect(sample(entry.axis, entry.axis.length).y).toBeCloseTo(
    -spacing - paving.before,
  );
  expect(sample(exit.axis, 0).y).toBeCloseTo(paving.after);
  const lane = access.lanes[0];
  expect(sample(exit.axis, exit.axis.length).x).toBeCloseTo(
    lane.x + lane.length,
  );
  expect(sample(exit.axis, exit.axis.length).y).toBeCloseTo(lane.y);
});
it('baut einen eigenen Durchlass mit passender Decke und prüft die Bogenhöhe', () => {
  const design = {
    halfWidth: 5,
    halfDepth: 7,
    outerHalfWidth: 8,
    spring: 3,
    rise: 2,
    top: 7,
  };
  const parts = structureParts({ variant: 'portal', design });
  expect(parts[0].shapes.at(-1)).toMatchObject({
    from: { x: -8, y: -7, z: 6.78 },
    size: { x: 16, y: 14 },
  });
  expect(() =>
    structureParts({ variant: 'portal', design: { ...design, top: 5 } }),
  ).toThrow(RangeError);
});
it('folgt dem Höhenprofil auf Fahrbahn, Gehweg und Laternen', () => {
  const plan: StreetPlan = {
    axis: composite([line({ x: 0, y: 0 }, { x: 12, y: 0 })]),
    width: 8,
    height: 0.1,
    grade: (x) => x / 2,
    sidewalks: [{ side: 1, width: 1, start: 3, end: 9 }],
    lamps: [{ x: 8, y: 3 }],
  };
  const shapes = streetShapes(plan);
  expect(shapes[0]).toMatchObject({
    points: [
      { y: -4, z: 0.1 },
      { y: -4, z: 0.85 },
      { y: 4, z: 0.85 },
      { y: 4, z: 0.1 },
    ],
  });
  expect(shapes[8]).toMatchObject({
    points: expect.arrayContaining([
      expect.objectContaining({ x: 3, y: 3, z: expect.closeTo(1.62) }),
    ]),
  });
  expect(shapes.at(-6)).toMatchObject({
    kind: 'tube',
    from: { x: 8, y: 3, z: 4 },
  });
  expect(() =>
    streetShapes({ ...plan, sidewalks: [{ side: 1, width: 1, end: 20 }] }),
  ).toThrow(RangeError);
});
it('lässt die Schranke optional und verwendet die Maße der eigenen Zufahrt', () => {
  expect(previewGates()).toEqual([]);
  const gates = previewGates({
    width: 8,
    spacing: 5,
    paving: { before: 9, after: 10 },
  });
  expect(gates.length).toBeGreaterThan(1);
  expect(gates[0].shapes).not.toEqual(previewGates(access.crossing)[0].shapes);
});
