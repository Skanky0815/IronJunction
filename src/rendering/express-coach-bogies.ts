import { expressBogieFrame } from './express-coach-bogie-frame';
import { box, tube } from './platform-primitives';
import { point } from './modular/assembly';
import { wheelRing } from './goods-wagon-primitives';
import { EXPRESS as E, expressPart } from './express-coach-spec';
import type { ExpressVariant } from './express-coach-spec';
export function expressBogies(variant: ExpressVariant) {
  const wheelbase = variant === 'c4u' ? 2.5 : 2.15;
  return [-1, 1].flatMap((end) => {
    const id = `express:bogie:${end}`;
    return [
      bogieRoot(end, wheelbase),
      ...[-1, 1].map((side) =>
        expressPart(
          `bogie:${end}:frame:${side}`,
          expressBogieFrame(side, wheelbase),
          point(),
          id,
        ),
      ),
      ...[-1, 1].map((axle) =>
        expressPart(
          `bogie:${end}:axle:${axle}`,
          wheels(),
          point((axle * wheelbase) / 2),
          id,
        ),
      ),
    ];
  });
}
function wheels() {
  return [
    tube(point(0, -1.02, 0.5), point(0, 1.02, 0.5), 0.065, E.black),
    ...[-1, 1].flatMap((side) => [
      ...wheelRing(0, side * 0.75, 0.5, 0.5, 0.08, 0.135, 0x454a43),
      ...wheelRing(
        0,
        side * 0.75 - side * 0.065,
        0.5,
        0.525,
        0.465,
        0.02,
        E.black,
      ),
    ]),
  ];
}
function bogieRoot(end: number, base: number) {
  return {
    ...expressPart(
      `bogie:${end}`,
      [box(-0.2, -1.06, 0.92, 0.4, 2.12, 0.16, E.black)],
      point(end * E.bogieCenter),
    ),
    drive: `bogie:${end}`,
    anchors: {
      bolster: point(0, 0, 1.08),
      'axle:-1': point(-base / 2, 0, 0.5),
      'axle:1': point(base / 2, 0, 0.5),
      ...Object.fromEntries(
        [-1, 1].flatMap((a) =>
          [-1, 1].map((s) => [
            `rail:${a}:${s}`,
            point((a * base) / 2, s * 0.75, 0),
          ]),
        ),
      ),
    },
  };
}
