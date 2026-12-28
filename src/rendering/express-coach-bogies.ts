import { expressBogieFrame } from './express-coach-bogie-frame';
import { box, tube } from './platform-primitives';
import { point } from './modular/assembly';
import { wheelRing } from './goods-wagon-primitives';
import { EXPRESS as E, expressPart } from './express-coach-spec';
import type { ExpressVariant } from './express-coach-spec';
export function expressBogies(variant: ExpressVariant) {
  return coachBogies(E.bogieCenter, variant === 'c4u' ? 2.5 : 2.15, false);
}
export function coachBogies(
  center: number,
  wheelbase: number,
  spoked: boolean,
  frame = expressBogieFrame,
) {
  return [-1, 1].flatMap((end) => {
    const id = `express:bogie:${end}`;
    return [
      bogieRoot(end, wheelbase, center),
      ...[-1, 1].map((side) =>
        expressPart(
          `bogie:${end}:frame:${side}`,
          frame(side, wheelbase),
          point(),
          id,
        ),
      ),
      ...[-1, 1].map((axle) =>
        expressPart(
          `bogie:${end}:axle:${axle}`,
          expressWheels(spoked),
          point((axle * wheelbase) / 2),
          id,
        ),
      ),
    ];
  });
}
export function expressWheels(spoked: boolean, prussian = false) {
  return [
    tube(point(0, -1.02, 0.5), point(0, 1.02, 0.5), 0.065, E.black),
    ...[-1, 1].flatMap((side) => [
      ...wheelRing(
        0,
        side * 0.75,
        0.5,
        0.5,
        spoked ? 0.425 : 0.08,
        0.135,
        0x454a43,
      ),
      ...(spoked ? spokes(side, prussian) : []),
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
function bogieRoot(end: number, base: number, center: number) {
  return {
    ...expressPart(
      `bogie:${end}`,
      [box(-0.2, -1.06, 0.92, 0.4, 2.12, 0.16, E.black)],
      point(end * center),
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

export const coachSpokeColor = 0xe0e1dc;
function spokes(side: number, prussian: boolean) {
  const count = prussian ? 8 : 6;
  return Array.from({ length: count }, (_, i) => {
    const a = (i * Math.PI) / count;
    const rim = (s: number) =>
      point(s * 0.44 * Math.cos(a), side * 0.75, 0.5 + s * 0.44 * Math.sin(a));
    return tube(rim(-1), rim(1), 0.027, prussian ? 0x343b34 : coachSpokeColor);
  });
}
