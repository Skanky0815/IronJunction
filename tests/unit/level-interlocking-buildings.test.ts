import { expect, it } from 'vitest';
import { stationKeys } from '../../src/shared/district';
import { startStation } from '../../src/simulation/district';
import { networkLevel } from '../../src/levels/catalog';
import {
  interlockingBuildingPlacement,
  interlockingBuildingBounds,
  interlockingFocusPoint,
  interlockingNameplatePoint,
  interlockingWirePoint,
  containsInterlockingBuilding,
  placeBuilding,
} from '../../src/rendering/interlocking-building-placement';
import {
  setViewAngle,
  viewAngle,
  viewElevation,
} from '../../src/rendering/modular/assembly';
import { signalBoxPlacement } from '../../src/rendering/signal-box-placement';
import { blockPostPlacement } from '../../src/rendering/block-post-placement';
import { pickSelection } from '../../src/rendering/world-view-pick';

it.each(stationKeys)(
  'uses the local buildings for selection and wire outlets in %s',
  (id) => {
    const state = startStation(id, false),
      n = state.network;
    const specs = networkLevel(n)!.map.interlockingBuildings ?? {};
    for (const key of Object.keys(specs))
      expect(n.interlockings.some((b) => b.id === key)).toBe(true);
    for (const box of n.interlockings) {
      const p = interlockingBuildingPlacement(n, box);
      expect(
        [signalBoxPlacement(n, box), blockPostPlacement(n, box)].filter(
          Boolean,
        ),
      ).toEqual([p]);
      const wire = interlockingWirePoint(n, box);
      expect(Math.hypot(wire.x - p.x, wire.y - p.y)).toBeGreaterThan(1);
      const focus = interlockingFocusPoint(n, box);
      expect(containsInterlockingBuilding(n, box, focus)).toBe(true);
      expect(pickSelection(state, focus, 8)).toEqual({
        kind: 'interlocking',
        id: box.id,
      });
      const b = interlockingBuildingBounds(n, box);
      expect(
        containsInterlockingBuilding(n, box, { x: b.x - 0.1, y: focus.y }),
      ).toBe(false);
    }
  },
);

it('keeps the two block posts distinct and ignores foreign abbreviations', () => {
  const n = startStation('falkenried', false).network;
  const east = n.interlockings.find((b) => b.id === 'Bk')!,
    west = n.interlockings.find((b) => b.id === 'Bkw')!;
  expect(blockPostPlacement(n, east)).toMatchObject({
    variant: 'steep',
    angle: Math.PI / 2,
    x: east.point.x + 8,
    y: east.point.y - 5,
  });
  expect(blockPostPlacement(n, west)).toMatchObject({
    variant: 'complete',
    angle: 0,
    x: west.point.x - 8,
    y: west.point.y - 5,
  });
  expect(
    interlockingBuildingPlacement(
      n,
      n.interlockings.find((b) => b.id === 'Fo')!,
    ),
  ).toMatchObject({ variant: 'standard', y: 360.8 });
  const other = startStation('kleinwalde', false).network;
  for (const id of ['Wo', 'Fw', 'Bk', 'Bw', 'constructor']) {
    const box = { ...other.interlockings[0], id };
    expect(interlockingBuildingPlacement(other, box)).toEqual({
      ...box.point,
      variant: 'compact',
      kind: 'signal-box',
      angle: 0,
    });
  }
  expect(
    placeBuilding(
      { x: 4, y: 6 },
      { variant: 'complete', dx: 7, dy: 3, angle: 1 },
    ),
  ).toEqual({ x: 11, y: 9, variant: 'complete', kind: 'block-post', angle: 1 });
});

it('reprojects the elevated bridge box after rotating and tilting', () => {
  const n = startStation('westhafen', false).network;
  const box = n.interlockings.find((b) => b.id === 'Wo')!;
  expect(interlockingBuildingPlacement(n, box)).toMatchObject({
    variant: 'bridge',
    angle: -Math.PI / 2,
  });
  expect(interlockingNameplatePoint(n, box).z).toBe(6);
  const angle = viewAngle(),
    elevation = viewElevation();
  try {
    setViewAngle(0, Math.PI / 2);
    const top = interlockingBuildingBounds(n, box);
    setViewAngle(Math.PI / 2, 0.5);
    const side = interlockingBuildingBounds(n, box);
    expect(side.width).toBeGreaterThan(top.width);
    expect(side.x).toBeLessThan(top.x);
    setViewAngle(0, Math.PI / 2);
    expect(interlockingBuildingBounds(n, box)).toEqual(top);
  } finally {
    setViewAngle(angle, elevation);
  }
});
