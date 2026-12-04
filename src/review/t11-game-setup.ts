import { compartmentCoachGameSetup } from './compartment-coach-game-setup';
export function t11GameSetup(curve = false) {
  const s = compartmentCoachGameSetup(curve);
  const train = s.consists.find((c) => c.id === s.passenger!.consistId)!;
  train.status = curve
    ? 'T11 mit Personenzug im Gleisbogen'
    : 'T11 mit Personenzug am Bahnhof';
  return s;
}
