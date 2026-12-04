import { createWorld } from '../simulation/world';
import { validateSave } from '../persistence/save';

export function g10GameSetup() {
  const s = createWorld(),
    train = s.consists.find((c) => c.id === 'c3')!;
  const plain = s.vehicles['wagen-05'];
  s.vehicles['wagen-04'].facing = 1;
  plain.facing = 1;
  s.vehicles['wagen-06'].facing = -1;
  train.vehicleIds = ['lok-01', 'wagen-04', 'wagen-05', 'wagen-06'];
  train.path = [{ edgeId: 'g3', direction: 1 }];
  train.head = 190;
  train.status = 'G10-Grafikabnahme';
  s.consists = s.consists.filter((c) => c.id !== 'c1');
  s.interlockingMode = 'automatic';
  s.paused = true;
  return validateSave(s);
}
