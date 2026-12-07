import { boardBundle, finishedBoards } from './sawmill-timber-stacks';
import { point } from './modular/assembly';
import type { Part } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';

const part = (
  id: string,
  shapes: Part['shapes'],
  origin = point(),
  yaw = 0,
): Part => ({
  id: `sawmill:storage:${id}`,
  parent: 'sawmill',
  origin,
  yaw,
  shapes,
});
export function sawmillYard(): Part[] {
  return [
    part('shed', shed()),
    part('boards', boards(), point(13, -2)),
    part('logs', logs(), point(12, 4)),
    part('offcuts', offcuts(), point(7, 4.5)),
    part('finished-long', boardBundle(5.5, 1.4, 5), point(-13, 5.6)),
    part(
      'finished-cross',
      boardBundle(3.2, 1.3, 4),
      point(-5, 5.4),
      Math.PI / 2,
    ),
    part(
      'boards-short',
      finishedBoards(2.4, 1.1, 6),
      point(8.7, -2.1),
      Math.PI / 2,
    ),
    part('logs-cross', crossLogs(), point(17.2, 3.8), Math.PI / 2),
  ];
}
function shed() {
  return [
    ...[8, 13, 18].flatMap((x) =>
      [-4.7, 0.5].map((y) =>
        box(x - 0.09, y - 0.09, 0, 0.18, 0.18, 3.5, 0x716047, 'hutTimber'),
      ),
    ),
    ...[-4.7, 0.5].map((y) =>
      box(7.7, y - 0.1, 3.3, 10.6, 0.2, 0.22, 0x64533d, 'hutTimber'),
    ),
    ...[8, 13, 18].map((x) =>
      tube(
        point(x, -4.7, 3.3),
        point(x, 0.5, 3.3),
        0.07,
        0x716047,
        'hutTimber',
      ),
    ),
    shedRoof(),
  ];
}
function boards() {
  return Array.from({ length: 7 }, (_, row) => [
    ...[-2.5, 0, 2.5].map((x) =>
      box(
        x - 0.1,
        -1.1,
        0.15 + row * 0.24,
        0.2,
        2.2,
        0.08,
        0x76634a,
        'hutTimber',
      ),
    ),
    ...Array.from({ length: 7 }, (_, i) =>
      box(
        -3,
        -1.1 + i * 0.32,
        0.23 + row * 0.24,
        6,
        0.29,
        0.16,
        0xb69c6b,
        'platformWood',
      ),
    ),
  ]).flat();
}
export function logs(rows = 3) {
  return Array.from({ length: rows }, (_, row) => row)
    .flatMap((row) =>
      Array.from({ length: rows + 1 - row }, (_, i) =>
        log((i - (rows - row) / 2) * 0.63, 0.36 + row * 0.55),
      ),
    )
    .flat();
}
function log(y: number, z: number) {
  return [
    tube(point(-3.1, y, z), point(3.1, y, z), 0.29, 0x67543a, 'hutTimber'),
    ...[-1, 1].map((side) =>
      tube(
        point(side * 3.105, y, z),
        point(side * 3.12, y, z),
        0.255,
        0xc0a575,
        'platformWood',
      ),
    ),
  ];
}
function offcuts() {
  return Array.from({ length: 8 }, (_, i) =>
    box(
      -0.7 + (i % 3) * 0.43,
      -0.5 + Math.floor(i / 3) * 0.35,
      0.12 + (i % 2) * 0.12,
      0.38,
      1.5,
      0.13,
      0xa58b5e,
      'platformWood',
    ),
  );
}

function shedRoof() {
  return surface(
    [
      point(7.5, -5.1, 3.65),
      point(18.5, -5.1, 3.65),
      point(18.5, 0.9, 3.35),
      point(7.5, 0.9, 3.35),
    ],
    0x686256,
    'sawmillRoof',
  );
}

function crossLogs() {
  return [0, 1]
    .flatMap((row) =>
      Array.from({ length: 3 - row }, (_, i) =>
        log((i - (2 - row) / 2) * 0.63, 0.36 + row * 0.55).map((shape) => ({
          ...shape,
          from: { ...shape.from, x: shape.from.x * 0.65 },
          to: { ...shape.to, x: shape.to.x * 0.65 },
        })),
      ),
    )
    .flat();
}
