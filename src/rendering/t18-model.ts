import { t18Numbers } from '../shared/t18-geometry';
import type { Plaque } from './loco-plate-lettering';
import {
  anchors,
  t18Anchors,
  lampPosition,
  lampX,
  lampOffset,
  rearLampOffset,
} from './t18-anchors';
import {
  closed,
  hatches,
  doorOffset,
  servicePose,
  type T18Service,
} from './t18-service';
import { point as p, placeAssembly } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { T11 as c } from './t11-spec';
import { part, sides, line, gear, type Bogies } from './t18-gear';
import { steamDome, smokeboxDoor } from './t161-boiler';
import { cab } from './t18-cab';
import {
  COUPLING_PIVOT_INSET,
  screwCouplingPart,
} from './screw-coupling-model';

const { black, green } = c,
  z = 2.7;
const lampRadius = 0.154,
  lampDepth = 0.11;
const saddleFront = 5.7;
export const number = t18Numbers.preussen;
function boiler() {
  return [
    part('boiler', [
      tube(p(-2.44, 0, z), p(3.96, 0, z), 0.808, green),
      ...[-1.71, -0.43, 1.21, 2.96, 3.87].map((x) =>
        tube(p(x, 0, z), p(x + 0.046, 0, z), 0.826, green),
      ),
      box(-2.41, -0.76, 1.58, 2, 1.52, 1.1, black),
      tube(p(0.26, 0, 3.37), p(0.26, 0, 3.907), 0.413, green),
      tube(p(0.26, 0, 3.907), p(0.26, 0, 3.956), 0.423, green),
      tube(p(0.26, 0, 3.955), p(0.26, 0, 3.957), 0.23, black),
      ...[-2, -1.86].map((x) =>
        tube(p(x, 0, 3.47), p(x, 0, 3.91), 0.046, black),
      ),
      tube(p(-2.21, 0, 3.83), p(-1.73, 0, 3.83), 0.028, black),
      tube(p(-1.28, 0, 3.4), p(-1.28, 0, 3.56), 0.083, green),
    ]),
    part('steam-dome', steamDome().shapes, p(0.62)),
    ...sides.map(pipes),
  ];
}
function frontPlatform() {
  const halfWidth = lampOffset + lampRadius;
  return part('front-platform', [
    box(
      saddleFront,
      -halfWidth,
      1.58,
      lampX - lampDepth - saddleFront,
      2 * halfWidth,
      0.205,
      black,
    ),
  ]);
}
function door() {
  const source = smokeboxDoor();
  return {
    ...part('smokebox-door', source.shapes, p(doorOffset)),
    anchors: source.anchors,
  };
}
function smoke() {
  return [
    frontPlatform(),
    part('smokebox', [
      tube(p(3.94, 0, z), p(5.91, 0, z), 0.883, black),
      ...[3.96, 5.86].map((x) =>
        tube(p(x, 0, z), p(x + 0.076, 0, z), 0.902, black),
      ),
      box(4.24, -0.73, 1.58, saddleFront - 4.24, 1.46, 0.65, black),
      tube(p(5.02, 0, 3.55), p(5.02, 0, 3.64), 0.297, black),
      tube(p(5.02, 0, 3.61), p(5.02, 0, 4.09), 0.21, black),
      tube(p(5.02, 0, 4.08), anchors.chimney, 0.242, black),
      ...sides.flatMap((s) => [
        box(4.46, s * 0.78 - 0.164, 1.58, 1.04, 0.328, 1.1, black),
        tube(p(4.57, s * 0.88, 2.84), p(5.31, s * 0.88, 2.84), 0.068, black),
        ...line(
          [
            p(4.47, s * 0.93, 1.62),
            p(4.47, s * 0.93, 2.62),
            p(5.48, s * 0.93, 2.62),
            p(5.48, s * 0.93, 1.62),
          ],
          black,
          0.032,
        ),
      ]),
    ]),
    door(),
  ];
}
function pipes(s: number) {
  const at = (x: number, y: number, h: number) => p(x, s * y, h);
  return part('pipes:' + s, [
    ...line(
      [
        at(-2.36, 0.74, 3.22),
        at(3.82, 0.74, 3.22),
        at(4.04, 0.86, 3.08),
        at(5.43, 0.86, 3.08),
      ],
      green,
      0.027,
    ),
    ...[-2, -0.55, 1.21, 2.96, 3.78].map((x) =>
      tube(at(x, 0.58, 3.13), at(x, 0.75, 3.22), 0.023, green),
    ),
    ...sandPipes(at),
    ...line(
      [
        at(-2.38, 0.835, 2.97),
        at(3.14, 0.835, 2.97),
        at(3.26, 0.93, 2.83),
        at(3.26, 0.93, 2.43),
      ],
      green,
      0.022,
    ),
    ...pump(at),
  ]);
}
type Route = (x: number, y: number, h: number) => ReturnType<typeof p>;
function sandPipes(at: Route) {
  return [
    ...line(
      [at(0.26, 0.41, 3.76), at(1.46, 0.82, 2.87), at(2.94, 1.01, 1.58)],
      green,
      0.03,
    ),
    ...line(
      [at(0.26, 0.41, 3.76), at(-0.83, 0.77, 2.77), at(-2.02, 0.81, 2.65)],
      green,
      0.03,
    ),
    ...line(
      [
        at(2.33, 0.39, 3.72),
        at(2.33, 0.84, 3.11),
        at(2.57, 0.87, 2.69),
        at(3.05, 1, 2.54),
      ],
      green,
    ),
  ];
}
function pump(at: Route) {
  return [
    ...[-0.052, 0.052].map((dx) =>
      tube(at(3.13 + dx, 1, 1.58), at(3.13 + dx, 1, 2.78), 0.094, black),
    ),
    ...[1.64, 1.78, 2.02, 2.41, 2.68].map((h) =>
      tube(at(3.13, 1, h), at(3.13, 1, h + 0.078), 0.181, black),
    ),
    tube(at(3.13, 1, 1.63), at(3.13, 1, 2.02), 0.168, black),
    tube(at(3.13, 1, 2.4), at(3.13, 1, 2.72), 0.16, black),
  ];
}
function lamp(s: number, k: number) {
  const { x, y, z: h } = lampPosition(s, k);
  return {
    ...part(
      'lamp:' + s + ':' + k,
      [
        ...(k ? [] : [lampShelf(s)]),
        box(-0.09, -0.105, -0.29, 0.18, 0.21, 0.23, black),
        tube(p(-lampDepth), p(lampDepth), lampRadius, black),
        tube(p(0.11 * s), p(0.127 * s), 0.125, s > 0 ? 0xd4c9a7 : 0x68665b),
        tube(p(0, 0, 0.13), p(0, 0, 0.24), 0.052, black),
        ...line(
          [
            p(0, -0.106, 0.094),
            p(0, -0.106, 0.27),
            p(0, 0.106, 0.27),
            p(0, 0.106, 0.094),
          ],
          black,
          0.015,
        ),
      ],
      p(x, y, h),
    ),
    anchors: { lamp: p() },
  };
}
function end(s: number) {
  const coupling = screwCouplingPart('hang');
  return [
    ...[-1, 0, 1].map((k) => lamp(s, k)),
    {
      ...part(
        'hook:' + s,
        coupling.shapes,
        p(s * (7.4 - COUPLING_PIVOT_INSET)),
      ),
      yaw: s < 0 ? Math.PI : 0,
    },
    brackets(s),
    part('rails:' + s, [
      ...[5.85, 6.51].map((x) =>
        tube(p(x, s * 1.41, 1.57), p(x, s * 1.41, 2.08), 0.023, black),
      ),
    ]),
  ];
}
export function placedT18(
  yaw = 0,
  chassis = false,
  phase = 0,
  m: T18Service = closed,
  bogies?: Bogies,
) {
  const parts = [
    {
      id: 't18',
      origin: p(),
      yaw,
      shapes: [],
      anchors: t18Anchors(phase, chassis),
    },
    ...gear(phase, bogies),
    ...(chassis
      ? []
      : [
          ...boiler(),
          ...smoke(),
          ...cab(),
          ...hatches(m),
          ...sides.flatMap(end),
        ]),
  ];
  return servicePose(placeAssembly({ id: 't18', parts }, {}), m);
}

function brackets(s: number) {
  return part('lamp-brackets:' + s, [
    box(-6.89, s * rearLampOffset - 0.105, 1.6, 0.05, 0.21, 0.28, black),
  ]);
}
function lampShelf(s: number) {
  return box(s > 0 ? -0.175 : -0.04, -0.075, -0.3, 0.23, 0.15, 0.057, black);
}

export const t18Plates: Plaque[] = [
  ['front', 0.63, 1.51, 2.19],
  ['emblem', -3.04, 1.51, 2.3],
  ['cab', -3.04, 1.51, 1.93],
];
