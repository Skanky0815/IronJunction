import { industrial } from './industrial-load';
import { coveredCargo } from './covered-cargo';
import type { FlatWagonLoad } from './flat-wagon-spec';
import { point, type Part, type PlacedPart } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { flatWagonPart as part } from './flat-wagon-spec';

const gray = 0x787e7a,
  iron = 0x363936,
  sides = [-1, 1];
type Crown = (y: number) => number;
function skinHeight(y: number, roofZ: Crown) {
  const step = 1.39 / 6,
    a = Math.floor(y / step) * step;
  return roofZ(a) + ((roofZ(a + step) - roofZ(a)) * (y - a)) / step - 0.002;
}
const rows = Array.from({ length: 12 }, (_, i) => i);
const wood = 'wagonInteriorWood';
export function coveredSaxonBody(x: number, h = 2.95, low = false) {
  const roofZ: Crown = (y) =>
    low
      ? 2.154 + 0.078 * (1 - (y / 1.39) ** 2)
      : 2.132 + 0.228 * (1 - (y / 1.39) ** 2);
  return [
    part('349:roof', coveredRoof(h + 0.11, roofZ), point(x, 0, 1.2)),
    ...sides.flatMap((d) => [
      part('349:head:' + d, head(d, roofZ), point(x + d * h, 0, 1.2)),
      part('349:wall:' + d, wall(d, h, roofZ), point(x, d * 1.28, 1.2)),
      slidingDoor(x, d, h > 3),
    ]),
  ];
}
export function coveredRoof(span: number, roofZ: Crown, width = 1.39) {
  const edge = (x: number, y: number) => point(x, y, roofZ(y));
  return [
    ...rows.flatMap((i) => {
      const y = ((i - 6) * width) / 6,
        b = ((i - 5) * width) / 6;
      return [
        surface(
          [edge(-span, y), edge(span, y), edge(span, b), edge(-span, b)],
          0x595954,
          'wagonRoof',
        ),
        ...sides.map((d) => rim(d * span, y, b, roofZ)),
      ];
    }),
    ...sides.map((d) =>
      tube(edge(-span, d * width), edge(span, d * width), 0.026, iron),
    ),
  ];
}
function rim(x: number, y: number, b: number, roofZ: Crown) {
  const at = (u: number, z = 0) => point(x, u, roofZ(u) - z);
  return surface([at(y), at(b), at(b, 0.043), at(y, 0.043)], iron);
}
function planks(x: number, y: number, width: number, depth: number) {
  return rows.map((i) =>
    box(x, y, i * 0.18, width, depth, i === 11 ? 0.172 : 0.176, gray, wood),
  );
}
function head(d: number, roofZ: Crown) {
  const edge = (y: number) => point(0, y, skinHeight(y, roofZ));
  return [
    ...planks(-0.02, -1.3, 0.04, 2.6),
    ...rows.map((i) => {
      const y = Math.max(-1.3, ((i - 6) * 1.39) / 6),
        b = Math.min(1.3, ((i - 5) * 1.39) / 6);
      return surface(
        [point(0, y, 2.152), point(0, b, 2.152), edge(b), edge(y)],
        gray,
        wood,
      );
    }),
    ...[-1.24, -0.52, 0.52, 1.24].map((y) =>
      box(
        d * 0.04 - 0.02,
        y - 0.035,
        -0.04,
        0.04,
        0.07,
        roofZ(Math.abs(y) + 0.035) + 0.028,
        iron,
      ),
    ),
  ];
}
function wall(d: number, h: number, roofZ: Crown) {
  return [
    ...sides.flatMap((e) => bay(d, e, h)),
    box(-0.76, -0.02, 1.97, 1.52, 0.04, 0.182, gray, wood),
    box(-h, -0.02, 2.152, 2 * h, 0.04, skinHeight(1.3, roofZ) - 2.152, iron),
    box(-h, d * 0.05 - 0.03, 2.08, 2 * h, 0.06, 0.061, iron),
    ...[0.025, 1.99].map((z) =>
      box(-1.81 - d * 0.74, d * 0.13 - 0.026, z, 3.62, 0.052, 0.052, iron),
    ),
  ];
}
function bay(d: number, e: number, h: number) {
  const a = e === 1 ? 0.76 : -h;
  return [
    ...planks(a, -0.02, h - 0.76, 0.04),
    ...[0.81, 1.86, ...(h > 3 ? [2.81] : []), h - 0.04].map((u) =>
      box(e * u - 0.034, d * 0.039 - 0.018, -0.05, 0.068, 0.036, 2.16, iron),
    ),
    tube(
      point(e * (h > 3 ? 2.81 : 1.86), d * 0.05, 0.05),
      point(e * (h - 0.04), d * 0.05, 2.04),
      0.025,
      iron,
    ),
    box(e * 1.33 - 0.35, d * 0.038 - 0.013, 1.52, 0.7, 0.026, 0.35, iron),
    ...[0, 1, 2, 3].map((i) =>
      box(
        e * 1.33 - 0.31,
        d * 0.061 - 0.012,
        1.56 + i * 0.075,
        0.62,
        0.024,
        0.044,
        0x646863,
      ),
    ),
  ];
}
function doorShapes(d: number, tripartite: boolean) {
  return [
    ...rows
      .slice(0, 11)
      .map((i) => box(-0.8, -0.02, i * 0.176, 1.6, 0.04, 0.173, gray, wood)),
    ...sides.map((e) =>
      box(e * 0.764 - 0.036, d * 0.035 - 0.015, 0, 0.072, 0.03, 1.94, iron),
    ),
    ...(tripartite ? [0, 0.63, 1.25, 1.88] : [0, 0.94, 1.88]).map((z) =>
      box(-0.8, d * 0.035 - 0.015, z, 1.6, 0.03, 0.06, iron),
    ),
    ...sides.map((e) =>
      box(e * 0.59 - 0.07, -0.04, 1.91, 0.14, 0.08, 0.1, iron),
    ),
    tube(
      point(d * 0.63, d * 0.075, 0.66),
      point(d * 0.63, d * 0.075, 1.08),
      0.023,
      iron,
    ),
    ...[0.66, 1.08].map((z) =>
      tube(point(d * 0.63, 0, z), point(d * 0.63, d * 0.075, z), 0.022, iron),
    ),
  ];
}
export function slidingDoor(x: number, d: number, tripartite: boolean): Part {
  return {
    ...part(
      '349:door:' + d,
      doorShapes(d, tripartite),
      point(x, d * 1.39, 1.25),
    ),
    anchors: { handle: point(d * 0.63, d * 0.075, 0.87) },
  };
}
export function slideSaxonDoor(p: PlacedPart, door: number, side: number) {
  if (!door || !p.id.startsWith('flat:349:door:')) return p.position;
  const d = Math.sign(p.position.y);
  if (side && side !== d) return p.position;
  return { ...p.position, x: p.position.x - d * door * 1.63 };
}

export function saxonCargo(x: number, load: FlatWagonLoad) {
  if (
    typeof load !== 'string' ||
    industrial(load) ||
    load === 'cattle' ||
    load === 'steel' ||
    load === 'logs' ||
    load === 'logs-low' ||
    load === 'boards-low' ||
    load === 'boards'
  )
    return [];
  return coveredCargo(load, 5.8).map((p) =>
    part(p.id.slice(4), p.shapes, point(x, 0, -0.12)),
  );
}
