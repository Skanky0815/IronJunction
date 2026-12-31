import { panelPaint } from './prussian-panel';
import { oldenburgCoal } from '../shared/p42-family';
import { P42 } from '../shared/s3-geometry';
import { point, type Part } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { G3 as c, g3Part } from './g3-spec';
import { uprightRevolve } from './g3-shapes';
import { line } from './s3-frame';

const front = -2.65,
  shoulder = -7.17;
const top = 2.87;
function coalSlope(side: number) {
  const profile = [
    [shoulder, top],
    [-6.43, 3.04],
    [oldenburgCoal.x, oldenburgCoal.z],
    [-3.61, 3.13],
    [front, top],
  ];
  const at = (i: number, outer: boolean) =>
    point(profile[i][0], outer ? side * 1.3 : 0, outer ? top : profile[i][1]);
  return profile
    .slice(1)
    .map((_, i) =>
      surface(
        [
          at(i, side > 0),
          at(i, side < 0),
          at(i + 1, side < 0),
          at(i + 1, side > 0),
        ],
        c.black,
        'coal',
      ),
    );
}
function bunker(side: number, back: number, ribs: number[]) {
  const edge = side * 1.344;
  return [
    ...coalSlope(side),
    tube(
      point(shoulder, edge, top),
      point(front, edge, top),
      0.029,
      c.greenLight,
    ),
    tube(
      point(back, edge, 2.64),
      point(shoulder, edge, 2.64),
      0.024,
      c.greenLight,
    ),
    box(front, edge - 0.033, 1.21, 0.42, 0.066, 1.18, c.green),
    box(back, edge - 0.055, 1.08, front - back, 0.11, 0.13, c.red),
    box(-6.01, edge - 0.1, 0.82, 1.05, 0.2, 0.26, c.darkRed),
    tube(point(back, edge, 0.89), point(front, edge, 0.89), 0.028, c.red),
    ...ribs.map((x) =>
      box(x, side * 1.371 - 0.009, 1.23, 0.032, 0.018, 1.39, c.greenLight),
    ),
  ];
}
export function oldenburgTender(rear = P42.rear, ribs = [-7.14, -5.61, -4.08]) {
  const back = rear + 0.38;
  return g3Part(
    'tender-body',
    [
      box(back, -1.367, 1.21, front - back, 2.734, 1.43, c.green),
      box(shoulder, -1.367, 2.64, front - shoulder, 2.734, top - 2.64, c.green),
      ...[-1, 1].flatMap((s) => bunker(s, back, ribs)),
    ],
    'tender',
  );
}
function fittings(side: number) {
  const at = (x: number, y: number, z: number) => point(x, side * y, z);
  return [
    tube(at(5.43, 0.43, 2.8), at(5.43, 0.57, 2.89), 0.055, c.black),
    tube(at(5.43, 0.57, 2.89), at(5.79, 0.57, 2.89), 0.043, c.black),
    tube(at(5.79, 0.57, 2.89), at(5.88, 0.48, 2.75), 0.043, c.black),
    tube(at(5.48, 0.57, 2.89), at(5.53, 0.57, 2.89), 0.066, c.black),
    ...line(
      [
        [5.65, 2.79],
        [5.65, 2.66],
        [5.83, 2.27],
        [5.83, 2.09],
      ],
      side * 0.737,
      c.black,
      0.024,
    ),
    tube(at(5.65, 0.737, 2.79), at(5.65, 0.57, 2.89), 0.025, c.black),
    tube(at(5.83, 0.737, 2.09), at(5.83, 0.65, 2.09), 0.042, c.black),
  ];
}
function oldenburgBoiler() {
  return g3Part('oldenburg-fittings', [
    ...uprightRevolve(
      0.94,
      0,
      [
        [2.85, 0.398],
        [2.98, 0.341],
        [3.43, 0.341],
        [3.49, 0.31],
        [3.52, 0.22],
        [3.53, 0.09],
      ],
      c.green,
    ),
    ...[-1, 1].flatMap(fittings),
  ]);
}
export function oldenburgParts(parts: Part[]) {
  const result = parts.map((part) => {
    if (part.id === 'p42:tender-body')
      return { ...part, shapes: oldenburgTender().shapes };
    if (part.id === 'p42:tender')
      return {
        ...part,
        anchors: { ...part.anchors, 'tender-coal': oldenburgCoal },
      };
    return {
      ...part,
      shapes: part.shapes.filter((shape) => !panelPaint(shape.color)),
    };
  });
  if (parts.some((part) => part.id === 'p42:boiler'))
    result.push({
      ...oldenburgBoiler(),
      id: 'p42:oldenburg-fittings',
      parent: 'p42:engine',
    });
  return result;
}
