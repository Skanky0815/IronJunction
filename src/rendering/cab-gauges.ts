import { point as p } from './modular/assembly';
import { surface, tube } from './platform-primitives';
import {
  axle,
  nickel,
  ebony,
  blackened,
  ring,
  type Shapes,
} from './cab-hardware';
import type { Lettering } from './lettering/lettering';
export type Scale = {
  y: number;
  z: number;
  r: number;
  divisions: number;
  max: number;
  limit: number;
  label: string;
  unit: string;
};
export const needleAngle = (fraction: number) =>
  (0.5 - fraction) * Math.PI * 1.5;
const ivory = 0xfafbf6;
function mark(
  { y, z, r }: Scale,
  angle: number,
  major: boolean,
  limit = false,
) {
  const at = (d: number, w: number) =>
    p(
      -2.024,
      y + r * (-Math.sin(angle) * d + Math.cos(angle) * w),
      z + r * (Math.cos(angle) * d + Math.sin(angle) * w),
    );
  const inner = major ? 0.65 : 0.737,
    w = limit ? 0.024 : major ? 0.012 : 0.006;
  return surface(
    [at(inner, -w), at(0.82, -w), at(0.82, w), at(inner, w)],
    limit ? 0xb13424 : ebony,
  );
}
function bezel({ y, z, r }: Scale) {
  const at = (i: number, outer: boolean) => {
    const a = (i * Math.PI) / 24,
      radius = r * (outer ? 1.035 : 0.956);
    return p(
      outer ? -2.01 : -2.021,
      y + radius * Math.sin(a),
      z + radius * Math.cos(a),
    );
  };
  return Array.from({ length: 48 }, (_, i) =>
    surface(
      [at(i, true), at(i + 1, true), at(i + 1, false), at(i, false)],
      0x838981,
    ),
  );
}
export function dial(scale: Scale): Shapes {
  const { y, z, r, divisions, max, limit } = scale;
  return [
    axle(-1.805, y, z, r, 0.153, ebony),
    axle(-1.958, y, z, r * 1.04, 0.048, nickel),
    axle(-2.006, y, z, r * 0.944, 0.012, ebony),
    axle(-2.018, y, z, r * 0.872, 0.004, ivory),
    ...bezel(scale),
    ...ring(-2.022, y, z, r * 0.97, r * 0.017, 0xb6b8ad, 48),
    ...ring(-2.02, y, z, r * 0.934, r * 0.072, 0x363a36, 40),
    ...ring(-2.023, y, z, r * 0.84, r * 0.011, ebony, 40),
    ...Array.from({ length: divisions * 5 + 1 }, (_, i) =>
      mark(scale, needleAngle(i / (divisions * 5)), i % 5 === 0),
    ),
    mark(scale, needleAngle(limit / max), true, true),
    axle(-2.025, y, z, r * 0.079, 0.023, nickel),
    axle(-2.048, y, z, r * 0.041, 0.004, ebony),
  ];
}

export function dialText(letters: Lettering, scale: Scale, center: number) {
  const { y, z, r, divisions, max, label, unit } = scale;
  function add(text: string, dy: number, dz: number, size: number) {
    const k = (r * size) / 32;
    letters.add(
      { text, size: 32, anchor: [0.5, 0.5], fill: ebony, font: 'bold' },
      {
        anchor: p(center - 2.013, y + dy * r, z + dz * r),
        along: Math.PI / 2,
        kx: k,
        kz: k,
        bias: 0,
      },
    );
  }
  for (let i = 0; i <= divisions; i++) {
    const angle = needleAngle(i / divisions);
    add(
      String((i * max) / divisions),
      -Math.sin(angle) * 0.54,
      Math.cos(angle) * 0.54,
      0.158,
    );
  }
  add(label, 0, -0.241, 0.114);
  add(unit, 0, -0.522, 0.148);
}
export function needle({ y, z, r }: Scale) {
  return [
    surface(
      [
        p(-2.035, y - r * 0.032, z - r * 0.16),
        p(-2.035, y, z + r * 0.78),
        p(-2.035, y + r * 0.032, z - r * 0.16),
      ],
      ebony,
    ),
    tube(
      p(-2.035, y, z - r * 0.15),
      p(-2.035, y, z - r * 0.21),
      r * 0.052,
      blackened,
    ),
  ];
}
