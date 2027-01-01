import { limeHouse } from './lime-house';
import { mineralFeed } from './mineral-feed';
import { mineralStream } from './quarry-flow';
import { reachingPose } from './gang-poses';
import { rockOf } from './bulk-surface';
import { point as p, type PlacedPart } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { placedPersonnel } from './personnel-model';

const wood = 0x735239,
  iron = 0x414742;
const sides = [-1, 1];
function tower(lift: number) {
  return sides.flatMap((s) => [
    ...[2.26, 3.98].flatMap((y) => [
      box(
        s * 0.81 - 0.09,
        y - 0.09,
        0,
        0.18,
        0.18,
        4.76 + lift,
        wood,
        'timber',
      ),
      box(s * 0.81 - 0.18, y - 0.18, 0, 0.36, 0.36, 0.22, 0x939187, 'stone'),
    ]),
    ...[1.2, 3.35, 4.4 + lift].map((z) =>
      box(s * 0.81 - 0.08, 2.25, z, 0.16, 1.78, 0.13, wood, 'timber'),
    ),
    ...braces(s * 0.81),
    ...binWalls(s, lift),
  ]);
}
function braces(x: number) {
  return [
    tube(p(x, 2.26, 0.24), p(x, 3.98, 3.38), 0.072, wood, 'timber'),
    tube(p(x, 3.98, 0.24), p(x, 2.26, 3.38), 0.072, wood, 'timber'),
  ];
}
function binWalls(s: number, lift: number) {
  return [
    box(
      -1.04,
      3.12 + s * 0.98 - 0.06,
      4.68 + lift,
      2.08,
      0.12,
      0.87,
      wood,
      'timber',
    ),
    box(s * 0.98 - 0.06, 2.2, 4.68 + lift, 0.12, 1.84, 0.87, wood, 'timber'),
    ...[4.73 + lift, 5.42 + lift].map((z) =>
      box(-1.07, 3.12 + s * 1.04 - 0.02, z, 2.14, 0.04, 0.074, iron),
    ),
  ];
}

function hopper(kind: Parameters<typeof bulkTransfer>[0]) {
  const corners = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ];
  const rim = corners.map(([x, y]) => p(x, 3.12 + y, 4.7));
  const base = corners.map(([x, y]) => p(0.22 * x, 2.55 + 0.22 * y, 4.04));
  return [
    ...rim.map((a, i) =>
      surface([a, rim[(i + 1) % 4], base[(i + 1) % 4], base[i]], iron, 'iron'),
    ),
    box(
      -0.92,
      2.2,
      4.69,
      1.84,
      1.84,
      0.53,
      rockOf(kind).color,
      rockOf(kind).material,
    ),
    tube(p(0, 2.55, 4.09), p(0, 1.01, 3.33), 0.207, iron),
    tube(p(0, 1.01, 3.4), p(0, 1.01, 3.05), 0.19, iron),
    tube(p(0, 1.01, 3.14), p(0, 1.01, 3.06), 0.215, 0x736d5b),
  ];
}

function stream(lift: number, time: number, bottom: number, color: number) {
  const drop = 3.06 + lift - bottom;
  return [
    tube(p(0, 1.01, 3.06 + lift), p(0, 1.01, bottom), 0.09, color),
    ...Array.from({ length: 14 }, (_, i) => {
      const f = (time * 1.8 + i / 14) % 1;
      const x = Math.sin(13 * i) * (0.09 + f * 0.08);
      const y = 1.01 + Math.cos(13 * i) * 0.08;
      const z = 3.06 + lift - f * f * drop;
      return tube(p(x, y, z), p(x, y, z - 0.065), 0.042, color);
    }),
  ];
}

export function bulkTransfer(
  kind: 'clay' | 'pulp' | 'quicklime' | 'limestone' | 'gravel',
  time: number,
  rail: number,
  fill: number,
  active: boolean,
): PlacedPart[] {
  const lift = kind === 'quicklime' ? 2.12 : 0;
  const bottom = rail + 1.29 + fill * 0.73;
  const parts = [
    part('hopper', tower(lift)),
    part('outlet', hopper(kind), lift),
  ];
  if (kind === 'gravel' || kind === 'limestone')
    parts.push(...mineralFeed(kind, time, active));
  if (kind === 'quicklime') parts.push(...limeHouse(time, active));
  if (active) parts.push(...fall(kind, lift, time, bottom));
  return [
    ...parts,
    ...operator(lift, active ? Math.min(1, time / 1.2, (1 - fill) * 16) : 0),
  ];
}

function part(id: string, shapes: PlacedPart['shapes'], lift = 0): PlacedPart {
  return { id, shapes, position: p(0, 0, lift), origin: p(), angle: 0 };
}

function operator(lift: number, open: number) {
  const pose = reachingPose();
  const angle = open * 0.78;
  const x = -1.05 - 0.39 * Math.sin(angle),
    z = 0.88 + 0.39 * Math.cos(angle);
  pose.hands = [p(x + 1.68, -0.13, z), p(x + 1.68, 0.13, z)];
  const linkage = [
    box(-1.08, 2.18, 0.79, 0.26, 0.26, 0.16, iron, 'iron'),
    tube(p(-1.05, 2.31, 0.88), p(x, 2.31, z), 0.032, iron),
    tube(p(x, 2.13, z), p(x, 2.49, z), 0.034, wood),
    tube(p(-0.96, 2.31, 0.9), p(-0.96, 2.31, 4.1 + lift), 0.022, iron),
    tube(p(-0.96, 2.31, 4.1 + lift), p(0, 2.55, 4.1 + lift), 0.022, iron),
  ];
  return [
    part('lever', linkage),
    ...placedPersonnel('brakeman', p(-1.68, 2.31), 0, pose),
  ];
}

function fall(
  kind: Parameters<typeof bulkTransfer>[0],
  lift: number,
  time: number,
  bottom: number,
) {
  if (kind === 'clay' || kind === 'pulp')
    return [part('stream', stream(lift, time, bottom, rockOf(kind).color))];
  return mineralStream(
    kind,
    p(0, 1.01, 3.06 + lift),
    p(0, kind === 'quicklime' ? 1.01 : 0.84, bottom),
    time,
    0.54,
  );
}
