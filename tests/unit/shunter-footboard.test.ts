import { expect, it } from 'vitest';
import {
  grabLoop,
  wagonEndStep,
  wagonStepAnchor,
} from '../../src/rendering/goods-wagon-steps';
import { mountedShunter } from '../../src/rendering/personnel-mounts';
import { ridingRig } from '../../src/rendering/personnel-rig-poses';

it.each([-1, 1] as const)(
  'places a wall-mounted grip and a transverse step beyond beam %i',
  (end) => {
    const shapes = wagonEndStep(end, end);
    expect(
      shapes.filter((s) => s.kind === 'tube' && s.from.z > 0.6 && s.to.z < 0.6),
    ).toHaveLength(1);
    const plate = shapes.find((s) => s.kind === 'box')!;
    const stand = wagonStepAnchor(end, 0);
    expect(plate.size.y).toBeCloseTo(0.29);
    expect(Math.abs(stand.y) - 0.875).toBeCloseTo(0.345);
    expect(plate.size.y / 2).toBeGreaterThan(
      ridingRig(end, 'front').stance! + 0.052,
    );
    expect(stand.x * end + 0.135).toBeLessThan(0.6);
    expect(plate.size.y).toBeGreaterThan(plate.size.x);
    expect(plate.from.x + plate.size.x / 2).toBeCloseTo(stand.x);
    expect(plate.from.y + plate.size.y / 2).toBeCloseTo(stand.y);
    expect(plate.from.z + plate.size.z).toBeCloseTo(stand.z);
    expect(stand.x * end - plate.size.x / 2).toBeGreaterThan(0.075);
    expect(stand.x * end + plate.size.x / 2).toBeLessThan(0.65);
    const rail = shapes.filter(
      (s) => s.kind === 'tube' && s.color === 0x191918,
    );
    expect(rail).toHaveLength(3);
    const [lower, grip, upper] = grabLoop(end, end, {
      x: -0.08,
      y: 1.33,
    });
    expect(lower.from).toMatchObject({ x: -end * 0.08, y: end * 1.33 });
    expect(upper.to).toMatchObject({ x: lower.from.x, y: lower.from.y });
    expect(lower.from.y).toBe(lower.to.y);
    expect(upper.from.y).toBe(upper.to.y);
    expect(end * (lower.to.x - lower.from.x)).toBeGreaterThan(0);
    expect(lower.to).toEqual(grip.from);
    expect(upper.from).toEqual(grip.to);
    expect(grip.to.z - grip.from.z).toBeCloseTo(0.36);
    expect(grip.from.y).toBe(lower.from.y);
    expect(grabLoop(end, end, 'none')).toEqual([]);
    const free = ridingRig(end, 'free');
    expect(free.arms.every((a) => Math.abs(a.swing) < 0.1)).toBe(true);
    expect(free.stance! + 0.052).toBeLessThan(plate.size.y / 2);
    for (const facing of [-1, 1] as const) {
      const parts = mountedShunter(stand, facing, 'front');
      expect(parts.some((p) => p.id.endsWith('wagon-grab-rail'))).toBe(false);
      const pose = ridingRig(end * facing, 'front');
      expect(
        Math.cos(pose.yaw! + (pose.look ?? 0) - (end * Math.PI) / 2),
      ).toBeCloseTo(facing);
      expect(Math.abs(pose.arms[1].swing)).toBeCloseTo(Math.PI / 2);
      expect(Math.abs(pose.arms[0].swing)).toBeLessThan(0.1);
    }
  },
);
