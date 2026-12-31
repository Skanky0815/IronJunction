import { FISCHWAGEN as G } from '../shared/fischwagen-geometry';
import { endFittings } from './goods-wagon-frame';
import { wagonAxle } from './goods-wagon-running-gear';
import { wagonStepAnchor } from './goods-wagon-steps';
import {
  placeAssembly,
  point,
  transform,
  type Part,
  type Vec3,
} from './modular/assembly';
import { FLAT_RED } from './flat-wagon-spec';
import { ssmlCab } from './ssml-cab';
import { SSML } from './ssml-spec';
import { box } from './platform-primitives';
import {
  fischwagenEnd,
  fischwagenHatch,
  hatchPose,
  fischwagenRoof,
  fischwagenSides,
} from './fischwagen-body';

const SIDES = [-1, 1];
const GRAY = 0x66685b;
const METAL = 0x353934;

function part(id: string, shapes: Part['shapes'], origin = point()): Part {
  return { id: 'fischwagen:' + id, parent: 'fischwagen', origin, shapes };
}

export type FishMotion = { hatch: number; cabDoor: number; wheel: number };
export const stillFish: FishMotion = { hatch: 0, cabDoor: 0, wheel: 0 };

export function placedFischwagen(
  angle = 0,
  openSide = 0,
  motion: FishMotion = { ...stillFish, hatch: 1 },
  loaded = false,
) {
  const door = (motion.cabDoor * Math.PI) / 2;
  const parts = fishParts(openSide, motion);
  if (loaded)
    parts.push(
      part(
        'water',
        [G.partition + 0.12, 1.45].flatMap((x) =>
          [0, 1].map((i) =>
            box(x + 0.04 + i * 1.65, -0.99, 2.25, 1.57, 1.98, 0.045, 0x457e83),
          ),
        ),
      ),
    );
  return placeAssembly(
    { id: 'fischwagen', parts },
    { 'cabDoor:1': door, 'cabDoor:-1': -door },
  ).map((p) => ({
    ...p,
    position: transform(p.position, point(), angle),
    angle: p.angle + angle,
  }));
}

function fishParts(openSide: number, motion: FishMotion): Part[] {
  return [
    {
      id: 'fischwagen',
      origin: point(),
      shapes: [],
      anchors: fischwagenAnchors(),
    },
    ...baseParts(motion.wheel),
    part('interior', interior()),
    ...SIDES.flatMap((side) => [
      part('side:' + side, fischwagenSides(side)),
      ...G.hatchX.map((x, i) => ({
        ...part(`hatch:${i}:${side}`, []),
        ...fischwagenHatch(x, side, side === openSide ? motion.hatch : 0),
      })),
    ]),
    part('ends', [
      ...fischwagenEnd(G.bodyRear, -1),
      ...fischwagenEnd(G.bodyFront, 1),
    ]),
    ...brakeCab(),
    part('roof', fischwagenRoof()),
  ];
}

function runningGear(phase: number): Part[] {
  return G.wheels.flatMap((x, i) =>
    wagonAxle(x, i, i !== 1, phase, 4).map((p) => ({
      ...p,
      id: p.id.replace('g10:', 'fischwagen:'),
      parent: 'fischwagen',
    })),
  );
}

function baseParts(phase: number) {
  return [
    ...runningGear(phase),
    part('frame', [
      ...SIDES.map((side) =>
        box(
          -G.frameEnd,
          side * 1.13 - 0.08,
          0.91,
          G.frameEnd * 2,
          0.16,
          0.26,
          METAL,
        ),
      ),
      box(-G.frameEnd, -1.39, 1.15, G.frameEnd * 2, 2.78, 0.07, GRAY, 'timber'),
      box(-0.49, -0.52, 0.69, 0.98, 1.04, 0.22, METAL),
    ]),
    ...SIDES.map((end) =>
      part('end:' + end, beamFittings(end), point(end * G.frameEnd)),
    ),
  ];
}

function interior() {
  return [
    box(
      G.partition - 0.04,
      -1.32,
      G.floor,
      0.08,
      2.64,
      2.25,
      0x8e8470,
      'wagonWood',
    ),
    ...[G.partition + 0.12, 1.45].flatMap(tank),
    box(-3.74, -0.47, G.floor, 0.96, 0.94, 0.83, METAL),
  ];
}

function tank(x: number) {
  const z = G.floor,
    h = 2.36 - z,
    w = 3.3,
    depth = 1.02;
  return [
    box(x, -depth, z, w, depth * 2, 0.09, 0x716f65),
    ...[x, x + w / 2, x + w - 0.035].map((end) =>
      box(end, -depth, z, 0.035, depth * 2, h, 0x92958f),
    ),
    ...SIDES.map((side) =>
      box(x, side * depth - 0.022, z, w, 0.044, h, 0x969992),
    ),
  ];
}

function cabPaint(shape: Part['shapes'][number]): Part['shapes'][number] {
  if (shape.material === 'wagonRoof') return { ...shape, color: G.roofColor };
  if (shape.color === FLAT_RED)
    return { ...shape, color: G.wallColor, material: 'wagonWhite' };
  return shape.color === 0x613b30 ? { ...shape, color: 0xb9b8ae } : shape;
}

function brakeCab(): Part[] {
  return [
    { ...part('cab', [], point(G.cabX + SSML.front)), yaw: Math.PI },
    ...ssmlCab().map((p) => ({
      ...p,
      id: p.id.replace('flat:', 'fischwagen:'),
      parent: p.parent?.replace('flat', 'fischwagen:cab'),
      shapes: p.shapes.map(cabPaint),
    })),
  ];
}

function endAnchors(end: number): [string, Vec3][] {
  const x = end * G.frameEnd;
  return [
    ['coupling:' + end, point(x + end * 0.45, 0, 1.04)],
    ['couplingTrigger:' + end, point((end * G.length) / 2, 0, 1.04)],
    ['tail:round:' + end, point(x + end * 0.53, -end * 0.875, 1.1)],
    [
      'shunter:' + end,
      end < 0 ? point(G.cabX - 0.325, -1.3, 0.725) : wagonStepAnchor(end, x),
    ],
    ...SIDES.flatMap((side): [string, Vec3][] => [
      [
        `buffer:${end}:${side}`,
        point((end * G.length) / 2, side * 0.875, 1.04),
      ],
      [`tail:${end}:${side}`, point(end < 0 ? -5.08 : 5.08, side * 1.27, 2.22)],
    ]),
  ];
}

export function fischwagenAnchors(): Record<string, Vec3> {
  return Object.fromEntries([
    ...SIDES.flatMap(endAnchors),
    ...G.wheels.flatMap((x, i) => [
      ['axle:' + i, point(x, 0, 0.5)],
      ...SIDES.map((side) => [`wheel:${i}:${side}`, point(x, side * 0.75)]),
    ]),
    ...SIDES.flatMap((side) =>
      G.hatchX.map((x, i) => [
        `hatch:${i}:${side}`,
        hatchPose(x, side, 0).hinge,
      ]),
    ),
  ]);
}

function beamFittings(end: number) {
  return endFittings(end, false, end > 0, {
    x: G.bodyFront - G.frameEnd,
    y: 1.32,
  });
}
