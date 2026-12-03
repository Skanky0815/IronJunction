import { point } from './modular/assembly';
import type { Vec3 } from './modular/assembly';
import { box, tube } from './platform-primitives';
import {
  rafterZ,
  roofZ,
  RAFTER_RADIUS,
  ROOF_THICKNESS,
} from './station-roof-layout';
import type { StationRoofLayout } from './station-roof-layout';

export function roofTrim(r: StationRoofLayout) {
  return [r.from, r.to].flatMap((x, i) =>
    r.exposed[i] ? gableFrame(r, x) : [],
  );
}
function gableFrame(r: StationRoofLayout, x: number) {
  const low = rafterZ(r, r.half),
    peak = rafterZ(r, 0);
  return [
    ...[-1, 1].map((edge) =>
      greenBeam(point(x, edge * r.half, low), point(x, 0, peak), RAFTER_RADIUS),
    ),
    ...supportFrame(r, x),
  ];
}
function supportFrame(r: StationRoofLayout, x: number) {
  const radius = 0.055,
    wall = r.supportInset > 0;
  const support = x - Math.sign(x) * (wall ? r.supportInset - radius : 0);
  const low = wall ? r.eave : rafterZ(r, r.half);
  const peak = wall ? roofZ(r, 0) - ROOF_THICKNESS - 0.85 : rafterZ(r, 0);
  const half = wall ? ((peak - low) * r.span) / (2 * r.rise) - 0.25 : r.half;
  return [
    greenBeam(point(support, -half, low), point(support, half, low), radius),
    greenBeam(point(support, 0, low), point(support, 0, peak), radius),
  ];
}

function greenBeam(a: Vec3, b: Vec3, radius = 0.055) {
  return tube(a, b, radius, 0x36554a, 'platformGreenWood');
}
export function roofGutters(r: StationRoofLayout) {
  const half = r.half + 0.015,
    low = roofZ(r, r.half) - 0.04;
  return [-1, 1].flatMap((side) => [
    drainPipe(
      point(r.from, side * half, low),
      point(r.to, side * half, low),
      0.045,
    ),
    ...[r.from, r.to].flatMap((end, i) =>
      r.exposed[i]
        ? downpipe(
            r,
            Math.max(-r.run / 2 + 0.14, Math.min(r.run / 2 - 0.14, end)),
            side,
          )
        : [],
    ),
  ]);
}
function downpipe(r: StationRoofLayout, x: number, side: number) {
  const y = side * (r.span / 2 + 0.065),
    low = roofZ(r, r.half) - 0.04;
  return [drainPipe(point(x, y, low - 0.3), point(x, y, 0.38), 0.035)];
}
function drainPipe(a: Vec3, b: Vec3, radius: number) {
  return tube(a, b, radius, 0x9aa19e, 'stationPaint');
}
export function roofChimney(eave: number) {
  return [
    box(-1.0, -0.9, eave - 0.2, 0.46, 0.55, 2.8, 0xa2654b, 'hutBrick'),
    box(-1.06, -0.96, eave + 2.5, 0.58, 0.67, 0.14, 0xa87559),
    box(-0.94, -0.84, eave + 2.64, 0.34, 0.43, 0.008, 0x383c35),
  ];
}
