import type { StationKey } from '../../levels/catalog';
import type { GameState } from '../../shared/types';
import { startCargo, tickCargo } from '../../simulation/cargo';
import { updateTransports } from '../../simulation/economy-transport';
import { loadingZone } from '../../simulation/loading-zones';
import { dispatchLocalLoads } from '../../simulation/local-delivery';
import { cargoReviewCases } from '../cargo-review-cases';
import { cargoReviewState } from '../cargo-review-state';
import type { TestLevel } from '../kit';

const samples = [
  ['saegewerk', 'Sägewerk', 'smlru-schnittholz-saw-westhafen'],
  ['schotterwerk', 'Schotterwerk', 'otmmk-schotter-mine-lindenau'],
  ['gueterschuppen', 'Güterschuppen', 'gml-stückgut-lindenau-goodsShed'],
  ['bw', 'Bw · Bekohlung', 'ot-kohle-lindenau-bw'],
  ['holzplatz', 'Holzplatz', 'omk-haus-rundholz-kwLogs-lindenau'],
  ['ladestrasse', 'Ladestraße', 'omku-kohle-lindenau-kwCoal'],
  ['laderampe', 'Laderampe', 'gmlcab-getreidesäcke-kwRamp-lindenau'],
] as const;

const extra: [string, string, string, StationKey, string, string][] = [
  ['fisch', 'Fischschuppen', 'nm-seefisch', 'westhafen', 'k1', 'g4'],
  ['bretter', 'Holzlager', 'smlru-schnittholz', 'westhafen', 'f1', 'g4'],
  [
    'kartoffeln',
    'Lebensmittelschuppen',
    'g-kartoffeln',
    'westhafen',
    'f2',
    'g4',
  ],
  ['kohle', 'Kohleverladung', 'omk-kohle', 'westhafen', 'k2', 'g4'],
  ['frachtkai', 'Frachtkai', 'g-stückgut', 'westhafen', 'l1', 'g4'],
  ['ladehof', 'Ladehof', 'g-stückgut', 'westhafen', 'l1', 'g4'],
  [
    'lindenau',
    'Lindenau · Holzplatz',
    'smlru-rundholz',
    'lindenau',
    'holzplatz',
    'falkenried',
  ],
  [
    'rosenburg',
    'Rosenburg · Güterrampe',
    'g-stückgut',
    'rosenburg',
    'rampe',
    'lindenau',
  ],
  [
    'eichenfeld',
    'Eichenfeld · Kohlehandel',
    'omk-kohle',
    'eichenfeld',
    'kohle',
    'falkenried',
  ],
];

function unload(s: GameState) {
  dispatchLocalLoads(s);
  const [train] = s.consists;
  const [order] = s.orders;
  const { low, high } = loadingZone(s.network, order.site);
  train.path = [{ edgeId: order.site, direction: 1 }];
  train.head = (low + high + s.vehicles[order.vehicleId].length) / 2;
  startCargo(s, train);
  tickCargo(s, order.duration / 2);
  updateTransports(s);
  return s;
}

function soundLevel(
  key: string,
  kind: string,
  build: TestLevel['build'],
): TestLevel {
  return { id: 'hoerprobe-' + key, title: { name: 'Hörprobe', kind }, build };
}

export function levels(): TestLevel[] {
  const cases = cargoReviewCases();
  const standard = samples.map(([id, name, key]) =>
    soundLevel(id, name, () =>
      cargoReviewState(
        cases.find((c) => c.key === key)!,
        'arbeit',
        1,
      ),
    ),
  );
  return standard.concat(
    extra.map(([id, name, prefix, station, from, to]) =>
      soundLevel(id, name, () => {
        const sample = cases.find((c) => c.key.startsWith(prefix + '-'))!;
        const chosen = { ...sample, route: [from, to] as const };
        const stage = id === 'ladehof' ? 'fertig' : 'arbeit';
        const state = cargoReviewState(chosen, stage, 1, station);
        return id === 'ladehof' ? unload(state) : state;
      }),
    ),
  );
}
