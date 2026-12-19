import { point, placeAssembly, transform, type Part } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { baggageStep } from '../shared/baggage-steps';
import { wagonStepAnchor } from './goods-wagon-steps';
import { pwpostCab } from './pwpost-cab';
import { pwpostChassis } from './pwpost-chassis';
import { pwpostRoof } from './pwpost-roof';
import { pwpostDoors } from './pwpost-doors';
import { postWindowWall } from './pwpost-windows';
import { packages } from './pwpost-model';
import { PWPOST as P, PWPOST_DOORS, pwpostPart } from './pwpost-spec';

export const POST = {
  length: 12,
  beam: 5.35,
  axleBase: 6,
  doors: PWPOST_DOORS,
};
const ends = [-1, 1];
const tail = (end: number, side: number) =>
  point(end < 0 ? P.cabEnd - 0.1 : POST.beam + 0.1, side * 1.15, 3.19);

function anchors() {
  return Object.fromEntries([
    ...ends.flatMap((end) => [
      ['coupling:' + end, point((end * POST.length) / 2, 0, 1.04)],
      ['couplingTrigger:' + end, point((end * POST.length) / 2, 0, 1.04)],
      ['axle:' + end, point((end * POST.axleBase) / 2, 0, 0.5)],
      [
        'shunter:' + end,
        baggageStep('post', end) ?? wagonStepAnchor(end, end * POST.beam),
      ],
      ...ends.flatMap((side) => [
        [
          `buffer:${end}:${side}`,
          point((end * POST.length) / 2, side * 0.875, 1.04),
        ],
        [`tail:${end}:${side}`, tail(end, side)],
        [
          `wheel:${end}:${side}`,
          point((end * POST.axleBase) / 2, side * 0.7175, 0),
        ],
      ]),
    ]),
    ...ends.map((side) => [
      'cab:threshold:' + side,
      point(-4.9, side * 0.64, P.cabFloor),
    ]),
    ...doorAnchors(),
  ]);
}
function doorAnchors() {
  return POST.doors.flatMap((x, i) => [
    ['cargo:' + i, point(x, 0, P.floor)],
    ...ends.flatMap((side) => [
      [`loading:${i}:${side}`, point(x, side * 1.4, P.floor)],
      ...ends.map((leaf) => [
        `hinge:${side}:${i}:${leaf}`,
        point(x + leaf * 0.59, side * 1.48, P.floor),
      ]),
    ]),
  ]);
}

function glazing(side: number) {
  const [a, b] = POST.doors;
  return [
    ...postWindowWall(P.cabEnd, a - 0.59, side, -4.05, 0.68, false),
    ...postWindowWall(b + 0.59, POST.beam, side, 4.14, 0.68, true),
    ...(side > 0
      ? [
          box(
            a + 0.59,
            1.355,
            P.floor,
            b - a - 1.18,
            0.09,
            P.eaves - P.floor,
            P.paint,
            'coachPaint',
          ),
        ]
      : [
          ...postWindowWall(a + 0.59, 0, side, -1.16, 0.68, false),
          ...postWindowWall(0, b - 0.59, side, 0.61, 0.68, true),
        ]),
  ];
}
function wall(side: number) {
  const [a, b] = POST.doors,
    y = side * 1.46;
  return pwpostPart('wall:' + side, [
    ...glazing(side),
    ...[
      [P.cabEnd, a - 0.59],
      [a + 0.59, b - 0.59],
      [b + 0.59, POST.beam],
    ].flatMap(([start, end]) => [
      box(start, y - 0.018, 2.035, end - start, 0.036, 0.045, P.dark),
      box(start, y - 0.018, 1.31, end - start, 0.036, 0.055, P.dark),
      ...[start, end - 0.045].map((x) =>
        box(x, y - 0.02, 1.31, 0.045, 0.04, 2.04, P.dark),
      ),
    ]),
    box(-0.2, y - 0.04, 1.7, 0.4, 0.08, 0.14, P.dark),
    box(-0.16, side * 1.51 - 0.02, 1.76, 0.32, 0.04, 0.035, P.brass),
  ]);
}

function endWall(end: number) {
  const x = end < 0 ? P.cabEnd + 0.045 : POST.beam;
  return pwpostPart('body-end:' + end, [
    box(x - 0.045, -1.4, 1.3, 0.09, 2.8, 2.05, P.paint, 'coachPaint'),
    ...ends.flatMap((side) => {
      const p = tail(end, side);
      return [
        box(p.x - 0.035, p.y - 0.04, p.z - 0.07, 0.07, 0.08, 0.07, P.black),
        tube(
          point(x, p.y, p.z - 0.04),
          point(p.x, p.y, p.z - 0.04),
          0.019,
          P.black,
        ),
        tube(
          point(x + end * 0.05, side * 1.29, 1.34),
          point(x + end * 0.05, side * 1.29, 3.32),
          0.026,
          P.iron,
        ),
      ];
    }),
  ]);
}

function vents() {
  return pwpostPart(
    'vents',
    ends.flatMap((side) =>
      [-3.8, -2.36, 2.36, 3.8].flatMap((x) => {
        const y = side * 0.83;
        return [
          tube(point(x, y, 3.5), point(x, y, 3.72), 0.065, P.iron),
          tube(point(x, y, 3.71), point(x, y, 3.76), 0.11, P.black),
        ];
      }),
    ),
  );
}
function fixedParts(): Part[] {
  return [
    { id: 'post', origin: point(), shapes: [], anchors: anchors() },
    ...[
      ...pwpostChassis({
        endX: POST.beam,
        axleBase: POST.axleBase,
        cabStep: false,
      }),
      ...ends.map(wall),
      ...ends.map(endWall),
      ...pwpostRoof(P.cabEnd, POST.beam, 0xaab0ae),
      vents(),
    ].map((part) => ({
      ...part,
      id: part.id.replace('pwpost:', 'post:'),
      parent: 'post',
    })),
  ];
}
let fixed: Part[] | undefined;
export function placedPostParts(
  angle = 0,
  open = 0,
  loaded = false,
  doorSide = 0,
  cabOpen = 0,
) {
  const doors = pwpostDoors(open, doorSide).map((p) => ({
    ...p,
    parent: 'post',
    id: p.id.replace('pwpost:', 'post:'),
  }));
  const cab = pwpostCab(cabOpen, doorSide).map((p) => ({
    ...p,
    parent: 'post',
    id: p.id.replace('pwpost:', 'post:'),
  }));
  const parts = [...(fixed ??= fixedParts()), ...cab, ...doors];
  const placed = placeAssembly({ id: 'post', parts }, {});
  return [...placed, ...(loaded ? packages() : [])].map((p) => ({
    ...p,
    position: transform(p.position, point(), angle),
    angle: p.angle + angle,
  }));
}
