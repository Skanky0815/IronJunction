import { gerdaWindows } from './s52o-body';
import { panelContour } from './prussian-panel';
import { paintedInside } from './cab-interior';
import { point } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { G3 as c, g3Part } from './g3-spec';
import { line } from './s3-frame';
import { cabWindow, cabWindowZ } from './s3-cab-window';
function wall(s: number, shortFrontWindow: boolean, level: boolean) {
  const y = s * 1.33;
  const panel = (x: number, w: number, z: number, h: number) =>
    box(x, y - 0.02, z, w, 0.04, h, c.green);
  return paintedInside(
    [
      panel(-2.04, 1.72, 1.61, 0.837),
      ...(level ? [] : [panel(-2.04, 0.59, 1.22, 0.39)]),
      panel(-2.04, 1.72, 3.253, 0.13),
      ...(shortFrontWindow
        ? [panel(-1.14, 0.59, cabWindowZ(3.253), 3.253 - cabWindowZ(3.253))]
        : []),
      ...[-2.04, -1.23, -0.55].map((x, i) =>
        panel(x, [0.22, 0.09, 0.23][i], 2.447, 0.806),
      ),
    ],
    s > 0 ? 'yMin' : 'yMax',
  );
}
function rearWindow(s: number, open: boolean) {
  const y = s * 1.33;
  return open
    ? [tube(point(-1.82, y, 3.2), point(-1.23, y, 3.2), 0.04, c.black)]
    : cabWindow(-1.525, s, false, false);
}
export function wallShapes(
  s: number,
  hot: boolean,
  shortFrontWindow: boolean,
  gerda: boolean,
  level: boolean,
  openRear = false,
) {
  const y = s * 1.33;
  return g3Part('cab-wall:' + s, [
    ...wall(s, shortFrontWindow, level),
    ...(gerda
      ? gerdaWindows(s)
      : [
          ...rearWindow(s, openRear),
          ...cabWindow(-0.845, s, false, true, shortFrontWindow),
        ]),
    ...(hot ? [] : cabLining(s)),
    ...(level ? [] : [lowerCorner(s, y)]),
    box(-0.38, s * 1.302 - 0.044, 2.447, 0.06, 0.088, 0.806, c.green),
    ...cabWindow(0, s, true, true),
    tube(
      point(-2.04, y, level ? 1.59 : 1.3),
      point(-2.04, y, 2.39),
      0.022,
      c.brass,
    ),
  ]);
}
function cabLining(s: number) {
  return [
    ...panelContour(
      [
        [-1.96, 1.32],
        [-1.96, 2.37],
        [-0.4, 2.37],
        [-0.4, 1.68],
        [-0.95, 1.68],
        [-1.12, 1.61],
        [-1.41, 1.32],
      ],
      s * 1.354,
    ),
    ...line(
      [
        [-2.04, 2.405],
        [-0.32, 2.405],
      ],
      s * 1.354,
      c.black,
      0.023,
    ),
  ];
}

function lowerCorner(s: number, y: number) {
  return surface(
    [
      point(-1.45, y, 1.21),
      point(s > 0 ? -1.45 : -0.91, y, 1.61),
      point(s > 0 ? -0.91 : -1.45, y, 1.61),
    ],
    c.green,
  );
}
