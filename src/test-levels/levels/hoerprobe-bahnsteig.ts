import { passengerPeopleGameSetup } from '../../review/compartment-coach-game-setup';
import type { TestLevel } from '../kit';

function build() {
  const state = passengerPeopleGameSetup();
  const counter = state.consists.find(
    (c) => c.id === state.counterPassenger?.consistId,
  );
  if (counter) {
    state.consists = state.consists.filter((c) => c !== counter);
    for (const id of counter.vehicleIds) delete state.vehicles[id];
    delete state.counterPassenger;
  }
  state.passenger!.direction = 'eastbound';
  const train = state.consists.find(
    (c) => c.id === state.passenger!.consistId,
  )!;
  train.status = 'Fahrgastwechsel und Gepäckwechsel';
  state.speed = 4;
  return state;
}

export const level: TestLevel = {
  id: 'hoerprobe-bahnsteig',
  title: {
    name: 'Hörprobe',
    kind: 'Personenzug · Fahrgastwechsel und Abfahrt',
  },
  build,
};
