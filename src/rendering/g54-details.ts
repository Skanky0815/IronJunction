import { G54 as g } from '../shared/s1-geometry';
import { G3 as c, g3Part } from './g3-spec';
import { point } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { sidePrism } from './g3-shapes';
import { windowCorners } from './s1-cab';
import { CAB_FLOOR } from './cab-interior';
import { CAB_GLASS_ALPHA } from './p8-cab-front';
import { panelContour } from './prussian-panel';
import { cabDeck } from './g51-model';
import { squareHandleLamp } from './loco-lamp-shapes';

const rear = -1.31,
  front = 0.446 + g.cabShift;
const sill = 2.455 - g.cabDrop,
  head = 3.275 - g.cabDrop,
  span = 0.36;
const right = front - 0.23 - span,
  left = right - 0.16 - span;

export function compoundFloor() {
  const length = front - g.joint;
  const edge = (s: number) =>
    box(
      g.joint,
      s * 1.287 - 0.023,
      1.16,
      rear - g.joint,
      0.046,
      0.014,
      c.black,
    );
  return g3Part('cab-floor', [
    box(g.joint, -1.304, 1.102, length, 2.608, 0.058, c.red),
    box(g.joint, -1.264, 1.16, length, 2.528, 0.014, CAB_FLOOR, 'timber'),
    ...[-1, 1].map(edge),
    ...[-1, 1].flatMap(floorSkirt),
  ]);
}

function floorSkirt(s: number) {
  const rim = [[rear, 1.16], ...cabDeck.slice(1), [front, 1.32]];
  return rim.slice(1).flatMap(([x, z], i) => {
    const [a, b] = rim[i];
    return sidePrism(
      [
        [a, 1.158],
        [x, 1.158],
        [x, z],
        [a, b],
      ],
      s * 1.287 + 0.023,
      s * 1.287 - 0.023,
      c.red,
    );
  });
}

function lowerPanel(s: number) {
  const bottom = [[rear, 1.16], ...cabDeck.slice(1), [front, 1.32]];
  return bottom.slice(1).flatMap(([x, z], i) => {
    const [a, b] = bottom[i];
    return sidePrism(
      [
        [a, b],
        [x, z],
        [x, sill],
        [a, sill],
      ],
      s * 1.33 + 0.02,
      s * 1.33 - 0.02,
      c.green,
    );
  });
}

export function compoundCabSide(s: number) {
  const y = s * 1.33;
  const post = (x: number, end: number) =>
    box(x, y - 0.02, sill, end - x, 0.04, head - sill, c.green);
  return g3Part('cab-side:' + s, [
    ...lowerPanel(s),
    post(rear, left),
    post(left + span, right),
    post(right + span, front),
    box(
      rear,
      y - 0.02,
      head,
      front - rear,
      0.04,
      3.49 - g.cabDrop - head,
      c.green,
    ),
    ...[left, right].flatMap((x) =>
      windowCorners(x, s, false, head, sill, span),
    ),
    {
      ...box(right, y - 0.005, sill, span, 0.01, head - sill, c.glass),
      alpha: CAB_GLASS_ALPHA,
    },
    ...trim(y),
    ...cabContour(s),
    cabReservoir(s),
  ]);
}

function cabReservoir(s: number) {
  return tube(
    point(-1.49, s * 0.68, 0.931),
    point(-0.88, s * 0.68, 0.931),
    0.118,
    c.red,
  );
}

function trim(y: number) {
  return [
    box(
      rear - 0.01,
      y - 0.031,
      sill - 0.13,
      front - rear + 0.02,
      0.062,
      0.039,
      c.greenLight,
    ),
    tube(point(rear, y, 1.23), point(rear, y, sill - 0.11), 0.022, c.black),
    ...sidePrism(
      [
        [rear, 3.22 - g.cabDrop],
        [rear, 3.48 - g.cabDrop],
        [-1.56, 3.48 - g.cabDrop],
        [-1.41, 3.43 - g.cabDrop],
        [-1.34, 3.36 - g.cabDrop],
      ],
      y + 0.02,
      y - 0.02,
      c.green,
    ),
  ];
}
function cabContour(s: number) {
  return panelContour(
    [
      [-1.205, 1.27],
      [-0.84, 1.27],
      [-0.73, 1.29],
      [-0.53, 1.41],
      [-0.44, 1.43],
      [0.022, 1.43],
      [0.022, 2.155 - g.cabDrop],
      [-1.205, 2.155 - g.cabDrop],
    ],
    s * 1.355,
    0.048,
  );
}
function frontPipe(s: number) {
  const p = (x: number, y: number, z: number) => point(x, s * y, z);
  return [
    p(5.3, 1.045, 1.132),
    p(5.65, 0.976, 1.17),
    p(6.033, 0.779, 1.33),
    p(6.19, 0.46, 1.558),
  ];
}

