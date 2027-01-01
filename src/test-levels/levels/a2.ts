import { wagonClasses } from '../../simulation/wagon-classes';
import { wagonVehicle } from '../../simulation/wagon-vehicles';
import { CURVE, CURVE_ARC, CURVE_RUN, curveTrack } from '../kit-curves';
import { falkenriedFleet, levelState, parked } from '../kit';
import { a2Identity, a2Regions, type A2Region } from '../../shared/a2';
import { railwayCodes } from '../../shared/railways';
import { cargoReviewCases } from '../cargo-review-cases';
import { cargoReviewState } from '../cargo-review-state';
import type { TestLevel } from '../kit';

function loading(region: A2Region, facing: 1 | -1) {
  const sample = cargoReviewCases().find(
    (c) => c.wagon.key === 'g' && !c.brakeCab && c.commodity === 'Stückgut',
  )!;
  const state = cargoReviewState(sample, 'arbeit', facing);
  const wagon = state.vehicles[state.orders[0].vehicleId];
  const identity = a2Identity(region);
  const regional = wagonVehicle(sample.wagon, {
    ...identity,
    id: wagon.id,
    owner: wagon.owner,
  });
  Object.assign(wagon, identity, {
    weight: regional.weight,
    maxSpeed: regional.maxSpeed,
  });
  return state;
}

function loadingId(region: A2Region, facing: 1 | -1) {
  const id = 'a2-' + region + (facing === 1 ? '' : '-gegen');
  return ['a2-mecklenburg', 'a2-oldenburg-gegen'].includes(id)
    ? 'e2e-' + id
    : id;
}

export function levels(): TestLevel[] {
  return a2Regions.flatMap((region) =>
    ([1, -1] as const).map((facing) => ({
      id: loadingId(region, facing),
      title: {
        name: railwayCodes[region] + ' · A2',
        kind: 'Stückgut ' + (facing === 1 ? '→' : '←'),
      },
      build: () => loading(region, facing),
    })),
  );
}

export const level: TestLevel = {
  id: 'a2-zug',
  title: { name: 'A2', kind: 'Mecklenburg und Oldenburg im Bogen' },
  build() {
    const base = wagonClasses.find((c) => c.key === 'g')!;
    const wagons = a2Regions.map((region, i) => {
      const identity = a2Identity(region);
      const wagon = wagonVehicle(base, {
        id: 'a2-' + region,
        owner: 'Testebene',
        ...identity,
      });
      wagon.facing = i ? -1 : 1;
      return wagon;
    });
    const fleet = [falkenriedFleet()['lok-01'], ...wagons];
    const head = CURVE_RUN + CURVE_ARC / 2 + fleet[0].length;
    const train = parked(
      'a2',
      fleet.map((v) => v.id),
      CURVE,
      head,
      'A2',
    );
    const state = levelState(curveTrack(), fleet, [train]);
    state.paused = true;
    return state;
  },
};
