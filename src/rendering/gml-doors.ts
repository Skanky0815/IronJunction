import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { flatWagonPart as part, FLAT_RED as red } from './flat-wagon-spec';
export function gmlDoors(shift: number, open: number, doorSide = 0) {
  return [-1, 1].flatMap((side) => [
    part(
      'gml-door:' + side,
      panel(side),
      point(-shift - (!doorSide || doorSide === side ? open : 0) * 2.24),
    ),
    part(
      'gml-door-track:' + side,
      [
        box(-3.4, side * 1.49 - 0.025, 3.22, 4.6, 0.05, 0.055, 0x42463c),
        box(-3.4, side * 1.49 - 0.025, 1.26, 4.6, 0.05, 0.055, 0x42463c),
      ],
      point(-shift),
    ),
  ]);
}
function panel(side: number) {
  const y = side * 1.49;
  return [
    box(-1.11, y - 0.04, 1.3, 2.22, 0.08, 1.92, red, 'wagonWood'),
    ...frames(y, side),
    ...[-1, 1].map((end) =>
      tube(point(end * 1.1, y, 3.2), point(end * 1.4, y, 3.3), 0.023, red),
    ),
    tube(
      point(0.8, y + side * 0.07, 1.8),
      point(0.8, y + side * 0.07, 2.2),
      0.018,
      0x373c32,
    ),
    box(0.68, y + side * 0.08 - 0.015, 1.96, 0.24, 0.03, 0.045, 0x393e35),
  ];
}

function frames(y: number, side: number) {
  return [
    ...[-1.08, 0, 1.08].map((x) =>
      box(
        x - 0.022,
        y + side * 0.055 - 0.018,
        1.3,
        0.044,
        0.036,
        1.92,
        red,
        'coachPaint',
      ),
    ),
    ...[1.32, 3.16].map((z) =>
      box(
        -1.13,
        y + side * 0.055 - 0.018,
        z,
        2.26,
        0.036,
        0.04,
        red,
        'coachPaint',
      ),
    ),
  ];
}
