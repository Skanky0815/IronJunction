import {
  waterFillingAnchors,
  nearestWaterAnchor,
} from '../../src/shared/vehicle-service-anchors';
import { coalFillingAnchors } from '../../src/shared/coal-service-anchors';
import { sandFillingAnchors } from '../../src/shared/vehicle-sand-anchors';
import { locomotiveClass } from '../../src/simulation/locomotive-classes';
import { locomotiveVehicle } from '../../src/simulation/locomotive-vehicle';
import {
  initialT11Motion,
  t11GameMotion,
} from '../../src/rendering/t11-game-motion';
import { levelState, curvedSiding, parked } from '../../src/test-levels/kit';
import { expect, it } from 'vitest';
import {
  assemblyAnchor,
  type Vec3,
} from '../../src/rendering/modular/assembly';
import { assemblyFaces } from '../../src/rendering/modular/mesh';
import { placedR33, r33Labels } from '../../src/rendering/r33-model';
import { radius, r33Anchors, r33Valve } from '../../src/rendering/r33-gear';

const distance = (a: Vec3, b: Vec3) => Math.hypot(a.x - b.x, a.z - b.z);
const open = { entry: 1, cleaning: 0, coal: 1, water: 1, sand: 1, door: 1 };

it('keeps the R 3/3 doors and five lids on their pivots in both orientations', () => {
  for (const yaw of [0, Math.PI, 0.65]) {
    const parts = placedR33(yaw, 1, 'model', open);
    const point = (id: string) => assemblyAnchor(parts, 'r33', id)!;
    const hinge = assemblyAnchor(parts, 'r33:smokebox-door', 'hinge')!;
    expect(hinge.x).toBeCloseTo(point('hinge:smokebox').x);
    expect(hinge.y).toBeCloseTo(point('hinge:smokebox').y);
    for (const side of [-1, 1]) {
      const door = parts.find((q) => q.id === 'r33:entry-door:' + side)!;
      expect(door.position).toEqual(point('door:hinge:' + side));
      expect(door.angle).toBeCloseTo(yaw - (side * Math.PI) / 2);
      expect(point('shunter:' + side)).toEqual(point('step:-1:' + side));
    }
    for (const id of ['sand', 'water:1', 'water:-1', 'coal:1', 'coal:-1']) {
      const lid = parts.find((q) => q.id === 'r33:hatch:' + id)!;
      const pivot = point('hatch:' + id);
      expect(lid.position).toEqual(pivot);
      const heights = assemblyFaces([lid]).flatMap((q) =>
        q.points.map((v) => v.z),
      );
      expect(Math.max(...heights)).toBeGreaterThan(pivot.z + 0.25);
    }
  }
});

it('keeps R 3/3 rods rigid and slide rods inside their guides', () => {
  for (const side of [-1, 1]) {
    let prev = r33Valve(side, 0);
    for (let i = 1; i <= 360; i++) {
      const phase = (side * i * Math.PI) / 180;
      const a = r33Anchors(phase);
      const v = r33Valve(side, phase);
      expect(distance(a['pin:1:' + side], a['cross:' + side])).toBeCloseTo(
        1.95,
        6,
      );
      expect(distance(a['pin:0:' + side], a['pin:2:' + side])).toBeCloseTo(
        3.6,
        6,
      );
      expect(distance(v.eccentric, v.bottom)).toBeCloseTo(1, 6);
      expect(distance(v.joint, v.upper)).toBeCloseTo(1.16, 6);
      expect(distance(v.lower, v.union)).toBeCloseTo(0.5, 5);
      expect(v.slide.x + 0.76).toBeGreaterThan(2.52);
      for (const key of Object.keys(v) as (keyof typeof v)[]) {
        expect(a[key + ':' + side]).toEqual(v[key]);
        expect(distance(prev[key], v[key])).toBeLessThan(0.015);
      }
      prev = v;
    }
  }
});
it('uses the assigned number on the R 3/3 plate', () => {
  expect(r33Labels('R 3/3 · 4712')[0][0]).toBe('4712');
  expect(r33Labels('10000')[0][4]).toBe(5);
});

const model = 'Bayerische R 3/3';
it('matches service points to both sides of the R 3/3 at the crane', () => {
  for (const angle of [0, Math.PI, 0.42]) {
    const pose = { x: 0, y: 0, angle },
      parts = placedR33(angle);
    for (const [kind, points] of [
      ['water', waterFillingAnchors],
      ['coal', coalFillingAnchors],
      ['sand', sandFillingAnchors],
    ] as const) {
      const anchors = points(model, pose);
      expect(anchors).toHaveLength(kind === 'sand' ? 1 : 2);
      anchors.forEach(({ position, id }, i) => {
        const target = assemblyAnchor(
          parts,
          'r33',
          kind === 'sand' ? kind : kind + ':' + (i ? 1 : -1),
        )!;
        expect(position).toEqual(target);
        if (kind === 'water')
          expect(nearestWaterAnchor(model, pose, target)?.id).toBe(id);
      });
    }
  }
});
it('rolls the R 3/3 by distance in either direction and holds phase at rest', () => {
  const spec = locomotiveClass(model)!;
  expect(spec).toMatchObject({
    key: 'r33',
    since: 1921,
    afterPeriod: true,
    number: 'R 3/3 · 4701',
    categories: ['Lz'],
  });
  const v = locomotiveVehicle(spec, 'r33-01', spec.number);
  const s = levelState(
    curvedSiding(90, Math.PI / 4),
    [v],
    [parked('r33', [v.id], 'bogen', 78, 'Rangierfahrt')],
  );
  let m = initialT11Motion(v);
  for (const facing of [1, -1] as const) {
    v.facing = facing;
    v.mileage += 0.000608;
    m = t11GameMotion(m, v, s, radius);
    expect(m.phase).toBeCloseTo(facing === 1 ? -1 : 0);
    expect(t11GameMotion(m, v, s, radius).phase).toBe(m.phase);
  }
});

it('keeps buffers, coupling targets, crew and lamp lenses aligned on both ends', () => {
  for (const angle of [0, Math.PI, 0.42]) {
    const parts = placedR33(angle);
    const at = (key: string) => assemblyAnchor(parts, 'r33', key)!;
    const along = (key: string) =>
      at(key).x * Math.cos(angle) + at(key).y * Math.sin(angle);
    expect(at('crew:driver').z).toBeCloseTo(1.49);
    expect(at('crew:fireman').z).toBeCloseTo(1.49);
    expect(at('crew:driver')).not.toEqual(at('crew:fireman'));
    for (const end of [-1, 1]) {
      const face = along('couplingTrigger:' + end);
      expect(face).toBeCloseTo(end * 4.987);
      expect(end * along('coupling:' + end)).toBeLessThan(end * face);
      for (const side of [-1, 1]) {
        const suffix = ':' + end + ':' + side;
        expect(along('buffer' + suffix)).toBeCloseTo(face);
        expect(at('lamp' + suffix)).toEqual(at('tail' + suffix));
        expect(along('light' + suffix) - along('lamp' + suffix)).toBeCloseTo(
          end * 0.105,
        );
      }
    }
  }
});
