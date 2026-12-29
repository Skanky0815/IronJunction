import { swabianModels } from '../shared/bay-local-spec';
import { box, tube } from './platform-primitives';
import { point as p, type Part, type Vec3 } from './modular/assembly';
import { glazed, sideWallWithOpening, WAGON_GLASS } from './wagon-glass';
import { localParcels } from './bay-post-fittings';
import { wagonLegends } from './goods-wagon-lettering';
import { wallSpec } from './lettering/lettering';
import type { Container } from './scene';

const { half: h, centers } = swabianModels.wueGep;
const green = 0x485039,
  iron = 0x292c25,
  oak = 0x865537,
  brass = 0xe5bd66;
const ends = [-1, 1];
const part = (id: string, shapes: Part['shapes'], origin = p()): Part => ({
  id: 'local:' + id,
  parent: 'local',
  origin,
  shapes,
});

function barred(s: number, x: number) {
  const y = s * 1.56;
  return [
    glazed(box(x - 0.28, y - 0.005, 2.1, 0.56, 0.01, 0.87, WAGON_GLASS)),
    ...ends.map((e) =>
      box(x + e * 0.29 - 0.022, y - 0.018, 2.06, 0.044, 0.036, 0.95, iron),
    ),
    ...[2.06, 2.97].map((z) =>
      box(x - 0.31, y - 0.019, z, 0.62, 0.038, 0.044, iron),
    ),
    ...[-2, -1, 0, 1, 2].map((i) =>
      box(x + i * 0.09 - 0.009, y - 0.018, 2.1, 0.018, 0.036, 0.87, iron),
    ),
  ];
}
function boards(s: number) {
  const openings = centers.map((x) => ({
    from: x - 0.28,
    to: x + 0.28,
    bottom: 2.1,
    top: 2.97,
  }));
  openings.push({ from: -0.75, to: 0.75, bottom: 1.13, top: 3.08 });
  return sideWallWithOpening(
    {
      at: s * 1.51 - 0.04,
      depth: 0.08,
      from: -h,
      to: h,
      bottom: 1.13,
      top: 3.18,
      color: green,
      material: 'coachPaint',
    },
    openings.sort((a, b) => a.from - b.from),
  );
}
export function luggageWall(s: number) {
  return [
    ...boards(s),
    ...centers.flatMap((x) => barred(s, x)),
    ...[1.13, 3.094].map((z) =>
      box(-h, s * 1.56 - 0.016, z, h * 2, 0.032, 0.06, iron),
    ),
    ...ends.flatMap((e) =>
      [0.8, 2.02, 3.34, 4.66, h - 0.04].map((x) =>
        box(
          e * x - 0.028,
          s * 1.555 - 0.018,
          1.19,
          0.056,
          0.036,
          1.9,
          0x353c2d,
        ),
      ),
    ),
    box(-2.51, s * 1.605 - 0.05, 3.104, 3.45, 0.1, 0.047, iron),
    box(-0.8, s * 1.545 - 0.12, 1.09, 1.6, 0.24, 0.064, iron),
  ];
}
function slider(s: number) {
  const y = s * 1.63;
  return part('load:' + s, [
    box(-0.805, y - 0.035, 1.17, 1.61, 0.07, 1.92, green, 'coachPaint'),
    ...[-0.77, 0, 0.77].map((x) =>
      box(x - 0.03, y + s * 0.044 - 0.01, 1.17, 0.06, 0.02, 1.92, 0x32392c),
    ),
    ...[1.17, 2.03, 3.025].map((z) =>
      box(-0.805, y + s * 0.045 - 0.01, z, 1.61, 0.02, 0.065, 0x32392c),
    ),
    ...ends.map((e) =>
      box(e * 0.58 - 0.04, y - 0.026, 3.02, 0.08, 0.052, 0.11, iron),
    ),
    tube(p(0.65, s * 1.72, 1.53), p(0.65, s * 1.72, 1.99), 0.02, iron),
    ...[1.53, 1.99].map((z) =>
      box(0.625, s * 1.69 - 0.04, z, 0.05, 0.08, 0.04, iron),
    ),
    box(0.58, s * 1.68 - 0.02, 1.73, 0.26, 0.04, 0.055, iron),
  ]);
}
function leafPanels(e: number) {
  const panel = (from: number, z: number, w: number, t: number, c: number) =>
    box(
      Math.min(0, e * 0.056),
      Math.min(e * from, e * (from + w)),
      z,
      0.056,
      w,
      t,
      c,
      c === green ? 'coachPaint' : undefined,
    );
  return [
    panel(0, 1.225, 1.116, 0.955, green),
    panel(0, 2.92, 1.116, 0.15, green),
    ...[0, 0.97].map((y) => panel(y, 2.18, 0.146, 0.74, green)),
    ...[2.18, 2.44, 2.68, 2.91].map((z) => panel(0.108, z, 0.9, 0.025, oak)),
  ];
}
function doorStop(e: number) {
  const strip = (y: number, z: number, w: number, t: number) =>
    box(e * (h - 0.015) - 0.012, y, z, 0.024, w, t, iron);
  return part('door-frame:' + e, [
    ...ends.map((s) => strip(s * 0.545 - 0.015, 1.19, 0.03, 1.89)),
    strip(-0.53, 3.04, 1.06, 0.04),
    strip(-0.53, 1.19, 1.06, 0.05),
  ]);
}
function doorLeaf(e: number) {
  const x = e * 0.028 - 0.008,
    grip = (z: number) => p(e * 0.09, e, z);
  return part(
    'door:' + e,
    [
      ...leafPanels(e),
      glazed(box(x, e * 0.558 - 0.412, 2.18, 0.016, 0.824, 0.74, WAGON_GLASS)),
      ...[1.45, 2.75].map((z) =>
        tube(p(0, 0, z), p(0, 0, z + 0.14), 0.018, iron),
      ),
      tube(grip(1.82), grip(2.055), 0.02, brass),
    ],
    p(e * (h - 0.083), -e * 0.558),
  );
}
export const luggageDoors = (e: number) => [doorStop(e), doorLeaf(e)];
export function luggageSpace(loaded: boolean) {
  return [
    ...ends.map(slider),
    part('hold', [box(-h, -1.47, 1.13, 2 * h, 2.94, 0.084, oak, 'timber')]),
    ...ends.map((s) =>
      part('rack:' + s, [
        ...ends.flatMap((e) =>
          [1.55, 1.92].map((z) =>
            box(
              e > 0 ? 0.83 : -h + 0.09,
              s * 1.41 - 0.05,
              z,
              h - 0.92,
              0.1,
              0.055,
              oak,
              'timber',
            ),
          ),
        ),
      ]),
    ),
    ...ends.map((s) =>
      part('table:' + s, [
        box(3.05, s * 1.16 - 0.24, 1.61, 2.67, 0.48, 0.075, oak, 'timber'),
      ]),
    ),
    ...(loaded ? localParcels() : []),
  ];
}
export function baggageMarks(a: Record<string, Vec3>) {
  a['cargo:luggage'] = p(0, 0, 1.214);
  for (const s of ends) a['loading:0:' + s] = p(0, s * 1.55, 1.214);
}
export function baggageLegends(
  car: Container,
  angle: number,
  flat: boolean,
  number: string,
) {
  const labels = wagonLegends(car, angle, flat, {
    mark: 'wuerttemberg',
    x: 2.68,
    y: 1.58,
    z: 1.94,
    height: 0.47,
  });
  for (const s of ends)
    labels.add(
      { text: 'GEP ' + number, fill: 0xf1d28d, anchor: [0.5, 0.5] },
      wallSpec(p(2.68, s * 1.58, 1.54), angle, s, 0.157 / 32),
    );
  labels.mount();
}
