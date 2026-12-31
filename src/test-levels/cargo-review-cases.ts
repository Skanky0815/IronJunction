import type { Commodity, IndustryId } from '../shared/economy-types';
import {
  cargoSpec,
  cargoWagonClasses,
  type WagonClass,
} from '../simulation/wagon-classes';

type Route = readonly [from: IndustryId, to: IndustryId];

const routes = {
  Kartoffeln: [['kwRamp', 'lindenau']],
  Getreidesäcke: [['kwRamp', 'lindenau']],
  Rundholz: [
    ['lindenau', 'saw'],
    ['kwLogs', 'lindenau'],
  ],
  Schnittholz: [['saw', 'westhafen']],
  Ziegel: [['lindenau', 'freeRamp']],
  Schotter: [['mine', 'lindenau']],
  Stückgut: [['lindenau', 'goodsShed']],
  Expressgut: [['lindenau', 'goodsShed']],
  Bier: [
    ['kwRamp', 'lindenau'],
    ['westhafen', 'goodsShed'],
  ],
  Seefisch: [['westhafen', 'goodsShed']],
  Post: [['lindenau', 'goodsShed']],
  Kohle: [
    ['lindenau', 'bw'],
    ['lindenau', 'kwCoal'],
  ],
} as const satisfies Partial<Record<Commodity, readonly Route[]>>;

export type CargoReviewCase = {
  key: string;
  wagon: WagonClass;
  brakeCab: boolean;
  commodity: Commodity;
  route: Route;
  capacity: number;
};

export const cargoReviewStages = ['start', 'arbeit', 'fertig'] as const;
export type CargoReviewStage = (typeof cargoReviewStages)[number];

function wagonCases(wagon: WagonClass, brakeCab: boolean): CargoReviewCase[] {
  return (Object.keys(routes) as (keyof typeof routes)[]).flatMap(
    (commodity) => {
      const spec = cargoSpec(wagon.model, commodity);
      if (!spec) return [];
      return routes[commodity].map((route) => ({
        key: [
          wagon.key,
          brakeCab && wagon.cab === 'optional' ? 'haus' : '',
          commodity.toLowerCase(),
          route[0],
          route[1],
        ]
          .filter(Boolean)
          .join('-'),
        wagon,
        brakeCab,
        commodity,
        route,
        capacity: spec.amount,
      }));
    },
  );
}

export function cargoReviewCases() {
  return cargoWagonClasses.flatMap((wagon) =>
    (wagon.cab === 'optional'
      ? [false, true]
      : [wagon.cab === 'always']
    ).flatMap((cab) => wagonCases(wagon, cab)),
  );
}
