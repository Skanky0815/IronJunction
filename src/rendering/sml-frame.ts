import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { endFittings } from './goods-wagon-frame';
import { smlLength, smlPart, SML_CAB_START } from './sml-spec';

export function smlFrame(cab: boolean) {
  const end = smlLength(cab) / 2 - 0.65;
  return [
    frameBeams(end),
    smlPart(
      'crossbeams',
      [-5, -3.25, -1.6, 0, 1.6, 3.25, 5].map((x) =>
        box(x - 0.05, -1.23, 1.02, 0.1, 2.46, 0.17, 0x434a3c),
      ),
    ),
    smlPart('truss', [-1, 1].flatMap(trussSide)),
    brakeRigging(cab),
    ...[-1, 1].map((side) =>
      smlPart(
        'end:' + side,
        endFittings(side, false, !cab || side < 0, 'none'),
        point(side * end),
      ),
    ),
  ];
}
function frameBeams(end: number) {
  return smlPart(
    'frame',
    [-1, 1].flatMap((side) => [
      box(-end, side * 1.12 - 0.055, 0.96, end * 2, 0.11, 0.26, 0x343b32),
      box(-end, side * 1.12 - 0.1, 0.94, end * 2, 0.2, 0.045, 0x3e463a),
      box(-end, side * 1.12 - 0.1, 1.185, end * 2, 0.2, 0.045, 0x4c5145),
    ]),
  );
}
function trussSide(side: number) {
  const y = side * 0.95;
  return [
    tube(point(-3.25, y, 1.03), point(0, y, 0.39), 0.025, 0x41483b),
    tube(point(0, y, 0.39), point(3.25, y, 1.03), 0.025, 0x41483b),
    tube(point(0, y, 0.4), point(0, y, 1.03), 0.035, 0x3b4235),
  ];
}

function brakeRigging(cab: boolean) {
  return smlPart('brake-rigging', [
    tube(
      point(-3.3, 0.2, 0.72),
      point(cab ? SML_CAB_START + 0.57 : 3.3, 0.2, 0.72),
      0.024,
      0x55584b,
    ),
    box(-0.4, -0.06, 0.7, 0.8, 0.12, 0.08, 0x353d31),
  ]);
}
