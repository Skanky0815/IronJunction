import { describe, expect, it } from 'vitest';
import { nearest } from '../../src/simulation/geometry';
import {
  placedFlatWagon,
  flatWagonAnchors,
} from '../../src/rendering/flat-wagon-model';
import {
  flatWagonSpec,
  flatBodyEnd,
  flatDeckEnd,
} from '../../src/rendering/flat-wagon-spec';
import { assemblyAnchor } from '../../src/rendering/modular/assembly';
import { assemblyFaces } from '../../src/rendering/modular/mesh';
import { brakeCabPersonnel } from '../../src/rendering/brake-cab-personnel';
import { brakeCabMount } from '../../src/rendering/brake-cab-interior';
import { wagonCurve } from '../helpers/wagon-levels';
import { flatWagonTrackPose } from '../../src/rendering/flat-wagon-track-pose';
import { saxonWagon } from '../../src/test-levels/saxon-wagon';
import {
  flatWagonLoad,
  flatWagonVariant,
} from '../../src/rendering/flat-wagon-vehicle';
describe.each(['iid5', 'iid5-cab', 'a11'] as const)('%s', (variant) => {
  it('keeps buffers at real overall length and supports the deck on the frame', () => {
    const spec = flatWagonSpec(variant),
      parts = placedFlatWagon(variant, 'empty');
    const a = flatWagonAnchors(variant);
    expect(a['buffer:1:1'].x - a['buffer:-1:1'].x).toBeCloseTo(spec.length);
    const floor = parts.find((p) => p.id === 'flat:deck')!.shapes[0];
    expect(floor.kind).toBe('box');
    if (floor.kind !== 'box') return;
    expect(floor.from.x).toBeCloseTo(flatBodyEnd(spec, -1));
    expect(floor.from.x + floor.size.x).toBeCloseTo(flatDeckEnd(spec, 1));
    expect(floor.from.z).toBeCloseTo(1.26);
    for (const p of parts.filter((p) => p.id.startsWith('flat:stake:'))) {
      const shape = p.shapes[0];
      if (shape.kind !== 'box') continue;
      expect(Math.abs(p.position.y) - shape.size.y / 2).toBeGreaterThanOrEqual(
        spec.halfWidth + 0.035 - 1e-8,
      );
    }
  });
});
describe.each([
  'iid5',
  'iid5-cab',
  'a11',
  'sax15',
  'sax15-grey',
  'sax15-rm12',
  'sax15-rm18',
] as const)('%s', (variant) => {
  it('retains visible spokes on both sides and rotates around actual hinges', () => {
    const parts = placedFlatWagon(variant, 'empty');
    const spokes = assemblyFaces(
      parts.filter((p) => p.id.includes('wheel-spokes:')),
    );
    expect(spokes.some((f) => f.normal.y > 0.9)).toBe(true);
    expect(spokes.some((f) => f.normal.y < -0.9)).toBe(true);
    expect(Boolean(brakeCabMount(parts))).toBe(flatWagonSpec(variant).cab);
    if (!flatWagonSpec(variant).cab) return;
    const opened = placedFlatWagon(variant, 'empty', 0, 1);
    for (const side of [-1, 1]) {
      const id = 'flat:cab-door:' + side;
      expect(assemblyAnchor(opened, id, 'hinge')).toEqual(
        assemblyAnchor(parts, id, 'hinge'),
      );
      const handle = assemblyAnchor(opened, id, 'handle')!;
      expect(Math.abs(handle.y)).toBeGreaterThan(0.9);
    }
  });
});
it.each(['wagen-flachwagen', 'wagen-o'])(
  'places both real axle centres on the track chord in both wagon orientations',
  (id) => {
    const { s, c, vehicles } = wagonCurve(id);
    for (const v of vehicles.filter((v) => flatWagonVariant(v))) {
      const p = flatWagonTrackPose(s, v),
        spec = flatWagonSpec(flatWagonVariant(v)!);
      const a = flatWagonAnchors(spec.variant);
      const rear = a['axle:-1'],
        front = a['axle:1'];
      expect(Math.hypot(front.x - rear.x, front.y - rear.y)).toBeCloseTo(
        spec.axleBase,
      );
      for (const axle of [front, rear]) {
        const x = p.x + Math.cos(p.angle) * axle.x,
          y = p.y + Math.sin(p.angle) * axle.x;
        expect(
          nearest(s.network.edges.bogen.geometry, { x, y }).separation,
        ).toBeLessThan(0.001);
      }
      expect(c.vehicleIds).toContain(v.id);
    }
  },
);

it.each(['boards', 'logs'])('changes %s with the Saxon wagon load', (mode) => {
  for (const grey of [true, false]) {
    const v = saxonWagon('test', mode, grey);
    expect(flatWagonLoad(v)).toBe(mode);
    v.load /= 2;
    expect(flatWagonLoad(v)).toBe(mode + '-low');
    v.load = 0;
    expect(flatWagonLoad(v)).toBe('empty');
  }
});

it.each(['sax15', 'sax15-grey', 'sax15-rm12', 'sax15-rm18'] as const)(
  'keeps the %s brakeman inside the cab with eyes at window height',
  (variant) => {
    const parts = placedFlatWagon(variant, 'empty');
    const x = flatDeckEnd(flatWagonSpec(variant), 1);
    for (const direction of [1, -1] as const) {
      const crew = brakeCabPersonnel(parts, direction);
      const head = assemblyAnchor(crew, 'personnel:brakeman', 'head')!;
      expect(head.z).toBeGreaterThan(2.49);
      expect(head.z).toBeLessThan(2.985);
      const points = assemblyFaces(crew).flatMap((f) => f.points);
      expect(Math.max(...points.map((p) => p.z))).toBeLessThan(3.16);
      expect(Math.min(...points.map((p) => p.x)) - x).toBeGreaterThan(0.04);
      expect(Math.max(...points.map((p) => p.x)) - x).toBeLessThan(0.68);
    }
  },
);
