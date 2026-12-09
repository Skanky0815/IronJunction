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
import { brakeCabMount } from '../../src/rendering/brake-cab-interior';
import { level } from '../../src/test-levels/levels/e2e-flachwagen-kurve';
import { flatWagonTrackPose } from '../../src/rendering/flat-wagon-track-pose';
import { flatWagonVariant } from '../../src/rendering/flat-wagon-vehicle';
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
  it('retains visible spokes on both sides and rotates around actual hinges', () => {
    const parts = placedFlatWagon(variant, 'empty');
    const spokes = assemblyFaces(
      parts.filter((p) => p.id.includes('wheel-spokes:')),
    );
    expect(spokes.some((f) => f.normal.y > 0.9)).toBe(true);
    expect(spokes.some((f) => f.normal.y < -0.9)).toBe(true);
    expect(Boolean(brakeCabMount(parts))).toBe(variant === 'iid5-cab');
    if (variant !== 'iid5-cab') return;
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
it('places both real axle centres on the track chord in both wagon orientations', () => {
  const s = level.build();
  for (const v of Object.values(s.vehicles).filter((v) =>
    flatWagonVariant(v),
  )) {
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
    expect(s.consists[0].vehicleIds).toContain(v.id);
  }
});
