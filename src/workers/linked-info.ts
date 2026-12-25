import type { LinkedClock, LinkedInfo } from '../shared/linked-protocol';
import type { LinkedTrain } from '../shared/linked-types';
import { openOffers, type LinkedStation } from '../linked/station';
import { FIXED_DT } from '../simulation/engine';
import { trainLabel } from '../simulation/train-numbers';

function wagons(train: LinkedTrain) {
  return train.vehicles.map((v) => {
    const cargo = train.cargo.find((c) => c.vehicleId === v.id);
    return cargo
      ? `${v.number}: ${Math.round(cargo.amount)} t ${cargo.commodity}`
      : v.number;
  });
}

function offers(game: LinkedStation) {
  return openOffers(game).map((t) => ({
    id: t.id,
    label: trainLabel(t.train.train),
    wagons: wagons(t.train),
    answered: !!game.answers[t.id],
  }));
}

function underway(game: LinkedStation) {
  return game.known
    .filter((t) => t.phase === 'departed')
    .map((t) => ({
      id: t.id,
      label: trainLabel(t.train.train),
      minutes: Math.max(
        0,
        Math.ceil(((t.arrivesAt! - game.tick) * FIXED_DT) / 60),
      ),
    }));
}

export function linkedInfo(
  code: string,
  game: LinkedStation,
  clock: LinkedClock | null,
  status: Pick<LinkedInfo, 'connection' | 'message'>,
): LinkedInfo {
  return {
    code,
    station: game.id,
    partner: game.partner,
    ...status,
    clock,
    offers: offers(game),
    underway: underway(game),
  };
}
