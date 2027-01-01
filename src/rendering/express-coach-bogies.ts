import { axleHousing, expressBogieFrame } from './express-coach-bogie-frame';
import { box, tube } from './platform-primitives';
import { point } from './modular/assembly';
import { wheelRing } from './goods-wagon-primitives';
import { AB6, WL6, EXPRESS as E, expressPart } from './express-coach-spec';
import type { ExpressVariant } from './express-coach-spec';
export function expressBogies(variant: ExpressVariant) {
  if (variant === 'ab6u' || variant === 'wl6u' || variant === 'wr6u') {
    const { pivot, base } =
      variant === 'wl6u' || variant === 'wr6u' ? WL6 : AB6;
    return coachBogies(pivot, base, false, sixAxleFrame, [-1, 0, 1]);
  }
  return coachBogies(
    E.bogieCenter,
    variant === 'c4u' || variant === 'wr4u' ? 2.5 : 2.15,
    false,
  );
}
export function coachBogies(
  center: number,
  wheelbase: number,
  spoked: boolean,
  frame = expressBogieFrame,
  axles = [-1, 1],
) {
  return [-1, 1].flatMap((end) => {
    const id = `express:bogie:${end}`;
    return [
      bogieRoot(end, wheelbase, center, axles),
      ...[-1, 1].map((side) =>
        expressPart(
          `bogie:${end}:frame:${side}`,
          frame(side, wheelbase),
          point(),
          id,
        ),
      ),
      ...axles.map((axle) =>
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
function sixAxleFrame(side: number, base: number) {
  const y = side * 1.06,
    axle = base / 2;
  return [
    box(-axle - 0.24, y - 0.065, 0.97, base + 0.48, 0.13, 0.16, E.black),
    ...[-axle, 0, axle].flatMap((x) => axleHousing(x, y, side)),
    ...[-1, 1].flatMap((s) => bogieSpring((s * base) / 4, y)),
  ];
}
function bogieSpring(x: number, y: number) {
  return [
    box(x - 0.5, y - 0.06, 0.43, 1, 0.12, 0.08, E.black),
    ...[-1, 1].map((d) =>
      tube(
        point(x + d * 0.45, y, 0.5),
        point(x + d * 0.65, y, 0.98),
        0.06,
        E.black,
      ),
    ),
    ...Array.from({ length: 5 }, (_, i) =>
      box(
        x - 0.31 + i * 0.025,
        y - 0.07,
        0.77 - i * 0.055,
        0.62 - i * 0.05,
        0.14,
        0.042,
        0x383e38,
      ),
    ),
    box(x - 0.055, y - 0.08, 0.5, 0.11, 0.16, 0.47, E.black),
  ];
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
function bogieRoot(end: number, base: number, center: number, axles: number[]) {
  return {
    ...expressPart(
      `bogie:${end}`,
      [box(-0.2, -1.06, 0.92, 0.4, 2.12, 0.16, E.black)],
      point(end * center),
    ),
    drive: `bogie:${end}`,
    anchors: {
      bolster: point(0, 0, 1.08),
      ...Object.fromEntries(
        axles.map((a) => ['axle:' + a, point((a * base) / 2, 0, 0.5)]),
      ),
      ...Object.fromEntries(
        axles.flatMap((a) =>
          [-1, 1].map((s) => [
            `rail:${a}:${s}`,
            point((a * base) / 2, s * 0.75, 0),
          ]),
        ),
      ),
    },
  };
}

export const prussianSpokeColor = 0x343b34;
export const coachSpokeColor = 0xe0e1dc;
function spokes(side: number, prussian: boolean) {
  const count = prussian ? 8 : 6;
  return Array.from({ length: count }, (_, i) => {
    const a = (i * Math.PI) / count;
    const rim = (s: number) =>
      point(s * 0.44 * Math.cos(a), side * 0.75, 0.5 + s * 0.44 * Math.sin(a));
    return tube(
      rim(-1),
      rim(1),
      0.027,
      prussian ? prussianSpokeColor : coachSpokeColor,
    );
  });
}
