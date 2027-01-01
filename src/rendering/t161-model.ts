import { T161_EL } from '../shared/t161-geometry';
import {
  graffenstadenTank,
  graffenstadenFittings,
  doorLamp,
} from './t161el-details';
import { alsaceBrakes } from './t16el-details';
import { panelPaint } from './prussian-panel';
import { elsassPaint, enginePaint } from './engine-paint';
import { panelFrame, panelContour } from './prussian-panel';
import { sideBoards } from './loco-running-boards';
import { CAB_GLASS_ALPHA } from './p8-cab-front';
import { t161Hatches, closedHatches, type HatchMotion } from './t161-hatches';
import { boiler, smokeboxDoor, smokeboxSaddle } from './t161-boiler';
import { paintedInside } from './cab-interior';
import { t161Interior } from './t161-interior';
import { wagonCoupling } from './goods-wagon-coupling';
import { COUPLING_PIN_Z, COUPLING_PIVOT_INSET } from './screw-coupling-model';
import { t161Root, t161Lamp, t161Light } from './t161-anchors';
import { T11 } from './t11-spec';
import { t11OvalWindow } from './t11-oval-window';
import { ovalSunshade } from './cab-sunshade';
import { roundedDeck } from './rounded-deck';
import { t161Rear, rearChassis } from './t161-rear';
import { point as p, placeAssembly, transform } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { LOCO_PAINT as c } from './loco-paint';
import { part, sides, t161Gear, T161 } from './t161-gear';

const { black, green, red } = c;
const { boilerZ } = T161;
const beam = T161.length / 2 - 0.65;
function end(s: number) {
  const x = s * beam;
  const mount = x + s * 0.08;
  return [
    ...(s > 0
      ? [part('beam:1', [box(x - 0.08, -1.34, 0.83, 0.16, 2.68, 0.42, red)])]
      : []),
    {
      ...part('coupler-mount:' + s, wagonCoupling(), {
        coupling: p(
          s * (T161.length / 2 - COUPLING_PIVOT_INSET) - mount,
          0,
          COUPLING_PIN_Z,
        ),
        couplingTrigger: p((s * T161.length) / 2 - mount, 0, COUPLING_PIN_Z),
      }),
      origin: p(mount),
    },
    ...sides.flatMap((k) => buffers(s, k, x)),
  ];
}
function buffers(s: number, k: number, x: number) {
  const y = k * 0.875;
  return [
    part(
      'buffer:' + s + ':' + k,
      [
        tube(p(x, y, 1.04), p(x + s * 0.38, y, 1.04), 0.115, red),
        tube(p(x + s * 0.38, y, 1.04), p(x + s * 0.6, y, 1.04), 0.08, black),
        tube(p(x + s * 0.6, y, 1.04), p(x + s * 0.65, y, 1.04), 0.197, black),
      ],
      { [`buffer:${s}:${k}`]: p((s * T161.length) / 2, y, 1.04) },
    ),
    lamp(s, k),
  ];
}
function lamp(s: number, k: number) {
  const { x, y, z } = t161Lamp(s, k);
  return part(
    'lamp:' + s + ':' + k,
    [
      ...lampMount(s, x, y, z),
      ...lampHandle(x, y, z),
      tube(p(x - 0.1, y, z), p(x + 0.1, y, z), 0.16, black),
      tube(p(x + s * 0.1, y, z), p(x + s * 0.124, y, z), 0.135, T11.brass),
      tube(
        p(x + s * 0.124, y, z),
        p(x + s * 0.13, y, z),
        0.107,
        s < 0 ? 0x68665b : 0xd4c9a7,
      ),
    ],
    {
      [`tail:${s}:${k}`]: p(x, y, z),
      lamp: p(x, y, z),
      light: t161Light(s, k),
    },
  );
}
function frame() {
  return [
    part('frame', [
      box(-5.6, -0.61, 0.64, 7.94, 1.22, 0.815, c.darkRed),
      box(2.34, -0.61, 0.64, 1.63, 1.22, 0.71, c.darkRed),
      box(3.97, -0.61, 0.64, 1.63, 1.22, 0.61, c.darkRed),
      ...sideBoards(box(-5.76, -1.39, 1.45, 8.1, 2.78, 0.11, red), 0.59, -2.34),
      ...sideBoards(box(2.34, -1.23, 1.35, 1.63, 2.46, 0.06, black), 0.59),
      box(3.97, -1.34, 1.25, 1.79, 2.68, 0.08, black),
      box(-5.76, -1.21, 0.83, 2.06, 2.42, 0.62, red),
      box(-2.39, -0.74, 1.55, 1.82, 1.48, boilerZ - 1.55, black),
      ...smokeboxSaddle(),
    ]),
    ...sides.flatMap(end),
    ...rearChassis(),
  ];
}
function tank(s: number, el: boolean) {
  const y = s * 1.4;
  return part(
    'tank:' + s,
    [
      ...(el ? graffenstadenTank(s) : prussianTank(s)),
      ...waterHatch(s),
      ...[-1.9, -1.46].map((x, i) =>
        box(x, y - 0.03, 2.39 - i * 0.31, 0.144, 0.06, 0.134, black),
      ),
    ],
    { 'water:fill': T161.water(s), 'hatch:water': T161.waterHinge(s) },
  );
}
function prussianTank(s: number) {
  return [
    box(-2.27, s * 1.02 - 0.38, 1.56, 3.15, 0.76, 1.19, green),
    box(-2.27, s * 1.02 - 0.4, 2.75, 3.15, 0.8, 0.053, green),
    ...tankSlope(s),
    ...panelContour(
      [
        [-2.15, 1.67],
        [1.08, 1.67],
        [1.08, 1.85],
        [2.23, 1.85],
        [2.23, 2.53],
        [0.88, 2.64],
        [-2.15, 2.64],
      ],
      s * 1.405,
    ),
    box(0.88, s * 1.02 - 0.38, 1.56, 0.32, 0.76, 0.18, green),
    box(2.06, s * 1.02 - 0.38, 1.56, 0.28, 0.76, 0.18, green),
  ];
}
const tankHeight = (x: number) => 2.75 - (Math.max(0, x - 0.88) * 0.12) / 1.46;
function tankSlope(s: number) {
  return [false, true].flatMap((lip) => {
    const w = lip ? 0.4 : 0.38,
      y = s * 1.02;
    const section = (x: number) => {
      const z = tankHeight(x),
        low = lip ? z : 1.74,
        high = lip ? z + 0.053 : z;
      return [
        p(x, y - w, low),
        p(x, y + w, low),
        p(x, y + w, high),
        p(x, y - w, high),
      ];
    };
    const start = section(0.88),
      end = section(2.34);
    return [
      surface(end, green),
      ...[0, 1, 2, 3]
        .filter((i) => lip || i !== 2)
        .map((i) => {
          const j = (i + 1) % 4;
          return surface([start[i], start[j], end[j], end[i]], green);
        }),
    ];
  });
}
function cabSide(s: number) {
  const y = s * 1.42;
  return part(
    'cab:' + s,
    [
      ...paintedInside(
        [
          box(-4.17, y - 0.045, 1.56, 1.9, 0.09, 1.2, green),
          ...[-4.17, -3.53, -2.97, -2.39].map((x) =>
            box(x, y - 0.045, 2.76, 0.12, 0.09, 0.92, green),
          ),
          box(-4.17, y - 0.045, 3.59, 1.9, 0.09, 0.09, green),
        ],
        s > 0 ? 'yMin' : 'yMax',
      ),
      {
        ...box(-2.85, y - 0.02, 2.76, 0.46, 0.04, 0.83, T11.glass),
        alpha: CAB_GLASS_ALPHA,
      },
      box(-4.06, y - 0.055, 1.57, 0.54, 0.11, 1.14, green),
      ...panelFrame(-3.43, -2.36, s * 1.469, 1.66, 2.65),
      ...entrySteps(s),
    ],
    { crew: p(-3.83, s * 1.42, 1.56), 'door:hinge': p(-4.06, y, 1.57) },
  );
}

