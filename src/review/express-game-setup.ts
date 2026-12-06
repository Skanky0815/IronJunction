import { ccGameSetup } from './cc-game-setup';
import { FREIGHT_BAGGAGE } from '../simulation/freight-fleet';
export function expressGameSetup(curve = false) {
  const s = ccGameSetup(curve, ['c4u', 'bc4u', 'ab4u', 'b4u']);
  const train = s.consists.find((c) => c.id === (curve ? 'uebergabe' : 'c1'))!;
  train.movementMode = 'train';
  train.status = 'D-Zugwagen · reguläre Fahrzeugdarstellung';
  for (const id of train.vehicleIds) {
    const v = s.vehicles[id];
    if (v.kind !== 'coach' || id === FREIGHT_BAGGAGE) continue;
    v.capacity = 6;
    v.load = 3;
    v.cargo = 'Reisende';
  }
  return s;
}
