import { bayCovered } from '../shared/bay-covered';
import { placedBayCovered, bayCoveredAnchors } from './bay-covered';
import { coldFreight } from './cold-freight';
import type { Vehicle } from '../shared/types';
import { barrelCount } from './beer-barrel';
import { beerCabMotion, beerStill } from './beer-wagon-motion';
import { cabStairStand } from '../shared/wagon-stairs';
import { ESS, isEsslingen } from '../shared/esslingen';
import { esslingenParts, esslingenSteps } from './esslingen';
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
    [
      'shunter:' + end,
      end > 0 ? cabStairStand(1, frame) : wagonStepAnchor(end, x),
    ],
    ...sides.flatMap((side): [string, Vec3][] => [
      [
        `buffer:${end}:${side}`,
        point((end * NM.length) / 2, side * 0.875, 1.04),
      ],
      [`tail:${end}:${side}`, lamp(end, side)],
    ]),
  ];
}

export function nmAnchors(esslingen = false): Record<string, Vec3> {
  return Object.fromEntries([
    ...sides.flatMap(endPoints),
    ['ice-box', point(-3.29, 0, 1.3)],
    ['cargo', point(0, 0, 1.3)],
    ...sides.map((s) => ['load:' + s, point(s < 0 ? -2.85 : 2.27, 0, 1.3)]),
    ...sides.flatMap((s) =>
      sides.map((d) => [`hinge:${s}:${d}`, point(d * 0.724, s * 1.47, 1.315)]),
    ),
    ...sides.flatMap((end, i) => {
      const x = (end * (esslingen ? ESS.axleBase : NM.axleBase)) / 2;
      return [
        ['axle:' + i, point(x, 0, 0.5)],
        ...sides.map((side) => [`wheel:${i}:${side}`, point(x, side * 0.75)]),
      ];
    }),
  ]);
}

function runningBoard(side: number) {
  const y = side * NM.board,
    { z, thickness } = WAGON_END_STEP;
  return [
    box(-frame, y - 0.14, z, frame * 2, 0.28, thickness, 0x665c49, 'timber'),
    ...[-3.54, -1.28, 0, 1.28, 3.54].map((x) =>
      tube(point(x, side * 1.19, 1.1), point(x, y, z), 0.032, iron),
    ),
  ];
}
function board(side: number, esslingen: boolean) {
  return [
    ...(esslingen ? esslingenSteps(side) : runningBoard(side)),
    ...sides.flatMap((end) => {
      const p = lamp(end, side);
      return [
        box(p.x - 0.045, p.y - 0.14, 3.08, 0.09, 0.28, 0.07, iron),
        tube(point(p.x, p.y, 3.12), p, 0.032, iron),
      ];
    }),
  ];
}

function chassis(esslingen: boolean): Part[] {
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
    ...sides.flatMap((end) => frameEndParts(end, esslingen)),
  ];
}

function frameEndParts(end: number, esslingen: boolean): Part[] {
  return [
    {
      id: 'nm:end:' + end,
      parent: 'nm',
      origin: point(end * frame),
      shapes: endFittings(end, false, end < 0, { x: -0.08, y: 1.33 }),
    },
    {
      id: 'nm:board:' + end,
      parent: 'nm',
      origin: point(),
      shapes: board(end, esslingen),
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
  esslingen = false,
  motion = beerStill,
  barrels = loaded ? 6 : 0,
  cargo = 'Seefisch',
) {
  const base = esslingen ? ESS.axleBase : NM.axleBase;
  const anchors = nmAnchors(esslingen);
  const parts: Part[] = [
    { id: 'nm', origin: point(), yaw, shapes: [], anchors },
    ...chassis(esslingen),
    ...adopt(wagonRunningGear(base, true, motion.wheel)),
    ...nmBody(cutaway, motion.side || openSide, openSide ? 1 : motion.door),
    ...(loaded && !esslingen
      ? cargo === 'Seefisch'
        ? baskets()
        : coldFreight(cargo)
      : []),
    ...adopt(g10BrakeCab(esslingen).map(whiteCab), frame - 4.3),
    ...(esslingen ? adopt(beerCabMotion(frame, motion)) : []),
  ];
  return placeAssembly(
    { id: 'nm', parts: esslingen ? esslingenParts(parts, barrels) : parts },
    {},
  );
}

export function nmTailPoints(v: Vehicle) {
  const t = bayCovered(v.model);
  return t ? bayCoveredAnchors(t) : nmAnchors(isEsslingen(v));
}
export function milkFill(v: Vehicle) {
  return v.cargo === 'Rohmilch' && bayCovered(v.model)
    ? Math.ceil(v.load / 4)
    : 0;
}
export function nmVehicleParts(v: Vehicle) {
  const t = bayCovered(v.model);
  if (t) return placedBayCovered(t, 0, 0, 0, false, milkFill(v));
  return placedNm(
    0,
    false,
    v.load > 0,
    0,
    isEsslingen(v),
    beerStill,
    barrelCount(v),
    v.cargo,
  );
}
