import { bayGreen as paint } from './bay-express';
import { point as p, type Part } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { glazed, WAGON_GLASS } from './wagon-glass';

const iron = 0x292c25,
  oak = 0x865537,
  brass = 0xe5bd66;
const part = (id: string, shapes: Part['shapes'], origin = p()): Part => ({
  id: 'local:' + id,
  parent: 'local',
  origin,
  shapes,
});
export type EndDoorway = { half: number; stile: number };
export const LUGGAGE_DOORWAY: EndDoorway = { half: 0.56, stile: 0.146 };
export const AISLE_DOORWAY: EndDoorway = { half: 0.32, stile: 0.1 };
export const endDoorway = (v: string) =>
  v === 'wueGep' ? LUGGAGE_DOORWAY : AISLE_DOORWAY;
export const doorLeafWidth = (d: EndDoorway) => 2 * d.half - 0.004;

function leafPanels(e: number, d: EndDoorway) {
  const width = doorLeafWidth(d);
  const panel = (from: number, z: number, w: number, t: number) =>
    box(
      Math.min(0, e * 0.056),
      Math.min(e * from, e * (from + w)),
      z,
      0.056,
      w,
      t,
      paint,
      'coachPaint',
    );
  const bar = (z: number) => ({
    ...panel(d.stile - 0.038, z, width - 2 * d.stile + 0.076, 0.025),
    color: oak,
    material: undefined,
  });
  return [
    panel(0, 1.225, width, 0.955),
    panel(0, 2.92, width, 0.15),
    ...[0, width - d.stile].map((y) => panel(y, 2.18, d.stile, 0.74)),
    ...[2.18, 2.44, 2.68, 2.91].map(bar),
  ];
}
function doorStop(e: number, wall: number, d: EndDoorway) {
  const strip = (y: number, z: number, w: number, t: number) =>
    box(e * (wall - 0.015) - 0.012, y, z, 0.024, w, t, iron);
  const inner = d.half - 0.03;
  return part('door-frame:' + e, [
    ...[-1, 1].map((s) =>
      strip(s * (d.half - 0.015) - 0.015, 1.19, 0.03, 1.89),
    ),
    strip(-inner, 3.04, 2 * inner, 0.04),
    strip(-inner, 1.19, 2 * inner, 0.05),
  ]);
}
function doorLeaf(e: number, wall: number, d: EndDoorway) {
  const width = doorLeafWidth(d),
    pane = width / 2 - d.stile;
  const grip = (z: number) => p(e * 0.09, e * (width - 0.8 * d.stile), z);
  return part(
    'door:' + e,
    [
      ...leafPanels(e, d),
      glazed(
        box(
          e * 0.028 - 0.008,
          (e * width) / 2 - pane,
          2.18,
          0.016,
          2 * pane,
          0.74,
          WAGON_GLASS,
        ),
      ),
      ...[1.45, 2.75].map((z) =>
        tube(p(0, 0, z), p(0, 0, z + 0.14), 0.018, iron),
      ),
      tube(grip(1.82), grip(2.055), 0.02, brass),
    ],
    p(e * (wall - 0.083), (-e * width) / 2),
  );
}
export const hingedEndDoor = (e: number, wall: number, d: EndDoorway) => [
  doorStop(e, wall, d),
  doorLeaf(e, wall, d),
];
