import { squareHandleLamp } from './loco-lamp-shapes';
import { point } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { G3, g3Part } from './g3-spec';
import { lengthRevolve, uprightRevolve } from './g3-shapes';

const RADIUS = G3.boilerRadius + 0.03;
const DOOR = 0.64;
const RIM = G3.boilerZ + 2.37;
const SADDLE_FROM = G3.cylinderRear - 0.1;
const SADDLE_BOTTOM = 0.95;
const SADDLE_TOP = G3.boilerZ + 0.1;

export function g3Smokebox() {
  return [
    g3Part('smokebox', smokebox()),
    ...smokeboxFittings(true),
    g3Part('top-lamp', squareHandleLamp(6.48, 0, 2.89, 0.16)),
    g3Part('chimney', chimney()),
  ];
}

export function smokeboxFittings(wheel = false) {
  return [
    g3Part('smokebox-rivets', rivets()),
    g3Part('smokebox-door', door(wheel)),
  ];
}

function smokebox() {
  const z = G3.boilerZ;
  return [
    tube(
      point(G3.smokeboxRear, 0, z),
      point(G3.smokeboxFront, 0, z),
      RADIUS,
      G3.black,
    ),
    ...saddle(),
    tube(
      point(G3.smokeboxFront - 0.02, 0, z),
      point(G3.smokeboxFront + 0.02, 0, z),
      RADIUS + 0.02,
      G3.black,
    ),
  ];
}

function saddle() {
  const face = (x: number) => [
    point(x, -1.0, SADDLE_BOTTOM),
    point(x, 1.0, SADDLE_BOTTOM),
    point(x, 0.7, SADDLE_TOP),
    point(x, -0.7, SADDLE_TOP),
  ];
  const front = face(G3.smokeboxFront - 0.02),
    rear = face(SADDLE_FROM);
  return [
    surface(front, G3.black),
    surface([...rear].reverse(), G3.black),
    ...front.map((p, i) =>
      surface([p, rear[i], rear[(i + 1) % 4], front[(i + 1) % 4]], G3.black),
    ),
  ];
}

function rivets() {
  return [G3.smokeboxRear + 0.05, G3.smokeboxFront - 0.06].flatMap((x) =>
    Array.from({ length: 18 }, (_, i) => {
      const a = (i * Math.PI) / 9;
      const p = (r: number) =>
        point(x, Math.cos(a) * r, G3.boilerZ + Math.sin(a) * r);
      return tube(p(RADIUS), p(RADIUS + 0.014), 0.014, G3.black);
    }),
  );
}

function door(wheel: boolean) {
  const x = G3.smokeboxFront + 0.02,
    z = G3.boilerZ;
  return [
    ...lengthRevolve(
      x,
      0,
      z,
      [
        [0, DOOR],
        [0.04, DOOR],
        [0.1, DOOR * 0.75],
        [0.13, DOOR * 0.35],
        [0.14, 0],
      ],
      G3.black,
    ),
    tube(point(x + 0.13, 0, z), point(x + 0.24, 0, z), 0.03, G3.steel),
    ...lock(x, z, wheel),
    ...[-0.32, 0.32].map((dz) =>
      box(x + 0.02, 0.05, z + dz - 0.03, 0.06, DOOR - 0.02, 0.06, G3.black),
    ),
  ];
}

function chimney() {
  const x = G3.chimneyX,
    crown = G3.boilerZ + RADIUS;
  return uprightRevolve(
    x,
    0,
    [
      [crown - 0.15, 0.42],
      [crown + 0.03, 0.42],
      [crown + 0.1, 0.27],
      [crown + 0.22, 0.2],
      [RIM - 0.3, 0.255],
      [RIM - 0.08, 0.28],
      [RIM - 0.08, 0.3],
      [RIM, 0.3],
      [RIM, 0.24],
    ],
    G3.black,
  );
}

export function doorWheel(x: number, z: number, color: number) {
  const at = (i: number) =>
    point(
      x,
      0.106 * Math.cos((i * Math.PI) / 8),
      z + 0.106 * Math.sin((i * Math.PI) / 8),
    );
  return [
    ...Array.from({ length: 16 }, (_, i) =>
      tube(at(i), at(i + 1), 0.015, color),
    ),
    ...[0, 4].map((i) => tube(at(i), at(i + 8), 0.012, color)),
    tube(point(x - 0.09, 0, z), point(x + 0.035, 0, z), 0.031, color),
  ];
}
function lock(x: number, z: number, wheel: boolean) {
  return wheel
    ? doorWheel(x + 0.24, z, G3.brass)
    : [
        tube(
          point(x + 0.24, -0.18, z),
          point(x + 0.24, 0.18, z),
          0.022,
          G3.steel,
        ),
      ];
}
