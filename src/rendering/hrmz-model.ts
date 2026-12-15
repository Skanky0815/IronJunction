import { wagonStepAnchor } from './goods-wagon-steps';
import { hrmzCab } from './hrmz-cab';
import { point, placeAssembly, transform } from './modular/assembly';
import { hrmzFrame } from './hrmz-frame';
import { hrmzBolster } from './hrmz-bolster';
import { HRMZ as H, hrmzEnd } from './hrmz-spec';
export function hrmzParts(stowed = false, cab = false) {
  return [
    { id: 'hrmz', origin: point(), shapes: [], anchors: hrmzAnchors(cab) },
    ...hrmzFrame(stowed, cab),
    ...(cab ? hrmzCab() : []),
    ...hrmzBolster(),
  ];
}
export function placedHrmz(
  angle = 0,
  bolster = 0,
  stowed = false,
  cab = false,
) {
  return placeAssembly(
    { id: 'hrmz', parts: hrmzParts(stowed, cab) },
    { bolster },
  ).map((p) => ({
    ...p,
    position: transform(p.position, point(), angle),
    angle: p.angle + angle,
  }));
}
export function hrmzAnchors(
  cab = false,
): Record<string, ReturnType<typeof point>> {
  return Object.fromEntries(
    [-1, 1].flatMap((e) => [
      [`coupling:${e}`, point(hrmzEnd(e, cab) + e * 0.45, 0, 1.04)],
      [`couplingTrigger:${e}`, point(hrmzEnd(e, cab) + e * 0.65, 0, 1.04)],
      [
        `shunter:${e}`,
        cab && e > 0
          ? point(4 + 0.53 * (H.cabExtension / 0.845), 1.3, 0.685)
          : wagonStepAnchor(e, hrmzEnd(e, cab)),
      ],
      [`tail:round:${e}`, point(hrmzEnd(e, cab) + e * 0.53, -e * 0.875, 1.1)],
      ...[-1, 1].flatMap((s) => [
        [
          `buffer:${e}:${s}`,
          point(hrmzEnd(e, cab) + e * 0.65, s * 0.875, 1.04),
        ],
        [`tail:${e}:${s}`, point(hrmzEnd(e, cab) - e * 0.05, s * 1.21, 1.49)],
      ]),
      ['load:pivot', point(0, 0, H.bearing)],
    ]),
  );
}
