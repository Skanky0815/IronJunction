import { CURVE, CURVE_ARC, CURVE_RUN, curveTrack } from '../kit-curves';
import { falkenriedFleet, levelState, parked } from '../kit';
import { purchasedVehicle } from '../../simulation/procurement';
import type { GameState } from '../../shared/types';

const MODELS = [
  'Preußische T 11',
  'Om · Offener Verbandswagen',
  'Sml (Ru) · Rungenwagen',
  'Gml · Großräumiger gedeckter Güterwagen',
  'Preußischer Abteilwagen · III. Klasse',
  'Pw3 · Gepäckwagen, dreiachsig',
  'C4ü · Durchgangswagen III. Klasse (D-Zug)',
  'Pw · Gepäckwagen, zweiachsig',
];

function vehicles() {
  return MODELS.map((model, i) =>
    purchasedVehicle({
      id: `kupplung-${i}`,
      model,
      serial: i + 1,
      time: 0,
      visit: null,
      pickup: null,
    }),
  );
}

function build(): GameState {
  const fleet = falkenriedFleet();
  const bought = vehicles();
  const s = levelState(curveTrack(), [fleet['lok-01'], ...bought], []);
  const ids = ['lok-01', ...bought.map((v) => v.id)];
  const loose = ids.splice(-2);
  const length = (list: string[]) =>
    list.reduce((sum, id) => sum + s.vehicles[id].length, 0);
  const head = CURVE_RUN + CURVE_ARC / 2 + length(ids) / 2;
  s.consists = [
    parked('verband', ids, CURVE, head, 'Gekuppelt'),
    ...loose.map((id, i) =>
      parked(
        `lose-${i}`,
        [id],
        CURVE,
        head - length(ids) - length(loose.slice(0, i)),
        'Lose',
      ),
    ),
  ];
  return s;
}

export const level = {
  id: 'e2e-kupplungen',
  title: { name: 'Testebene', kind: 'Kupplungen gekuppelt und lose' },
  build,
};
