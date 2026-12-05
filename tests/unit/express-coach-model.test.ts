import {
  expressLength,
  expressModelX,
} from '../../src/rendering/express-coach-layout';
import { expect, it } from 'vitest';
import {
  assemblyAnchor,
  point,
  transform,
} from '../../src/rendering/modular/assembly';
import { assemblyFaces } from '../../src/rendering/modular/mesh';
import {
  placedExpressCoach,
  placedExpressDoors,
} from '../../src/rendering/express-coach-model';
import {
  expressGangway,
  connectedExpressGangways,
} from '../../src/rendering/express-coach-gangway';
import type {
  ExpressConsistPose,
  GangwayConnection,
} from '../../src/rendering/express-coach-gangway';
import {
  EXPRESS as E,
  expressWindows,
} from '../../src/rendering/express-coach-spec';
import { createWorld } from '../../src/simulation/world';
import { expressReviewPoses } from '../../src/review/express-coach-train-poses';
it.each(['c4u', 'bc4u', 'ab4u', 'b4u'] as const)(
  'preserves metric buffers and wheel contact for %s at every orientation',
  (variant) => {
    for (const yaw of [0, Math.PI / 3, Math.PI, 1.7 * Math.PI]) {
      const parts = placedExpressCoach(variant, yaw, [-0.12, 0.13]);
      const a = assemblyAnchor(parts, 'express', 'buffer:-1:1')!;
      const b = assemblyAnchor(parts, 'express', 'buffer:1:1')!;
      expect(Math.hypot(b.x - a.x, b.y - a.y)).toBeCloseTo(
        expressLength(variant),
      );
      for (const end of [-1, 1]) {
        const bogie = `express:bogie:${end}`;
        expect(assemblyAnchor(parts, bogie, 'bolster')!.z).toBe(1.08);
        for (const axle of [-1, 1])
          for (const side of [-1, 1])
            expect(
              assemblyAnchor(parts, bogie, `rail:${axle}:${side}`)!.z,
            ).toBe(0);
      }
      expect(
        assemblyFaces(parts).every((f) =>
          f.points.every((p) => [p.x, p.y, p.z].every(Number.isFinite)),
        ),
      ).toBe(true);
    }
  },
);
it('hinges outward on the selected side while keeping pivots and the other side fixed', () => {
  const closed = placedExpressDoors('c4u', 0, 0, 1);
  for (const side of [-1, 1]) {
    const opened = placedExpressDoors('c4u', 0, 1, side);
    for (const leaf of closed) {
      const current = opened.find((p) => p.id === leaf.id)!;
      expect(assemblyAnchor(opened, leaf.id, 'hinge')).toEqual(
        assemblyAnchor(closed, leaf.id, 'hinge'),
      );
      if (leaf.id.endsWith(`:${side}`)) {
        expect(current.angle).not.toBe(leaf.angle);
        const threshold = assemblyAnchor(opened, leaf.id, 'threshold')!;
        expect(threshold.y * side).toBeGreaterThan(E.entranceHalfWidth + 0.3);
      } else expect(current).toEqual(leaf);
    }
  }
  const all = placedExpressCoach('c4u', 0, [0, 0], 1, 1).filter((p) =>
    p.id.startsWith('express:entry-door:'),
  );
  expect(placedExpressDoors('c4u', 0, 1, 1)).toEqual(all);
});
function seamCorners(
  pose: ExpressConsistPose,
  end: number,
  connection: GangwayConnection,
) {
  return expressGangway(end, connection)
    .filter((s) => s.kind === 'surface')
    .slice(28, 32)
    .flatMap((s) => (s.kind === 'surface' ? [s.points[1], s.points[2]] : []))
    .map((p) => transform(p, point(pose.x, pose.y), pose.angle));
}
function sameSeams(poses: ExpressConsistPose[]) {
  const connections = connectedExpressGangways(poses);
  expect(connections.reduce((n, c) => n + Object.keys(c).length, 0)).toBe(
    2 * (poses.length - 1),
  );
  for (let i = 1; i < poses.length; i++) {
    const a = poses[i - 1],
      b = poses[i],
      ea = -a.facing,
      eb = b.facing;
    const left = seamCorners(a, ea, connections[i - 1][ea]!);
    const right = seamCorners(b, eb, connections[i][eb]!);
    for (const p of left)
      expect(
        Math.min(
          ...right.map((q) => Math.hypot(p.x - q.x, p.y - q.y, p.z - q.z)),
        ),
      ).toBeLessThan(1e-8);
  }
  expect(connections[0][poses[0].facing]).toBeUndefined();
  expect(connections.at(-1)![-poses.at(-1)!.facing]).toBeUndefined();
}
it('closes both halves at the same seam on straight track with reversed coaches', () => {
  sameSeams(
    [1, -1, 1, -1].map((facing, i) => ({
      x: -i * E.length,
      y: 0,
      angle: facing < 0 ? Math.PI : 0,
      facing,
    })),
  );
});
it('closes every seam in the actual curved review train and leaves separated ends collapsed', () => {
  sameSeams(
    expressReviewPoses(createWorld().network.edges.g0.geometry, 110, 11.19),
  );
  expect(
    connectedExpressGangways([
      { x: 0, y: 0, angle: 0, facing: 1 },
      { x: -E.length - 2, y: 0, angle: 0, facing: 1 },
    ]),
  ).toEqual([{}, {}]);
  const parts = placedExpressCoach('c4u');
  const end = parts.find((p) => p.id === 'express:gangway:1')!;
  expect(end.shapes).toEqual(expressGangway(1));
  expect(
    end.shapes.some(
      (s) => s.kind === 'box' && s.size.z > 0.6 && s.size.x < 0.05,
    ),
  ).toBe(true);
});
it.each(['c4u', 'bc4u', 'ab4u', 'b4u'] as const)(
  'keeps %s window sizes and opens only real compartment apertures',
  (variant) => {
    const parts = placedExpressCoach(variant);
    for (const side of [-1, 1]) {
      const wall = parts.find((p) => p.id === `express:wall:${side}`)!;
      for (const { x, width } of expressWindows(variant)) {
        const p = point(expressModelX(variant, x), side * E.halfWidth, 2.6);
        expect(
          wall.shapes.some(
            (s) =>
              s.kind === 'box' &&
              s.color !== 0x829694 &&
              p.x > s.from.x &&
              p.x < s.from.x + s.size.x &&
              p.y > s.from.y &&
              p.y < s.from.y + s.size.y &&
              p.z > s.from.z &&
              p.z < s.from.z + s.size.z,
          ),
        ).toBe(false);
        expect(
          wall.shapes.some(
            (s) =>
              s.kind === 'surface' &&
              s.alpha === 0.18 &&
              Math.abs(
                Math.max(...s.points.map((p) => p.x)) -
                  expressModelX(variant, x + width / 2),
              ) < 1e-8,
          ),
        ).toBe(true);
      }
      expect(
        wall.shapes.filter((s) => s.kind === 'surface' && s.alpha === 1),
      ).toHaveLength(2);
    }
  },
);
