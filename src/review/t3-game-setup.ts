import { g10GameSetup } from './g10-game-setup';
import { compartmentCoachGameSetup } from './compartment-coach-game-setup';
import { validateSave } from '../persistence/save';
export function t3GameSetup(comparison = false) {
  const s = comparison ? compartmentCoachGameSetup() : g10GameSetup();
  const train = s.consists.find((c) => c.id === (comparison ? 'c1' : 'c3'))!;
  train.status = comparison
    ? 'T3 und Abteilwagen · Größenvergleich am Bahnhof'
    : 'T3-Grafikabnahme';
  if (comparison) {
    train.path = [{ edgeId: 'g2', direction: 1 }];
    train.head = 250;
    s.consists.find((c) => c.id === 'c2')!.head = 400;
  }
  return validateSave(s);
}
