import { point, type Part } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { T11 as c, t11Part } from './t11-spec';
import { board } from './t11-running-boards';
import { roundedWindow } from './t11-city-body';

function cabRails(s: number) {
  const y = s * 1.235;
  const post = (x: number) =>
    tube(point(x, s * 1.3, 1.56), point(x, s * 1.3, 2.81), 0.02, c.green);
  return [
    post(-3.73),
    post(-3.035),
    tube(
      point(-3.035, s * 1.3, 2.81),
      point(-1.92, s * 1.3, 2.81),
      0.018,
      c.green,
    ),
    ...[-2.97, -1.94].map((x) =>
      tube(point(x, y, 2.81), point(x, s * 1.3, 2.81), 0.021, c.green),
    ),
  ];
}
function cab(s: number) {
  const y = s * 1.235;
  const wall = (x: number, z: number, w: number, h: number) =>
    box(x, y - 0.035, z, w, 0.07, h, c.green);
  return t11Part('cab-side:' + s, [
    wall(-3.935, 1.56, 0.225, 2.09),
    wall(-3.055, 1.56, 1.175, 1.32),
    wall(-3.71, 3.43, 1.83, 0.22),
    wall(-3.055, 2.88, 0.14, 0.55),
    wall(-2.54, 2.88, 0.15, 0.55),
    wall(-2.015, 2.88, 0.135, 0.55),
    ...roundedWindow(-2.915, y, 2.88, 3.43),
    ...roundedWindow(-2.39, y, 2.88, 3.43),
    ...cabRails(s),
  ]);
}

function refine(part: Part) {
  const { id, origin } = part,
    s = id.endsWith(':-1') ? -1 : 1;
  if (id.startsWith('t11:cab-side:')) return cab(s);
  if (id.startsWith('t11:ventilator'))
    return { ...part, origin: point(origin.x - 0.21, origin.y, origin.z) };
  if (id === 't11:steam-dome')
    return {
      ...part,
      shapes: part.shapes.map((q) =>
        q.kind === 'tube' ? { ...q, radius: q.radius * 1.23 } : q,
      ),
    };
  if (id === 't11:smokebox-side-box:left')
    return t11Part('smokebox-side-box:left', [
      box(3.43, -1.12, 1.785, 0.68, 0.35, 0.235, c.black),
      box(3.42, -1.13, 2.02, 0.7, 0.37, 0.025, c.black),
    ]);
  if (id.startsWith('t11:running-board:2:'))
    return t11Part('running-board:2:' + s, board(0, 3.155, 1.955, s));
  if (id.startsWith('t11:running-board-risers:')) return supports(s);
  return part;
}
function supports(s: number) {
  return t11Part('running-board-risers:' + s, [
    box(3.12, s > 0 ? 0.67 : -1.255, 1.745, 0.035, 0.585, 0.17, c.red),
    box(-1.895, s > 0 ? 0.67 : -1.255, 1.52, 0.04, 0.585, 0.4, c.red),
    ...[-1.45, -0.25, 1.24, 2.38].map((x) =>
      box(x, s * 0.89 - 0.04, 1.53, 0.075, 0.08, 0.385, c.darkRed),
    ),
    box(4.29, s * 0.59 - 0.05, 0.67, 0.2, 0.1, 0.475, c.red),
  ]);
}
export function strasbourgParts(parts: Part[]) {
  return parts.map(refine);
}
