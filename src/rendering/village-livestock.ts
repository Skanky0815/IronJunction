import { point, type Vec3, type Part } from './modular/assembly';
import { surface, tube } from './platform-primitives';

type Shapes = Part['shapes'];
const dark = 0x302721,
  white = 0xeee2ca;
const sides = [-1, 1];
type Section = [number, number, number, number];

function bodyRing([x, z, w, r]: Section, i: number) {
  const a = (i * Math.PI) / 4;
  return point(x, Math.sin(a) * w, z + Math.cos(a) * r);
}

function body(horse: boolean, coat: number, seed: number) {
  const h = horse ? 1.2 : 1.04;
  const sections: Section[] = [
    [-0.88, h, 0, 0],
    [-0.72, h, 0.31, 0.36],
    [-0.48, h, 0.35, 0.4],
    [-0.23, h - 0.04, 0.32, 0.36],
    [0.12, h - 0.06, 0.37, 0.42],
    [0.46, h, 0.34, 0.39],
    [0.69, h, 0.24, 0.31],
    [0.76, h, 0, 0],
  ];
  return sections.slice(1).flatMap((b, j) =>
    Array.from({ length: 8 }, (_, k) => {
      const a = sections[j];
      const patch = Math.sin(j * 2.7 + seed + k * 0.85) > 0.21;
      return surface(
        [
          bodyRing(a, k),
          ...(a[2] ? [bodyRing(a, k + 1)] : []),
          bodyRing(b, k + 1),
          ...(b[2] ? [bodyRing(b, k)] : []),
        ],
        horse || patch ? coat : white,
      );
    }),
  );
}

function gait(walk: number, side: number, dir: number, trot?: number) {
  const u = Math.max(
    0,
    Math.min(1, walk - (side > 0 ? 1 : 0) - (dir > 0 ? 0.5 : 0)),
  );
  if (trot === undefined)
    return {
      stride: 0.34 * (u * u * (3 - 2 * u) - walk / 2.5),
      lift: Math.sin(Math.PI * u),
    };
  const a = 2 * Math.PI * (trot + side * 0.25 + dir * 0.125);
  return { stride: 0.23 * Math.sin(a), lift: Math.max(0, Math.cos(a)) };
}
function legs(
  horse: boolean,
  coat: number,
  side: number,
  walk = 0,
  trot?: number,
) {
  return sides.flatMap((dir) => {
    const x = dir * 0.53,
      y = side * 0.19;
    const { stride, lift } = gait(walk, side, dir, trot);
    const ankle = point(x + dir * side * 0.085 + stride, y, 0.14 + 0.09 * lift);
    const knee = point(
      x + (dir < 0 ? -0.13 : 0.01) + stride * 0.5,
      y,
      0.49 + 0.04 * lift,
    );
    const thigh = point(x + (dir < 0 ? 0.075 : 0), y, 0.81);
    return [
      tube(point(x, y, horse ? 1.22 : 1.05), thigh, 0.137, coat),
      tube(thigh, knee, 0.082, coat),
      tube(knee, ankle, 0.048, horse ? dark : white),
      tube(ankle, point(ankle.x + 0.03, y, 0.015), 0.069, dark),
    ];
  });
}

