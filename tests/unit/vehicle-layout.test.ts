import { describe, expect, it } from 'vitest';
import {
  containsVehicle,
  vehicleCouplingLinks,
} from '../../src/rendering/vehicle-layout';
import { createWorld } from '../../src/simulation/world';
import { vehiclePoses } from '../../src/simulation/track';

describe('metric vehicle picking and coupling', () => {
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

  it('connects actual neighbouring vehicles and leaves the worker snapshot unchanged', () => {
    const state = createWorld(),
      before = structuredClone(state);
    const links = vehicleCouplingLinks(state, vehiclePoses(state));
    expect(links).toHaveLength(4);
    for (const link of links) {
      const distance = Math.hypot(
        link.to.x - link.from.x,
        link.to.y - link.from.y,
      );
      expect(distance).toBeGreaterThan(0);
      expect(distance).toBeLessThan(1.5);
    }
    expect(state).toEqual(before);
  });

  it('rotates every coupling endpoint with the same world pose as its sprite', () => {
    const state = createWorld(),
      poses = vehiclePoses(state);
    const angle = 0.62,
      c = Math.cos(angle),
      s = Math.sin(angle);
    const transform = (p: { x: number; y: number }) => ({
      x: 23 + c * p.x - s * p.y,
      y: -11 + s * p.x + c * p.y,
    });
    const endpoints = state.consists.flatMap((group) =>
      group.vehicleIds.slice(1).map((id, i) => ({
        from: state.vehicles[group.vehicleIds[i]],
        to: state.vehicles[id],
      })),
    );
    const original = vehicleCouplingLinks(state, poses);
    const turned = vehicleCouplingLinks(
      state,
      poses.map((p) => ({ ...p, ...transform(p), angle: p.angle + angle })),
    );
    for (let i = 0; i < original.length; i++)
      for (const end of ['from', 'to'] as const) {
        const height = [
          'G · Gedeckter Verbandswagen',
          'Om · Offener Verbandswagen',
        ].includes(endpoints[i][end].model)
          ? 0.55 * 1.04
          : 0;
        const ground = transform({
          ...original[i][end],
          y: original[i][end].y + height,
        });
        const expected = { ...ground, y: ground.y - height };
        expect(turned[i][end].x).toBeCloseTo(expected.x, 8);
        expect(turned[i][end].y).toBeCloseTo(expected.y, 8);
      }
  });

  it('keeps vehicle poses and coupling ends continuous along an actual curved siding', () => {
    const state = createWorld();
    const consist = state.consists.find((c) => c.id === 'c2')!;
    consist.path = [{ edgeId: 'saw', direction: 1 }];
    consist.head = 60;
    let before = vehiclePoses(state);
    expect(before.some((p) => Math.abs(p.angle) > 0.01)).toBe(true);
    for (let step = 0; step < 100; step++) {
      const links = vehicleCouplingLinks(state, before);
      consist.head += 0.1;
      const after = vehiclePoses(state);
      const nextLinks = vehicleCouplingLinks(state, after);
      expect(after.map((p) => p.id)).toEqual(before.map((p) => p.id));
      for (let i = 0; i < before.length; i++) {
        expect(
          Math.hypot(after[i].x - before[i].x, after[i].y - before[i].y),
        ).toBeLessThan(0.102);
        expect(Math.abs(after[i].angle - before[i].angle)).toBeLessThan(0.01);
      }
      for (let i = 0; i < links.length; i++)
        for (const end of ['from', 'to'] as const)
          expect(
            Math.hypot(
              nextLinks[i][end].x - links[i][end].x,
              nextLinks[i][end].y - links[i][end].y,
            ),
          ).toBeLessThan(0.12);
      before = after;
    }
  });

  it('does not draw offstage consists or change coupling ends when a vehicle faces backwards', () => {
    const state = createWorld();
    const before = vehicleCouplingLinks(state, vehiclePoses(state));
    state.vehicles['wagen-02'].facing = -1;
    const reversed = vehicleCouplingLinks(state, vehiclePoses(state));
    for (let i = 0; i < before.length; i++)
      for (const end of ['from', 'to'] as const) {
        expect(
          Math.hypot(
            before[i][end].x - reversed[i][end].x,
            before[i][end].y - reversed[i][end].y,
          ),
        ).toBeLessThan(0.02);
      }
    state.consists.find((c) => c.id === 'c2')!.offstage = 'east';
    expect(vehicleCouplingLinks(state, vehiclePoses(state))).toHaveLength(2);
  });
});
