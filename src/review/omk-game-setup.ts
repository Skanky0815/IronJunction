import { seedOmkPreviewCargo } from './omk-game-cargo';
import { createWorld } from '../simulation/world';
import { validateSave } from '../persistence/save';

export function omkGameSetup(curve = false) {
  const s = createWorld(),
    train = s.consists.find((c) => c.id === 'c3')!;
  const ids = ['wagen-01', 'wagen-02', 'wagen-03'];
  for (const [i, id] of ids.entries()) {
    const v = s.vehicles[id];
    v.facing = i === 1 ? -1 : 1;
    if (i > 0) seedOmkPreviewCargo(s, v, i === 1 ? 'Schotter' : 'Kohle');
  }
  train.vehicleIds = ['lok-01', ...ids, 'wagen-04'];
  train.path = [{ edgeId: curve ? 'sawLead' : 'g3', direction: 1 }];
  train.head = curve ? 60 : 195;
  train.status = 'Omk-Grafikabnahme';
  s.consists = s.consists.filter((c) => c.id !== 'c1');
  s.consists.find((c) => c.id === 'c2')!.vehicleIds = ['wagen-05', 'wagen-06'];
  s.interlockingMode = 'automatic';
  s.paused = true;
  return validateSave(s);
}
