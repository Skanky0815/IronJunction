import { bayTanks } from '../../shared/bay-tanks';
import { CURVE, CURVE_ARC, CURVE_RUN, curveTrack } from '../kit-curves';
import { falkenriedFleet, levelState, parked, type TestLevel } from '../kit';
import { bayTankVehicle } from '../bay-tank-vehicle';
function build(facing: 1 | -1) {
  const fleet = [
    falkenriedFleet()['lok-01'],
    ...bayTanks.map((t) => bayTankVehicle(t, facing)),
  ];
  const head = CURVE_RUN + CURVE_ARC / 2 + fleet[0].length + bayTanks[0].length;
  const train = parked(
    'bayp',
    fleet.map((v) => v.id),
    CURVE,
    head,
    'Spirituswagen',
  );
  const state = levelState(curveTrack(), fleet, [train]);
  state.paused = true;
  return state;
}
export function levels(): TestLevel[] {
  return ([1, -1] as const).map((facing) => ({
    id: facing === 1 ? 'bayp' : 'bayp-gegen',
    title: {
      name: 'Bayern · Blätter 401 und 402',
      kind: facing === 1 ? 'Bogen' : 'Gegenrichtung',
    },
    build: () => build(facing),
  }));
}
