import { drillingDoor } from './s102-door';
import { borries } from '../shared/s101-borries';
import { compoundSignZ, upperLamp } from './s101-details';
import { rodChain } from './flat-rod';
import { expressGeometry } from '../shared/s3-geometry';
import { point } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { G3 as c, g3Part } from './g3-spec';
import { uprightRevolve, lengthRevolve, sidePrism } from './g3-shapes';

import { frontSkirt, compoundFirebox } from './s101-fittings';
import { line } from './s3-frame';

type Ten = 's10' | 's101' | 's102';

function boiler(key: Ten) {
  const { sand, chimney, doorX, boilerZ, boilerRadius, valve } =
    expressGeometry[key];
  const at = (x: number) => point(x, 0, boilerZ),
    seam = key === 's102' ? 6.29 : key === 's10' ? 6.88 : 6.9;
  return g3Part('boiler', [
    tube(at(-0.33), at(seam), boilerRadius, c.green),
    tube(at(seam), at(doorX + 0.02), 0.84, c.black),
    ...bands(boilerZ, seam, doorX, key === 's102'),
    ...(key === 's101'
      ? compoundFirebox()
      : [box(-0.33, -0.67, 1.49, 1.58, 1.34, 1.25, c.green)]),
    ...lowerFirebox(expressGeometry[key].drivers[0]),
    ...stack(chimney, boilerZ),
    ...dome(key),
    ...sandbox(sand, boilerZ),
    ...safetyValve(boilerZ, valve.z),
  ]);
}
function lowerFirebox(axle: number) {
  const x = axle + 1.3;
  return [
    ...sidePrism(
      [
        [x - 0.83, 1.51],
        [x + 0.61, 1.51],
        [x + 0.46, 0.58],
        [x + 0.34, 0.41],
        [x - 0.39, 0.41],
        [x - 0.61, 0.63],
      ],
      -0.62,
      0.62,
      c.black,
    ),
    ...[-1, 1].flatMap((s) => [
      box(x - 0.49, s * 0.65 - 0.026, 0.98, 0.98, 0.052, 0.34, c.red),
      box(x - 0.25, s * 0.65 - 0.026, 0.73, 0.5, 0.052, 0.25, c.darkRed),
      box(x - 0.4, s * 0.62 - 0.032, 0.5, 0.8, 0.064, 0.05, c.motion),
    ]),
  ];
}
function door(key: Ten, compound: boolean) {
  const { doorX: x, boilerZ: z } = expressGeometry[key];
  if (key === 's102') return drillingDoor();
  const at = (d: number) => point(x + d, 0, z);
  return g3Part('smokebox-door', [
    ...doorFace(x, z),
    ...(compound ? upperLamp() : []),
    tube(at(0.22), at(0.37), 0.073, c.gearSteel),
    tube(
      point(x + 0.34, 0, z - 0.18),
      point(x + 0.34, 0, z + 0.18),
      0.023,
      c.black,
    ),
    ...Array.from({ length: 12 }, (_, i) => {
      const a = (i * Math.PI) / 6;
      const p = (r: number) =>
        point(x + 0.107, r * Math.sin(a), z + r * Math.cos(a));
      return tube(p(0.7), p(0.84), 0.024, c.black);
    }),
    ...[-0.25, 0.25].map((h) =>
      tube(
        point(x + 0.22, 0.15, z + h),
        point(x + 0.1, 0.79, z + h),
        0.034,
        c.black,
      ),
    ),
  ]);
}
function pipes(key: Ten, s: number, vonBorries: boolean) {
  const compound = key === 's101';
  const spec = vonBorries ? borries : expressGeometry[key];
  const { numberX, doorX, boilerZ, cylinder } = spec;
  const y = s * 0.965,
    rail = boilerZ + 0.3,
    sign = key === 's102' ? boilerZ : compound ? compoundSignZ : boilerZ - 0.39;
  return g3Part('pipes:' + s, [
    tube(point(-0.33, y, rail), point(doorX - 0.06, y, rail), 0.023, c.black),
    ...[0.26, 1.91, 3.05, 4.52, 5.75, doorX - 1.9, doorX - 0.09].map((x) =>
      tube(point(x, s * 0.58, rail - 0.08), point(x, y, rail), 0.019, c.black),
    ),
    ...feed(s),
    ...(compound && s > 0 ? [] : reverser(s, cylinder.x, key, compound)),
    tube(
      point(numberX, s * (compound ? 0.56 : 0.62), sign),
      point(numberX, s * (compound ? 0.9 : 1.002), sign),
      0.086,
      c.black,
    ),
    ...(key === 's101'
      ? [...frontSkirt(s), ...(vonBorries ? [] : steamPipe(s))]
      : shortCover(s)),
    ...sandPipes(s, key),
    ...(key === 's102' ? drillingPipes(s) : []),
  ]);
}
export function tenEngine(key: Ten, vonBorries = false) {
  const compound = key === 's101';
  return [
    boiler(key),
    door(key, compound),
    pipes(key, -1, vonBorries),
    pipes(key, 1, vonBorries),
    g3Part(
      'pump',
      (key === 's10' ? [-1, 1] : [-1]).flatMap((s) => frontPump(key, s)),
    ),
  ];
}
function frontPump(key: Ten, s: number) {
  const high = key !== 's101',
    x = key === 's102' ? 2.45 : high ? 8.26 : 8.68,
    z = high ? 2.08 : 1.61;
  const at = (h: number) => point(x, s * (high ? 1.065 : 1.215), z + h);
  return [
    ...(high
      ? [0.37, 0.72].map((h) =>
          tube(at(h), point(x, s * 0.67, z + h), 0.052, c.black),
        )
      : [box(x - 0.19, s * 0.9 - 0.39, z - 0.055, 0.38, 0.78, 0.055, c.black)]),
    tube(at(0), at(0.98), 0.079, c.black),
    tube(at(0.04), at(0.46), 0.139, c.black),
    tube(at(0.595), at(0.94), 0.132, high ? c.black : c.green),
    ...(high
      ? []
      : [0.635, 0.87].map((h) => tube(at(h), at(h + 0.012), 0.135, c.lining))),
    ...[0.04, 0.13, 0.22, 0.31, 0.4, 0.595, 0.91].map((h) =>
      tube(at(h), at(h + 0.036), 0.154, c.black),
    ),
    tube(at(0.96), point(x, s * 0.48, z + 0.96), 0.043, c.black),
    tube(at(0.15), point(x, s * 0.48, z + 0.15), 0.053, c.black),
    tube(
      at(0.51),
      point(x, s * (high ? 1.177 : 1.32), z + 0.51),
      0.031,
      c.brass,
    ),
  ];
}

