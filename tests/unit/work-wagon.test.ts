import { railwayIds } from '../../src/shared/railways';
import { expect, it } from 'vitest';
import { workVariants } from '../../src/shared/work-wagon-variants';
import {
  shortAnchors,
  shortPlates,
  placedShort,
  shortTrackPose,
} from '../../src/rendering/short-wagon';
import { vehicleTailAnchors } from '../../src/rendering/vehicle-tail-anchors';
import { wagonPersonnelAnchor } from '../../src/rendering/personnel-wagon-anchors';
import { point, transform } from '../../src/rendering/modular/assembly';
import { assemblyFaces } from '../../src/rendering/modular/mesh';
import { workLevel } from '../../src/test-levels/levels/arbeitswagen';
import { nearest } from '../../src/simulation/geometry';

it.each(workVariants)(
  'keeps buffers and board hinges fixed on $stand',
  ({ model, stand }) => {
    const v = { model };
    const parts = placedShort(v),
      anchors = shortAnchors(v);
    const xs = assemblyFaces(parts).flatMap((f) => f.points.map((p) => p.x));
    expect(Math.max(...xs) - Math.min(...xs)).toBeCloseTo(7);
    expect(parts.some((p) => p.id.includes(':brakes:'))).toBe(
      stand !== 'plain',
    );
    expect(parts.some((p) => p.id === 'short:cab-roof')).toBe(
      stand === 'house',
    );
    expect(parts.some((p) => p.id === 'short:brake-platform')).toBe(
      stand === 'platform',
    );
    if (stand === 'platform')
      expect(anchors['shunter:1']).toEqual(point(2.5, 0.88, 1.305));
    const gate = (open: number, load: number) =>
      placedShort({ ...v, load, cargo: 'Schotter' }, 0, open).find(
        (p) => p.id === 'short:door:1:1',
      )!;
    expect(gate(1, 0).position).toEqual(anchors['hinge:1:1']);
    expect(gate(1, 0).angle).not.toBe(gate(0, 0).angle);
    expect(gate(1, 5).angle).toBe(gate(0, 0).angle);
  },
);

it('keeps the correct step and tail mounts when switching between X variants', () => {
  const s = workLevel();
  for (const id of ['x-0', 'x-1', 'x-2', 'x-3']) {
    const v = s.vehicles[id],
      anchors = shortAnchors(v),
      pose = shortTrackPose(s, v);
    for (const end of [-1, 1] as const) {
      const axle = transform(
        anchors['axle:' + end],
        point(pose.x, pose.y),
        pose.angle,
      );
      expect(
        nearest(s.network.edges.bogen.geometry, axle).separation,
      ).toBeLessThan(0.05);
      expect(wagonPersonnelAnchor(v, end)).toEqual(anchors['shunter:' + end]);
      const tail = vehicleTailAnchors(v, end);
      expect(tail.disc.y).toBe(-end * 0.875);
      expect(tail.upper).toEqual(
        [-1, 1].map((side) => anchors['tail:' + end + ':' + side]),
      );
    }
  }
});

it.each(['Schotter', 'Bahnmaterial', 'Schwellen'])(
  'keeps %s inside the shortened bed',
  (cargo) => {
    const contents = (load: number) =>
      placedShort({
        model: workVariants[0].model,
        cargo,
        load,
      }).filter((p) => p.id.startsWith('short:cargo:'));
    expect(contents(0)).toHaveLength(0);
    expect(contents(5)).not.toEqual(contents(10));
    const points = assemblyFaces(contents(10)).flatMap((f) => f.points);
    expect(points.length).toBeGreaterThan(0);
    expect(Math.max(...points.map((p) => Math.abs(p.x + 0.375)))).toBeLessThan(
      2.385,
    );
    expect(Math.max(...points.map((p) => Math.abs(p.y)))).toBeLessThan(1.395);
  },
);

it.each(workVariants)(
  'uses the owner mark on both sides of $stand',
  ({ model, number }) => {
    for (const administration of railwayIds) {
      const [plate] = shortPlates({
        model,
        administration,
        number,
      });
      expect(plate.mark).toBe(administration);
      expect(plate.caption?.lines).toEqual([number + ' X']);
      expect(plate.reverseX).toBeGreaterThan(plate.x);
    }
  },
);
