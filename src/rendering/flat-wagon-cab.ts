import { flatWagonCabDoors } from './flat-wagon-cab-doors';
import { flatWagonCabCap } from './flat-wagon-cab-cap';
import { brakeCabGlass, brakeCabInterior } from './brake-cab-interior';
import { point } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import {
  flatWagonPart as part,
  flatDeckEnd,
  FLAT_RED as red,
  FLAT_BLACK as black,
  type FlatWagonSpec,
} from './flat-wagon-spec';
export function flatWagonCab(s: FlatWagonSpec, extraHeight = 0) {
  const x = flatDeckEnd(s, 1);
  const recess = s.bayCab ? 0.187 : s.variant === 'sax15' ? 0.26 : 0;
  const lift = s.bayCab ? 0.187 : s.variant === 'sax15' ? 0.135 : 0;
  return [
    part('cab-deck', [
      box(x, -s.halfWidth, 1.24, 0.75, s.halfWidth * 2, 0.065 + lift, black),
    ]),
    ...[
      part('cab-walls', walls(), point(x)),
      part('cab-roof', roof(), point(x)),
      part('cab-roof-infill', flatWagonCabCap(), point(x)),
      brakeCabInterior(
        'flat:brake-cab-interior',
        'flat',
        point(x + (recess ? 0.33 : 0.3), 0, 1.305 - recess),
        0,
        point(recess ? 0.15 : 0.18, 0, 0.895 + recess),
      ),
      ...flatWagonCabDoors(x, extraHeight),
    ].map((p) => ({
      ...p,
      origin: point(p.origin.x, p.origin.y, p.origin.z + lift),
    })),
    ...[-1, 1].map((side) =>
      part('cab-access:' + side, access(side, s.bayCab ? lift : 0), point(x)),
    ),
  ];
}
function walls() {
  return [
    box(0.04, -0.6, 1.305, 0.065, 1.2, 1.62, red, 'coachPaint'),
    ...[-1, 1].flatMap((side) => sideFrame(side)),
    ...endWindow(),
    tube(point(0.32, 0, 1.32), point(0.32, 0, 2.15), 0.025, black),
  ];
}
function sideFrame(side: number) {
  const y = side * 0.6 - 0.035;
  return [
    box(0.04, y, 1.305, 0.1, 0.07, 1.62, red, 'coachPaint'),
    box(0.6, y, 1.305, 0.08, 0.07, 1.62, red, 'coachPaint'),
    box(0.14, y, 2.89, 0.46, 0.07, 0.035, red, 'coachPaint'),
  ];
}
function endWindow() {
  return [
    box(0.615, -0.6, 1.305, 0.065, 1.2, 1.05, red, 'coachPaint'),
    ...[-0.6, 0.37].map((y) => box(0.615, y, 2.355, 0.065, 0.23, 0.57, red)),
    box(0.615, -0.6, 2.85, 0.065, 1.2, 0.075, red),
    ...brakeCabGlass(point(0.647, -0.37, 2.355), 0.74, 0.495, 'x'),
  ];
}
function roof() {
  return Array.from({ length: 8 }, (_, i) => {
    const p = (x: number, n: number) =>
      point(x, -0.68 + n * 0.17, 2.94 + Math.sin((n * Math.PI) / 8) * 0.12);
    return surface(
      [p(-0.04, i), p(0.75, i), p(0.75, i + 1), p(-0.04, i + 1)],
      0x44483f,
      'wagonRoof',
    );
  });
}
function access(side: number, lift: number) {
  return [
    ...[0, 1].map((i) =>
      box(
        0.05,
        side * (1.3 - i * 0.25) - 0.16,
        0.68 + i * 0.3,
        0.55,
        0.32,
        0.045,
        black,
      ),
    ),
    ...[0.1, 0.57].map((x) =>
      tube(
        point(x, side * 1.18, 0.7),
        point(x, side * 1.18, 1.3),
        0.022,
        black,
      ),
    ),
    ...handrails(side, lift),
  ];
}
function handrails(side: number, lift: number) {
  const x = lift ? 0.65 : 0.72;
  return [
    tube(
      point(x, side * (lift ? 0.625 : 0.65), 2.18 + lift),
      point(x, side * 1.18, 1.8 + lift),
      0.022,
      black,
    ),
    tube(
      point(x, side * 1.18, 1.8 + lift),
      point(x, side * 1.18, 1.3 + lift),
      0.022,
      black,
    ),
  ];
}
