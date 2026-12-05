import { point } from './modular/assembly';
import type { Part } from './modular/assembly';
import { box, surface } from './platform-primitives';

export function workerFence(
  id: string,
  parent: string,
  x: number,
  y: number,
  length: number,
  yaw = 0,
): Part {
  return {
    id,
    parent,
    origin: point(x, y),
    yaw,
    anchors: { start: point(), end: point(length), ground: point(length / 2) },
    shapes: fenceShapes(length),
  };
}
function fenceShapes(length: number) {
  const count = Math.ceil(length / 0.18),
    step = length / count;
  return [
    ...[0.28, 0.72].map((z) =>
      box(0, -0.035, z, length, 0.07, 0.07, 0x7f7460, 'platformWeatheredWood'),
    ),
    ...Array.from({ length: count }, (_, i) =>
      fencePicket(i * step + step / 2),
    ).flat(),
    ...fencePosts(length),
  ];
}
function fencePosts(length: number) {
  const count = Math.ceil(length / 1.8);
  return Array.from({ length: count + 1 }, (_, i) =>
    box(
      (i * length) / count - 0.045,
      -0.055,
      0,
      0.09,
      0.11,
      1.13,
      0x756953,
      'platformWeatheredWood',
    ),
  );
}
function fencePicket(x: number) {
  return [
    box(
      x - 0.055,
      0.03,
      0.12,
      0.11,
      0.025,
      0.83,
      0x998874,
      'platformWeatheredWood',
    ),
    surface(
      [
        point(x - 0.055, 0.057, 0.95),
        point(x + 0.055, 0.057, 0.95),
        point(x, 0.057, 1.03),
      ],
      0x998874,
      'platformWeatheredWood',
    ),
  ];
}
export function workerGate(id = 'gate', parent = 'garden'): Part {
  return {
    id,
    parent,
    origin: point(-0.49),
    anchors: { entrance: point(0.49, 0.2) },
    shapes: [
      ...[0, 0.98].map((x) =>
        box(
          x - 0.055,
          -0.06,
          0,
          0.11,
          0.12,
          1.18,
          0x756953,
          'platformWeatheredWood',
        ),
      ),
      ...Array.from({ length: 6 }, (_, i) =>
        fencePicket(0.09 + i * 0.16),
      ).flat(),
      ...[0.3, 0.75].map((z) =>
        box(0.01, -0.01, z, 0.96, 0.045, 0.065, 0x83745e, 'platformWood'),
      ),
      box(0.76, 0.065, 0.76, 0.11, 0.025, 0.03, 0x42463c),
    ],
  };
}
