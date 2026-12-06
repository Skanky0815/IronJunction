import { brakeCabGlass } from './brake-cab-interior';
import { pwSidePlanks, pwEndPlanks } from './pw-wall-planks';
import { box, tube } from './platform-primitives';
import { point } from './modular/assembly';
import type { Part } from './modular/assembly';
import { PW, pwPart } from './pw-spec';

export type PwOpening = {
  x: number;
  width: number;
  bottom: number;
  top: number;
};
export const PW_WINDOWS: PwOpening[] = [
  { x: -2.25, width: 0.52, bottom: 2.75, top: 3.17 },
  { x: 2.15, width: 0.86, bottom: 2.42, top: 2.98 },
];
export const PW_ENTRY = { x: -3.32, width: 0.72, bottom: 1.3, top: 3.21 };
export const PW_SLIDE = { x: -0.8, width: 1.75, bottom: 1.3, top: 3.14 };
const openings = [PW_ENTRY, ...PW_WINDOWS, PW_SLIDE].sort((a, b) => a.x - b.x);
export function pwBody() {
  return [
    pwPart('floor', [
      box(
        -PW.end,
        -1.35,
        1.23,
        PW.end * 2,
        2.7,
        0.07,
        0x786952,
        'platformWood',
      ),
    ]),
    ...[-1, 1].flatMap((side) => [
      pwPart('wall:' + side, wall(side)),
      pwPart('wall-posts:' + side, fittings(side)),
      ...PW_WINDOWS.map((w, i) =>
        pwPart('window:' + side + ':' + i, windowShapes(w, side)),
      ),
    ]),
    ...[-1, 1].map((end) => pwPart('end-wall:' + end, endWall(end))),
  ];
}
function wall(side: number) {
  const cuts = [
    -PW.end,
    ...openings.flatMap((w) => [w.x, w.x + w.width]),
    PW.end,
  ];
  return cuts
    .slice(0, -1)
    .flatMap((x, i) => {
      const end = cuts[i + 1],
        mid = (x + end) / 2;
      const w = openings.find((w) => mid > w.x && mid < w.x + w.width);
      return w
        ? [
            ...planks(x, end, side, 1.3, w.bottom),
            ...planks(x, end, side, w.top, 3.25),
          ]
        : planks(x, end, side, 1.3, 3.25);
    })
    .concat(planks(-PW.end, PW.cabEnd, side, 3.25, PW.cabEaves));
}
export function planks(
  x: number,
  end: number,
  side: number,
  bottom: number,
  top: number,
) {
  return pwSidePlanks(x, end, side, bottom, top);
}

export function windowShapes(w: PwOpening, side: number): Part['shapes'] {
  const y = side * 1.35,
    z = w.bottom,
    h = w.top - z;
  return [
    ...brakeCabGlass(point(w.x, y - side * 0.025, z), w.width, h, 'y'),
    ...[w.x - 0.04, w.x + w.width].map((x) =>
      box(x, y + side * 0.052 - 0.025, z - 0.04, 0.04, 0.05, h + 0.08, PW.trim),
    ),
    ...[z - 0.04, w.top].map((at) =>
      box(
        w.x - 0.04,
        y + side * 0.052 - 0.025,
        at,
        w.width + 0.08,
        0.05,
        0.04,
        PW.trim,
      ),
    ),
    windowSill(w, side),
  ];
}
function fittings(side: number) {
  return [-3.52, -2.5, -1.62, -0.87, 1.02, 1.92, 3.52]
    .flatMap((x) => {
      const top = x < PW.cabEnd ? PW.cabEaves : PW.eaves;
      return [
        box(x - 0.035, side * 1.4 - 0.025, 1.3, 0.07, 0.05, top - 1.3, PW.trim),
        ...[1.4, 1.9, 2.4, 3.1].map((z) =>
          tube(
            point(x, side * 1.44, z),
            point(x, side * 1.455, z),
            0.018,
            0x59483b,
          ),
        ),
      ];
    })
    .concat([
      box(-PW.end, side * 1.4 - 0.025, 1.29, PW.end * 2, 0.05, 0.09, PW.trim),
    ]);
}
function endWall(end: number) {
  return pwEndPlanks(end, end < 0 ? PW.cabEaves : PW.eaves);
}

function windowSill(w: PwOpening, side: number) {
  return box(
    w.x - 0.06,
    side * 1.35 + side * 0.065 - 0.035,
    w.bottom - 0.07,
    w.width + 0.12,
    0.07,
    0.035,
    0x9b7758,
  );
}
