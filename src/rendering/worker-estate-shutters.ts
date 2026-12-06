import { box, frontFace } from './platform-primitives';
import type { Part } from './modular/assembly';

export function estateShutters(width: number, height: number): Part['shapes'] {
  return [-1, 1].flatMap((s) => shutterLeaf(s * (width / 2 + 0.36), height));
}
function shutterLeaf(x: number, h: number) {
  return [
    box(x - 0.235, 0.06, 0, 0.47, 0.055, h, 0x3d6754, 'platformGreenWood'),
    ...[0.1, h / 2 + 0.035].map((z) =>
      frontFace(x - 0.175, 0.118, z, 0.35, 0.012, h / 2 - 0.135, 0x466956),
    ),
    ...[-0.06, 0.06].map((dx) =>
      frontFace(x + dx - 0.008, 0.133, 0.08, 0.016, 0.013, h - 0.16, 0x3d5e4d),
    ),
    ...[0.17, h - 0.22].map((z) =>
      frontFace(x - 0.235, 0.134, z, 0.1, 0.016, 0.025, 0x35463c),
    ),
  ];
}
export function estateWindowSurround(w: number, h: number) {
  return [
    ...[-1, 1].map((s) =>
      box(
        s < 0 ? -w / 2 - 0.1 : w / 2,
        -0.02,
        -0.055,
        0.1,
        0.07,
        h + 0.11,
        0xa26452,
        'hutBrick',
      ),
    ),
    box(-w / 2 - 0.1, -0.02, h, w + 0.2, 0.07, 0.1, 0xa26452, 'hutBrick'),
  ];
}
