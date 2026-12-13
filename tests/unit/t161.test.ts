import { waterFillingAnchors } from '../../src/shared/vehicle-service-anchors';
import { coalFillingAnchors } from '../../src/shared/coal-service-anchors';
import { sandFillingAnchors } from '../../src/shared/vehicle-sand-anchors';
import { expect, it } from 'vitest';
import { swivelDoor } from '../../src/rendering/workshop-model';
import {
  assemblyAnchor,
  transform,
} from '../../src/rendering/modular/assembly';
import { placedT161Parts } from '../../src/rendering/t161-model';
import { pins, T161 } from '../../src/rendering/t161-gear';
import { vehiclePoses } from '../../src/simulation/track';
import { level } from '../../src/test-levels/levels/e2e-t161-kurve';

it('keeps buffers and axle centres rigid on the straight and in the bend', () => {
  const curve = vehiclePoses(level.build())[0].angle;
  for (const angle of [0, Math.PI, curve, curve + Math.PI]) {
    const parts = placedT161Parts(angle);
    const ends = [-1, 1].map((s) =>
      assemblyAnchor(parts, 't161:buffer:' + s + ':1', 'buffer:' + s + ':1')!,
    );
    expect(
      Math.hypot(ends[1].x - ends[0].x, ends[1].y - ends[0].y),
    ).toBeCloseTo(12.66);
    const axles = parts.filter((a) => a.id.startsWith('t161:axle:'));
    expect(axles).toHaveLength(5);
    for (const a of axles)
      expect(assemblyAnchor(parts, a.id, 'centre')!.z).toBe(T161.radius);
  }
});
it('drives the third axle and preserves rod lengths throughout one revolution', () => {
  for (let i = 0; i < 12; i++) {
    const phase = (i * Math.PI) / 6,
      parts = placedT161Parts(0, true, phase);
    for (const s of [-1, 1]) {
      const joints = pins(s, phase),
        drive = joints[2];
      const cross = assemblyAnchor(parts, 't161:connecting-rod:' + s, 'cross')!;
      expect(Math.hypot(cross.x - drive.x, cross.z - drive.z)).toBeCloseTo(
        3.04,
      );
      for (const [j, p] of joints.slice(1).entries())
        expect(p.x - joints[j].x).toBeCloseTo(1.45);
    }
  }
});

it('keeps the covered coal inlet and rear lamps on the bunker end', () => {
  for (const angle of [0, Math.PI]) {
    const parts = placedT161Parts(angle);
    const fill = assemblyAnchor(parts, 't161:bunker', 'coal:fill')!;
    expect(fill.x * Math.cos(angle)).toBeCloseTo(-5.215);
    expect(fill.z).toBeCloseTo(2.946);
    for (const side of [-1, 1]) {
      const lamp = assemblyAnchor(parts, 't161:lamp:-1:' + side, 'light')!;
      expect(lamp.x * Math.cos(angle)).toBeLessThan(-5.68);
      expect(lamp.y * Math.cos(angle)).toBeCloseTo(side * 1.04);
    }
    expect(
      parts.filter((a) => a.id.startsWith('t161:reservoir:')),
    ).toHaveLength(2);
  }
});

it('matches the buffer faces and keeps the entry clear of the last wheel', () => {
  const parts = placedT161Parts();
  const faces = [-1, 1].map((s) => {
    const buffer = parts.find((a) => a.id === 't161:buffer:' + s + ':1')!;
    const face = buffer.shapes.at(-1);
    if (face?.kind !== 'tube') throw Error('Pufferteller fehlt');
    return face.to.x;
  });
  expect(faces[1] - faces[0]).toBeCloseTo(T161.length);
  const steps = parts.find((a) => a.id === 't161:cab:1')!.shapes;
  const tread = steps.at(-1);
  if (tread?.kind !== 'box') throw Error('Tritt fehlt');
  expect(tread.from.x + tread.size.x).toBeLessThan(T161.axles[0] - T161.radius);
  expect(T161.axles[4] - T161.axles[0]).toBeCloseTo(5.8);
});

