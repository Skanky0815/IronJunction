import { point as p } from './modular/assembly';
import { saxonBorder } from './itv-lining';

export function xiTankLine(s: number) {
  return saxonBorder(s, (inset, lift) => {
    const d = inset - 0.055;
    const at = (x: number, z: number) => p(x, s * (1.32 + lift), z);
    return [
      at(-2.463 + d, 1.636 + d),
      at(-2.463 + d, 2.629 - d),
      at(1.33 - d * 0.1, 2.629 - d),
      at(3.32 - d, 2.25 - d * 0.83),
      at(3.32 - d, 1.765 + d),
      at(1.46 + d, 1.765 + d),
      at(1.46 + d, 1.967 + d * 0.36),
      at(1.33 + d * 0.46, 2.122 + d),
      at(0.864 - d * 0.49, 2.122 + d),
      at(0.745 - d, 1.967 + d * 0.34),
      at(0.745 - d, 1.765 + d),
      at(0.47 - d, 1.765 + d),
      at(0.47 - d, 1.636 + d),
    ];
  });
}

export function xiCabLine(s: number) {
  return saxonBorder(s, (inset, lift) => {
    const d = inset - 0.055;
    const at = (x: number, z: number) => p(x, s * (1.275 + lift), z);
    return [
      at(-3.63 + d, 1.636 + d),
      at(-3.63 + d, 2.629 - d),
      at(-2.644 - d, 2.629 - d),
      at(-2.644 - d, 1.636 + d),
    ];
  });
}

function bunkerSide(s: number) {
  return saxonBorder(s, (inset, lift) => {
    const d = inset - 0.055;
    const at = (x: number, z: number) => p(x, s * (1.315 + lift), z);
    return [
      at(-5.415 + d, 1.636 + d),
      at(-5.415 + d, 1.873 + d * 0.15),
      at(-5.645 + d, 2.61 + d * 0.15),
      at(-5.645 + d, 2.73 - d),
      at(-4.76 - d, 2.73 - d),
      at(-4.76 - d, 1.636 + d),
    ];
  });
}

export function xiBunkerLine() {
  const back = (y: number, z: number, lift: number) =>
    p(
      -5.495 - lift - 0.23 * Math.min(1, Math.max(0, (z - 1.861) / 0.737)),
      y,
      z,
    );
  return [
    ...[-1, 1].flatMap(bunkerSide),
    ...saxonBorder(1, (inset, lift) => {
      const d = inset - 0.055;
      return [-1, 1].flatMap((s) => {
        const heights = [1.636 + d, 1.861, 2.598, 2.73 - d];
        return (s > 0 ? heights.reverse() : heights).map((z) =>
          back(s * (1.235 - d), z, lift),
        );
      });
    }),
  ];
}
