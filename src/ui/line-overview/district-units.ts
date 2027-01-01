import { operatingRegion } from '../../levels/regions';
import { stockVehicle } from '../../simulation/station-stock';
import { wagonClass } from '../../simulation/wagon-classes';
import type { OverviewTrain } from './line-overview-view';

export function districtUnits(
  train: OverviewTrain,
  state: import('../../shared/types').GameState,
) {
  const r = operatingRegion(state);
  const { engine, wagons } = train.manifest!;
  const cars = wagons.map((w, i) => {
    const wagon = wagonClass(w.model)!;
    const number = w.mark + ' · ' + (i + 1);
    const v = stockVehicle({
      id: w.id,
      number,
      wagon: wagon.key,
      brakeCab: w.brakeCab,
      load: w.amount,
    });
    return {
      ...v,
      cargo: w.commodity,
      destination: w.label ?? r.places[r.distribution.hub].name,
    };
  });
  if (!engine) return cars;
  return [
    stockVehicle({ id: train.consistId + '-lok', engine, number: engine }),
    stockVehicle({ id: train.consistId + '-pwg', wagon: 'pwg', number: 'Pwg' }),
    ...cars,
  ];
}
