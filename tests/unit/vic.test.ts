import { vicNumber } from '../../src/rendering/vic-signs';
import { VIC } from '../../src/shared/vic-geometry';
import { expect, it } from 'vitest';
import {
  assemblyAnchor,
  type Vec3,
} from '../../src/rendering/modular/assembly';
import { placedVic } from '../../src/rendering/vic-model';
import { drive } from '../../src/rendering/vic-gear';
import {
  t11ValveLink,
  t11Crosshead,
  t11CrankPin,
} from '../../src/rendering/t11-kinematics';

it('keeps the VI c wheelbase and chimney aligned in both directions', () => {
  for (const direction of [1, -1]) {
    const parts = placedVic(direction === 1 ? 0 : Math.PI);
    const axleXs = parts
      .filter((q) => q.id.endsWith(':1:rim'))
      .map((q) => q.position.x);
    expect(axleXs).toEqual(
      [-4.2, -1.75, 0.1, 2.25, 4.7].map((x) => x * direction),
    );
    expect(assemblyAnchor(parts, 'vic', 'chimney')?.x).toBeCloseTo(
      direction * 4.18,
    );
    expect(new Set(parts.map((q) => q.id)).size).toBe(parts.length);
  }
});

const length = (a: Vec3, b: Vec3) => Math.hypot(a.x - b.x, a.z - b.z);
it('keeps the VI c rods rigid through a complete revolution on either side', () => {
  for (const side of [-1, 1]) {
    for (let degree = 0; degree < 360; degree++) {
      const phase = (degree * Math.PI) / 180;
      const v = t11ValveLink(side, phase, drive);
      const head = t11Crosshead(side, phase, drive);
      const pins = drive.axles.map((x) => t11CrankPin(x, side, phase, drive));
      expect(length(pins[0], pins[1])).toBeCloseTo(1.85, 6);
      expect(length(pins[1], pins[2])).toBeCloseTo(2.15, 6);
      expect(length(pins[1], head)).toBeCloseTo(drive.connectingLength, 6);
      expect(length(v.eccentric, v.bottom)).toBeCloseTo(
        drive.eccentricLength,
        6,
      );
      expect(length(v.upper, v.joint)).toBeCloseTo(drive.combinationLength, 6);
      expect(length(v.lower, v.union), String(degree)).toBeCloseTo(0.5, 5);
    }
  }
});

it('keeps the VI c crosshead shoe against the guide and within its travel', () => {
  for (const phase of [0, 0.5, 1.5, 2.5, 3.5, 4.5, 5.5]) {
    const parts = placedVic(0, true, phase);
    for (const s of [-1, 1]) {
      const boxes = (id: string) =>
        parts
          .find((q) => q.id === 'vic:' + id + ':' + s)!
          .shapes.filter((q) => q.kind === 'box');
      const guide = boxes('cylinder').find((q) => q.size.x > 1)!;
      const shoe = boxes('rods')[0];
      expect(shoe.from.z + shoe.size.z).toBeCloseTo(guide.from.z);
      expect(shoe.from.x).toBeGreaterThanOrEqual(guide.from.x);
      expect(shoe.from.x + shoe.size.x).toBeLessThanOrEqual(
        guide.from.x + guide.size.x,
      );
    }
  }
});

it('uses only the serial on the cab plate', () => {
  expect(vicNumber().text).toBe('900');
  expect(vicNumber('VI c · 7103').text).toBe('7103');
});
it('keeps the cab clear and the service covers on their hinges', () => {
  const closed = placedVic();
  const opened = placedVic(0, false, 0, {
    water: 1,
    sand: 1,
    coal: 1,
    door: 1,
    cleaning: 0,
  });
  for (const name of ['coal', 'sand', 'water:-1', 'water:1']) {
    const id = 'vic:hatch:' + name;
    const lid = opened.find((q) => q.id === id)!;
    expect(lid.position).toEqual(
      assemblyAnchor(opened, 'vic', 'hatch:' + name),
    );
    expect(lid.shapes).not.toEqual(closed.find((q) => q.id === id)!.shapes);
  }
  for (const s of [-1, 1]) {
    expect(assemblyAnchor(opened, 'vic', 'water:' + s)).toEqual(VIC.water(s));
    expect(assemblyAnchor(opened, 'vic', 'shunter:' + s)).toEqual({
      ...VIC.step,
      y: s * VIC.step.y,
    });
  }
  for (const part of closed.filter(
    (q) => q.id === 'vic:bunker' || q.id.startsWith('vic:tank:'),
  )) {
    for (const shape of part.shapes)
      if (shape.kind === 'box') {
        if (part.id === 'vic:bunker')
          expect(shape.from.x + shape.size.x).toBeLessThanOrEqual(-4.95);
        else expect(shape.from.x).toBeGreaterThanOrEqual(-2.24);
      }
  }
  const lamp = opened.find((q) => q.id === 'vic:lamp:1:0')!;
  expect(lamp.position).toEqual(assemblyAnchor(opened, 'vic', 'lamp:1:0'));
  expect(lamp.angle).not.toBe(0);
});
