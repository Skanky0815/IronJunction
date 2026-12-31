import { cabRise } from './g72-cab';
import { G71, G73 } from '../shared/g9-geometry';
import { G81 as c } from './g81-spec';
import { point as p } from './modular/assembly';
import { box, surface } from './platform-primitives';
import { sidePrism } from './g3-shapes';
export function g71Frame(compound: boolean, dx = 0) {
  return [
    ...(compound
      ? [
          box(-1.04 + dx, -1.23, 1.08, 1.06, 2.46, 0.115, c.red),
          box(0.02 + dx, -0.91, 1.08, 0.725 - dx, 1.82, 0.115, c.red),
        ]
      : [box(-1.04, -1.23, 1.08, 1.785, 2.46, 0.115, c.red)]),
    ...(compound
      ? [
          box(7.87, -0.92, 1.15, 0.11, 1.84, 0.165, c.black),
          box(7.97, -0.92, 1.15, 0.605, 1.84, 0.04, c.black),
        ]
      : [box(6.56, -0.92, 1.15, 2.015, 1.84, 0.04, c.black)]),
    box(dx ? 8.33 : 8.15, -0.76, 0.29, 0.12, 1.52, 0.095, c.red),
    ...[-1, 1].flatMap((s) => side(s, compound, dx)),
  ];
}
function side(s: number, compound: boolean, dx: number) {
  const y = s * 0.55;
  return [
    box(-1.04 + dx, y - 0.065, 0.88, 9.52 - dx, 0.13, 0.27, c.red),
    box(7.7, y - 0.065, 0.35, 0.72, 0.13, 0.55, c.red),
    box(dx ? 8.34 : 8.16, s * 0.73 - 0.04, 0.14, 0.12, 0.08, 0.84, c.red),
    ...(compound ? raisedBoards(s, dx) : boards(s)),
    ...[2.34, 3.8, 5.27]
      .map((x) => (dx ? x - G73.setback : x))
      .flatMap((x) =>
        compound
          ? [
              box(x - 0.057, y - 0.09, 1.15, 0.114, 0.18, 0.165, c.red),
              box(x - 0.115, s * 0.39 - 0.13, 1.15, 0.23, 0.26, 0.43, c.black),
            ]
          : [
              box(x - 0.057, y - 0.15, 1.15, 0.114, 0.24, 0.31, c.red),
              box(x - 0.115, y - 0.24, 1.43, 0.23, 0.26, 0.115, c.darkRed),
            ],
      ),
    ...axleSupports(s, compound, dx ? G73.setback : 0),
  ];
}
function axleSupports(s: number, compound: boolean, setback: number) {
  const y = s * 0.55;
  return G71.drivers.flatMap((axle, i) => {
    const x = axle - setback;
    const from = i ? G71.drivers[i - 1] + 0.41 : 0.745;
    const support = (start: number, length: number) =>
      box(start, s * 0.73 - 0.19, 1.15, length, 0.38, 0.04, c.black);
    return [
      box(x - 0.22, y - 0.09, 0.43, 0.44, 0.18, 0.5, c.darkRed),
      box(x - 0.43, y - 0.1, 1.02, 0.86, 0.2, 0.11, c.red),
      ...(compound
        ? [box(x - 0.07, y - 0.08, 1.15, 0.14, 0.16, 0.17, c.red)]
        : [support(from, x - 0.41 - from), ...arch(x, s)]),
      ...(!compound && i === 3 ? [support(6.454, 0.106)] : []),
    ];
  });
}
function arch(x: number, s: number) {
  const profile = Array.from({ length: 11 }, (_, i): [number, number] => {
    const dx = (i - 5) * 0.082;
    return [x + dx, 0.625 + Math.sqrt(0.69 ** 2 - dx ** 2)];
  });
  return sidePrism(profile, s * 0.64, s * 0.935, c.green);
}
export function apron(s: number, compound = false) {
  const base = compound ? 1.36 : 1.19;
  const triangle = (x: number) => [
    p(x, s * 0.8, compound ? 2.23 : 2.09),
    p(x, s * (compound ? 1.23 : 1.13), base),
    p(x, s * 0.47, base),
  ];
  const a = triangle(compound ? 6.87 : 6.97),
    b = triangle(compound ? 7.61 : 7.53);
  return [
    surface(a, c.black),
    surface([...b].reverse(), c.black),
    ...a.map((v, i) =>
      surface([v, b[i], b[(i + 1) % 3], a[(i + 1) % 3]], c.black),
    ),
  ];
}
function boards(s: number) {
  const y = s * 1.14 - 0.22;
  return [
    box(0.745, y, 1.125, 7.83, 0.44, 0.049, c.red),
    box(0.745, y, 1.174, 7.83, 0.44, 0.016, c.black),
  ];
}

function raisedEdge(dx: number): [number, number][] {
  return [
    ...(dx
      ? ([
          [-1.012 + dx, 1.36],
          [0.738 + dx, 1.36],
        ] as [number, number][])
      : cabRise),
    [7.89, 1.36],
    [7.96, 1.34],
    [8, 1.21],
    [8.07, 1.19],
    [8.575, 1.19],
  ];
}
function raisedBoards(s: number, dx: number) {
  const edge = raisedEdge(dx);
  const y = s * 1.36;
  return edge.slice(1).flatMap(([x, z], i) => {
    const [a, h] = edge[i];
    const inside = s * (dx && i === 0 ? 1.23 : x === 7.89 ? 0.56 : 0.92);
    return sidePrism(
      [
        [a, h],
        [x, z],
        [x, z - 0.045],
        [a, h - 0.045],
      ],
      inside,
      y,
      c.red,
    ).map((face, index) => (index === 2 ? { ...face, color: c.black } : face));
  });
}
