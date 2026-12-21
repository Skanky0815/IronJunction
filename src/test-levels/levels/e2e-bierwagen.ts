import { GOODS_SHED_TRACK } from '../../simulation/world-goods-shed';
import { loadingZone } from '../../simulation/loading-zones';
import { circularArc, line } from '../../simulation/geometry';
import { BEER_DISPLAY } from '../../shared/beer-wagon';
import { beerVehicle } from '../../review/beer-vehicle';
import {
  levelNetwork,
  CURVE_RADIUS,
  levelState,
  parked,
  falkenriedFleet,
  type TestLevel,
} from '../kit';

function rampTrack() {
  const { endX, y } = GOODS_SHED_TRACK;
  const goodsShedEnd = { x: endX, y };
  const sweep = Math.PI / 8;
  const arc = circularArc(
    { x: endX + 72, y: y - CURVE_RADIUS },
    CURVE_RADIUS,
    Math.PI / 2 - sweep,
    sweep,
  );
  const start = arc[0][0];
  return levelNetwork({ start, goodsShedEnd }, [
    {
      id: 'goodsShed',
      name: 'Freiladerampe · Bierwagen',
      from: 'start',
      to: 'goodsShedEnd',
      shuntOnly: true,
      segments: [...arc, line(arc[arc.length - 1][3], goodsShedEnd)],
    },
  ]);
}
function curveTrain() {
  return [
    falkenriedFleet()['lok-01'],
    beerVehicle(false, 1, true),
    beerVehicle(true, -1, true),
  ];
}
export function beerLevel() {
  const network = rampTrack();
  network.isolatedLoadingLevel = 'falkenried';
  const zone = loadingZone(network, 'goodsShed');

  const pair = [beerVehicle(true, 1), beerVehicle(false, -1)];
  const train = curveTrain();
  return levelState(
    network,
    [...pair, ...train],
    [
      parked(
        BEER_DISPLAY,
        pair.map((v) => v.id),
        'goodsShed',
        zone.low + 22,
        'Eisklappen · Ladetüren · Bremserhaus',
      ),
      parked(
        'bierwagen-bogen',
        train.map((v) => v.id),
        'goodsShed',
        39,
        'T 3 · Bierwagen im Bogen',
      ),
    ],
  );
}
export const levels = (): TestLevel[] => [
  {
    id: 'e2e-bierwagen',
    title: { name: 'Bierwagen', kind: 'Bayern · Grafikabnahme' },
    build: beerLevel,
  },
];
