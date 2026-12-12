import { loadingWorld } from '../test-levels/loading-world';
import { applyCommand, tick } from '../simulation/engine';
import { validateSave } from '../persistence/save';
import { wagonClasses } from '../simulation/wagon-classes';
import type { GameState } from '../shared/types';
export function personnelGameSetup(
  curve = false,
  wagon = 'g10',
  motion = 'geschoben',
) {
  const s = loadingWorld();
  buyPreviewWagons(s, wagon);
  applyCommand(s, { type: 'requestFreight' });
  const train = s.consists.find((c) => c.id === 'c1')!;
  const ids = [
    'lok-01',
    'wagen-04',
    'zug-wagen-1',
    ...s.purchases.map((p) => p.id),
  ];
  const leader = leadingWagon(s, wagon, ids);
  for (const c of s.consists)
    c.vehicleIds = c.vehicleIds.filter((id) => !ids.includes(id));
  train.vehicleIds = [...ids.filter((id) => id !== leader), leader];
  train.path = [{ edgeId: curve ? 'sawLead' : 'g3', direction: 1 }];
  train.head = curve ? 65 : 195;
  s.consists = s.consists.filter((c) => c.vehicleIds.length > 0);
  s.interlockingMode = 'automatic';
  prepareMotion(s, curve, motion);
  return validateSave(s);
}
function prepareMotion(s: GameState, curve: boolean, motion: string) {
  const id = 'c1';
  if (motion !== 'gezogen') applyCommand(s, { type: 'reverse', consistId: id });
  if (motion === 'zug')
    applyCommand(s, { type: 'movementMode', consistId: id, mode: 'train' });
  if (motion !== 'halt') {
    applyCommand(s, {
      type: 'driveTo',
      consistId: id,
      edgeId: curve ? 'sawLead' : 'g3',
      distance: motion === 'gezogen' ? (curve ? 80 : 230) : curve ? 10 : 100,
    });
    s.paused = false;
    for (let i = 0; i < 20; i++) tick(s);
  }
  s.paused = true;
}

function leadingWagon(s: GameState, wagon: string, ids: string[]) {
  if (wagon === 'omk') return 'zug-wagen-1';
  if (wagon === 'sml') return s.purchases[0].id;
  if (wagon === 'g10') return 'wagen-04';
  return ids.at(-1)!;
}

function buyPreviewWagons(s: GameState, wagon: string) {
  applyCommand(s, { type: 'buyVehicle', model: 'Sml (Ru) · Rungenwagen' });
  if (wagon === 'pw3' || wagon === 'c3')
    applyCommand(s, {
      type: 'buyVehicle',
      model: wagonClasses.find((c) => c.key === wagon)!.model,
    });
}
