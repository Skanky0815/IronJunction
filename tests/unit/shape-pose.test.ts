import { describe, expect, it } from 'vitest';
import { point, transform } from '../../src/rendering/modular/assembly';
import type {
  PlacedPart,
  Tube,
  Vec3,
} from '../../src/rendering/modular/assembly';
import { assemblyFaces } from '../../src/rendering/modular/mesh';
import {
  applyPose,
  POSE_FLOATS,
  restPose,
  writePose,
} from '../../src/rendering/modular/shape-pose';
import type { RestPose } from '../../src/rendering/modular/shape-pose';
import { placedT3MovingParts } from '../../src/rendering/t3-moving-parts';
import { placedP8MovingParts } from '../../src/rendering/p8-moving-parts';
import { placedG81MovingParts } from '../../src/rendering/g81-moving-parts';
import { placedT11MovingParts } from '../../src/rendering/t11-moving-parts';
import { P8_REST } from '../../src/rendering/p8-motion';
import { G81_REST } from '../../src/rendering/g81-motion';
import { T11_REST } from '../../src/rendering/t11-motion';
import { semaphoreMovingParts } from '../../src/rendering/semaphore-arms';
import {
  SEMAPHORE_PIVOTS,
  turnSignalParts,
} from '../../src/rendering/semaphore-model';
import { spokePart } from '../../src/rendering/wheel-spokes';

type Gear = (angle: number, rotation: number) => PlacedPart[];
const GEARS: Record<string, Gear> = {
  t3: (angle, rotation) => placedT3MovingParts(angle, rotation),
  t11: (angle, rotation) =>
    placedT11MovingParts(angle, { ...T11_REST, rotation }, false),
  g81: (angle, rotation) =>
    placedG81MovingParts(angle, { ...G81_REST, rotation }, 'model'),
  p8: (angle, rotation) =>
    placedP8MovingParts(angle, { ...P8_REST, rotation }, 'model'),
};
const BONE_BUDGET: Record<string, number> = {
  t3: 60,
  t11: 160,
  g81: 480,
  p8: 1000,
};
const DIRECTIONS = [0, Math.PI, 0.7];
const TURNS = [0.4, 1.9, 3.3, 5.1];

function posed(rest: RestPose, parts: PlacedPart[]) {
  let out = new Float32Array(rest.bones * POSE_FLOATS);
  const bounds = new Float32Array(4);
  let result = writePose(rest, parts, out, bounds);
  if (result === 'regroup') {
    out = new Float32Array(rest.bones * POSE_FLOATS);
    result = writePose(rest, parts, out, bounds);
  }
  return { result, out, bounds };
}

const shapesOf = (parts: PlacedPart[]) =>
  parts.flatMap((part) => part.shapes.map((shape) => ({ part, shape })));

const distance = (a: Vec3, b: Vec3) =>
  Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);

function axisDistance(p: Vec3, from: Vec3, to: Vec3) {
  const length = distance(from, to),
    along =
      ((p.x - from.x) * (to.x - from.x) +
        (p.y - from.y) * (to.y - from.y) +
        (p.z - from.z) * (to.z - from.z)) /
      length ** 2,
    foot = {
      x: from.x + along * (to.x - from.x),
      y: from.y + along * (to.y - from.y),
      z: from.z + along * (to.z - from.z),
    };
  return { off: distance(p, foot), along };
}

function expectTube(moved: Vec3[], tube: Tube, part: PlacedPart) {
  const from = transform(tube.from, part.position, part.angle),
    to = transform(tube.to, part.position, part.angle);
  for (const p of moved) {
    const { off, along } = axisDistance(p, from, to);
    expect(Math.abs(off - tube.radius)).toBeLessThan(1e-4);
    expect(Math.min(Math.abs(along), Math.abs(along - 1))).toBeLessThan(1e-4);
  }
}

function expectFollows(rest: RestPose, now: PlacedPart[], out: Float32Array) {
  const target = shapesOf(now);
  rest.shapes.forEach(({ part, shape, bone }, i) => {
    const at = bone * POSE_FLOATS,
      faces = assemblyFaces([{ ...part, shapes: [shape] }]),
      wanted = assemblyFaces([
        { ...target[i].part, shapes: [target[i].shape] },
      ]);
    const moved = faces.map((f) => f.points.map((p) => applyPose(out, at, p)));
    if (shape.kind === 'tube')
      return expectTube(moved.flat(), target[i].shape as Tube, target[i].part);
    const all = wanted.flatMap((f) => f.points);
    for (const p of moved.flat())
      expect(Math.min(...all.map((q) => distance(p, q)))).toBeLessThan(1e-4);
  });
}

function rotationError(m: ArrayLike<number>, at: number) {
  const rows = [0, 4, 8].map((k) => [m[at + k], m[at + k + 1], m[at + k + 2]]);
  let worst = 0;
  for (let a = 0; a < 3; a++)
    for (let b = 0; b < 3; b++) {
      const dot = rows[a].reduce((sum, v, k) => sum + v * rows[b][k], 0);
      worst = Math.max(worst, Math.abs(dot - (a === b ? 1 : 0)));
    }
  return worst;
}

