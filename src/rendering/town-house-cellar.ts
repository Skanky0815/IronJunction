import { box, frontFace } from './platform-primitives';
import type { Part } from './modular/assembly';
export function cellarShapes(
  w: number,
  h: number,
  coal: boolean,
): Part['shapes'] {
  return [
    box(
      -w / 2 - 0.06,
      -0.13,
      -0.05,
      w + 0.12,
      0.13,
      h + 0.1,
      0x595c53,
      'platformStone',
    ),
    frontFace(-w / 2, 0.005, 0, w, 0.001, h, coal ? 0x363c36 : 0x647c7b),
    ...[0.3, 0.65].map((t) =>
      frontFace(-w / 2 + w * t, 0.012, 0.02, 0.025, 0.001, h - 0.04, 0x353e36),
    ),
    ...(coal
      ? [box(w / 2 - 0.14, 0.02, h / 2 - 0.015, 0.09, 0.025, 0.03, 0x929482)]
      : []),
  ];
}
