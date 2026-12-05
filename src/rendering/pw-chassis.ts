import { pwEndAccess } from './pw-end-access';
import { box, tube } from './platform-primitives';
import { point } from './modular/assembly';
import { pwRunningGear } from './pw-running-gear';
import { endFittings } from './goods-wagon-frame';
import { PW, pwPart } from './pw-spec';

export function pwChassis() {
  return [
    frame(),
    pwPart(
      'crossbeams',
      [-PW.end + 0.06, -PW.axleBase / 2, 0, PW.axleBase / 2, PW.end - 0.06].map(
        (x) => box(x - 0.05, -1.27, 1.04, 0.1, 2.54, 0.16, PW.iron),
      ),
    ),
    ...[-1, 1].map((end) =>
      pwPart('end:' + end, endFittings(end, false, false), point(end * PW.end)),
    ),
    ...pwRunningGear(),
    ...pwEndAccess(),
    pwPart('brake-rod', [
      tube(point(-3, 0, 0.7), point(3, 0, 0.7), 0.025, PW.iron),
    ]),
    pwPart('toolbox', [box(-1.6, -0.65, 0.65, 1.2, 1.3, 0.45, PW.iron)]),
  ];
}

function frame() {
  return pwPart(
    'frame',
    [-1, 1].flatMap((side) => [
      box(-PW.end, side * 1.15 - 0.06, 0.94, PW.end * 2, 0.12, 0.27, PW.iron),
      box(
        -PW.end,
        side * 1.15 - 0.1,
        1.19,
        PW.end * 2,
        0.2,
        0.04,
        PW.paint,
        'coachPaint',
      ),
    ]),
  );
}
