import { point as p, type Part } from './modular/assembly';
import { box, tube } from './platform-primitives';
import {
  brakeCabGlass,
  BRAKEMAN_STAND,
  BRAKEMAN_EYE,
  BRAKEMAN_CONTROL,
} from './brake-cab-interior';
import { expressPart } from './express-coach-spec';
import { pane } from './bay-express';

const sides = [-1, 1],
  green = 0x304c40,
  iron = 0x252928,
  wood = 0x7d5032,
  gilt = 0xc9a55e;
export function salonDoor(d: number, s: number): Part {
  const a = d > 0 ? -0.8 : 0,
    y = s * 1.3;
  const shapes = [
    box(a, -0.035, 1.3, 0.8, 0.07, 0.79, green, 'coachPaint'),
    box(a, -0.035, 3.06, 0.8, 0.07, 0.17, green, 'coachPaint'),
    ...[a, a + 0.7].map((x) => box(x, -0.035, 2.09, 0.1, 0.07, 0.97, green)),
    ...pane(a + 0.4, 0.6, s * 0.035, 2.09, 3.06, false, wood),
    tube(
      p(-d * 0.7, s * 0.08, 1.92),
      p(-d * 0.56, s * 0.08, 1.92),
      0.018,
      gilt,
    ),
  ];
  return {
    ...expressPart('entry-door:' + d + ':' + s, shapes, p(d * 4.86, y)),
    drive: 'entry:' + d + ':' + s,
    anchors: { hinge: p(0, 0, 1.3), threshold: p(-d * 0.4, 0, 1.3) },
  };
}
export function sideSteps(x: number, s: number) {
  return [
    ...[0, 1, 2].map((i) =>
      box(
        x - 0.46,
        s * (1.55 - i * 0.155) - 0.135,
        0.55 + i * 0.25,
        0.92,
        0.27,
        0.055,
        iron,
      ),
    ),
    ...sides.flatMap((d) => {
      const a = x + d * 0.416;
      return [
        tube(p(a, s * 1.55, 0.56), p(a, s * 1.09, 1.24), 0.03, iron),
        tube(p(a, s * 1.41, 1.23), p(a, s * 1.41, 2.12), 0.022, iron),
        tube(p(a, s * 1.41, 2.12), p(a, s * 1.28, 2.12), 0.022, iron),
      ];
    }),
  ];
}
export function platformWall(x: number) {
  return [
    box(x, -1.23, 1.3, 0.08, 1.4, 1.99, green, 'coachPaint'),
    box(x, 0.98, 1.3, 0.08, 0.25, 1.99, green),
    box(x, 0.17, 3.2, 0.08, 0.81, 0.09, green),
  ];
}
function platformDoor(left: number): Part {
  const x = 0;
  const shapes = [
    box(x, -0.81, 1.3, 0.07, 0.81, 0.78, wood),
    box(x, -0.81, 3, 0.07, 0.81, 0.2, wood),
    ...[-0.81, -0.08].map((y) => box(x, y, 2.08, 0.07, 0.08, 0.92, wood)),
    ...brakeCabGlass(p(x, -0.73, 2.08), 0.65, 0.92, 'x'),
    tube(p(x - 0.05, -0.73, 1.93), p(x - 0.05, -0.6, 1.93), 0.018, gilt),
  ];
  return {
    ...expressPart('entry-door:-1:1', shapes, p(left, 0.98)),
    drive: 'entry:-1:1',
    anchors: { hinge: p(0, 0, 1.3), threshold: p(0, -0.405, 1.3) },
  };
}
function cage(x: number) {
  return [
    box(x, -1.22, 2.42, 0.84, 1.15, 0.08, iron),
    box(x - 0.06, -1.29, 4.05, 0.96, 1.29, 0.085, iron),
    ...[x, x + 0.78].flatMap((a) => [
      box(a, -1.22, 2.5, 0.06, 1.15, 0.98, green, 'coachPaint'),
      ...brakeCabGlass(p(a + 0.03, -1.16, 3.48), 1.03, 0.54, 'x'),
      box(a, -1.22, 4.02, 0.06, 1.15, 0.03, green),
      ...[-1.22, -0.13].map((y) => box(a, y, 1.3, 0.06, 0.06, 2.75, green)),
    ]),
    ...[-1.22, -0.13].flatMap((y) => [
      box(x + 0.06, y, 2.5, 0.72, 0.06, 0.98, green, 'coachPaint'),
      ...brakeCabGlass(p(x + 0.06, y + 0.03, 3.48), 0.72, 0.54, 'y'),
      box(x + 0.06, y, 4.02, 0.72, 0.06, 0.03, green),
    ]),
  ];
}
function platformRail(x: number) {
  return [
    ...[0.04, 1.25].map((y) => tube(p(x, y, 1.3), p(x, y, 2.29), 0.028, iron)),
    ...[1.68, 2.25].map((z) => tube(p(x, 0.04, z), p(x, 1.25, z), 0.023, iron)),
    ...[0.34, 0.66, 0.98].map((y) =>
      tube(p(x, y, 1.3), p(x, y, 2.25), 0.014, iron),
    ),
    ...[0.15, 0.69].map((a) =>
      tube(p(x + a, -1.36, 1.27), p(x + a, -1.36, 3.61), 0.021, iron),
    ),
    ...[0, 1, 2, 3].map((i) =>
      box(x + 0.15, -1.41, 1.55 + i * 0.29, 0.54, 0.11, 0.03, iron),
    ),
    ...[0.15, 0.69].map((a) =>
      tube(p(x + a, -1.36, 3.61), p(x + a, -1.19, 3.61), 0.02, iron),
    ),
  ];
}
export function lookout(left: number) {
  const x = left - 0.84;
  return [
    platformDoor(left),
    expressPart('lookout', [...cage(x), ...platformRail(x)]),
    {
      ...expressPart(
        'brake-interior',
        [
          box(-0.22, -0.25, 0.49, 0.35, 0.5, 0.055, wood),
          box(-0.19, -0.06, 0, 0.1, 0.12, 0.49, iron),
          tube(p(0.27, 0, 0), p(0.27, 0, 0.92), 0.027, iron),
          tube(p(0.27, -0.19, 0.92), p(0.27, 0.19, 0.92), 0.025, iron),
        ],
        p(x + 0.38, -0.65, 2.5),
      ),
      anchors: {
        [BRAKEMAN_STAND]: p(),
        [BRAKEMAN_CONTROL]: p(0.27, 0, 0.92),
        [BRAKEMAN_EYE]: p(0.07, 0, 1.34),
        'brakeman:seat': p(0, 0, 0.545),
      },
    },
  ];
}
