import { S1 as g } from '../shared/s1-geometry';
import { point, type Vec3 } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { G3 as c, g3Part } from './g3-spec';
import { g3CabFront } from './g3-cab-front';
import { roof as cabRoof } from './g3-cab';
import { cabSides, cabDrop } from './s1-cab';
import { smokeboxFittings } from './g3-smokebox';
import { uprightRevolve } from './g3-shapes';
import { turned } from './s9-hatches';
import { fireboxBackhead } from './cab-interior';

const { sand, chimney } = g;
export const sandHinge = point(sand.x, -0.36, sand.z - 0.02);
const crown = 2.69;
const at = (x: number) => point(x, 0, 2);
export const cabPoint = (p: Vec3) => point(p.x + 0.266, p.y, p.z + 0.04);

function sandBox() {
  const z = sandHinge.z;
  return g3Part('sand-box', [
    box(sand.x - 0.32, -0.32, 2.56, 0.64, 0.64, 0.16, c.green),
    ...[-1, 1].flatMap((s) => [
      box(sand.x - 0.32, s * 0.3 - 0.02, 2.72, 0.64, 0.04, z - 2.72, c.green),
      box(sand.x + s * 0.3 - 0.02, -0.28, 2.72, 0.04, 0.56, z - 2.72, c.green),
    ]),
  ]);
}

export function sandLid(open = 0) {
  const z = sandHinge.z;
  const corners = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ].map(([x, y]) => point(sand.x + x * 0.36, y * 0.36, z + 0.04));
  const peak = point(sand.x, 0, z + 0.1);
  const lid = g3Part('sand-lid', [
    box(sand.x - 0.36, -0.36, z, 0.72, 0.72, 0.04, c.green),
    ...corners.map((p, i) => surface([p, corners[(i + 1) % 4], peak], c.green)),
    tube(peak, point(sand.x, 0, z + 0.15), 0.025, c.green),
  ]);
  return turned(lid, sandHinge, open * Math.PI * 0.48, 'x');
}

function saddle() {
  const profile = [
    [1.1, 1.29],
    [0.69, 1.94],
    [-0.69, 1.94],
    [-1.1, 1.29],
  ];
  const end = (x: number) => profile.map(([y, z]) => point(x, y, z));
  const rear = end(5.56),
    front = end(6.37);
  return [
    surface(front, c.black),
    surface([...rear].reverse(), c.black),
    ...rear.map((p, i) => {
      const j = (i + 1) % rear.length;
      return surface([p, rear[j], front[j], front[i]], c.black);
    }),
  ];
}

function boiler() {
  return [
    tube(at(1.95), at(5.55), 0.69, c.green),
    ...[1.99, 2.98, 4.59, 5.51].map((x) =>
      tube(at(x), at(x + 0.034), 0.704, c.lining),
    ),
    tube(at(5.55), at(6.39), 0.715, c.black),
    ...saddle(),
    box(-0.15, -0.62, 1.22, 2.12, 1.24, 0.85, c.green),
    tube(point(-0.15, 0, 2.07), point(1.97, 0, 2.07), 0.62, c.green),
    box(0.52, -0.42, 0.44, 1.43, 0.84, 0.78, c.black),
  ];
}

function fittingsOnTop() {
  return [
    stack(),
    dome(),
    sandBox(),
    g3Part(
      'safety-valve',
      [-1, 1].map((s) =>
        tube(
          point(g.valve.x, s * 0.12, crown - 0.05),
          point(g.valve.x, s * 0.12, g.valve.z),
          0.045,
          c.brass,
        ),
      ),
    ),
  ];
}

