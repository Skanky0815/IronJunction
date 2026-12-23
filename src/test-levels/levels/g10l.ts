import { g10lVehicle, g12Vehicle } from '../../review/g10l-vehicle';
import { curveTrack, CURVE } from '../kit-curves';
import { falkenriedFleet, levelState, parked, type TestLevel } from '../kit';

function build(g12: boolean, curve: boolean, facing: 1 | -1) {
  const fleet = falkenriedFleet();
  const loco = { ...(g12 ? g12Vehicle() : g10lVehicle()), facing };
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
  return [...tenderLevels(false), ...tenderLevels(true)];
}
function tenderLevels(g12: boolean): TestLevel[] {
  return [false, true].flatMap((curve) =>
    ([1, -1] as const).map((facing) => ({
      id:
        (g12 ? 'g12' : 'g10l') +
        (curve ? '-kurve' : '') +
        (facing < 0 ? '-rueckwaerts' : ''),
      title: {
        name: g12 ? 'G 12 · 5593' : 'G 10 · 5401',
        kind:
          (curve ? 'Bogen' : 'Gerade') +
          (facing < 0 ? ' · Tender voraus' : ' · Schornstein voraus'),
      },
      build: () => build(g12, curve, facing),
    })),
  );
}
