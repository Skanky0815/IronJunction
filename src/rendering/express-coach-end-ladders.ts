import { box, tube } from './platform-primitives';
import { point } from './modular/assembly';
import { EXPRESS as E } from './express-coach-spec';
const ladderPoint = (end: number, side: number, rail: number, z: number) => {
  const lean = Math.max(0, Math.min(1, (3.5 - z) / (3.5 - 1.56)));
  return point(end * (E.bodyEnd + 0.3 + rail), side * (0.72 + 0.155 * lean), z);
};
export function expressEndLadders(end: number, side: number) {
  return [
    ...[-0.12, 0.12].map((rail) =>
      tube(
        ladderPoint(end, side, rail, 1.56),
        ladderPoint(end, side, rail, 3.55),
        0.018,
        E.black,
      ),
    ),
    ...Array.from({ length: 8 }, (_, i) =>
      tube(
        ladderPoint(end, side, -0.12, 1.65 + i * 0.26),
        ladderPoint(end, side, 0.12, 1.65 + i * 0.26),
        0.015,
        E.black,
      ),
    ),
    ...[1.65, 3.3].flatMap((z) =>
      [-0.12, 0.12].map((rail) => {
        const p = ladderPoint(end, side, rail, z);
        return tube(point(p.x, side * 0.61, z), p, 0.012, E.black);
      }),
    ),
  ];
}
export function gangwayRoofStep(end: number) {
  return [
    box(
      end * (E.bodyEnd + 0.3) - 0.12,
      -0.74,
      3.455,
      0.24,
      1.48,
      0.035,
      E.black,
    ),
    ...[-1, 1].flatMap((side) =>
      [0.25, 0.35].map((dx) =>
        box(
          end * (E.bodyEnd + dx) - 0.025,
          side * 0.53 - 0.025,
          3.405,
          0.05,
          0.05,
          0.05,
          E.black,
        ),
      ),
    ),
  ];
}