function head(horse: boolean, coat: number, grazing: number) {
  const base = point(0.5, 0, horse ? 1.35 : 1.13);
  const high = horse ? 1.86 : 1.31;
  const poll = point(
    (horse ? 1.02 : 0.98) + 0.23 * Math.sin(Math.PI * grazing),
    0,
    high + (0.56 - high) * grazing,
  );
  const nose = point(
    poll.x + 0.15 + (horse ? 0.23 : 0.16) * (1 - grazing),
    0,
    poll.z - 0.32 - 0.11 * grazing,
  );
  const shapes: Shapes = [
    tube(base, poll, horse ? 0.18 : 0.19, coat),
    tube(poll, nose, 0.145, coat),
    tube(
      nose,
      point(nose.x + 0.065, 0, nose.z - 0.026),
      0.098,
      horse ? dark : 0xcf9680,
    ),
  ];
  if (horse) shapes.push(mane(poll));
  return [...shapes, ...sides.flatMap((s) => ear(s, poll, horse, coat))];
}
function ear(s: number, poll: Vec3, horse: boolean, coat: number) {
  const shapes: Shapes = [];

  shapes.push(
    tube(
      point(poll.x, s * 0.08, poll.z + 0.05),
      point(
        poll.x - 0.05,
        s * (horse ? 0.115 : 0.26),
        poll.z + (horse ? 0.24 : 0.12),
      ),
      0.046,
      coat,
    ),
    tube(
      point(poll.x + 0.076, s * 0.122, poll.z - 0.04),
      point(poll.x + 0.076, s * 0.15, poll.z - 0.04),
      0.024,
      0x15120e,
    ),
  );
  if (!horse) shapes.push(horn(s, poll));
  return shapes;
}
function horn(s: number, poll: Vec3) {
  return tube(
    point(poll.x + 0.04, s * 0.09, poll.z + 0.09),
    point(poll.x + 0.06, s * 0.18, poll.z + 0.2),
    0.026,
    white,
  );
}
function coatColor(horse: boolean, seed: number) {
  return horse
    ? [0x875238, 0x55382b, 0xb47743][seed % 3]
    : seed % 3 === 2
      ? 0x924931
      : dark;
}
export function cattleParts(seed: number) {
  const coat = coatColor(false, seed);
  return { coat, body: body(false, coat, seed), head: head(false, coat, 0) };
}

export function animal(
  horse: boolean,
  seed: number,
  grazing = seed % 2,
  walk = 0,
  swish = 0,
  trot?: number,
) {
  const coat = coatColor(horse, seed);
  const tail = point(-0.99, 0.05 + 0.31 * swish, 0.52 + 0.08 * swish ** 2);
  return [
    ...body(horse, coat, seed),
    ...head(horse, coat, grazing),
    ...sides.flatMap((s) => legs(horse, coat, s, walk, trot)),
    tube(
      point(-0.75, 0, horse ? 1.46 : 1.27),
      tail,
      horse ? 0.083 : 0.022,
      horse ? dark : white,
    ),
    tube(
      tail,
      point(-1.04, 0.1 + 0.44 * swish, 0.31 + 0.12 * swish ** 2),
      0.043,
      dark,
    ),
  ];
}

const ring = (k: number, r: number, z: number) => {
  const a = (k * Math.PI) / 8;
  const d = r * (1 + 0.064 * Math.sin(5 * a + z));
  return point(
    d * Math.cos(a),
    d * Math.sin(a) * 0.89,
    z + 0.05 * Math.sin(3 * a),
  );
};
const layers = [
  [1.35, 0.03],
  [1.51, 0.38],
  [1.34, 0.86],
  [1.04, 1.38],
  [0.65, 1.88],
  [0.05, 2.24],
];
function hay() {
  const shapes: Shapes = [
    tube(point(0, 0, 2.15), point(0, 0, 2.55), 0.062, 0x6a4830, 'platformWood'),
  ];
  layers.slice(1).forEach(([r, z], j) => {
    const [b, h] = layers[j];
    for (let k = 0; k < 16; k++) {
      const color = [0xb68b45, 0xd1a857, 0xc79a4c, 0xdeb967][(k * 3 + j) % 4];
      shapes.push(
        surface(
          [ring(k, b, h), ring(k + 1, b, h), ring(k + 1, r, z), ring(k, r, z)],
          color,
        ),
      );
      shapes.push(
        tube(
          ring(k + 0.4, b + 0.055, h - 0.025),
          ring(k + 0.5, r, z),
          0.023,
          0xd8b462,
        ),
      );
    }
  });
  return shapes;
}

export type PastureKind =
  'pasture-horse' | 'pasture-cow' | 'pasture-sheep' | 'haystack';
