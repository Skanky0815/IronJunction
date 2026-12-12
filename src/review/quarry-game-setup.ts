import { landingCaptureScene } from './landing-capture-mode';
import { seedOmkPreviewCargo } from './omk-game-cargo';
import { loadingWorld } from '../test-levels/loading-world';
import { quarrySite } from '../simulation/quarry-site';
import { validateSave } from '../persistence/save';

export function quarryGameSetup() {
  const s = loadingWorld(),
    c = s.consists[0];
  c.vehicleIds = ['lok-01', 'wagen-01', 'wagen-02', 'wagen-03'];
  c.path = [{ edgeId: 'mine', direction: 1 }];
  c.head =
    quarrySite(s.network).distance +
    s.vehicles['lok-01'].length +
    s.vehicles['wagen-01'].length / 2;
  s.consists = s.consists.filter((other) => other.id !== 'c2');
  s.interlockingMode = 'automatic';
  if (landingCaptureScene() === 'schotter')
    seedOmkPreviewCargo(s, s.vehicles['wagen-02'], 'Schotter');
  s.paused = true;
  return validateSave(s);
}