function stack(chimney: { x: number; z: number }, z: number) {
  return uprightRevolve(
    chimney.x,
    0,
    [
      [z + 0.7, 0.42],
      [z + 0.94, 0.275],
      [chimney.z - 0.07, 0.295],
      [chimney.z - 0.06, 0.33],
      [chimney.z, 0.33],
      [chimney.z, 0.24],
      [chimney.z - 0.23, 0.24],
    ],
    c.black,
  );
}

function dome(key: Ten) {
  const z = expressGeometry[key].boilerZ;
  return uprightRevolve(
    key === 's102' ? 3.48 : key === 's101' ? 5.85 : 5.6,
    0,
    [
      [z + 0.625, 0.53],
      [z + 0.84, 0.44],
      [z + 1.16, 0.44],
      [z + 1.23, 0.396],
      [z + 1.29, 0.23],
      [z + 1.3, 0],
    ],
    c.green,
  );
}

function doorFace(x: number, z: number) {
  return lengthRevolve(
    x,
    0,
    z,
    [
      [0, 0.825],
      [0.09, 0.825],
      [0.1, 0.77],
      [0.19, 0.56],
      [0.245, 0.19],
      [0.25, 0],
    ],
    c.black,
  );
}

function feed(s: number) {
  return line(
    [
      [-0.32, 3.15],
      [0.4, 3.05],
      [0.6, 2.55],
      [0.76, 2.46],
      [5.86, 2.46],
      [6.06, 2.59],
      [6.06, 3.31],
    ],
    s * 0.917,
    c.black,
    0.03,
  );
}

function reverser(s: number, x: number, key: Ten, compound: boolean) {
  if (key === 's102')
    return rodChain(
      [
        point(-0.32, s * 1.05, 2.5),
        point(5.41, s * 1.05, 2.4),
        point(5.53, s * 1.05, 2.08),
      ],
      c.motion,
      0.033,
    );
  return rodChain(
    [
      point(-0.32, s * 0.94, 2.62),
      point(0.95, s * 0.94, 2.46),
      point(x - 2.47, s * 0.94, 2.23),
      point(x - 2.13, s * 0.94, expressGeometry[key].deck),
    ],
    compound ? c.greenLight : c.steel,
    compound ? 0.022 : 0.035,
  );
}