function pipes(s: number) {
  const p = (x: number, z: number, y = 0.73) => point(x, s * y, z);
  return [
    tube(p(0.44, 2.52), p(5.47, 2.52), 0.024, c.green),
    ...[0.61, 2.21, 3.98, 5.32].map((x) =>
      tube(p(x, 2.52, 0.4), p(x, 2.52), 0.022, c.green),
    ),
    tube(p(0.44, 2.18), p(3.22, 2.18), 0.029, c.copper),
    tube(p(3.22, 2.18), p(3.89, 2.03), 0.029, c.copper),
    tube(p(3.89, 2.03), p(4.36, 1.74), 0.029, c.copper),
    tube(p(sand.x, 2.81, 0.31), p(sand.x, 2.39), 0.025, c.green),
    tube(p(3.99, 2.39), p(4.02, 0.18), 0.025, c.black),
    ...[0.77, 1.43].flatMap((x) =>
      [x - 0.11, x + 0.11].map((a) =>
        tube(p(a, 2.31, 0.55), p(a, 2.31, 0.608), 0.075, c.greenLight),
      ),
    ),
  ];
}

function pump() {
  const p = (z: number) => point(4.94, 1, z);
  return [
    tube(p(1.29), p(2.05), 0.115, c.black),
    tube(p(1.31), p(1.57), 0.16, c.black),
    tube(p(1.76), p(2.01), 0.16, c.black),
    ...[1.32, 1.56, 1.77, 2.01].map((z) =>
      tube(p(z), p(z + 0.032), 0.18, c.black),
    ),
    tube(p(1.86), point(5.22, 0.95, 1.86), 0.025, c.black),
    tube(point(5.22, 0.95, 1.86), point(5.54, 0.76, 1.63), 0.025, c.black),
  ];
}

function cab() {
  const top = cabPoint(point(0, 0, -cabDrop));
  return [
    ...cabSides(),
    g3Part('cab-front', g3CabFront(c.deckZ + cabDrop), 'engine', top),
    g3Part('cab-roof', cabRoof(), 'engine', top),
    g3Part('cab-floor', [
      box(g.joint, -1.34, 1.19, 0.52, 2.68, 0.04, c.black),
      box(-0.58, -0.65, 1.19, 1.03, 1.3, 0.04, c.black),
      ...[-1, 1].map((s) =>
        box(-0.58, s * 1.13 - 0.21, 1.19, 1.03, 0.42, 0.04, c.black),
      ),
    ]),
    vent(),
  ];
}

const chamberOffset = point(-0.11, 0, 0.12);
export const chamberHinge = point(
  c.smokeboxFront + 0.14 + chamberOffset.x,
  0.63,
  c.boilerZ + chamberOffset.z,
);
const chamber = smokeboxFittings().map((p) => ({
  ...p,
  origin: chamberOffset,
}));
export const chamberDoor = chamber.find((p) =>
  p.id.endsWith(':smokebox-door'),
)!;

export function engineBody() {
  return [
    ...cab(),
    ...fittingsOnTop(),
    ...chamber.filter((p) => p !== chamberDoor),
    g3Part('boiler', boiler()),
    g3Part('backhead', [
      fireboxBackhead({
        x: -0.155,
        half: 0.62,
        bottom: 1.23,
        shoulder: 2.07,
        top: crown,
      }),
    ]),
    g3Part('pump', pump()),
    g3Part('feed-pipes', [-1, 1].flatMap(pipes)),
  ];
}

function stack() {
  return g3Part(
    'chimney',
    uprightRevolve(
      chimney.x,
      0,
      [
        [2.61, 0.35],
        [2.76, 0.32],
        [2.86, 0.22],
        [3.02, 0.18],
        [4.1, 0.29],
        [4.1, 0.315],
        [chimney.z, 0.315],
        [chimney.z, 0.25],
      ],
      c.black,
    ),
  );
}

function dome() {
  return g3Part(
    'steam-dome',
    uprightRevolve(
      2.73,
      0,
      [
        [2.54, 0.47],
        [2.66, 0.42],
        [3.26, 0.42],
        [3.35, 0.38],
        [3.4, 0.28],
        [3.41, 0.04],
        [3.49, 0.04],
      ],
      c.green,
    ),
  );
}

function vent() {
  return g3Part(
    'cab-roof-vent',
    uprightRevolve(
      -0.55,
      0,
      [
        [3.71 - cabDrop, 0.15],
        [3.83 - cabDrop, 0.1],
        [3.87 - cabDrop, 0.17],
        [3.92 - cabDrop, 0.06],
      ],
      c.black,
    ),
  );
}
