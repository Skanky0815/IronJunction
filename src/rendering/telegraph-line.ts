import { networkLevel } from '../levels/catalog';
import type { TelegraphRun } from '../levels/scenery';
import type { Network, Point } from '../shared/types';
import { sample } from '../simulation/geometry';
import { point } from './modular/assembly';
import type { Part, Vec3 } from './modular/assembly';
import { box, tube } from './platform-primitives';

export const TELEGRAPH = {
  spacing: 45,
  offset: 9,
  height: 7.5,
  arms: [6.9, 7.35],
  insulators: [-0.65, -0.25, 0.25, 0.65],
  sag: 0.35,
};
const POLE = 0x5b4632;
const PORCELAIN = 0xe8e4d8;
const WIRE = 0x2a2a28;

export type TelegraphPole = Point & { angle: number };

function runPoles(n: Network, run: TelegraphRun): TelegraphPole[] {
  const edge = n.edges[run.edge];
  if (!edge) return [];
  const poles: TelegraphPole[] = [];
  for (
    let d = run.from;
    d <= edge.geometry.length - run.trim;
    d += TELEGRAPH.spacing
  ) {
    const p = sample(edge.geometry, d),
      nx = -Math.sin(p.angle),
      ny = Math.cos(p.angle),
      side = ny > 0 ? -1 : 1;
    poles.push({
      x: p.x + nx * side * TELEGRAPH.offset,
      y: p.y + ny * side * TELEGRAPH.offset,
      angle: p.angle,
    });
  }
  return poles;
}

function continuation(n: Network, run: TelegraphRun, after: TelegraphRun) {
  const length = n.edges[run.edge]?.geometry.length ?? 0,
    last =
      run.from +
      Math.floor((length - run.trim - run.from) / TELEGRAPH.spacing) *
        TELEGRAPH.spacing;
  return { ...after, from: last + TELEGRAPH.spacing - length };
}

export function telegraphLines(n: Network): TelegraphPole[][] {
  const lines = networkLevel(n)?.map.scenery.telegraph ?? [];
  return lines
    .map((runs) => {
      let previous: TelegraphRun | undefined;
      const poles: TelegraphPole[] = [];
      for (const segment of runs) {
        const run: TelegraphRun = previous
          ? continuation(n, previous, segment)
          : segment;
        poles.push(...runPoles(n, run));
        previous = run;
      }
      return poles;
    })
    .filter((line) => line.length > 1);
}
function insulatorPoints(p: TelegraphPole): Vec3[] {
  const ax = -Math.sin(p.angle),
    ay = Math.cos(p.angle);
  return TELEGRAPH.arms.flatMap((z) =>
    TELEGRAPH.insulators.map((o) =>
      point(p.x + ax * o, p.y + ay * o, z + 0.14),
    ),
  );
}

function poleShapes(p: TelegraphPole): Part['shapes'] {
  const ax = -Math.sin(p.angle),
    ay = Math.cos(p.angle),
    arm = (z: number) =>
      tube(
        point(p.x - ax * 0.85, p.y - ay * 0.85, z),
        point(p.x + ax * 0.85, p.y + ay * 0.85, z),
        0.05,
        POLE,
        'platformWood',
      );
  return [
    tube(
      point(p.x, p.y, 0),
      point(p.x, p.y, TELEGRAPH.height),
      0.11,
      POLE,
      'platformWood',
    ),
    ...TELEGRAPH.arms.map(arm),
    ...insulatorPoints(p).map((q) =>
      box(q.x - 0.035, q.y - 0.035, q.z - 0.1, 0.07, 0.07, 0.11, PORCELAIN),
    ),
  ];
}

function wireShapes(a: Vec3, b: Vec3): Part['shapes'] {
  const at = (t: number) =>
    point(
      a.x + (b.x - a.x) * t,
      a.y + (b.y - a.y) * t,
      a.z + (b.z - a.z) * t - TELEGRAPH.sag * 4 * t * (1 - t),
    );
  return [0, 1 / 3, 2 / 3].map((t) => tube(at(t), at(t + 1 / 3), 0.008, WIRE));
}

export function telegraphParts(line: TelegraphPole[]): Part[] {
  return line.map((p, i) => {
    const next = line[i + 1],
      wires = next
        ? insulatorPoints(p).flatMap((q, k) =>
            wireShapes(q, insulatorPoints(next)[k]),
          )
        : [];
    return {
      id: `telegraph:${i}`,
      origin: point(),
      shapes: [...poleShapes(p), ...wires],
    };
  });
}
