import { S1 as g } from '../shared/s1-geometry';
import { point, type Part } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { G3 as c, g3Part } from './g3-spec';
import { axles } from './g3-wheels';
import { g81Wheel } from './g81-wheel';
import { g81Phase } from './g81-motion-points';
import { flutedRod } from './p8-running-gear';
import { sidePrism } from './g3-shapes';
import { ends } from './g3-frame';

const S1_REST = -1.65;

export function s1Wheels(rotation: number, moving: boolean) {
  const phase = rotation + S1_REST;
  const wheel = (x: number, r: number, parent: string, driven = false) =>
    [-1, 1].flatMap((s) =>
      g81Wheel(
        x,
        r,
        s,
        driven,
        (phase * g.radius) / r,
        !moving,
        driven ? 20 : 10,
      ).map((p) => ({ ...p, parent: 'g3:' + parent })),
    );
  return [
    ...g.drivers.flatMap((x) => wheel(x, g.radius, 'engine', true)),
    ...wheel(g.leading, g.leadingRadius, 'engine'),
    ...g.tenderAxles.flatMap((x) => wheel(x, g.tenderRadius, 'tender')),
    ...[-1, 1].flatMap((s) => [...rods(s, rotation), insideGear(s, phase)]),
  ];
}

export function s1RodPoints(s: number, phase: number) {
  const rotation = phase + S1_REST;
  const a = g81Phase(s, rotation),
    crank = g.stroke / 2;
  const [rear, pin] = g.drivers.map((x) =>
    point(x + crank * Math.cos(a), s * 1.01, g.radius + crank * Math.sin(a)),
  );
  const y = s * 1.14;
  const shoe = point(
    pin.x + Math.sqrt(1.7 ** 2 - (pin.z - g.radius) ** 2),
    y,
    g.radius,
  );
  return { rear, pin, shoe };
}

function rods(s: number, rotation: number) {
  const { rear, pin, shoe } = s1RodPoints(s, rotation);
  const y = shoe.y;
  return [
    g3Part('coupling-rods:' + s, flutedRod(rear, pin, s, 0.06, c.gearSteel)),
    g3Part('connecting-rod:' + s, [
      ...flutedRod({ ...pin, y }, shoe, s, 0.07, c.gearSteel),
      ...[rear, pin].map((p) =>
        tube(
          { ...p, y: s * 0.84 },
          { ...p, y: p === pin ? s * 1.22 : s * 1.08 },
          0.09,
          c.red,
        ),
      ),
      tube(shoe, point(5.52, y, g.radius), 0.04, c.gearSteel),
      box(shoe.x - 0.11, y - 0.08, 0.89, 0.22, 0.16, 0.18, c.gearSteel),
    ]),
  ];
}

function cylinders(s: number) {
  const at = (x: number) => point(x, s * 1.14, g.radius);
  return [
    tube(at(5.49), at(6.32), 0.31, c.greenLight),
    ...[5.51, 6.25].map((x) => tube(at(x), at(x + 0.04), 0.33, c.lining)),
    tube(at(6.32), at(6.39), 0.245, c.black),
    tube(at(6.39), at(6.46), 0.08, c.brass),
    ...[0.86, 1.08].map((z) =>
      box(4.19, s * 1.14 - 0.06, z, 1.31, 0.12, 0.035, c.gearSteel),
    ),
    tube(
      point(6.16, s * 1.14, 0.73),
      point(6.16, s * 1.14, 0.65),
      0.032,
      c.brass,
    ),
  ];
}

function splasher(x: number, s: number) {
  const start = Math.asin((1.22 - g.radius) / 1.06);
  const arc = Array.from({ length: 19 }, (_, i) => {
    const a = start + (i * (Math.PI - 2 * start)) / 18;
    return [x + 1.06 * Math.cos(a), g.radius + 1.06 * Math.sin(a)] as [
      number,
      number,
    ];
  });
  const p = (i: number, y: number) => point(arc[i][0], s * y, arc[i][1]);
  return [
    ...sidePrism(arc, s * 0.89, s * 0.92, c.green),
    ...arc
      .slice(1)
      .flatMap((_, i) => [
        surface(
          [p(i, 0.66), p(i, 0.92), p(i + 1, 0.92), p(i + 1, 0.66)],
          c.green,
        ),
        tube(p(i, 0.924), p(i + 1, 0.924), 0.014, c.lining),
      ]),
  ];
}