it('keeps the valve lever and union link connected through a full turn', () => {
  for (let i = 0; i < 24; i++) {
    const parts = placedT161Parts(0, true, (i * Math.PI) / 12);
    for (const side of [-1, 1]) {
      const anchor = (key: string) =>
        assemblyAnchor(parts, 't161:valve:' + side, key)!;
      const length = (a: string, b: string) =>
        Math.hypot(anchor(a).x - anchor(b).x, anchor(a).z - anchor(b).z);
      expect(length('head', 'upper')).toBeCloseTo(1.56, 5);
      expect(length('upper', 'lower')).toBeCloseTo(0.94, 5);
      expect(length('lower', 'union')).toBeCloseTo(0.35, 5);
      expect(anchor('slide').z).toBeCloseTo(1.36);
    }
  }
});

it('places both water inlets on the elongated lids', () => {
  const parts = placedT161Parts();
  for (const side of [-1, 1]) {
    const id = 't161:tank:' + side;
    const inlet = assemblyAnchor(parts, id, 'water:fill')!;
    const hatch = parts.find((part) => part.id === 't161:hatch:water:' + side)!;
    const lid = hatch.shapes.find(
      (shape) =>
        shape.kind === 'surface' &&
        shape.points.length > 4 &&
        shape.points.every(
          (q) => Math.abs(q.z + hatch.position.z - inlet.z) < 1e-8,
        ),
    );
    if (lid?.kind !== 'surface') throw Error('Wasserdeckel fehlt');
    const xs = lid.points.map((q) => q.x + hatch.position.x);
    const ys = lid.points.map((q) => q.y + hatch.position.y);
    expect(Math.max(...xs) - Math.min(...xs)).toBeCloseTo(0.94);
    expect(Math.max(...ys) - Math.min(...ys)).toBeCloseTo(0.432);
    expect((Math.max(...xs) + Math.min(...xs)) / 2).toBeCloseTo(inlet.x);
    expect((Math.max(...ys) + Math.min(...ys)) / 2).toBeCloseTo(inlet.y);
  }
});

it('matches filling points and moving pins to the rotated assembly', () => {
  const model = 'Preußische T 16.1';
  for (const angle of [0, 0.83, Math.PI]) {
    const pose = { x: 0, y: 0, angle },
      parts = placedT161Parts(angle, false, 1.3);
    const points = [
      ...waterFillingAnchors(model, pose),
      ...coalFillingAnchors(model, pose),
      ...sandFillingAnchors(model, pose),
    ];
    const names = [
      'water:left',
      'water:right',
      'coal:fill',
      'sand:rear',
      'sand:front',
    ];
    expect(points).toHaveLength(names.length);
    points.forEach(({ position }, i) =>
      expect(assemblyAnchor(parts, 't161', names[i])).toEqual(position),
    );
    for (const side of [-1, 1]) {
      expect(assemblyAnchor(parts, 't161', 'pin:2:' + side)).toEqual(
        assemblyAnchor(parts, 't161:cranks:' + side, 'pin:2'),
      );
      expect(assemblyAnchor(parts, 't161', 'light:-1:' + side)).toEqual(
        assemblyAnchor(parts, 't161:lamp:-1:' + side, 'light'),
      );
    }
  }
});

it('swings the smokebox door about its hinge and lifts the service lids', () => {
  const angle = 0.68;
  const parts = placedT161Parts(angle, false, 0, { water: 1, coal: 1 });
  const door = parts.find((p) => p.id === 't161:smokebox-door')!;
  const open = swivelDoor(door, 1);
  const hinge = assemblyAnchor(parts, 't161', 'smokebox:hinge')!;
  const pivot = transform(T161.doorHinge, open.position, open.angle);
  expect(pivot.x).toBeCloseTo(hinge.x);
  expect(pivot.y).toBeCloseTo(hinge.y);
  expect(open.angle).toBeLessThan(door.angle);
  const lids = parts.filter((p) => p.id.startsWith('t161:hatch:'));
  expect(lids).toHaveLength(3);
  for (const lid of lids) {
    const points = lid.shapes.flatMap((s) =>
      s.kind === 'surface' ? s.points : [],
    );
    expect(Math.max(...points.map((p) => p.z))).toBeGreaterThan(0.4);
  }
});
