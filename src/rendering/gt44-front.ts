import { GT44_PAINT as b } from './gt44-paint';
import { point as p } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';

const { black, green } = b;
const paint = 'locomotivePaint';
const iron = b.iron;
const doorBlack = 0x19191b;
const at = (x: number, y: number, z: number) => p(x, y, 2.77 + z);
const polar = (a: number, r: number, x: number) =>
  at(x, r * Math.cos(a), r * Math.sin(a));
const bulge = (r: number) => 7.055 + 0.168 * (1 - (r / 0.79) ** 2);
function doorSkin() {
  const radii = [0.79, 0.68, 0.53, 0.35, 0.17];
  const rim = (i: number, r: number) => polar((i * Math.PI) / 16, r, bulge(r));
  return [
    ...radii.slice(1).flatMap((inner, k) => {
      const outer = radii[k];
      return Array.from({ length: 32 }, (_, i) =>
        surface(
          [rim(i, outer), rim(i + 1, outer), rim(i + 1, inner), rim(i, inner)],
          doorBlack,
          paint,
        ),
      );
    }),
    surface(
      Array.from({ length: 32 }, (_, i) => rim(i, 0.17)),
      doorBlack,
      paint,
    ),
  ];
}
function fastener(i: number) {
  const a = ((i + 0.5) * Math.PI) / 8;
  const q = (r: number, x: number) => polar(a, r, x);
  return [
    tube(q(0.841, 7.004), q(0.841, 7.12), 0.032, iron),
    tube(q(0.87, 7.087), q(0.735, 7.112), 0.027, iron),
    tube(q(0.841, 7.12), q(0.841, 7.15), 0.023, b.rim),
  ];
}
function hinge(s: number) {
  const z = s * 0.402;
  return [
    tube(at(7.063, 0.736, z - 0.09), at(7.063, 0.736, z + 0.09), 0.04, iron),
    tube(at(7.063, 0.736, z), at(7.143, 0.444, z), 0.031, iron),
    tube(at(7.143, 0.444, z), at(7.169, 0.298, z - s * 0.085), 0.026, iron),
    tube(at(7.214, s * 0.26, 0), at(7.139, s * 0.585, 0), 0.022, b.rim),
  ];
}
export function smokeboxDoor() {
  return [
    tube(at(7.006, 0, 0), at(7.055, 0, 0), 0.797, black, paint),
    ...doorSkin(),
    ...Array.from({ length: 16 }, (_, i) => fastener(i)).flat(),
    ...[-1, 1].flatMap(hinge),
  ];
}

const profile = [
  [1.155, 0.18],
  [1.33, 0.222],
  [1.469, 0.315],
  [1.548, 0.455],
  [1.57, 0.608],
  [1.57, 1.076],
  [1.545, 1.164],
  [1.48, 1.242],
  [1.37, 1.281],
  [1.14, 1.281],
];
function casing(s: number, front: boolean) {
  const scale = front ? 1 : 0.286 / 0.422;
  const dx = front ? 0 : 0.26;
  const point = (x: number, i: number, d = 0) => {
    const [y, z] = profile[i];
    const height = 0.608 + (z - 0.608) * (z < 0.608 ? scale : 1);
    return p(x + dx, s * (1.14 + (y - 1.14) * scale + d), height);
  };
  return { point, scale, dx };
}

function jacket({ point: q }: ReturnType<typeof casing>) {
  return profile
    .slice(1)
    .flatMap((_, i) => [
      surface(
        [q(-0.9, i), q(-0.9, i + 1), q(-0.08, i + 1), q(-0.08, i)],
        green,
        paint,
      ),
      ...[-0.864, -0.133].map((x) =>
        surface(
          [
            q(x, i, 0.005),
            q(x, i + 1, 0.005),
            q(x + 0.021, i + 1, 0.005),
            q(x + 0.021, i, 0.005),
          ],
          b.lining,
        ),
      ),
    ]);
}
function cheeks(s: number, { point, dx }: ReturnType<typeof casing>) {
  return [-0.9, -0.08].flatMap((x) =>
    profile
      .slice(5)
      .map((_, i) =>
        surface(
          [p(x + dx, s * 1.14, 0.608), point(x, i + 4), point(x, i + 5)],
          black,
          paint,
        ),
      ),
  );
}

function cylinderFace(s: number, { scale, dx }: ReturnType<typeof casing>) {
  const axis = (x: number, z = 0.608) => p(x + dx, s * 1.14, z);
  return [
    tube(axis(-0.95), axis(-0.054), 0.422 * scale, black, paint),
    tube(axis(-0.067), axis(-0.022), 0.39 * scale, iron),
    tube(axis(-0.022), axis(0.018), 0.349 * scale, black),
    tube(axis(0.018), axis(0.103), 0.153 * scale, iron),
    tube(axis(0.103), axis(0.194), 0.076, black),
    tube(axis(0.194), axis(0.23), 0.084, iron),
    tube(axis(0.23), axis(0.66), 0.045, iron),
    tube(axis(0.66), axis(0.692), 0.052, black),
    tube(axis(-0.99, 1.08), axis(-0.012, 1.08), 0.182, black),
    tube(axis(-0.012, 1.08), axis(0.108, 1.08), 0.096, iron),
    ...Array.from({ length: 10 }, (_, i) => {
      const a = (i * Math.PI) / 5;
      const r = 0.312 * scale;
      const bolt = (x: number) =>
        p(x + dx, s * 1.14 + r * Math.cos(a), 0.608 + r * Math.sin(a));
      return tube(bolt(0.018), bolt(0.047), 0.022, iron);
    }),
  ];
}

export function cylinderBody(s: number, front: boolean) {
  const y = s * 1.14;
  const shape = casing(s, front);
  const x = shape.dx;
  return [
    ...cylinderFace(s, shape),
    ...jacket(shape),
    ...cheeks(s, shape),
    box(x - 0.91, y - 0.237, 0.72, 0.82, 0.474, 0.47, black, paint),
    tube(p(x - 0.52, y, 1.12), p(x - 0.52, y, 1.36), 0.138, black),
    tube(p(x - 0.5, s * 0.52, 1.205), p(x - 0.5, y, 1.205), 0.122, black),
    ...(front
      ? [
          ...[-1.92, -3.19].map((at) =>
            tube(p(at, s * 0.57, 1.31), p(at, y, 1.36), 0.053, black),
          ),
          box(
            -0.96,
            y + s * 0.06 - 0.314,
            1.29,
            0.94,
            0.627,
            0.09,
            black,
            'cabMetal',
          ),
        ]
      : [box(-0.69, y - 0.265, 1.29, 0.93, 0.53, 0.09, black)]),
  ];
}