const profile = [
  [0.4, 1.23],
  [0.92, 1.23],
  [0.92, 1.49],
  [3.22, 1.49],
  [3.52, 1.29],
  [6.38, 1.29],
  [6.59, 1.19],
  [6.72, 1.19],
];
function boardEdge(i: number, s: number) {
  const [x, z] = profile[i],
    [next, top] = profile[i + 1];
  const y = s * 1.34;
  if (x === next)
    return box(x - 0.037, y - 0.015, z - 0.075, 0.037, 0.03, top - z, c.red);
  return surface(
    [
      point(x, y, z),
      point(x, y, z - 0.075),
      point(next, y, top - 0.075),
      point(next, y, top),
    ],
    c.red,
  );
}

function board(s: number) {
  const at = (i: number, y: number, dz = 0) =>
    point(profile[i][0], s * y, profile[i][1] + dz);
  return profile
    .slice(1)
    .flatMap((_, i) => [
      surface(
        [at(i, 0.92), at(i, 1.34), at(i + 1, 1.34), at(i + 1, 0.92)],
        c.black,
      ),
      boardEdge(i, s),
      tube(at(i, 1.345), at(i + 1, 1.345), 0.016, c.lining),
    ]);
}

function brakes(s: number) {
  const p = (x: number, z: number) => point(x, s * 0.94, z);
  return [
    tube(p(-0.49, 0.45), p(3.96, 0.29), 0.028, c.darkRed),
    ...g.drivers.flatMap((x) => [
      tube(p(x + 0.98, 0.31), p(x + 1.07, 1.2), 0.035, c.darkRed),
      box(x + 1.005, s * 0.78 - 0.09, 0.73, 0.08, 0.18, 0.4, c.black),
    ]),
  ];
}

function side(s: number) {
  return [
    box(g.joint, s * 0.55 - 0.06, 0.67, g.front - g.joint, 0.12, 0.51, c.red),
    box(4.01, s * 0.72 - 0.2, 1.2, 2.4, 0.4, 0.09, c.black),
    box(0.42, s * 0.55 - 0.06, 1.18, 5.15, 0.12, 0.28, c.darkRed),
    ...board(s),
    ...brakes(s),
    box(6.48, s * 0.78 - 0.05, 0.15, 0.08, 0.1, 0.86, c.red),
    ...g.drivers.flatMap((x) => splasher(x, s)),
  ];
}

export function s1Frame(): Part[] {
  return [
    g3Part('frame', [
      ...axles(g.drivers, g.radius),
      ...axles([g.leading], g.leadingRadius),
      box(g.joint, -0.47, 0.87, 1.3, 0.94, 0.32, c.black),
      box(6.36, -1.34, 1.13, 0.36, 2.68, 0.06, c.black),
      ...[-1, 1].flatMap(side),
    ]),
    ...[-1, 1].map((s) => g3Part('cylinder:' + s, cylinders(s))),
    ...ends(1, g.front),
    ...ends(-1, g.rear, 0.65),
  ];
}

function insideGear(s: number, rotation: number) {
  const phase = g81Phase(s, rotation) + Math.PI / 2;
  const x = g.drivers[1];
  const pin = point(
    x + 0.062 * Math.cos(phase),
    s * 0.32,
    g.radius + 0.062 * Math.sin(phase),
  );
  const slide = point(pin.x + 2.42, pin.y, 1.14);
  return g3Part('eccentric:' + s, [
    tube(
      { ...pin, y: pin.y - 0.06 },
      { ...pin, y: pin.y + 0.06 },
      0.155,
      c.darkRed,
    ),
    tube(pin, slide, 0.037, c.gearSteel),
    tube(slide, point(5.89, pin.y, 1.14), 0.044, c.gearSteel),
  ]);
}