function cab(el: boolean) {
  const x = -2.34;
  return [
    t161Interior(),
    part('cab-front', [
      ...paintedInside(
        [
          box(x, -1.42, 1.56, 0.07, 2.84, 1.34, green),
          box(x, -1.42, 3.62, 0.07, 2.84, 0.06, green),
          box(x, -0.782, 2.9, 0.07, 1.564, 0.72, green),
        ],
        'xMin',
      ),
      ...sides.flatMap((s) => [
        box(x, s > 0 ? 1.358 : -1.42, 2.9, 0.07, 0.062, 0.72, green),
        ...t11OvalWindow(x + 0.035, s * 1.07, 3.26),
        ...ovalSunshade(x + 0.075, s * 1.07, 3.26, green, [0.196, 0.3]),
      ]),
    ]),
    ...t161Rear(),
    ...sides.flatMap((s) => [cabSide(s), tank(s, el)]),
  ];
}
const paintEL = enginePaint(...elsassPaint);
function finishT161(parts: ReturnType<typeof placeParts>, el: boolean) {
  if (!el) return parts;
  return parts.map((part) => ({
    ...part,
    shapes: part.shapes
      .filter((q) => !panelPaint(q.color))
      .map((q) => paintEL(part.id.endsWith(':rim'), q)),
  }));
}
export function t161VehicleParts(v: { model: string }) {
  return placedT161Parts(0, false, 0, undefined, v.model === T161_EL.model);
}
export function placedT161Parts(
  angle = 0,
  chassis = false,
  rotation = 0,
  motion: HatchMotion = closedHatches,
  el = false,
) {
  const parts = [
    ...frame(),
    ...(el
      ? sides.map((s) =>
          part('brakes:' + s, alsaceBrakes(s, T161.axles).shapes),
        )
      : []),
    ...t161Gear(rotation),
    ...(chassis
      ? []
      : [
          ...boiler(el ? doorLamp() : []),
          ...(el ? graffenstadenFittings() : []),
          ...t161Hatches(motion),
          ...sides.map(pump),
          ...sides.map(details),
          ...cab(el),
        ]),
  ];
  parts.unshift(t161Root(parts, chassis));
  return finishT161(placeParts(parts, angle), el);
}
export function movingT161Parts(
  angle: number,
  chassis: boolean,
  rotation: number,
  motion: HatchMotion,
  el = false,
) {
  return finishT161(
    placeParts(
      [
        ...t161Gear(rotation),
        ...(chassis
          ? []
          : [smokeboxDoor(el ? doorLamp() : []), ...t161Hatches(motion)]),
      ],
      angle,
    ),
    el,
  );
}
function placeParts(parts: ReturnType<typeof part>[], angle: number) {
  return placeAssembly({ id: 't161', parts }, {}).map((a) => ({
    ...a,
    position: transform(a.position, p(), angle),
    angle: a.angle + angle,
  }));
}

