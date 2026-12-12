import { parcel } from './cargo-parcel';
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
      pw3Part(`parcel:${i}`, parcel(0, 0, 0, w, d, h, color), point(x, y, z)),
    ),
  ];
}
