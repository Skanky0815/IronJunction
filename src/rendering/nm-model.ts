import { point, placeAssembly, type Part, type Vec3 } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { fishBasket } from './fish-basket';
import { endFittings } from './goods-wagon-frame';
import { wagonRunningGear } from './goods-wagon-running-gear';
import { WAGON_END_STEP, wagonStepAnchor } from './goods-wagon-steps';
import { g10BrakeCab } from './g10-brake-cab';
import { nmBody, whiteCab } from './nm-body';

export const NM = {
  model: 'Nm · Kühlwagen',
  length: 8.8,
  axleBase: 4.5,
  board: 1.41,
};
const frame = NM.length / 2 - 0.65;
const sides = [-1, 1];
const iron = 0x39403c;
const lamp = (end: number, side: number) =>
  point(end < 0 ? -3.58 : 2.85, side * 1.5, 3.42);

function endPoints(end: number): [string, Vec3][] {
  const x = end * frame;
  return [
    ['coupling:' + end, point(x + end * 0.45, 0, 1.04)],
    ['couplingTrigger:' + end, point((end * NM.length) / 2, 0, 1.04)],
    ['tail:round:' + end, point(x + end * 0.53, -end * 0.875, 1.1)],
    ['shunter:' + end, wagonStepAnchor(end, x)],
    ...sides.flatMap((side): [string, Vec3][] => [
      [
        `buffer:${end}:${side}`,
        point((end * NM.length) / 2, side * 0.875, 1.04),
      ],
      [`tail:${end}:${side}`, lamp(end, side)],
    ]),
  ];
}

export function nmAnchors(): Record<string, Vec3> {
  return Object.fromEntries([
    ...sides.flatMap(endPoints),
    ['ice-box', point(-3.29, 0, 1.3)],
    ['cargo', point(0, 0, 1.3)],
    ...sides.flatMap((s) =>
      sides.map((d) => [`hinge:${s}:${d}`, point(d * 0.724, s * 1.47, 1.315)]),
    ),
    ...sides.flatMap((end, i) => {
      const x = (end * NM.axleBase) / 2;
      return [
        ['axle:' + i, point(x, 0, 0.5)],
        ...sides.map((side) => [`wheel:${i}:${side}`, point(x, side * 0.75)]),
      ];
    }),
  ]);
}

function board(side: number) {
  const y = side * NM.board,
    { z, thickness } = WAGON_END_STEP;
  return [
    box(-frame, y - 0.14, z, frame * 2, 0.28, thickness, 0x665c49, 'timber'),
    ...[-3.54, -1.28, 0, 1.28, 3.54].map((x) =>
      tube(point(x, side * 1.19, 1.1), point(x, y, z), 0.032, iron),
    ),
    ...sides.flatMap((end) => {
      const p = lamp(end, side);
      return [
        box(p.x - 0.045, p.y - 0.14, 3.08, 0.09, 0.28, 0.07, iron),
        tube(point(p.x, p.y, 3.12), p, 0.032, iron),
      ];
    }),
  ];
}

function chassis(): Part[] {
  return [
    {
      id: 'nm:frame',
      parent: 'nm',
      origin: point(),
      shapes: [
        ...sides.map((s) =>
          box(-frame, s * 1.16 - 0.07, 0.94, frame * 2, 0.14, 0.26, iron),
        ),
        ...[-2.25, 0, 2.25].map((x) =>
          box(x - 0.05, -1.2, 0.99, 0.1, 2.4, 0.18, iron),
        ),
        tube(point(-2.7, 0, 0.72), point(3.47, 0, 0.72), 0.032, iron),
        tube(point(-0.54, 0.39, 0.83), point(0.54, 0.39, 0.83), 0.16, iron),
      ],
    },
    ...sides.flatMap(frameEndParts),
  ];
}

function frameEndParts(end: number): Part[] {
  return [
    {
      id: 'nm:end:' + end,
      parent: 'nm',
      origin: point(end * frame),
      shapes: endFittings(
        end,
        false,
        true,
        end > 0 ? { x: -0.08, y: 1.35 } : { x: -0.08, y: 1.33 },
      ),
    },
    {
      id: 'nm:board:' + end,
      parent: 'nm',
      origin: point(),
      shapes: board(end),
    },
  ];
}

function adopt(parts: Part[], shift = 0) {
  return parts.map((p) => ({
    ...p,
    id: p.id.replace('g10:', 'nm:'),
    parent: 'nm',
    origin: point(p.origin.x + shift, p.origin.y, p.origin.z),
  }));
}

function baskets() {
  return [-0.96, -0.32, 0.32, 0.96].flatMap((y, row) =>
    sides.map((side) =>
      fishBasket(`nm:basket:${row}:${side}`, point(side * 0.375, y, 1.3), 'nm'),
    ),
  );
}

export function placedNm(
  yaw = 0,
  cutaway = false,
  loaded = false,
  openSide = 0,
) {
  const parts: Part[] = [
    { id: 'nm', origin: point(), yaw, shapes: [], anchors: nmAnchors() },
    ...chassis(),
    ...adopt(wagonRunningGear(NM.axleBase, true)),
    ...nmBody(cutaway, openSide),
    ...(loaded ? baskets() : []),
    ...adopt(g10BrakeCab().map(whiteCab), frame - 4.3),
  ];
  return placeAssembly({ id: 'nm', parts }, {});
}
