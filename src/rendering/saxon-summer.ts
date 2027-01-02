import { elGci, isGci, type GciKey } from '../shared/el-gci';
import { gciTrim } from './el-gci';
import { summerCars, type SummerKey } from '../shared/saxon-summer';
import { bayGreen } from './bay-express';
import { point as p, type Part } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { roofPaint } from './local-roof-cap';
import { glazed, sideWallWithOpening, WAGON_GLASS } from './wagon-glass';
const iron = 0x262724,
  ends = [-1, 1];
const brown = 0x74432f;
const grey = 0x777971;
export function summerPaint(parts: Part[], v: SummerKey | GciKey) {
  const body = v === 'saxFourth' ? grey : brown;
  return parts.map((part) => ({
    ...part,
    shapes: part.shapes.map((shape) => {
      if (shape.color === bayGreen) return { ...shape, color: body };
      if (shape.color === roofPaint)
        return { ...shape, color: 0x575650, material: 'coachRoof' as const };
      return shape;
    }),
  }));
}
function windowAt(s: number, x: number, center = false) {
  const r = center ? 0.235 : 0.215,
    y = s * (center ? 1.575 : 1.505);
  const c = center ? iron : 0x40362a;
  return [
    glazed(box(x - r, y - 0.01, 2.22, 2 * r, 0.02, 0.8, WAGON_GLASS)),
    ...[2.18, 2.54, 3.015].map((z) =>
      box(x - r - 0.034, y - 0.048, z, 2 * r + 0.068, 0.096, 0.043, c),
    ),
    ...ends.map((e) =>
      box(x + e * (r + 0.017) - 0.017, y - 0.044, 2.22, 0.034, 0.088, 0.8, c),
    ),
  ];
}
export function centerPanel(s: number) {
  const at = (x: number, z: number) => p(x, s * 1.666, z);
  return [
    ...sideWallWithOpening(
      {
        at: s * 1.575 - 0.044,
        depth: 0.088,
        from: -0.83,
        to: 0.83,
        bottom: 1.2,
        top: 3.11,
        color: bayGreen,
        material: 'coachPaint',
      },
      { from: -0.235, to: 0.235, bottom: 2.22, top: 3.02 },
    ),
    ...windowAt(s, 0, true),
    ...ends.map((e) =>
      box(e * 0.8 - 0.028, s * 1.622 - 0.022, 1.2, 0.056, 0.044, 1.92, iron),
    ),
    box(-0.88, s * 1.634 - 0.025, 1.18, 1.76, 0.05, 0.052, iron),
    tube(at(-0.71, 1.9), at(-0.42, 1.99), 0.025, iron),
    tube(at(-0.69, 1.8), at(-0.69, 2), 0.02, iron),
  ];
}
function footboard(s: number) {
  const y = s * 1.575;
  return [
    box(-0.69, y - 0.135, 0.795, 1.38, 0.27, 0.046, 0x514333, 'timber'),
    ...ends.flatMap((e) => [
      tube(p(e * 0.55, s * 1.27, 1.145), p(e * 0.55, y, 1.14), 0.024, iron),
      tube(p(e * 0.55, y, 1.14), p(e * 0.55, y, 0.816), 0.024, iron),
    ]),
  ];
}
function vents(s: number, x: number) {
  return [
    box(x - 0.085, s * 1.56 - 0.012, 1.865, 0.17, 0.024, 0.126, iron),
    ...[-1, 0, 1].map((i) =>
      box(
        x + i * 0.047 - 0.009,
        s * 1.575 - 0.01,
        1.865,
        0.018,
        0.02,
        0.126,
        0x534e43,
      ),
    ),
  ];
}
export function summerWall(v: SummerKey | GciKey, s: number) {
  const { half: h, centers } = isGci(v) ? elGci[v] : summerCars[v];
  if (isGci(v))
    return [
      ...planks(v, s),
      ...centers.flatMap((x) => windowAt(s, x)),
      ...gciTrim(s, v === 'elDietrich'),
      ...(v === 'elMan' ? [] : centerPanel(s)),
      ...footboard(s),
    ];
  const trim = v === 'saxFourth' ? 0x535650 : 0x513224;
  return [
    ...planks(v, s),
    ...centers.flatMap((x) => windowAt(s, x)),
    ...ends.flatMap((e) => [
      ...vents(s, e * 2.74),
      ...[h - 0.035, 3.01, 2.47, 1.55, 1.01].map((x) =>
        box(e * x - 0.027, s * 1.568 - 0.023, 1.13, 0.054, 0.046, 2.015, trim),
      ),
    ]),
    ...centerPanel(s),
    ...footboard(s),
    ...(v === 'saxFourth'
      ? [tube(p(-h, s * 1.39, 1.32), p(h, s * 1.39, 1.32), 0.045, iron)]
      : []),
  ];
}

function planks(v: SummerKey | GciKey, s: number) {
  const { half: h, centers } = isGci(v) ? elGci[v] : summerCars[v];
  const fields = centers.map((x) => ({
    from: x - 0.215,
    to: x + 0.215,
    bottom: 2.22,
    top: 3.02,
  }));
  return sideWallWithOpening(
    {
      at: s * 1.51 - 0.04,
      depth: 0.08,
      from: -h,
      to: h,
      bottom: 1.13,
      top: 3.155,
      color: bayGreen,
      material: 'coachPaint',
    },
    [...fields, { from: -0.805, to: 0.805, bottom: 1.2, top: 3.11 }],
  );
}
