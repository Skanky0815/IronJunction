import { point } from './modular/assembly';
import type { Part } from './modular/assembly';
import { box, tube } from './platform-primitives';
import type { SignalBoxLayout } from './signal-box-layout';

export function signalBoxStairs(d: SignalBoxLayout): Part {
  return {
    id: 'signal-box:stairs',
    parent: 'signal-box',
    origin: point(d.upperWidth / 2 + 0.04, -0.1),
    anchors: {
      landing: point(0.55, -0.6, 3),
      foot: point(0.55, 4.32),
      handrail: point(1.1, -0.6, 3.9),
    },
    shapes: [...stairTreads(), ...stairStructure(), ...landing()],
  };
}

function stairTreads() {
  return Array.from({ length: 18 }, (_, i) =>
    box(
      0.08,
      i * 0.24,
      3 - i / 6 - 0.065,
      1,
      0.26,
      0.065,
      0x7e715b,
      'platformWeatheredWood',
    ),
  );
}

function stairStructure() {
  return [
    ...[0.04, 1.1].flatMap((x) => [
      tube(
        point(x, -0.02, 2.92),
        point(x, 4.32, 0),
        0.075,
        0x65583e,
        'hutTimber',
      ),
      tube(
        point(x, 0, 3.88),
        point(x, 4.32, 0.88),
        0.027,
        0x4b5548,
        'platformIron',
      ),
      ...[0, 3, 6, 9, 12, 15, 18].map((i) =>
        tube(
          point(x, i * 0.24, 3 - i / 6),
          point(x, i * 0.24, 3.88 - i / 6),
          0.025,
          0x4b5548,
          'platformIron',
        ),
      ),
    ]),
    box(-0.1, 4.1, 0, 1.4, 0.65, 0.1, 0xb7ac94, 'platformStone'),
  ];
}

function landing() {
  return [
    box(0, -1.2, 2.92, 1.2, 1.2, 0.08, 0x7e715b, 'platformWeatheredWood'),
    ...[0.1, 1.1].map((x) =>
      tube(
        point(x, -1.08, 0),
        point(x, -1.08, 2.94),
        0.07,
        0x66543e,
        'hutTimber',
      ),
    ),
    ...landingRails(),
  ];
}

function landingRails() {
  return [
    tube(
      point(1.1, -1.1, 3.88),
      point(1.1, 0, 3.88),
      0.027,
      0x4b5548,
      'platformIron',
    ),
    tube(
      point(0, -1.1, 3.88),
      point(1.1, -1.1, 3.88),
      0.027,
      0x4b5548,
      'platformIron',
    ),
    ...[0, 0.55, 1.1].map((x) =>
      tube(
        point(x, -1.1, 3),
        point(x, -1.1, 3.88),
        0.025,
        0x4b5548,
        'platformIron',
      ),
    ),
  ];
}
