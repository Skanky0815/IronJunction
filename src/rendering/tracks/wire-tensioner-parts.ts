import { point } from '../modular/assembly';
import type { Part } from '../modular/assembly';
import { box, tube } from '../platform-primitives';
import { tensionerRollers } from './wire-tensioner-model';

export function tensionerParts(progress: number, strand = 0): Part[] {
  return [
    { id: 'tensioner-foundation', origin: point(), shapes: foundation() },
    { id: 'tensioner-frame', origin: point(), shapes: frame() },
    ...strandParts(strand, progress),
    { id: 'tensioner-clamp', origin: point(), shapes: clamp() },
  ];
}

function foundation(): Part['shapes'] {
  return [
    box(-0.22, 0.23, -0.02, 0.44, 0.24, 0.1, 0x747d76),
    box(-0.22, 0.72, -0.02, 0.44, 0.24, 0.1, 0x747d76),
  ];
}

function frame(): Part['shapes'] {
  return [
    ...[-1, 1].flatMap((s) => [
      box(s * 0.14 - 0.035, 0.3, 0.085, 0.07, 0.1, 1.43, 0x6e7774),
      tube(
        point(s * 0.14, 0.84, 0.08),
        point(s * 0.14, 0.35, 1.48),
        0.024,
        0x818a85,
      ),
    ]),
    tube(point(-0.23, 0.35, 1.5), point(0.23, 0.35, 1.5), 0.035, 0xa3aaa4),
    tube(point(-0.18, 0.35, 0.45), point(0.18, 0.35, 0.45), 0.022, 0x727d77),
    box(-0.12, 0.285, 0.97, 0.24, 0.025, 0.12, 0x929b93),
  ];
}

function strandParts(index: number, progress: number): Part[] {
  const rollers = tensionerRollers(index),
    x = rollers[0].x;
  return [
    { id: `tensioner-lever:${index}`, origin: point(), shapes: lever(x) },
    ...rollers.map((p, i) => ({
      id: `tensioner-wheel:${index}:${i}`,
      origin: p,
      shapes: [
        ...roller(((index ? -1 : 1) * progress * 0.5) / 0.15),
        ...rollerFork(i),
      ],
    })),
    {
      id: `tensioner-weight:${index}`,
      origin: point(x, 1.35, 2.083),
      shapes: weight(),
    },
  ];
}

function lever(x: number): Part['shapes'] {
  return [
    ...[-1, 1].map((s) =>
      tube(
        point(x + s * 0.032, -0.43, 1.045),
        point(x + s * 0.032, 1.51, 2.177),
        0.022,
        0x89928a,
      ),
    ),
    tube(point(x, -0.45, 0.6), point(x, 0.02, 1.62), 0.012, 0x9ca49a),
    ...[0.05].map((y) =>
      box(x - 0.035, y - 0.04, 0.08, 0.07, 0.08, 0.12, 0x64716a),
    ),
  ];
}

function roller(angle: number): Part['shapes'] {
  return [
    tube(point(-0.019), point(0.019), 0.15, 0x6d7871),
    tube(point(-0.022), point(0.022), 0.12, 0x424f49),
    ...[0, Math.PI / 3, (2 * Math.PI) / 3].map((a) =>
      tube(
        point(
          0.024,
          -Math.cos(a + angle) * 0.115,
          -Math.sin(a + angle) * 0.115,
        ),
        point(0.024, Math.cos(a + angle) * 0.115, Math.sin(a + angle) * 0.115),
        0.009,
        0x9ca79b,
      ),
    ),
    tube(point(-0.032), point(0.032), 0.026, 0xaab0a1),
  ];
}

function weight(): Part['shapes'] {
  return [
    box(-0.1, -0.23, -0.27, 0.2, 0.46, 0.54, 0x242a28),
    box(-0.105, -0.234, -0.025, 0.21, 0.468, 0.05, 0x858f86),
    box(-0.102, -0.225, 0.235, 0.204, 0.45, 0.012, 0x353c36),
  ];
}

function clamp(): Part['shapes'] {
  return [
    tube(point(0, -0.2, 0.7), point(0, 0.08, 1.78), 0.013, 0x8c978c),
    box(-0.13, -0.025, 1.27, 0.26, 0.09, 0.14, 0x59645f),
    ...Array.from({ length: 13 }, (_, i) =>
      box(
        -0.018,
        -0.19 + i * 0.015,
        0.82 + i * 0.058,
        0.036,
        0.036,
        0.015,
        0xa6ad9e,
      ),
    ),
  ];
}

function rollerFork(index: number): Part['shapes'] {
  const end = index === 0 ? point(0, -0.18, -0.105) : point(0, 0.24, 0.015);
  return [-1, 1].flatMap((side) => [
    tube(
      point(side * 0.045, 0, 0),
      point(side * 0.045, end.y, end.z),
      0.025,
      0x919b92,
    ),
    tube(point(side * 0.06, 0, 0), point(side * 0.065, 0, 0), 0.023, 0xb5bbae),
  ]);
}
