import { box, surface } from './platform-primitives';
import { point, type Vec3 } from './modular/assembly';

const paper = 0xe0d5b9,
  cord = 0x6a6150;
type At = (a: number, b: number, c: number) => Vec3;

export function parcel(
  x: number,
  y: number,
  z: number,
  w = 0.65,
  d = 0.52,
  h = 0.42,
  color = 0xc4ad85,
) {
  const at: At = (a, b, c) => point(x + a * w, y + b * d, z + c * h);
  const top = (a: number, b: number, l: number, t: number, c: number) =>
    surface(
      [at(a, b, 1), at(a + l, b, 1), at(a + l, b + t, 1), at(a, b + t, 1)],
      c,
    );
  return [
    box(x, y, z, w, d, h - 0.006, color),
    top(0.48, 0, 0.04, 1, cord),
    top(0, 0.48, 1, 0.04, cord),
    top(0.13, 0.14, 0.27, 0.24, paper),
    ...[-0.005, 1.005].flatMap((b) => wrapping(at, b)),
  ];
}
function wrapping(at: At, b: number) {
  return [
    surface(
      [at(0.48, b, 0), at(0.52, b, 0), at(0.52, b, 1), at(0.48, b, 1)],
      cord,
    ),
    surface(
      [at(b, 0.48, 0), at(b, 0.52, 0), at(b, 0.52, 1), at(b, 0.48, 1)],
      cord,
    ),
    surface(
      [at(0.14, b, 0.43), at(0.4, b, 0.43), at(0.4, b, 0.7), at(0.14, b, 0.7)],
      paper,
    ),
  ];
}

export function expressParcel(x: number, y: number, z: number) {
  const at = (dx: number, dy: number, dz: number) =>
    point(x + dx, y + dy, z + dz);
  return [
    ...parcel(x, y, z),
    ...[-0.006, 0.526].flatMap((b) => [
      surface(
        [
          at(0.38, b, 0.13),
          at(0.59, b, 0.13),
          at(0.59, b, 0.31),
          at(0.38, b, 0.31),
        ],
        0xb4241f,
      ),
      surface(
        [
          at(0.39, b, 0.14),
          at(0.44, b, 0.14),
          at(0.58, b, 0.3),
          at(0.53, b, 0.3),
        ],
        0xffedd4,
      ),
    ]),
  ];
}