function runningPipe(s: number) {
  const p = (x: number, y: number, z: number) => point(x, s * y, z);
  const pipe = frontPipe(s);
  return [
    ...pipe.slice(1).map((b, i) => tube(pipe[i], b, 0.099, c.red)),
    tube(
      p(0.13, 0.77, g.boilerZ + 0.019),
      p(2.33, 0.901, 1.684),
      0.036,
      c.green,
    ),
    tube(p(2.33, 0.901, 1.684), p(2.46, 0.901, g.middleDeck), 0.035, c.green),
    tube(p(0.86, 0.59, 1.908), p(0.86, 0.831, 1.908), 0.027, c.green),
    tube(
      p(4.09, 0.63, g.boilerZ - 0.07),
      p(4.48, 0.776, g.boilerZ - 0.122),
      0.038,
      c.green,
    ),
    tube(
      p(4.48, 0.776, g.boilerZ - 0.122),
      p(4.5, 0.776, 1.68),
      0.047,
      c.green,
    ),
  ];
}

function pilotCover(s: number) {
  const at = (i: number, y: number) => {
    const a = 0.41 + (i * (Math.PI - 0.82)) / 12;
    return point(
      g.leading + 0.61 * Math.cos(a),
      s * y,
      0.5 + 0.61 * Math.sin(a),
    );
  };
  return Array.from({ length: 12 }, (_, i) => {
    const strip = [
      at(i, 0.64),
      at(i, 0.928),
      at(i + 1, 0.928),
      at(i + 1, 0.64),
    ];
    return surface(s > 0 ? strip : strip.reverse(), c.red);
  });
}

function driverReservoir() {
  const at = (x: number) => point(x, 0.708, g.boilerZ + 0.474);
  return [
    tube(at(5.925), at(6.595), 0.139, c.black),
    ...[5.95, 6.535].flatMap((x) => [
      tube(at(x), at(x + 0.034), 0.151, c.black),
      box(x, 0.414, g.boilerZ + 0.316, 0.034, 0.309, 0.045, c.black),
    ]),
    tube(at(5.925), at(5.801), 0.029, c.black),
    tube(at(5.801), point(5.655, 0.72, g.boilerZ + 0.47), 0.027, c.green),
    tube(at(6.595), at(6.676), 0.026, c.black),
  ];
}

export function compoundFront() {
  return g3Part('front-details', [
    ...driverReservoir(),
    ...[-1, 1].flatMap((s) => [...runningPipe(s), ...pilotCover(s)]),
    box(6.707, -0.065, g.boilerZ + 0.592, 0.273, 0.13, 0.051, c.black),
    ...squareHandleLamp(6.93, 0, g.boilerZ + 0.882, 0.105),
    tube(
      point(0.39, 0, g.boilerZ + 0.645),
      point(0.39, 0, g.boilerZ + 0.855),
      0.188,
      c.green,
    ),
    box(0.257, -0.181, g.boilerZ + 0.853, 0.277, 0.362, 0.043, c.black),
  ]);
}

export function compoundTenderTrim() {
  return g3Part(
    'tender-trim',
    [-1, 1].flatMap((s) => [
      box(-6.62, s * 1.31 - 0.045, 2.715, 4.548, 0.09, 0.049, c.greenLight),
      ...[-5.65, -4.32, -2.99].map((x) =>
        tube(
          point(x, s * 1.285, 2.742),
          point(x + 0.08, s * 1.285, 2.883),
          0.022,
          c.black,
        ),
      ),
    ]),
    'tender',
  );
}
