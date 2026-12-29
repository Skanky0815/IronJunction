import { black, outline, white } from './bay-express-lining';
import { point } from './modular/assembly';
import { box, surface } from './platform-primitives';
import { glazed, WAGON_GLASS } from './wagon-glass';
import {
  localModels as localCars,
  type LocalKey,
} from '../shared/bay-local-spec';

export const windowSill = 2.116;
const wood = 0xc17b39;
export const paneHalf = (s: number, i: number) =>
  s < 0 && i === 0 ? 0.266 : 0.4;
function windowFrame(x: number, s: number, r: number) {
  const bar = (a: number, z: number, w: number, h: number) =>
    box(x + a, s * 1.536 - 0.026, z, w, 0.052, h, wood);
  const pane = box(
    x - r + 0.04,
    s * 1.53 - 0.006,
    windowSill + 0.045,
    2 * r - 0.08,
    0.012,
    2.962 - windowSill - 0.045,
    r < 0.4 ? 0xf2eee3 : WAGON_GLASS,
  );
  return [
    r < 0.4 ? pane : glazed(pane),
    bar(-r, windowSill, 0.042, 3.007 - windowSill),
    bar(r - 0.042, windowSill, 0.042, 3.007 - windowSill),
    ...[windowSill, 2.962].map((z) => bar(-r, z, 2 * r, 0.045)),
    ...outline(
      s * 1.568,
      x - r - 0.038,
      x + r + 0.038,
      windowSill,
      3.051,
      0.095,
      true,
    ),
  ];
}
function blackBands(s: number, h: number) {
  const at = (x: number, z: number) => point(x, s * 1.551, z);
  const band = (l: number, r: number, b: number, t: number) => {
    const corners = [at(l, b), at(r, b), at(r, t), at(l, t)];
    return surface(s > 0 ? corners.toReversed() : corners, black);
  };
  return [
    band(-h, h, 1.13, 1.175),
    band(-h, h, 2.047, 2.116),
    band(-0.033, 0.033, 1.175, 2.047),
    ...[-1, 1].flatMap((e) => {
      const x = (e * h) / 2;
      const edge = e * (h - 0.016);
      return [
        band(edge - 0.016, edge + 0.016, 1.175, 3.126),
        band(x - 0.033, x + 0.033, 1.175, 2.047),
        band(x - 0.022, x + 0.022, windowSill, 3.126),
      ];
    }),
  ];
}
function field(s: number, x: number, z: number, w: number, h: number) {
  const strip = (a: number, b: number, width: number, height: number) =>
    box(a, s * 1.554 - 0.003, b, width, 0.006, height, white);
  return [
    strip(x, z, w, 0.016),
    strip(x, z + h - 0.016, w, 0.016),
    strip(x, z + 0.016, 0.016, h - 0.032),
    strip(x + w - 0.016, z + 0.016, 0.016, h - 0.032),
  ];
}
function signs(s: number, x: number) {
  const plate = (w: number, h: number, y: number, color: number) =>
    box(x - w / 2, s * y - 0.003, 1.51 - h / 2, w, 0.006, h, color);
  return [
    plate(0.197, 0.266, 1.56, white),
    plate(0.177, 0.246, 1.568, 0x222624),
  ];
}
export function localLining(v: LocalKey, s: number) {
  const { half: h, centers } = localCars[v];
  const w = h / 2;
  const pillars = [
    -h + 0.04,
    -w - 0.03,
    -w + 0.03,
    w - 0.03,
    w + 0.03,
    h - 0.04,
  ];
  return [
    ...blackBands(s, h),
    ...centers.flatMap((x, i) => windowFrame(x, s, paneHalf(s, i))),
    ...[-2, -1, 0, 1].flatMap((i) =>
      field(s, i * w + 0.033, 1.175, w - 0.066, 0.872),
    ),
    ...pillars.map((x) =>
      box(x - 0.008, s * 1.554 - 0.003, windowSill, 0.016, 0.006, 1.01, white),
    ),
    ...sills(s, centers, pillars),
    ...[-1, 1].flatMap((e) => signs(s, e * 1.5 * w)),
  ];
}

function sills(s: number, centers: number[], pillars: number[]) {
  const edges = centers.flatMap((x, i) => {
    const r = paneHalf(s, i) + 0.038;
    return [x - r, x + r];
  });
  const line = (left: number, right: number) =>
    box(left, s * 1.554 - 0.003, windowSill, right - left, 0.006, 0.016, white);
  return [
    line(pillars[0], edges[0]),
    line(edges[1], pillars[1]),
    line(pillars[2], edges[2]),
    line(edges[3], edges[4]),
    line(edges[5], pillars[3]),
    line(pillars[4], edges[6]),
    line(edges[7], pillars[5]),
  ];
}