export function pastureObject(kind: PastureKind, seed = 0): Part {
  return {
    id: 'house',
    origin: point(),
    anchors: { ground: point() },
    shapes:
      kind === 'haystack'
        ? hay()
        : kind === 'pasture-sheep'
          ? sheep(seed)
          : animal(kind === 'pasture-horse', seed),
  };
}

function mane(poll: Vec3) {
  return tube(
    point(0.43, 0, 1.56),
    point(poll.x - 0.02, 0, poll.z + 0.14),
    0.054,
    dark,
  );
}

function fleece(seed: number) {
  const wool = [0xe8dfc7, 0xd7cbb2, 0xe1d6be][seed % 3];
  const sections: Section[] = [
    [-0.56, 0.64, 0, 0],
    [-0.46, 0.64, 0.21, 0.21],
    [-0.28, 0.62, 0.26, 0.29],
    [0.09, 0.6, 0.28, 0.29],
    [0.33, 0.64, 0.24, 0.26],
    [0.5, 0.66, 0, 0],
  ];
  return sections.slice(1).flatMap((b, j) =>
    Array.from({ length: 8 }, (_, k) => {
      const a = sections[j];
      return surface(
        [
          bodyRing(a, k),
          ...(a[2] ? [bodyRing(a, k + 1)] : []),
          bodyRing(b, k + 1),
          ...(b[2] ? [bodyRing(b, k)] : []),
        ],
        k === 3 || k === 4 ? 0xb7aa90 : wool,
      );
    }),
  );
}

function sheep(seed: number) {
  const grazing = seed % 2 === 1;
  const poll = point(0.61, 0, grazing ? 0.34 : 0.94);
  const nose = point(grazing ? 0.69 : 0.81, 0, grazing ? 0.095 : 0.78);
  const face = seed % 3 === 2 ? 0x695343 : 0x40342c;
  const shapes: Shapes = [
    ...fleece(seed),
    tube(point(0.31, 0, 0.65), poll, 0.14, white),
    tube(poll, nose, 0.098, face),
    tube(nose, point(nose.x + 0.052, 0, nose.z - 0.045), 0.065, dark),
    tube(point(-0.49, 0, 0.72), point(-0.58, 0, 0.49), 0.068, white),
  ];
  for (const side of sides) {
    shapes.push(
      tube(poll, point(0.54, side * 0.21, poll.z - 0.045), 0.038, face),
    );
    for (const dir of sides) {
      const knee = point(dir * 0.32, side * 0.135, 0.24);
      const hoof = point(knee.x + side * dir * 0.045, knee.y, 0.052);
      shapes.push(
        tube(point(dir * 0.31, knee.y, 0.52), knee, 0.068, white),
        tube(knee, hoof, 0.034, face),
        tube(hoof, point(hoof.x + 0.026, hoof.y, 0.008), 0.04, dark),
      );
    }
  }
  return shapes;
}

export function horseTrunk(coat: number) {
  return [
    ...body(true, coat, 0),
    ...sides.flatMap((s) => sides.flatMap((d) => stallLeg(s, d, coat))),
  ];
}

function stallLeg(side: number, dir: number, coat: number) {
  const ring = (x: number, z: number, r: number) =>
    sides.flatMap((s) =>
      sides.map((t) =>
        point(dir * 0.53 + x + s * r, side * 0.19 + t * s * r, z),
      ),
    );
  const ankle = dir * side * 0.085;
  const rings = [
    ring(0, 1.14, 0.12),
    ring(dir < 0 ? 0.075 : 0, 0.81, 0.09),
    ring(dir < 0 ? -0.13 : 0.01, 0.49, 0.056),
    ring(ankle, 0.14, 0.035),
    ring(ankle + 0.03, 0.015, 0.061),
  ];
  return rings.slice(1).flatMap((b, i) => {
    const a = rings[i];
    return a.map((v, k) => {
      const j = (k + 1) % 4;
      return surface([v, a[j], b[j], b[k]], i < 2 ? coat : dark);
    });
  });
}
