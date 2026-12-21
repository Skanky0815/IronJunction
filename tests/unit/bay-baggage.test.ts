import {
  hasPlatform,
  mountAlong,
  outermost,
} from '../../src/simulation/shunter-uncoupling';
import { shunterAnchor } from '../../src/rendering/shunter-anchors';
import { rideStyle } from '../../src/rendering/shunter-ride';
import { expect, it } from 'vitest';
import { level } from '../../src/test-levels/levels/e2e-bay-schnellzug';
import { placedPw4 } from '../../src/rendering/pw4-model';
import { pw4VehicleVariant, pw4Pivot } from '../../src/rendering/pw4-vehicle';
import { bayBaggageAnchors } from '../../src/rendering/bay-baggage';
import { expressTrackGangways } from '../../src/rendering/express-coach-track';

it('connects the Bavarian baggage car immediately behind the tender', () => {
  const state = level.build();
  const car = state.vehicles[state.consists[0].vehicleIds[1]];
  expect(pw4VehicleVariant(car)).toBe('bay06');
  expect(pw4Pivot(car)).toBe(5.5);
  expect(Object.keys(expressTrackGangways(state, car))).toHaveLength(1);
  const anchors = bayBaggageAnchors();
  for (const e of [-1, 1]) {
    expect(anchors['coupling:' + e].x).toBeCloseTo(e * 8.65);
    expect(anchors['bogie:' + e].x).toBe(e * 5.5);
  }
});
it('slides all four baggage doors and places luggage at both openings', () => {
  const closed = placedPw4('bay06');
  const open = placedPw4('bay06', 0, 1, true);
  const doors = closed.filter((p) => p.id.startsWith('pw4:sliding-door:'));
  expect(doors).toHaveLength(4);
  for (const door of doors) {
    expect(open.find((p) => p.id === door.id)?.position.x).toBeCloseTo(
      door.position.x + 1.65,
    );
    expect(
      open.some((p) => p.id.startsWith('pw4:parcel:' + door.position.x + ':')),
    ).toBe(true);
  }
});

it('uses the bottom entrance step for shunting at either end of each Bavarian car', () => {
  const state = level.build();
  const [engine, ...cars] = state.consists[0].vehicleIds;
  for (const id of cars) {
    const car = state.vehicles[id];
    expect(hasPlatform(state, id)).toBe(true);
    for (const ids of [
      [engine, id],
      [id, engine],
    ]) {
      const mount = outermost(state, ids)!;
      const foot = shunterAnchor(car, mount.end)!;
      expect(foot.z).toBeCloseTo(0.605);
      expect(foot.y).toBeCloseTo(mount.end * 1.36);
      expect(rideStyle(car, mount.end)).toBe('door-ladder');
      const start = mount.index ? state.vehicles[engine].length : 0;
      expect(mountAlong(state, ids, mount)).toBeCloseTo(
        start + car.length / 2 - foot.x * car.facing,
      );
    }
  }
});
it.each([-1, 1])(
  'opens entrances and loading doors only on platform side %s',
  (side) => {
    const open = placedPw4('bay06', 0, 1, true, [], {}, side);
    const anchors = bayBaggageAnchors();
    for (const s of [-1, 1]) {
      for (const e of [-1, 1]) {
        const leaf = open.find((p) => p.id === `pw4:entry-door:${e}:${s}`)!;
        expect(leaf.angle).toBeCloseTo(
          s === side ? -e * s * Math.PI * 0.48 : 0,
        );
      }
      for (const i of [0, 1]) {
        const door = open.find((p) => p.id === `pw4:sliding-door:${s}:${i}`)!;
        expect(door.position.x - anchors[`loading:${s}:${i}`].x).toBeCloseTo(
          s === side ? 1.65 : 0,
        );
      }
    }
  },
);
