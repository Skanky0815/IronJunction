import { loadingWorld } from '../test-levels/loading-world';
import { applyCommand } from '../simulation/engine';
import { validateSave } from '../persistence/save';
export function g81GameSetup(curve = false) {
  const s = loadingWorld();
  applyCommand(s, { type: 'requestFreight' });
  const train = s.consists.find((c) => c.id === 'uebergabe')!;
  train.path = [{ edgeId: curve ? 'sawLead' : 'g3', direction: 1 }];
  train.head = curve ? 65 : 195;
  const spare = train.vehicleIds.splice(4);
  s.consists.push({
    ...train,
    id: 'g81-preview-spare',
    vehicleIds: spare,
    path: [{ edgeId: 'g4', direction: 1 }],
    head: 300,
    offstage: undefined,
  });
  delete train.offstage;
  train.speed = 0;
  train.target = null;
  train.status = curve
    ? 'G8.1 mit Güterzug im Gleisbogen'
    : 'G8.1 mit Güterzug am Bahnhof';
  s.interlockingMode = 'automatic';
  s.paused = true;
  return validateSave(s);
}
