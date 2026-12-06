import { point } from './modular/assembly';
import type { Vec3 } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { wagonStepAnchor } from './goods-wagon-steps';
import { smlLength, smlPart, SML_CAB_START } from './sml-spec';

export function smlAnchors(cab: boolean): Record<string, Vec3> {
  const half = smlLength(cab) / 2;
  return {
    cargo: point(0, 0, 1.295),
    ...(cab ? { door: point(SML_CAB_START + 0.265, -0.68, 1.32) } : {}),
    ...Object.fromEntries(
      [-1, 1].flatMap((end) => [
        [`coupling:${end}`, point(end * half, 0, 1.04)],
        [`couplingTrigger:${end}`, point(end * half, 0, 1.04)],
        [
          `shunter:${end}`,
          end > 0 && cab
            ? point(SML_CAB_START + 0.545, 0.9, 0.915)
            : wagonStepAnchor(end, end * (half - 0.65), end),
        ],
        ...[-1, 1].flatMap((side) => [
          [`buffer:${end}:${side}`, point(end * half, side * 0.875, 1.04)],
          [`tail:${end}:${side}`, tailAnchor(cab, end, side)],
          [`wheel:${end}:${side}`, point(end * 3.25, side * 0.7175, 0)],
        ]),
      ]),
    ),
  };
}

function tailAnchor(cab: boolean, end: number, side: number) {
  return point(end * (smlLength(cab) / 2 - 0.55), side * 0.875, 1.18);
}

export function smlTailSockets(cab: boolean) {
  return [-1, 1].flatMap((end) =>
    [-1, 1].map((side) => {
      const p = tailAnchor(cab, end, side);
      return smlPart('tail-socket:' + end + ':' + side, [
        box(p.x - 0.04, p.y - 0.045, p.z - 0.22, 0.08, 0.09, 0.13, 0x414a3b),
        tube(point(p.x, p.y, p.z - 0.13), p, 0.026, 0x5d6655),
      ]);
    }),
  );
}
