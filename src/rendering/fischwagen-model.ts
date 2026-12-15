import { FISCHWAGEN as G } from '../shared/fischwagen-geometry';
import { endFittings } from './goods-wagon-frame';
import { wagonRunningGear } from './goods-wagon-running-gear';
import { wagonStepAnchor } from './goods-wagon-steps';
import {
  placeAssembly,
  point,
  transform,
  type Part,
  type Vec3,
} from './modular/assembly';
import { box, tube } from './platform-primitives';
import {
  fischwagenEnd,
  fischwagenHatch,
  fischwagenRoof,
  fischwagenSides,
} from './fischwagen-body';

const SIDES = [-1, 1];
const GRAY = 0x66685b;
const METAL = 0x353934;

function part(id: string, shapes: Part['shapes'], origin = point()): Part {
  return { id: 'fischwagen:' + id, parent: 'fischwagen', origin, shapes };
}

export function placedFischwagen(angle = 0, openSide = 0) {
  const parts = [
    {
      id: 'fischwagen',
      origin: point(),
      shapes: [],
      anchors: fischwagenAnchors(),
    },
    ...baseParts(),
    part('interior', interior()),
    ...SIDES.flatMap((side) => [
      part('side:' + side, fischwagenSides(side)),
      ...G.hatchX.map((x, i) =>
        part(`hatch:${i}:${side}`, fischwagenHatch(x, side, openSide)),
      ),
    ]),
    part('ends', [
      ...fischwagenEnd(G.bodyRear, -1),
      ...fischwagenEnd(G.bodyFront, 1),
      ...brakePlatform(),
    ]),
    part('roof', fischwagenRoof()),
  ];
  return placeAssembly({ id: 'fischwagen', parts }, {}).map((p) => ({
    ...p,
    position: transform(p.position, point(), angle),
    angle: p.angle + angle,
  }));
}

function runningGear(): Part[] {
  const endsets = wagonRunningGear(G.axleBase);
  const midset = wagonRunningGear(0, false).filter((p) => /:0(:|$)/.test(p.id));
  return [
    ...endsets.map((p) => axlePart(p, [0, 2])),
    ...midset.map((p) => axlePart(p, [1])),
  ];
}

function axlePart(part: Part, indices: number[]): Part {
  return {
    ...part,
    id: part.id.replace(
      /^g10:(.*?):([01])(?=:|$)/,
      (_, kind, index: string) =>
        `fischwagen:${kind}:${indices[Number(index)]}`,
    ),
    parent: 'fischwagen',
  };
}

function baseParts() {
  return [
    ...runningGear(),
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

function brakePlatform() {
  return [
    ...SIDES.flatMap((side) => [
      tube(
        point(-5.06, side * 1.3, 1.22),
        point(-5.06, side * 1.3, 2.18),
        0.028,
        METAL,
      ),
      tube(
        point(-5.06, side * 1.3, 2.18),
        point(-4.42, side * 1.3, 2.18),
        0.027,
        METAL,
      ),
    ]),
    tube(point(-5.06, -1.3, 2.18), point(-5.06, 1.3, 2.18), 0.027, METAL),
    box(-4.87, -0.36, 1.22, 0.12, 0.12, 0.88, METAL),
  ];
}

function endAnchors(end: number): [string, Vec3][] {
  const x = end * G.frameEnd;
  return [
    ['coupling:' + end, point(x + end * 0.45, 0, 1.04)],
    ['couplingTrigger:' + end, point((end * G.length) / 2, 0, 1.04)],
    ['tail:round:' + end, point(x + end * 0.53, -end * 0.875, 1.1)],
    ['shunter:' + end, wagonStepAnchor(end, x)],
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
        point(x, side * G.halfWidth, G.hatchFloor + G.hatchHeight),
      ]),
    ),
  ]);
}

function beamFittings(end: number) {
  return endFittings(
    end,
    false,
    true,
    end < 0 ? { x: -0.04, y: 1.3 } : { x: G.bodyFront - G.frameEnd, y: 1.32 },
  );
}