describe('Gelenkmatrizen der Lokomotivtriebwerke', () => {
  for (const [name, gear] of Object.entries(GEARS))
    it(`${name}: Ruhelage × Matrix trifft jede Stellung in beiden Fahrtrichtungen`, () => {
      for (const angle of DIRECTIONS) {
        const rest = restPose(gear(angle, 0));
        for (const turn of TURNS) {
          const now = gear(angle, turn),
            { result, out } = posed(rest, now);
          expect(result).toBe('posed');
          if (name !== 'p8' || turn === TURNS[0]) expectFollows(rest, now, out);
        }
        expect(rest.bones).toBeLessThanOrEqual(BONE_BUDGET[name]);
      }
    });

  it('bewegt starre Bauteile mit reinen Drehungen und zerlegt nur Gestänge', () => {
    const rest = restPose(GEARS.t3(0, 0)),
      { out } = posed(rest, GEARS.t3(0, 1.3));
    const rigid = rest.parts.filter((p) => !p.loose);
    expect(rigid.length).toBeGreaterThanOrEqual(12);
    for (const part of rigid)
      expect(rotationError(out, part.bone * POSE_FLOATS)).toBeLessThan(1e-5);
    expect(rest.shapes.length).toBeGreaterThan(rest.bones * 10);
  });

  it('lässt die Ruhelage unverändert', () => {
    const parts = GEARS.t11(Math.PI, 0),
      rest = restPose(parts),
      { result, out } = posed(rest, parts);
    expect(result).toBe('posed');
    for (let bone = 0; bone < rest.bones; bone++) {
      const p = applyPose(out, bone * POSE_FLOATS, point(1, 2, 3));
      expect(distance(p, point(1, 2, 3))).toBeLessThan(1e-6);
    }
  });

  it('umschließt die bewegten Teile mit der Hüllkugel', () => {
    const rest = restPose(GEARS.g81(0.7, 0)),
      now = GEARS.g81(0.7, 2.2),
      { bounds } = posed(rest, now),
      centre = point(bounds[0], bounds[1], bounds[2]);
    for (const face of assemblyFaces(now))
      for (const p of face.points)
        expect(distance(p, centre)).toBeLessThanOrEqual(bounds[3] + 1e-6);
  });
});

describe('Gelenkmatrizen an Signalen und Rädern', () => {
  const arms = (angles: number[], yaw = 0) =>
    turnSignalParts(semaphoreMovingParts(angles), yaw);

  it('dreht Signalflügel um ihren Drehpunkt', () => {
    for (const yaw of [0, Math.PI]) {
      const rest = restPose(arms([0.2, 0.2], yaw)),
        now = arms([0.6, 1.3], yaw),
        { result, out } = posed(rest, now);
      expect(result).toBe('posed');
      expectFollows(rest, now, out);
      rest.parts.forEach((part, i) => {
        const height = SEMAPHORE_PIVOTS[Math.floor(i / 2)],
          side = transform(point(0, 0.24, height), point(), yaw),
          at = rest.shapes[part.shapes[0]].bone * POSE_FLOATS;
        if (part.loose) return;
        const moved = applyPose(out, at, side);
        expect(Math.hypot(moved.x - side.x, moved.z - side.z)).toBeLessThan(
          1e-5,
        );
      });
    }
  });

  it('baut Signalflügel nur neu, wenn eine Blende vor die Laterne tritt', () => {
    const rest = restPose(arms([0.2, 0.2]));
    expect(posed(rest, arms([0.5, 0.5])).result).toBe('posed');
    expect(posed(rest, arms([0, 0])).result).toBe('rebuild');
  });

  it('dreht Speichen je Achse, auch bei gedrehtem Wagen', () => {
    const wheels = (phase: number, yaw: number) =>
      turnSignalParts([spokePart([-2, 2], phase, 0)], yaw);
    for (const yaw of [0, Math.PI, 1.1]) {
      const rest = restPose(wheels(0, yaw)),
        now = wheels(2.4, yaw),
        { result, out } = posed(rest, now);
      expect(result).toBe('posed');
      expectFollows(rest, now, out);
    }
  });

  it('verlangt einen Neuaufbau, wenn sich der Aufbau ändert', () => {
    const rest = restPose(arms([0, 0]));
    expect(posed(rest, arms([0])).result).toBe('rebuild');
    const recoloured = arms([0.2, 0.2]).map((part) => ({
      ...part,
      shapes: part.shapes.map((shape) => ({ ...shape, color: 0x123456 })),
    }));
    expect(posed(rest, recoloured).result).toBe('rebuild');
  });

  it('baut neu, wenn ein Körper seine Größe ändert', () => {
    const box = (height: number): PlacedPart[] => [
      {
        id: 'fill',
        origin: point(),
        position: point(),
        angle: 0,
        shapes: [
          {
            kind: 'box',
            from: point(),
            size: point(1, 1, height),
            color: 0x333333,
          },
        ],
      },
    ];
    const rest = restPose(box(1));
    expect(posed(rest, box(1)).result).toBe('posed');
    expect(posed(rest, box(1.2)).result).toBe('rebuild');
  });
});
