import { approachPoles, clearSpans } from './telegraph-approach';
import { networkLevel } from '../levels/catalog';
import type { TelegraphRun } from '../levels/scenery';
import type { Network, Point } from '../shared/types';
import { sample } from '../simulation/geometry';
import { groundLevel } from '../simulation/track-height';
import { interlockingBuildingPlacement } from './interlocking-building-placement';
import { signalBoxLayout } from './signal-box-layout';
import { roofRack, rackPins, insulators } from './telegraph-rack';
import { point, transform } from './modular/assembly';
import type { Part, Vec3 } from './modular/assembly';
import { box, tube } from './platform-primitives';

export const TELEGRAPH = {
  spacing: 45,
  offset: 9,
  height: 7.5,
  arms: [6.9, 7.35],
  insulators,
  sag: 0.35,
};
const POLE = 0x5b4632;
const PORCELAIN = 0xe8e4d8;
const WIRE = 0x2a2a28;

export type TelegraphPole = Point & {
  angle: number;
  base?: number;
  rack?: Part;
};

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

function connect(
  n: Network,
  poles: TelegraphPole[],
  link: TelegraphRun['connection'],
) {
  if (!link || !poles.length) return poles;
  const box = n.interlockings.find((b) => b.id === link.box);
  if (!box) return poles;
  const site = interlockingBuildingPlacement(n, box);
  if (site.kind !== 'signal-box' || site.variant === 'bridge') return poles;
  const rack = roofRack(signalBoxLayout(site.variant), link.side);
  const base = point(site.x, site.y, groundLevel(n, site));
  rack.origin = transform(rack.origin, base, site.angle);
  rack.yaw = (rack.yaw ?? 0) + site.angle;
  const approach: TelegraphPole[] = link.poles.map(([x, y]) => ({
    x,
    y,
    angle: poles[0].angle,
  }));
  const line = approachPoles(
    n,
    rack.origin,
    [...approach, ...poles],
    TELEGRAPH.spacing,
  );
  if (!line) return [...approach, ...poles];
  line[0].rack = rack;
  return line;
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
      return connect(n, poles, runs[0]?.connection);
    })
    .flatMap((line) => clearSpans(n, line, TELEGRAPH.spacing))
    .filter((line) => line.length > 1)
    .map((line) => line.map((p) => ({ ...p, base: groundLevel(n, p) })));
}
function insulatorPoints(p: TelegraphPole): Vec3[] {
  const ax = -Math.sin(p.angle),
    ay = Math.cos(p.angle);
  return TELEGRAPH.arms.flatMap((z) =>
    TELEGRAPH.insulators.map((o) =>
      point(p.x + ax * o, p.y + ay * o, (p.base ?? 0) + z + 0.14),
    ),
  );
}

function poleShapes(p: TelegraphPole): Part['shapes'] {
  const ax = -Math.sin(p.angle),
    ay = Math.cos(p.angle),
    arm = (z: number) =>
      tube(
        point(p.x - ax * 0.85, p.y - ay * 0.85, (p.base ?? 0) + z),
        point(p.x + ax * 0.85, p.y + ay * 0.85, (p.base ?? 0) + z),
        0.05,
        POLE,
        'platformWood',
      );
  return [
    tube(
      point(p.x, p.y, p.base ?? 0),
      point(p.x, p.y, (p.base ?? 0) + TELEGRAPH.height),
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
  const parts: Part[] = line.map((p, i) => {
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
  const pole = line[0],
    rack = pole?.rack;
  if (rack) {
    const from = insulatorPoints(pole);
    const wires = rackPins.flatMap((pin, i) =>
      wireShapes(from[i], transform(pin, rack.origin, rack.yaw ?? 0)),
    );
    parts.push(rack, { id: 'telegraph:drop', origin: point(), shapes: wires });
  }
  return parts;
}
