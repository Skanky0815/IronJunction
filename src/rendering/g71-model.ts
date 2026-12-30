import { g71Frame, apron } from './g71-frame';
import { sidePrism, lengthRevolve, uprightRevolve } from './g3-shapes';
import { doorWheel } from './g3-smokebox';
import { g3CabFront } from './g3-cab-front';
import { squareHandleLamp } from './loco-lamp-shapes';
import { G71, G72 } from '../shared/g9-geometry';
import { G81 as c, g81Part } from './g81-spec';
import { point as p, type Part } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { sandLine } from './goods-fittings';
const z = 2.2;
const r = 0.79;

function insetFront(shape: Part['shapes'][number]) {
  const fit = (v: Part['origin']) => p(v.x, v.y * 0.96, v.z);
  if (shape.kind === 'surface')
    return { ...shape, points: shape.points.map(fit) };
  if (shape.kind === 'tube')
    return { ...shape, from: fit(shape.from), to: fit(shape.to) };
  return shape;
}

export function g71Cab(floor = 1.23) {
  return g81Part(
    'cab-front',
    [
      ...(floor === 1.36
        ? g3CabFront(floor).map(insetFront)
        : g3CabFront(floor)),
      ...(floor === 1.36
        ? [-1, 1].map((s) =>
            box(
              0.17,
              s * 1.265 - 0.035,
              floor,
              0.023,
              0.07,
              3.44 - floor,
              c.green,
            ),
          )
        : []),
      box(0.15, -1.3, 3.44, 0.05, 2.6, 0.088, c.green),
      box(0.15, -0.62, floor, 0.05, 1.24, 1.72 - floor, c.green),
    ],
    'engine',
    p(0.55),
  );
}
function door() {
  return [
    tube(p(7.96, 0, z), p(8.02, 0, z), 0.838, c.black),
    ...lengthRevolve(
      8.02,
      0,
      z,
      [
        [0, 0.691],
        [0.05, 0.691],
        [0.102, 0.54],
        [0.145, 0.24],
        [0.15, 0],
      ],
      c.black,
    ),
    ...[-0.31, 0.31].map((h) =>
      box(8.075, 0.18, z + h - 0.03, 0.078, 0.49, 0.06, c.black),
    ),
    tube(p(8.1, 0.657, 1.82), p(8.1, 0.657, 2.58), 0.032, c.black),
    ...Array.from({ length: 12 }, (_, i) => {
      const a = (i * Math.PI) / 6,
        at = (x: number, r: number) =>
          p(x, r * Math.cos(a), z + r * Math.sin(a));
      return tube(at(8.028, 0.788), at(8.103, 0.642), 0.023, c.black);
    }),
    ...doorWheel(8.24, z, c.steel),
  ];
}
function braces(s: number) {
  return sidePrism(
    [
      [-1.95, 3.52],
      [-1, 3.52],
      [-1, 3.06],
      [-1.08, 3.23],
      [-1.2, 3.34],
      [-1.44, 3.41],
    ],
    s * 1.225,
    s * 1.275,
    c.green,
  );
}
function barrel(end: number) {
  const bands = [1.16, 2.52, 3.98, end === 6.69 ? 5.84 : 5.69, end - 0.04];
  return [
    tube(p(0.65, 0, z), p(end + 0.01, 0, z), r, c.green),
    ...bands.map((x) =>
      tube(p(x, 0, z), p(x + 0.044, 0, z), r + 0.012, c.black),
    ),
    ...[-1, 1].flatMap((s) => [
      tube(p(0.98, s * 0.79, 2.55), p(0.75, s * 0.75, 2.29), 0.024, c.green),
      tube(p(0.98, s * 0.79, 2.55), p(end, s * 0.79, 2.55), 0.024, c.green),
      ...bands.map((x) =>
        tube(p(x, s * 0.62, 2.55), p(x, s * 0.79, 2.55), 0.022, c.black),
      ),
    ]),
  ];
}
function pipes(s: number) {
  const at = (x: number, y: number, h: number) => p(x, s * y, h);
  return [
    tube(at(1.05, 0.58, 1.46), at(6.91, 0.58, 1.46), 0.032, c.greenLight),
    ...[2.34, 3.8, 5.27].map((x) =>
      tube(at(x, 0.58, 1.46), at(x, 0.38, 1.55), 0.025, c.black),
    ),
    ...sandLine(s, 6.12, 5.27, z, r),
    tube(at(0.68, 0.84, 2.28), at(5.96, 0.84, 1.91), 0.02, c.black),
    tube(at(0.71, 0.79, 1.91), at(6.59, 0.79, 1.91), 0.029, c.greenLight),
    tube(at(6.59, 0.79, 1.91), at(6.59, 0.74, 2.43), 0.029, c.greenLight),
    tube(at(-1.04, 1.26, 1.22), at(-1.04, 1.26, 2.49), 0.024, c.greenLight),
  ];
}
function shell(id: string, compound: boolean) {
  const end = compound ? 6.39 : 6.69;
  switch (id) {
    case 'boiler':
      return barrel(end);
    case 'boiler-lines':
      return [-1, 1].flatMap(pipes);
    case 'smokebox':
      return [
        tube(p(end, 0, z), p(7.98, 0, z), 0.82, c.black),
        box(6.82, -0.47, 1.19, 1.15, 0.94, 0.72, c.black),
      ];
    default:
      return topFittings(id, compound);
  }
}
function topFittings(id: string, compound: boolean) {
  switch (id) {
    case 'engine-frame':
      return g71Frame(compound);
    case 'apron:-1':
      return apron(-1, compound);
    case 'apron:1':
      return apron(1, compound);
    case 'lamp:1:-1':
      return squareHandleLamp(8.35, -1.02, 1.38, 0.05);
    case 'lamp:1:1':
      return squareHandleLamp(8.35, 1.02, 1.38, 0.05);
    case 'smokebox-door':
      return door();
    case 'chimney':
      return chimney();
    case 'steam-dome':
      return dome(compound ? 4.65 : 4.99);
    case 'cab-vent':
      return [
        ...[-1, 1].flatMap(braces),
        tube(p(-0.67, 0, 3.74), p(-0.67, 0, 3.94), 0.045, c.black),
      ];
  }
}
export function g71Body(q: Part, compound = false) {
  const id = q.id.slice(4);
  const shapes = shell(id, compound);
  if (shapes) return g81Part(id, shapes);
  const move = (dx: number, dz: number) => ({
    ...q,
    origin: p(q.origin.x + dx, q.origin.y, q.origin.z + dz),
  });
  if (id === 'sand-box:1' || id === 'sand-lid:1') return move(1.42, -0.59);

  if (id === 'safety-valves' || id === 'second-cab-fitting')
    return move(2 * (compound ? G72 : G71).shift, -0.42);
  if (id.startsWith('nameplate:')) {
    if (compound) {
      const s = id.endsWith(':-1') ? -1 : 1;
      return g81Part(id, [
        box(7.285, s * 0.828 - 0.014, 2.295, 0.68, 0.028, 0.27, c.black),
        ...[7.34, 7.87].map((x) =>
          tube(p(x, s * 0.73, 2.43), p(x, s * 0.82, 2.43), 0.032, c.black),
        ),
      ]);
    }
    const plate = move(0, -0.3);
    plate.origin.y = id.endsWith(':-1') ? 0.041 : -0.041;
    return plate;
  }

  return q;
}
export function keepG71Part(q: Part) {
  return !/^g81:(boiler-lining|handrail-supports|front-lamp-sheet|door-hardware|underfloor-tank|air-pump|feed-pump)/.test(
    q.id,
  );
}
function chimney() {
  return uprightRevolve(
    7.41,
    0,
    [
      [2.86, 0.365],
      [2.98, 0.32],
      [3.22, 0.215],
      [3.35, 0.203],
      [3.35, 0.23],
      [3.39, 0.23],
      [3.39, 0.206],
      [4.15, 0.282],
      [4.15, 0.303],
      [4.2, 0.303],
      [4.2, 0.245],
    ],
    c.black,
  );
}
function dome(x: number) {
  return uprightRevolve(
    x,
    0,
    [
      [2.81, 0.47],
      [2.94, 0.436],
      [3.03, 0.389],
      [3.68, 0.388],
      [3.75, 0.361],
      [3.8, 0.278],
      [3.83, 0.135],
    ],
    c.green,
  );
}
export function g71Pan() {
  return g81Part('firebox-underbody', [
    ...sidePrism(
      [
        [-0.48, 1.1],
        [-0.16, 0.65],
        [0.67, 0.68],
        [0.81, 1.1],
      ],
      -0.52,
      0.52,
      c.black,
    ),
    ...[-1, 1].flatMap(panSide),
  ]);
}
function panSide(s: number) {
  const at = (x: number, h: number) => p(x, s * 0.626, h);
  return [
    ...sidePrism(
      [
        [-0.94, 1.1],
        [-0.69, 0.75],
        [0.79, 0.52],
        [1.29, 0.87],
        [1.29, 1.1],
      ],
      s * 0.54,
      s * 0.61,
      c.red,
    ),
    tube(at(-0.61, 0.79), at(0.75, 0.58), 0.028, c.darkRed),
    tube(at(0.75, 0.58), at(0.16, 1.04), 0.028, c.darkRed),
  ];
}
