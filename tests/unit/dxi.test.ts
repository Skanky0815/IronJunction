import { ptlLabels } from '../../src/rendering/ptl-model';
import type { Vec3 } from '../../src/rendering/modular/assembly';
import { expect, it } from 'vitest';
import { placedDxi } from '../../src/rendering/dxi-model';
import { assemblyAnchor } from '../../src/rendering/modular/assembly';
import { assemblyFaces } from '../../src/rendering/modular/mesh';
import { dxiAnchors, dxiValve } from '../../src/rendering/dxi-gear';

it('keeps D XI pivots stationary and lifts all four lids', () => {
  for (const yaw of [0, Math.PI, 0.65]) {
    const rest = placedDxi(yaw);
    const open = placedDxi(yaw, 1, 'model', {
      entry: 1,
      cleaning: 0,
      coal: 1,
      water: 1,
      sand: 1,
      door: 1,
    });
    const hinge = assemblyAnchor(open, 'dxi', 'hinge:smokebox')!;
    const actual = assemblyAnchor(open, 'dxi:smokebox-door', 'hinge')!;
    expect(actual.x).toBeCloseTo(hinge.x);
    expect(actual.y).toBeCloseTo(hinge.y);
    for (const id of [
      'hatch:water:-1',
      'hatch:water:1',
      'hatch:coal',
      'hatch:sand',
    ]) {
      const pivot = assemblyAnchor(rest, 'dxi', id)!;
      const lid = open.find((q) => q.id === 'dxi:' + id)!;
      expect(lid.position.x).toBeCloseTo(pivot.x);
      expect(lid.position.y).toBeCloseTo(pivot.y);
      expect(lid.position.z).toBeCloseTo(pivot.z);
      const heights = assemblyFaces([lid]).flatMap((q) =>
        q.points.map((v) => v.z),
      );
      expect(Math.max(...heights)).toBeGreaterThan(pivot.z + 0.25);
    }
  }
});
it('keeps the D XI coupling and connecting rods at constant length', () => {
  for (let i = 0; i <= 64; i++) {
    const a = dxiAnchors((i * Math.PI) / 32);
    for (const side of [-1, 1]) {
      const pin = a['pin:1:' + side],
        cross = a['cross:' + side];
      expect(Math.hypot(pin.x - cross.x, pin.z - cross.z)).toBeCloseTo(1.95);
      expect(a['pin:1:' + side].x - a['pin:0:' + side].x).toBeCloseTo(-1.75);
    }
  }
});
it('turns the D XI trailing wheels with the axle in either direction', () => {
  const rear = { x: -2.62, y: 0.03, yaw: 0.07 };
  for (const angle of [0, Math.PI]) {
    const parts = placedDxi(angle, 0, 'chassis', undefined, rear);
    const axle = assemblyAnchor(parts, 'dxi', 'axle:3')!;
    const wheels = parts.filter((p) => p.parent === 'dxi:trailing');
    expect(wheels).toHaveLength(4);
    for (const wheel of wheels) {
      expect(wheel.angle).toBeCloseTo(angle + rear.yaw);
      expect(wheel.position.x).toBeCloseTo(axle.x);
      expect(wheel.position.y).toBeCloseTo(axle.y);
    }
  }
});

it('uses the assigned D XI number on the tank and keeps the class on the cab', () => {
  for (const serial of ['2021', '7101', '10000']) {
    const [tank, cab] = ptlLabels('D XI · ' + serial, true);
    expect(tank[0]).toBe(serial);
    expect(tank[5]).toBe(serial.length);
    expect(cab[0]).toBe('D XI');
  }
});
it('keeps D XI valve rods rigid and the slide guided through a full revolution', () => {
  const distance = (a: Vec3, b: Vec3) => Math.hypot(a.x - b.x, a.z - b.z);
  for (const side of [-1, 1]) {
    let last = dxiValve(side, 0);
    for (let i = 1; i <= 360; i++) {
      const v = dxiValve(side, (i * Math.PI) / 180);
      expect(distance(v.eccentric, v.bottom)).toBeCloseTo(1.34, 6);
      expect(distance(v.pivot, v.bottom)).toBeCloseTo(0.42, 6);
      expect(distance(v.joint, v.upper)).toBeCloseTo(0.9, 6);
      expect(distance(v.upper, v.lower)).toBeCloseTo(0.64, 6);
      expect(distance(v.lower, v.union)).toBeCloseTo(0.5, 5);
      expect(v.slide.z).toBe(0.98);
      expect(v.slide.x).toBeLessThan(3);
      expect(v.slide.x + 0.45).toBeGreaterThan(3);
      for (const key of Object.keys(v) as (keyof typeof v)[])
        expect(distance(last[key], v[key])).toBeLessThan(0.01);
      last = v;
    }
  }
});