function smokeSupport(s: number) {
  const x = expressGeometry.s10.numberX;
  const edge = (d: number) => [
    point(x + d * 0.5, s * 1.22, 2.08),
    point(x + d * 0.46, s * 1.06, 2.26),
    point(x + d * 0.39, s * 0.79, 2.67),
    point(x + d * 0.39, s * 0.54, 2.67),
    point(x + d * 0.5, s * 0.54, 2.08),
  ];
  const a = edge(s),
    b = edge(-s);
  return [
    surface(a, c.black),
    surface([...b].reverse(), c.black),
    ...a.map((p, i) => {
      const j = (i + 1) % a.length;
      return surface([p, b[i], b[j], a[j]], c.black);
    }),
  ];
}

function shortCover(s: number) {
  return [
    ...smokeSupport(s),
    tube(
      point(8.33, s * 0.35, 2.23),
      point(8.73, s * 0.35, 1.19),
      0.056,
      c.black,
    ),
    tube(
      point(7.76, s * 0.91, expressGeometry.s10.boilerZ - 0.02),
      point(8.14, s * 0.91, expressGeometry.s10.boilerZ - 0.02),
      0.031,
      c.greenLight,
    ),
  ];
}
function drillingPipes(s: number) {
  const { sand, deck } = expressGeometry.s102;
  const y = s * 0.935;
  return [
    ...[-0.22, 0.22].flatMap((d) => [
      tube(
        point(sand.x + d, y, deck),
        point(5.2 + d * 0.4, y, 1.58),
        0.023,
        c.red,
      ),
      tube(
        point(5.2 + d * 0.4, y, 1.58),
        point(5.2 + d * 0.4, s * 0.75, 0.17),
        0.023,
        c.red,
      ),
    ]),
    tube(
      point(-0.33, s * 1.04, 2.52),
      point(-0.33, s * 0.57, 2.52),
      0.05,
      c.black,
    ),
    box(5.48, s * 1.05 - 0.045, 1.94, 0.1, 0.09, 0.22, c.red),
  ];
}
function sandPipes(s: number, key: Ten) {
  const { sand, deck, boilerZ } = expressGeometry[key];
  const color = key === 's102' ? c.green : c.black;
  return [-0.22, 0.22].flatMap((d) => {
    const x = sand.x + d;
    const sleeve = key === 's102' ? 0.89 : 0.94;
    return [
      tube(
        point(x, s * 0.225, sand.z - 0.22),
        point(x, s * 0.86, boilerZ + 0.31),
        0.025,
        color,
      ),
      tube(
        point(x, s * 0.86, boilerZ + 0.31),
        point(x, s * 0.935, deck),
        0.025,
        color,
      ),
      tube(
        point(x, s * sleeve, boilerZ - 0.1),
        point(x, s * sleeve, boilerZ + 0.03),
        0.041,
        key === 's102' ? color : c.greenLight,
      ),
    ];
  });
}
function sandbox(sand: { x: number; z: number }, boilerZ: number) {
  return uprightRevolve(
    sand.x,
    0,
    [
      [boilerZ + 0.72, 0.45],
      [boilerZ + 0.89, 0.37],
      [sand.z - 0.1, 0.37],
      [sand.z - 0.043, 0.296],
    ],
    c.green,
  );
}
function steamPipe(s: number) {
  return line(
    [
      [7.35, 1.86],
      [6.68, 1.86],
      [6.5, 1.67],
      [6.5, 1.46],
    ],
    s * 1.1,
    c.black,
    0.097,
  );
}
function safetyValve(z: number, top: number) {
  return [
    tube(point(0.12, 0, z), point(0.12, 0, z + 0.875), 0.19, c.green),
    ...[-0.13, 0.13].map((y) =>
      tube(point(0.12, y, z + 0.855), point(0.12, y, top), 0.047, c.brass),
    ),
    tube(
      point(0.12, -0.19, top - 0.03),
      point(0.12, 0.19, top - 0.03),
      0.035,
      c.black,
    ),
  ];
}

function bands(z: number, seam: number, door: number, plainSmoke: boolean) {
  const at = (x: number) => point(x, 0, z);
  return [1.01, 2.13, 3.32, 4.52, 5.75, seam - 0.02, door - 0.05].flatMap(
    (x) => {
      const r = x < seam - 0.03 ? 0.824 : 0.854;
      const band = tube(at(x), at(x + 0.046), r, c.black);
      if (plainSmoke && x >= seam - 0.03) return [band];
      return [band, tube(at(x + 0.015), at(x + 0.031), r + 0.005, c.lining)];
    },
  );
}
