import type { Consist, GameState, ServiceId, TrainRun } from '../shared/types';
import { serviceLines } from './train-services';
import { trainCategories } from './train-categories';

export type ServiceLineId = ServiceId;
export type { TravelDirection } from '../shared/types';
import type { TravelDirection } from '../shared/types';

function rollDay(s: GameState) {
  const day = Math.floor(s.time / 86400);
  if (s.trainNumbers.day !== day)
    s.trainNumbers = {
      day,
      passenger: 0,
      freight: 0,
      express: 0,
      rapid: 0,
      goods: 0,
      special: 0,
    };
}

export function assignTrain(
  s: GameState,
  c: Consist,
  line: ServiceLineId,
  direction: TravelDirection,
): TrainRun {
  rollDay(s);
  if (direction === 'west') s.trainNumbers[line]++;
  const { numberBase, category } = serviceLines[line];
  const number =
    numberBase + 2 * s.trainNumbers[line] + (direction === 'east' ? 1 : 0);
  c.train = { number, category };
  return c.train;
}

export function trainLabel(train: TrainRun | undefined) {
  return train ? `${train.category} ${train.number}` : '';
}

export function trainName(train: TrainRun) {
  return `${trainCategories[train.category].name} ${trainLabel(train)}`;
}

export function validTrainRun(train: TrainRun) {
  const info = trainCategories[train.category];
  return (
    !!info &&
    Number.isInteger(train.number) &&
    train.number >= info.first &&
    train.number <= info.last
  );
}
