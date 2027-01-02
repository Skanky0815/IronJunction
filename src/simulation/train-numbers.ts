import { isDistributor, operatingRegion } from '../levels/regions';
import { initialTrainNumbers } from './service-start';
import { runNumber, nextCount } from './run-plan';
import type { Consist, GameState, ServiceId, TrainRun } from '../shared/types';
import { lineFor } from './train-services';
import { trainCategories } from './train-categories';

export type ServiceLineId = ServiceId;
export type { TravelDirection } from '../shared/types';
import type { TravelDirection } from '../shared/types';

function rollDay(s: GameState) {
  const day = Math.floor(s.time / 86400);
  if (s.trainNumbers.day !== day) s.trainNumbers = initialTrainNumbers(s.time);
}

export function assignTrain(
  s: GameState,
  c: Consist,
  line: ServiceLineId,
  direction: TravelDirection,
): TrainRun {
  rollDay(s);
  s.trainNumbers[line] = nextCount(s.trainNumbers[line], direction);
  const { category } = lineFor(s, line);
  const number = runNumber(s, line, s.trainNumbers[line], direction);
  c.train = { number, category };
  return c.train;
}

export function trainLabel(train: TrainRun | undefined) {
  return train ? `${train.category} ${train.number}` : '';
}

export function trainName(train: TrainRun) {
  return `${trainCategories[train.category].name} ${trainLabel(train)}`;
}

export function validTrainRun(train: TrainRun, s?: GameState) {
  if (
    s &&
    isDistributor(s) &&
    train.category === 'Dg' &&
    operatingRegion(s).distribution.imports.some(
      (t) => t.number === train.number || t.returnNumber === train.number,
    )
  )
    return true;
  const info = trainCategories[train.category];
  return (
    !!info &&
    Number.isInteger(train.number) &&
    train.number >= info.first &&
    train.number <= info.last
  );
}
