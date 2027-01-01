import {
  bareTopfTypes,
  bayernTopfTypes,
  pfalzTopfTypes,
  type Topf,
} from '../../shared/topf';
import { CURVE, CURVE_ARC, CURVE_RUN, curveTrack } from '../kit-curves';
import { falkenriedFleet, levelState, parked, type TestLevel } from '../kit';
import { topfVehicle } from '../topf-vehicle';

function build(cars: Topf[], facing: 1 | -1) {
  const wagons = cars.map((t, i) =>
    topfVehicle(t, i % 2 ? (facing === 1 ? -1 : 1) : facing),
  );
  const fleet = [falkenriedFleet()['lok-01'], ...wagons];
  const head =
    CURVE_RUN + CURVE_ARC / 2 + fleet.reduce((n, v) => n + v.length, 0) / 2;
  const train = parked(
    'topf',
    fleet.map((v) => v.id),
    CURVE,
    head,
    'Topfwagen',
  );
  const state = levelState(curveTrack(), fleet, [train]);
  state.paused = true;
  return state;
}
export function levels(): TestLevel[] {
  const scenes: [string, string, Topf[]][] = [
    ['topf', '1913', bayernTopfTypes.filter((t) => t.year >= 1903)],
    ['topf-1894', '1894', bayernTopfTypes.filter((t) => t.year < 1903)],
    [
      'topf-pfalz',
      'Pfalzbahn · Studie 176',
      pfalzTopfTypes.filter((t) => !t.labOnly),
    ],
    [
      'topf-leer',
      'Ohne Töpfe',
      bareTopfTypes.filter(
        (t) => !t.labOnly && (t.sheet === '176' || t.year >= 1903),
      ),
    ],
  ];
  return scenes.flatMap(([id, title, cars]) =>
    ([1, -1] as const).map((facing) => ({
      id: id + (facing === 1 ? '' : '-gegen'),
      title: {
        name: 'Topfwagen · ' + title,
        kind: facing === 1 ? 'Bogen' : 'Gegenrichtung',
      },
      build: () => build(cars, facing),
    })),
  );
}
