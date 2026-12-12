import { LOADING_START } from '../test-levels/loading-world';
import { g10GameSetup } from './g10-game-setup';
import { applyCommand } from '../simulation/engine';
import { wagonClasses } from '../simulation/wagon-classes';
import { validateSave } from '../persistence/save';
export function pwPostGameSetup() {
  const s = g10GameSetup();
  s.time = LOADING_START;
  const spec = wagonClasses.find((c) => c.key === 'pwpost')!;
  applyCommand(s, { type: 'buyVehicle', model: spec.model });
  applyCommand(s, { type: 'requestFreight' });
  const id = s.purchases.at(-1)!.id;
  const delivery = s.consists.find((c) => c.id === 'uebergabe')!;
  delivery.vehicleIds = delivery.vehicleIds.filter((v) => v !== id);
  const train = s.consists.find((c) => c.id === 'c3')!;
  train.vehicleIds.splice(1, 0, id);
  s.vehicles[id].facing = -1;
  train.status = 'PwPost-Grafikabnahme';
  return validateSave(s);
}
