import { point } from './modular/assembly';
import { wagonAxle } from './goods-wagon-running-gear';
import { box, tube } from './platform-primitives';
import { roofEndCap } from './compartment-coach-roof-profile';
import { ccPart } from './cc-spec';
const brown = 0x805337;
const iron = 0x292a25;
export function saxTwoEnds(half: number) {
  return [-1, 1].map((s) => {
    const x = s * half;
    return ccPart('end-wall:' + s, [
      box(x - 0.04, -1.445, 1.3, 0.08, 2.89, 2.06, brown, 'coachPaint'),
      ...roofEndCap(x, -s * 0.05, 1.445, 3.36, 1.52, 0.28, brown),
      ...[-1, 1].flatMap((side) => [
        box(x - 0.05, side * 1.39 - 0.03, 1.31, 0.1, 0.06, 2.05, iron),
        tube(
          point(x, side * 1.26, 1.45),
          point(x + s * 0.11, side * 1.26, 1.52),
          0.019,
          iron,
        ),
        tube(
          point(x + s * 0.11, side * 1.26, 1.52),
          point(x + s * 0.11, side * 1.26, 2.26),
          0.019,
          iron,
        ),
        tube(
          point(x + s * 0.11, side * 1.26, 2.26),
          point(x, side * 1.26, 2.33),
          0.019,
          iron,
        ),
      ]),
    ]);
  });
}
export function saxTwoFrame(half: number) {
  return ccPart('frame', [
    box(-half, -1.32, 1.2, 2 * half, 2.64, 0.1, iron),
    ...[-1, 1].map((side) =>
      box(
        -half - 0.1,
        side * 1.15 - 0.07,
        0.98,
        2 * half + 0.2,
        0.14,
        0.24,
        iron,
      ),
    ),
    ...[-half, -2.75, 0, 2.75, half].map((x) =>
      box(x - 0.045, -1.32, 1.02, 0.09, 2.64, 0.18, iron),
    ),
    tube(point(-2.2, 0, 0.68), point(2.2, 0, 0.68), 0.03, iron),
  ]);
}
export function saxFixedAxle(name: string, x: number) {
  const root = 'cc:bogie:' + name;
  return [
    {
      id: root,
      parent: 'cc',
      origin: point(x),
      shapes: [],
      anchors: { center: point(0, 0, 0.5) },
    },
    ...wagonAxle(0, 0, true).map((p) => ({
      ...p,
      id: root + ':' + p.id.slice(4),
      parent: root,
    })),
  ];
}