function pump(s: number) {
  const x = s > 0 ? 3.62 : 3.52,
    y = s * 1.01;
  const r = s > 0 ? 0.145 : 0.124;
  return part('pump:' + s, [
    tube(p(x, y, 1.41), p(x, y, 2.76), r * 0.62, black),
    tube(p(x, y, 1.56), p(x, y, 2.03), r, black),
    tube(p(x, y, 2.23), p(x, y, 2.68), r, black),
    ...[1.57, 2, 2.23, 2.65].map((z) =>
      tube(p(x, y, z), p(x, y, z + 0.046), r + 0.024, black),
    ),
    tube(
      p(x - 0.218, y, 1.78),
      p(x - 0.218, y, 2.56),
      s > 0 ? 0.052 : 0.08,
      black,
    ),
    ...[1.82, 2.52].map((z) =>
      tube(p(x - 0.218, y, z), p(x, y, z), 0.048, black),
    ),
    tube(p(x, y, 2.73), p(x, y, boilerZ + 0.31), 0.034, black),
    tube(p(x, y, boilerZ + 0.31), p(x, s * 0.64, boilerZ + 0.37), 0.034, black),
    tube(p(x, y, 1.68), p(x, s * 0.63, 1.44), 0.054, black),
  ]);
}
function details(s: number) {
  const y = s * 1.48;
  return part('trim:' + s, [
    box(-3.49, y - 0.035, 2.72, 1.21, 0.07, 0.057, green),

    box(-3.95, y - 0.03, 2.43, 0.2, 0.06, 0.044, T11.brass),
    box(4, s * 1.14 - 0.35, 1.54, 1.02, 0.7, 0.062, green),
    tube(p(4.5, s * 1.49, 1.17), p(4.5, s * 1.54, 1.17), 0.129, green),
  ]);
}
function lampHandle(x: number, y: number, z: number) {
  return [
    ...sides.map((s) =>
      tube(
        p(x, y + s * 0.085, z + 0.097),
        p(x, y + s * 0.085, z + 0.31),
        0.019,
        black,
      ),
    ),
    tube(p(x, y - 0.085, z + 0.31), p(x, y + 0.085, z + 0.31), 0.019, black),
  ];
}

function lampMount(s: number, x: number, y: number, z: number) {
  if (s < 0)
    return [
      box(x - 0.074, y - 0.107, z - 0.217, 0.23, 0.214, 0.06, black),
      box(-5.853, y - 0.06, z - 0.19, 0.096, 0.12, 0.28, black),
    ];
  return [
    tube(p(x, y, 1.32), p(x, y, z), 0.05, black),
    box(x - 0.104, y - 0.113, 1.33, 0.208, 0.226, 0.069, black),
  ];
}

function waterHatch(s: number) {
  const { x, y } = T161.water(s);
  return [
    ...roundedDeck(2.803, 2.855, green, 0.44, 0.19)
      .concat(roundedDeck(2.855, 2.857, black, 0.402, 0.152))
      .map((face) => ({
        ...face,
        points: face.points.map((q) => p(q.x + x, q.y + y, q.z)),
      })),
    ...[-0.28, 0.28].map((dx) =>
      tube(
        p(x + dx - 0.06, y - s * 0.216, 2.89),
        p(x + dx + 0.06, y - s * 0.216, 2.89),
        0.026,
        black,
      ),
    ),
  ];
}

function entrySteps(s: number) {
  return [
    ...[-4.15, -3.52].flatMap((x) => [
      box(x - 0.034, s * 1.436 - 0.087, 0.32, 0.068, 0.174, 1.15, red),
      tube(p(x, s * 1.49, 1.46), p(x, s * 1.49, 3.29), 0.026, black),
    ]),
    ...[0.32, 0.71, 1.1].map((z) =>
      box(-4.18, s * 1.43 - 0.12, z, 0.69, 0.24, 0.063, black),
    ),
  ];
}
