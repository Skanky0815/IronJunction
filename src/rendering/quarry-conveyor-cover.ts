import { beltPoint as at } from './quarry-conveyor-layout';
import type { Belt } from './quarry-conveyor-layout';
import { surface, tube } from './platform-primitives';
export function conveyorCover(b: Belt, roof: boolean, battens = true) {
  const w = b.width / 2 + 0.18,
    top = roof ? 0.48 : 0.2;
  return [
    ...[-1, 1].map((side) =>
      surface(
        [
          at(b, b.coverFrom ?? 0.06, side * w, -0.65),
          at(b, b.coverTo ?? 0.94, side * w, -0.65),
          at(b, b.coverTo ?? 0.94, side * w, top),
          at(b, b.coverFrom ?? 0.06, side * w, top),
        ],
        0x81705a,
        'sawmillBoard',
      ),
    ),
    ...(battens ? coverBattens(b, w, top) : []),
    ...(roof ? coverRoof(b, w) : []),
  ];
}
function coverRoof(b: Belt, w: number) {
  return [-1, 1].map((side) =>
    surface(
      [
        at(b, (b.coverFrom ?? 0.06) - 0.005, side * (w + 0.06), 0.5),
        at(b, (b.coverTo ?? 0.94) + 0.005, side * (w + 0.06), 0.5),
        at(b, (b.coverTo ?? 0.94) + 0.005, 0, 0.78),
        at(b, (b.coverFrom ?? 0.06) - 0.005, 0, 0.78),
      ],
      0x55554a,
      'sawmillRoof',
    ),
  );
}

function coverBattens(b: Belt, w: number, top: number) {
  return [-1, 1].flatMap((side) =>
    [0.12, 0.38, 0.64, 0.9].map((t) =>
      tube(
        at(b, t, side * (w + 0.015), -0.65),
        at(b, t, side * (w + 0.015), top),
        0.028,
        0x4b3b28,
        'sawmillBeam',
      ),
    ),
  );
}
