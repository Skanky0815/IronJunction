import { s1Vehicle } from '../../review/s1-vehicle';
import { curveTrack, CURVE } from '../kit-curves';
import { falkenriedFleet, levelState, parked, type TestLevel } from '../kit';

function build(curve: boolean, facing: 1 | -1) {
  const fleet = falkenriedFleet();
  const loco = { ...s1Vehicle(), facing };
  const wagon = fleet['wagen-04'];
  const consist = parked(
    'probe',
    [loco.id, wagon.id],
    CURVE,
    curve ? 158 : 55,
    'Bereit',
  );
  const state = levelState(curveTrack(), [loco, wagon], [consist]);
  state.paused = true;
  return state;
}
export function levels(): TestLevel[] {
  return [false, true].flatMap((curve) =>
    ([1, -1] as const).map((facing) => ({
      id:
        'e2e-s1' + (curve ? '-kurve' : '') + (facing < 0 ? '-rueckwaerts' : ''),
      title: {
        name: 'S 1 · 501',
        kind:
          (curve ? 'Bogen' : 'Gerade') +
          (facing < 0 ? ' · Tender voraus' : ' · Schornstein voraus'),
      },
      build: () => build(curve, facing),
    })),
  );
}
