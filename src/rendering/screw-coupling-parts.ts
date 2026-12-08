import { point } from './modular/assembly';
import type { Vec3 } from './modular/assembly';
import { surface } from './platform-primitives';

const HOOK = 0x596352;
const HOOK_OUTLINE = [
  [-0.08, 1.08],
  [0.06, 1.08],
  [0.09, 1.055],
  [0.12, 1.045],
  [0.15, 1.055],
  [0.17, 1.11],
  [0.2, 1.13],
  [0.23, 1.11],
  [0.23, 1.03],
  [0.19, 0.975],
  [0.1, 0.96],
  [-0.08, 0.99],
];

const REST_OUTLINE = [
  [-0.28, 0.86],
  [-0.17, 0.83],
  [-0.12, 0.85],
  [-0.1, 0.84],
  [-0.12, 0.79],
  [-0.17, 0.78],
  [-0.28, 0.8],
];

export function drawRestHook() {
  return prism(
    REST_OUTLINE.map(([x, z]) => point(x, 0, z)),
    0.025,
    HOOK,
  );
}

export function drawHook() {
  return prism(
    HOOK_OUTLINE.map(([x, z]) => point(x, 0, z)),
    0.035,
    HOOK,
  );
}

export function orientedBar(
  a: Vec3,
  b: Vec3,
  width: number,
  thickness: number,
  y: number,
  color: number,
) {
  const len = Math.hypot(b.x - a.x, b.z - a.z),
    nx = (-(b.z - a.z) / len) * (width / 2),
    nz = ((b.x - a.x) / len) * (width / 2);
  return prism(
    [
      point(a.x - nx, y, a.z - nz),
      point(b.x - nx, y, b.z - nz),
      point(b.x + nx, y, b.z + nz),
      point(a.x + nx, y, a.z + nz),
    ],
    thickness / 2,
    color,
  );
}

function prism(outline: Vec3[], half: number, color: number) {
  const side = (dy: number) => outline.map((p) => point(p.x, p.y + dy, p.z));
  const a = side(-half),
    b = side(half);
  return [
    surface(a, color),
    surface([...b].reverse(), color),
    ...a.map((p, i) =>
      surface([p, a[(i + 1) % a.length], b[(i + 1) % a.length], b[i]], color),
    ),
  ];
}
