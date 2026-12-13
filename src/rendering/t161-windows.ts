import { point as p, type Vec3 } from './modular/assembly';
import { surface, tube, box } from './platform-primitives';
import { paintedInside } from './cab-interior';
import { CAB_GLASS_ALPHA } from './p8-cab-front';
import { T11 } from './t11-spec';

const { green, black, glass } = T11;
const sides = [-1, 1];
type Crown = (x: number, i: number) => Vec3;

export function gable(x: number, end: number, crown: Crown) {
  const w = end > 0 ? 0.15 : 0.19;
  const edge = crown(x, 4).y;
  const z = 3.68,
    top = 3.94;
  const panel = (a: number, b: number) =>
    box(end > 0 ? x - 0.07 : x, a, z, 0.07, b - a, top - z, green);
  const points = Array.from({ length: 9 }, (_, i) => crown(x, i - 4));
  const skin = (v: Vec3[]) => surface(end > 0 ? v.reverse() : v, green);
  return [
    skin([p(x, -edge, top), ...points, p(x, edge, top)]),
    ...paintedInside(
      [
        panel(-edge, -0.46 - w),
        panel(-0.46 + w, 0.46 - w),
        panel(0.46 + w, edge),
      ],
      end > 0 ? 'xMin' : 'xMax',
    ),
    ...sides.flatMap((s) => {
      const cheek = Array.from({ length: 5 }, (_, i) => crown(x, s * (4 + i)));
      cheek.push(p(x, s * edge, z));
      return [
        skin(s > 0 ? cheek : cheek.reverse()),
        ...windowPane(x, end, s * 0.46, (z + top) / 2, w, (top - z) / 2, false),
      ];
    }),
  ];
}
export function rearWindows(x: number) {
  const panel = (a: number, b: number, bottom = 2.76, top = 3.68) =>
    box(x, a, bottom, 0.09, b - a, top - bottom, green);
  return [
    ...paintedInside(
      [
        panel(-0.878, 0.878),
        panel(-1.45, -1.292),
        panel(1.292, 1.45),
        ...sides.map((s) =>
          panel(s * 1.085 - 0.207, s * 1.085 + 0.207, 2.76, 2.94),
        ),
      ],
      'xMax',
    ),
    ...sides.flatMap((s) =>
      windowPane(x, -1, s * 1.085, 3.31, 0.207, 0.37, true),
    ),
  ];
}
function windowPane(
  x: number,
  end: number,
  y: number,
  z: number,
  w: number,
  h: number,
  grille: boolean,
) {
  const corners = windowCorners(x, y, z, w, h, grille ? w : 0.05);
  const rim = corners
    .flatMap(({ arc }) => arc)
    .filter((_, i) => !grille || (i !== 4 && i !== 12));
  return [
    ...corners.flatMap(({ corner, arc }) =>
      arc.slice(1).map((v, i) => {
        const tri = [corner, v, arc[i]];
        return surface(end > 0 ? tri : tri.reverse(), green);
      }),
    ),
    ...glazing(x, rim),
    ...rim.map((a, i) => tube(a, rim[(i + 1) % rim.length], 0.023, green)),
    ...(grille ? bars(x, y, z) : []),
  ];
}
function bars(x: number, y: number, z: number) {
  return Array.from({ length: 7 }, (_, i) => {
    const height = z + (i - 3) * 0.084;
    return tube(
      p(x - 0.028, y - 0.19, height),
      p(x - 0.028, y + 0.19, height),
      0.017,
      black,
    );
  });
}

function windowCorners(
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  r: number,
) {
  return Array.from({ length: 4 }, (_, i) => {
    const a = i === 0 || i === 3 ? 1 : -1,
      b = i < 2 ? 1 : -1;
    const corner = p(x, y + a * w, z + b * h);
    const arc = Array.from({ length: 4 }, (_, j) => {
      const angle = ((i * 3 + j) * Math.PI) / 6;
      return p(
        x,
        y + a * (w - r) + r * Math.cos(angle),
        z + b * (h - r) + r * Math.sin(angle),
      );
    });
    return { corner, arc };
  });
}
function glazing(x: number, rim: Vec3[]) {
  return sides.map((s) => ({
    ...surface(
      (s > 0 ? rim : [...rim].reverse()).map((q) => ({
        ...q,
        x: x + s * 0.003,
      })),
      glass,
    ),
    alpha: CAB_GLASS_ALPHA,
  }));
}
