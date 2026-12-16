import { describe, expect, it } from 'vitest';
import { containsVehicle } from '../../src/rendering/vehicle-layout';
import { couplingPlacements } from '../../src/rendering/coupling-placement';
import { applyCommand } from '../../src/simulation/engine';
import { createWorld } from '../../src/simulation/world';

const end = (
  state: ReturnType<typeof createWorld>,
  id: string,
  front: boolean,
) => `${id}:${(front ? 1 : -1) * state.vehicles[id].facing}`;

describe('metric vehicle picking and screw couplings', () => {
  it('picks the visible offset roof at high zoom and rotates the hit box with the vehicle', () => {
    const state = createWorld(),
      vehicle = state.vehicles['lok-01'];
    const pose = { id: vehicle.id, x: 20, y: 30, angle: 0, offstage: false };
    const point = { x: 22.8, y: 29.3 };
    expect(containsVehicle(vehicle, pose, point, 0.3)).toBe(true);
    expect(containsVehicle(vehicle, pose, { x: 28, y: 30 }, 0.3)).toBe(false);
    expect(
      containsVehicle(vehicle, { ...pose, offstage: true }, point, 0.3),
    ).toBe(false);
    const angle = 0.73,
      c = Math.cos(angle),
      s = Math.sin(angle);
    const rotated = {
      x: pose.x + c * (point.x - pose.x) - s * (point.y - pose.y),
      y: pose.y + s * (point.x - pose.x) + c * (point.y - pose.y),
    };
    expect(containsVehicle(vehicle, { ...pose, angle }, rotated, 0.3)).toBe(
      true,
    );
  });

  it('raises exactly one coupling per joint and leaves loose ends hanging', () => {
    const state = createWorld(),
      before = structuredClone(state);
    const marks = couplingPlacements(state);
    const pose = (id: string, front: boolean) =>
      marks.find((m) => m.id === end(state, id, front))!.pose;
    for (const c of state.consists.filter((other) => !other.offstage)) {
      const ids = c.vehicleIds;
      expect(pose(ids[0], true)).toBe('hang');
      expect(pose(ids.at(-1)!, false)).toBe('hang');
      for (let i = 1; i < ids.length; i++) {
        const up = [pose(ids[i - 1], false), pose(ids[i], true)];
        expect(up.filter((p) => p === 'raised')).toHaveLength(1);
      }
    }
    expect(state).toEqual(before);
  });

  it('places both couplings of a joint where the buffers touch', () => {
    const state = createWorld();
    const marks = new Map(couplingPlacements(state).map((m) => [m.id, m]));
    for (const c of state.consists)
      for (let i = 1; i < c.vehicleIds.length; i++) {
        const a = marks.get(end(state, c.vehicleIds[i - 1], false))!,
          b = marks.get(end(state, c.vehicleIds[i], true))!;
        expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeCloseTo(0.74, 1);
        expect(Math.cos(a.yaw - b.yaw)).toBeCloseTo(-1, 2);
      }
  });

  it('keeps the raised side when the consist reverses or a vehicle turns', () => {
    const state = createWorld();
    const raised = () =>
      couplingPlacements(state)
        .filter((m) => m.pose === 'raised')
        .map((m) => m.id.split(':')[0])
        .sort();
    const before = raised();
    state.vehicles['wagen-02'].facing = -1;
    expect(raised()).toEqual(before);
    for (const c of state.consists)
      applyCommand(state, { type: 'reverse', consistId: c.id });
    expect(raised()).toEqual(before);
  });

  it('moves couplings continuously along a curved siding and skips offstage consists', () => {
    const state = createWorld();
    const consist = state.consists.find((c) => c.id === 'c2')!;
    consist.path = [{ edgeId: 'saw', direction: 1 }];
    consist.head = 60;
    let before = couplingPlacements(state);
    for (let step = 0; step < 100; step++) {
      consist.head += 0.1;
      const after = couplingPlacements(state);
      for (let i = 0; i < before.length; i++)
        expect(
          Math.hypot(after[i].x - before[i].x, after[i].y - before[i].y),
        ).toBeLessThan(0.102);
      before = after;
    }
    const all = before.length;
    consist.offstage = 'east';
    expect(couplingPlacements(state)).toHaveLength(
      all - consist.vehicleIds.length * 2,
    );
  });
});
