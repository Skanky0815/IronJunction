import { point } from './modular/assembly';
import { surface } from './platform-primitives';
import { roofZ, ROOF_THICKNESS } from './station-roof-layout';
import type { StationRoofLayout } from './station-roof-layout';

export function roofCover(r: StationRoofLayout) {
  return [...roofSheets(r), ...roofEnds(r)];
}
function roofSheets(r: StationRoofLayout) {
  return [-1, 1]
    .flatMap((side) =>
      Array.from({ length: 12 }, (_, row) => {
        const a = (side * r.half * row) / 12,
          b = (side * r.half * (row + 1)) / 12;
        return [roofStrip(r, a, b), roofStrip(r, b - side * 0.012, b, true)];
      }),
    )
    .flat();
}
function roofStrip(r: StationRoofLayout, a: number, b: number, seam = false) {
  const z = (y: number) => roofZ(r, y) + (seam ? 0.006 : 0);
  return surface(
    [
      point(r.from, a, z(a)),
      point(r.to, a, z(a)),
      point(r.to, b, z(b)),
      point(r.from, b, z(b)),
    ],
    seam ? 0x424d4e : 0x657274,
    seam ? undefined : 'stationSlate',
  );
}
function roofEnds(r: StationRoofLayout) {
  return [r.from, r.to].flatMap((x) =>
    [-1, 1].map((side) => {
      const y = side * r.half;
      return surface(
        [
          point(x, 0, roofZ(r, 0) - ROOF_THICKNESS),
          point(x, y, roofZ(r, y) - ROOF_THICKNESS),
          point(x, y, roofZ(r, y)),
          point(x, 0, roofZ(r, 0)),
        ],
        0x4a5452,
        'stationSlate',
      );
    }),
  );
}
export function gableEnds(r: StationRoofLayout) {
  return [-1, 1].map((side) =>
    surface(
      [
        point((side * r.run) / 2, -r.span / 2, r.eave),
        point((side * r.run) / 2, r.span / 2, r.eave),
        point((side * r.run) / 2, 0, r.eave + r.rise),
      ],
      0xa2654b,
      'hutBrick',
    ),
  );
}
