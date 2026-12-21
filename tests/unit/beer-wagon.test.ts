import { expect, it } from 'vitest';
import { beerLevel } from '../../src/test-levels/levels/e2e-bierwagen';
import {
  beerAnchors,
  beerLabAnchors,
} from '../../src/rendering/beer-wagon-anchors';
import { beerStill } from '../../src/rendering/beer-wagon-motion';
import { placedBeerWagon } from '../../src/rendering/beer-wagon';
import { beerTrackPose } from '../../src/rendering/beer-wagon-vehicle';
import { displayMotion } from '../../src/rendering/world-view-beer';
import { brakeCabMount } from '../../src/rendering/brake-cab-interior';
import { BEER_DISPLAY, beerDimensions } from '../../src/shared/beer-wagon';
import { transform } from '../../src/rendering/modular/assembly';

for (const cab of [false, true]) {
  it(
    'keeps roof hinges and wheel contacts fixed during motion, cab=' + cab,
    () => {
      const fixed = beerAnchors(cab);
      const open = placedBeerWagon(cab, 0, {
        ...beerStill,
        door: 1,
        ice: 1,
        cab: 1,
        wheel: 0.17,
      });
      const anchors = beerLabAnchors(open);
      expect(Boolean(brakeCabMount(open))).toBe(cab);
      for (const s of [-1, 1]) {
        const hinge = fixed['hatch:' + s];
        const edge = anchors['edge:' + open[0].id + ':lid:' + s];
        expect(edge.z).toBeGreaterThan(5);
        expect(Math.hypot(edge.y - hinge.y, edge.z - hinge.z)).toBeCloseTo(
          0.98,
        );
        expect(anchors['hatch:' + s]).toEqual(hinge);
        expect(anchors['wheel:' + s + ':1'].z).toBe(0);
        expect(anchors['couplingTrigger:' + s].x).toBeCloseTo(
          s * (beerDimensions(cab).end + 0.65),
        );
        expect(anchors['shunter:' + s].z).toBeGreaterThan(0);
        expect(anchors['tail:' + s + ':1']).toBeDefined();
        expect(anchors['buffer:' + s + ':1'].z).toBeCloseTo(1.04);
      }
    },
  );
}
it('opens only toward the ramp for opposite wagon orientations and closes outside the loading zone', () => {
  const state = beerLevel();
  state.time = 10;
  const c = state.consists.find((c) => c.id === BEER_DISPLAY)!;
  for (const id of c.vehicleIds) {
    const v = state.vehicles[id];
    const pose = beerTrackPose(state, v);
    const m = displayMotion(state, v);
    expect(m.door).toBe(1);
    expect(m.side).toBe(v.facing);
    const doors = placedBeerWagon(v.brakeCab, 0, m).filter((p) =>
      p.id.includes(':door:'),
    );
    expect(doors.filter((p) => p.angle === 0)).toHaveLength(1);
    const leaf = doors.find((p) => p.angle !== 0)!;
    const grip = transform(leaf.anchors!.handle, leaf.position, leaf.angle);
    expect(transform(grip, { ...pose, z: 0 }, pose.angle).y).toBeLessThan(
      pose.y - 2,
    );
  }
  c.head -= 30;
  for (const id of c.vehicleIds)
    expect(displayMotion(state, state.vehicles[id])).toEqual(beerStill);
});
