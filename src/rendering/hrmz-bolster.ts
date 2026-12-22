import { point } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { HRMZ as H, hrmzPart } from './hrmz-spec';
export function hrmzBolster() {
  return [
    hrmzPart('turntable-ring', hrmzRing()),
    {
      ...hrmzPart('bolster', bolsterShapes()),
      drive: 'bolster',
      anchors: {
        pivot: point(0, 0, H.bearing),
        'load:left': point(0, -0.8, H.bearing),
        'load:right': point(0, 0.8, H.bearing),
      },
    },
  ];
}
export function hrmzRing() {
  const at = (a: number, r: number, z: number) =>
    point(Math.cos(a) * r, Math.sin(a) * r, z);
  return Array.from({ length: 32 }, (_, i) => {
    const a = (i * Math.PI) / 16,
      b = ((i + 1) * Math.PI) / 16;
    return [
      surface(
        [
          at(a, 0.82, 1.35),
          at(b, 0.82, 1.35),
          at(b, 0.7, 1.35),
          at(a, 0.7, 1.35),
        ],
        0x676c5b,
      ),
      surface(
        [
          at(a, 0.82, 1.31),
          at(b, 0.82, 1.31),
          at(b, 0.82, 1.35),
          at(a, 0.82, 1.35),
        ],
        H.black,
      ),
    ];
  }).flat();
}
function bolsterShapes() {
  return [
    box(-0.2, -1.28, 1.38, 0.4, 2.56, 0.055, H.black),
    box(-0.055, -1.25, 1.42, 0.11, 2.5, 0.09, 0x434a3c),
    box(-0.2, -1.28, 1.5, 0.4, 2.56, 0.06, H.black),
    box(-0.17, -1.06, 1.55, 0.34, 2.12, 0.018, 0x8c8063, 'timber'),
    tube(point(0, 0, 1.31), point(0, 0, 1.55), 0.1, H.black),
    ...[-1, 1].flatMap(upright),
    ...hrmzChain(),
  ];
}
function upright(s: number) {
  return [
    box(-0.065, s * 1.17 - 0.055, 1.45, 0.13, 0.11, 1.6, H.black),
    box(-0.09, s * 1.17 - 0.075, 1.43, 0.18, 0.15, 0.23, 0x535b49),
    tube(
      point(-0.09, s * 1.17, 1.57),
      point(0, s * 0.86, 1.43),
      0.027,
      H.black,
    ),
    tube(
      point(-0.08, s * 1.17, 3.03),
      point(0.08, s * 1.17, 3.03),
      0.055,
      H.black,
    ),
  ];
}
export function hrmzChain() {
  return Array.from({ length: 24 }, (_, i) => {
    const y = -1.17 + (i * 2.34) / 23;
    const z = 2.98 + 0.065 * (y / 1.17) ** 2;
    return tube(
      point(0, y - 0.045, z),
      point(0, y + 0.045, z - (i % 2 ? 0.018 : 0)),
      0.014,
      0x626959,
    );
  });
}
