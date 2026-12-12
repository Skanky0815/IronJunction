import { loadingWorld } from '../test-levels/loading-world';
import { validateSave } from '../persistence/save';
import { applyCommand } from '../simulation/engine';

export function smlGameSetup() {
  const s = loadingWorld();
  for (let i = 0; i < 3; i++)
    applyCommand(s, { type: 'buyVehicle', model: 'Sml (Ru) · Rungenwagen' });
  applyCommand(s, { type: 'requestFreight' });
  const ids = s.purchases.map((p) => p.id);
  const delivery = s.consists.find((c) => c.id === 'uebergabe')!;
  delivery.vehicleIds = delivery.vehicleIds.filter((id) => !ids.includes(id));
  const train = s.consists.find((c) => c.id === 'c1')!;
  ids.forEach((id, i) => {
    s.vehicles[id].facing = i === 1 ? -1 : 1;
  });
  train.vehicleIds = ['lok-01', ...ids];
  train.path = [{ edgeId: 'g3', direction: 1 }];
  train.head = 190;
  train.status = 'Sml-Grafikabnahme';
  s.interlockingMode = 'automatic';
  s.paused = true;
  return validateSave(s);
}
