import { expressWindows } from '../../src/rendering/express-coach-spec';
import { expressModelX } from '../../src/rendering/express-coach-layout';
import { ccCells } from '../../src/rendering/cc-spec';
import { pw4Doors } from '../../src/rendering/pw4-spec';
import { coachPlates } from '../../src/rendering/coach-plates';
import {
  administrations,
  marks,
} from '../../src/rendering/lettering/ownership/marks';
import { describe, expect, it } from 'vitest';
import {
  captionRows,
  goodsPlates,
  ownedPlate,
  plateAnchor,
  markWidth,
} from '../../src/rendering/goods-wagon-plates';
import { OMK } from '../../src/rendering/omk-geometry';
import { GML_VENT_X, gmlSpec } from '../../src/rendering/gml-spec';
import {
  wallSpec,
  wallNormal,
} from '../../src/rendering/lettering/letter-quads';
import { wagonDepthY } from '../../src/rendering/wagon-depth-layout';

describe('goods wagon plates', () => {
  it.each([true, false])(
    'centres both Gml inscriptions below the vents (cab %s)',
    (cab) => {
      const plate = goodsPlates.gml(cab);
      for (const side of [-1, 1]) {
        const { x, z } = plateAnchor(plate, side);
        expect(x + gmlSpec(cab).shift).toBeCloseTo(-side * GML_VENT_X);
        expect(z + plate.height / 2).toBeLessThan(2.87);
      }
    },
  );

  it('places the postal shield above the handrail and below the gold title', () => {
    const p = coachPlates.pwpost;
    expect(p.mark).toBe('reichspost');
    expect(p.z - p.height / 2).toBeGreaterThan(1.938);
    const [title] = captionRows(p);
    expect(title.text).toBe('Kaiserliche Post');
    expect(title.z - title.size / 2).toBeGreaterThan(p.z + p.height / 2);
  });

  it('centres the Omk emblem above the lettering on either side', () => {
    for (const side of [-1, 1]) {
      const p = plateAnchor(goodsPlates.omk, side);
      expect((p.x + OMK.center) * side).toBeCloseTo(-1.18);
      expect(p.y).toBeCloseTo(1.3 * side);
      expect(p.z + goodsPlates.omk.height / 2).toBeLessThan(OMK.wallTop);
    }
  });

  it.each(administrations)(
    'keeps %s clear of the inscription and floor',
    (mark) => {
      for (const base of [
        goodsPlates.omk,
        goodsPlates.g10(true),
        goodsPlates.gml(false),
        goodsPlates.iic13,
        goodsPlates.pfw,
        goodsPlates.ommk({ high: true, center: 0 }),
        goodsPlates.ommk({ high: false, center: 0.35 }),
      ]) {
        const p = ownedPlate(base, mark);
        const rows = captionRows(p);
        expect(rows.length).toBeGreaterThanOrEqual(2);
        for (const row of rows) {
          expect(row.z + row.size / 2).toBeLessThan(p.z - p.height / 2);
          expect(row.z - row.size / 2).toBeGreaterThan(1.28);
        }
      }
    },
  );

  it('follows body depth and turns both outward normals with the wagon', () => {
    for (const side of [-1, 1]) {
      const p = plateAnchor(goodsPlates.g10(true), side, 0.85);
      expect(p.y).toBeCloseTo(wagonDepthY(side * 1.415, 0.85));
      const spec = wallSpec(p, Math.PI / 2, side, 1);
      expect(wallNormal(spec).x).toBeCloseTo(-side);
      expect(spec.anchor.y).toBeCloseTo(p.x);
    }
  });
});

it('preserves the reference proportions on the same wagon panel', () => {
  for (const mark of administrations) {
    const plate = { ...goodsPlates.omk, mark };
    expect(markWidth(plate) / plate.height).toBeCloseTo(
      120 / marks[mark].height,
    );
    for (const side of [-1, 1]) {
      const centre = Math.abs(plateAnchor(plate, side).x + OMK.center);
      expect(centre - markWidth(plate) / 2).toBeGreaterThan(OMK.doorWidth / 2);
      expect(centre + markWidth(plate) / 2).toBeLessThan(1.95);
    }
  }
});

it('keeps passenger shields between the sill and handrail on both sides', () => {
  for (const plate of [
    coachPlates.compartment(12),
    ...coachPlates.cc('cc'),
    ...coachPlates.cc('ab4'),
    ...coachPlates.cc('abcc'),
  ]) {
    expect(plate.mark).toBe('preussenCoach');
    expect(plate.z + plate.height / 2).toBeLessThan(1.96 - 0.018);
    expect(plate.z - plate.height / 2).toBeGreaterThan(1.49);
    expect(plateAnchor(plate, 1).y).toBeCloseTo(-plateAnchor(plate, -1).y);
  }
  expect(coachPlates.pw('Pwg').mark).toBe('preussen');
  expect(coachPlates.pw('Pw').mark).toBe('preussenCoach');
});

it.each(['cc', 'ab4', 'abcc'] as const)(
  'uses the second real door from each end on %s',
  (variant) => {
    const doors = ccCells(variant).filter((c) => !c.abort);
    expect(coachPlates.cc(variant).map((p) => p.x)).toEqual([
      doors[1].x,
      doors[doors.length - 2].x,
    ]);
  },
);

it('centres luggage shields on sliding panels clear of their rails', () => {
  const p = coachPlates.pw3;
  expect(p.x).toBeCloseTo(-0.15 + 1.8 / 2);
  expect(p.z - p.height / 2).toBeGreaterThan(2.1);
  expect(pw4Doors.map(coachPlates.pw4).map((p) => p.x)).toEqual([-4.15, 4.15]);
  for (const shield of pw4Doors.map(coachPlates.pw4))
    expect(shield.z + shield.height / 2).toBeLessThan(2.12);
});

it.each(['ab4u', 'b4u', 'bc4u', 'c4u'] as const)(
  'places %s shields below the second large windows',
  (variant) => {
    const windows = expressWindows(variant);
    const plates = coachPlates.express(variant);
    expect(plates.map((p) => p.x)).toEqual(
      [windows[1], windows[windows.length - 2]].map((w) =>
        expressModelX(variant, w.x),
      ),
    );
    for (const plate of plates)
      expect(plate.z + plate.height / 2).toBeLessThan(2.09);
  },
);
