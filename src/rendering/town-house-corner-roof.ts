import { point } from './modular/assembly';
import type { Part } from './modular/assembly';
import { surface } from './platform-primitives';
import {
  townWidth,
  townHeight,
  townRoofRise,
  type TownOptions,
} from './town-house-layout';
function outline(o: TownOptions, t: number) {
  const w = townWidth(o) / 2,
    east = w + 0.25 - 4.5 * t,
    front = 4.45 - 4.5 * t,
    bevel = 1.8 * (1 - t);
  return [
    [-w, front],
    [east - bevel, front],
    [east, front - bevel],
    [east, -4.2],
    [-w, -4.2],
  ];
}
const distinct = (points: number[][]) =>
  points.filter(
    (p, i) => !i || p[0] !== points[i - 1][0] || p[1] !== points[i - 1][1],
  );
const vertex = (o: TownOptions, p: number[], t: number) =>
  point(p[0], p[1], townHeight(o) + 0.03 + townRoofRise(o, t));
export function cornerRoofShapes(o: TownOptions): Part['shapes'] {
  const rows = o.roof === 'flat' ? 3 : 10;
  return [
    ...Array.from({ length: rows }, (_, row) => {
      const a = outline(o, row / 10),
        b = outline(o, (row + 1) / 10);
      return [0, 1, 2].map((i) =>
        surface(
          [
            vertex(o, a[i], row / 10),
            vertex(o, a[i + 1], row / 10),
            vertex(o, b[i + 1], (row + 1) / 10),
            vertex(o, b[i], (row + 1) / 10),
          ],
          0x687373,
          o.roof === 'hip' ? 'hutRoof' : 'stationSlate',
        ),
      );
    }).flat(),
    surface(
      distinct(outline(o, rows / 10)).map((p) => vertex(o, p, rows / 10)),
      0x686f69,
      'roofingFelt',
    ),
    ...partyGables(o, rows),
  ];
}
function partyGables(o: TownOptions, rows: number) {
  const w = townWidth(o) / 2,
    z = townHeight(o) - 0.02;
  return [
    surface(
      [
        point(-w, 4.45, z),
        ...Array.from({ length: rows + 1 }, (_, i) =>
          vertex(o, outline(o, i / 10)[0], i / 10),
        ),
        vertex(o, [-w, -4.2], rows / 10),
        point(-w, -4.2, z),
      ],
      0xa46e52,
      'hutBrick',
    ),
    surface(
      [
        point(w + 0.25, -4.2, z),
        ...Array.from({ length: rows + 1 }, (_, i) =>
          vertex(o, outline(o, i / 10)[3], i / 10),
        ),
        vertex(o, [-w, -4.2], rows / 10),
        point(-w, -4.2, z),
      ],
      0xa46e52,
      'hutBrick',
    ),
  ];
}
