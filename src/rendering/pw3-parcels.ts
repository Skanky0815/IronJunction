import { box } from './platform-primitives';
import { point } from './modular/assembly';
import { pw3Part } from './pw3-spec';

export function pw3Parcels() {
  return [
    pw3Part('interior-floor', [
      box(-5.8, -1.35, 1.3, 11.6, 2.7, 0.08, 0x686458, 'timber'),
    ]),
    ...[
      [0.02, -0.66, 1.38, 0.65, 0.65, 0.54, 0xb9a27c],
      [0.76, -0.6, 1.38, 0.72, 0.68, 0.62, 0xb5ab92],
      [0.1, 0.13, 1.38, 0.7, 0.66, 0.64, 0xc3aa82],
      [0.89, 0.23, 1.38, 0.58, 0.62, 0.46, 0x9b947a],
      [0.2, 0.17, 2.02, 0.49, 0.51, 0.4, 0xc4b79c],
    ].map(([x, y, z, w, d, h, color], i) =>
      pw3Part(`parcel:${i}`, parcel(w, d, h, color), point(x, y, z)),
    ),
  ];
}
function parcel(w: number, d: number, h: number, color: number) {
  return [
    box(0, 0, 0, w, d, h, color),
    box(w * 0.48, -0.007, -0.005, 0.018, d + 0.014, h + 0.012, 0x6a6150),
    box(-0.006, d * 0.48, -0.005, w + 0.012, 0.018, h + 0.012, 0x716650),
    ...[-1, 1].map((side) =>
      box(
        w * 0.17,
        side < 0 ? -0.012 : d + 0.005,
        h * 0.48,
        w * 0.22,
        0.007,
        h * 0.24,
        0xe0d5b9,
      ),
    ),
    box(w * 0.16, d * 0.15, h + 0.008, w * 0.24, d * 0.21, 0.006, 0xdfd5bd),
  ];
}
