import { bayCoveredTypes } from '../../shared/bay-covered';
import { CURVE, CURVE_ARC, CURVE_RUN, curveTrack } from '../kit-curves';
import { falkenriedFleet, levelState, parked, type TestLevel } from '../kit';
import { bayCoveredVehicle } from '../bay-covered-vehicle';
function build(facing: 1 | -1) {
  const fleet = [
    falkenriedFleet()['lok-01'],
    ...bayCoveredTypes.map((t) => bayCoveredVehicle(t, facing)),
  ];
  const head = CURVE_RUN + CURVE_ARC / 2 + fleet[0].length + fleet[1].length;
  const train = parked(
    'baymilch',
    fleet.map((v) => v.id),
    CURVE,
    head,
    'Milchwagen',
  );
  const state = levelState(curveTrack(), fleet, [train]);
  state.paused = true;
  return state;
}
export function levels(): TestLevel[] {
  return ([1, -1] as const).map((facing) => ({
    id: facing === 1 ? 'baymilch' : 'baymilch-gegen',
    title: {
      name: 'Bayern · Blätter 372 und 276',
      kind: facing === 1 ? 'Bogen' : 'Gegenrichtung',
    },
    build: () => build(facing),
  }));
}
