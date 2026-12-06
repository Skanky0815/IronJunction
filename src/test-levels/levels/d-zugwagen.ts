import { applyCommand } from '../../simulation/engine';
import { book } from '../../simulation/ledger';
import { wagonClasses } from '../../simulation/wagon-classes';
import { falkenriedFleet, levelState, parked } from '../kit';
import { SIDING, delivered, fleetVehicles, siding } from '../kit-vehicles-b';
import type { GameState } from '../../shared/types';
import type { TestLevel } from '../kit';

const COACHES = ['c4u', 'bc4u', 'ab4u', 'b4u'];

function boughtCoaches(s: GameState) {
  book(s, 'Zugleistung', 250000, 'Guthaben für Testebene');
  const models = COACHES.map(
    (key) => wagonClasses.find((c) => c.key === key)!.model,
  );
  const ids = delivered(s, models);
  ids.forEach((id, i) => {
    const v = s.vehicles[id];
    v.facing = i % 2 ? -1 : 1;
    v.capacity = 6;
    v.load = 3;
    v.cargo = 'Reisende';
  });
  return ids;
}

function build() {
  const s = levelState(
    siding(300),
    fleetVehicles(falkenriedFleet(), ['lok-01']),
    [],
  );
  const train = ['lok-01', ...boughtCoaches(s)];
  const status = 'D-Zugwagen · reguläre Fahrzeugdarstellung';
  s.consists = [parked('c1', train, SIDING, 195, status)];
  applyCommand(s, { type: 'movementMode', consistId: 'c1', mode: 'train' });
  return s;
}

export const level: TestLevel = {
  id: 'd-zugwagen',
  title: { name: 'Testebene', kind: 'D-Zugwagen am Abstellgleis' },
  build,
};
