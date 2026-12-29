import type { Cab, Consist, GameState } from '../shared/types';
import { activeProfile, type CabProfile } from '../shared/cab-profile';
import { brakeDeceleration, tickBrakes } from './cab-brakes';
import { collectCondensate } from './locomotive-damage';
import { RESISTANCE } from './motion-constants';

export function cabAcceleration(s: GameState, c: Consist, maximum: number) {
  const cab = c.cab;
  if (!cab) return maximum;
  const profile = activeProfile(s, cab);
  const brake = brakeDeceleration(s, c, profile.brakes.cylinderBar);
  if (!cab.throttle) return -Math.max(RESISTANCE, brake);
  return (
    maximum *
      (cab.throttle / 100) *
      (Math.abs(cab.direction) / profile.cutoff) *
      (cab.boilerBar / profile.boilerBar) *
      (cab.drainsOpen ? 1 - profile.drainLoss : 1) -
    brake
  );
}
export function tickCabSystems(s: GameState, c: Consist, dt: number) {
  if (!c.cab) return;
  const profile = activeProfile(s, c.cab);
  tickBrakes(c.cab, profile.brakes, dt);
  updateBoiler(c.cab, profile, dt);
  collectCondensate(c, dt);
}
export function tickBoiler(s: GameState, c: Consist, dt: number) {
  if (c.cab) updateBoiler(c.cab, activeProfile(s, c.cab), dt);
}
function updateBoiler(cab: Cab, profile: CabProfile, dt: number) {
  const draw =
    (cab.throttle / 100) *
    (Math.abs(cab.direction) / profile.cutoff +
      (cab.drainsOpen ? profile.drainDemand : 0));
  const target = profile.boilerBar - profile.pressureDropBar * draw;
  cab.boilerBar += ((target - cab.boilerBar) * dt) / profile.responseSeconds;
}
export function validSteam(profile: CabProfile, cab: Cab) {
  return (
    typeof cab.drainsOpen === 'boolean' &&
    Number.isFinite(cab.boilerBar) &&
    cab.boilerBar >=
      profile.boilerBar - profile.pressureDropBar * (1 + profile.drainDemand) &&
    cab.boilerBar <= profile.boilerBar
  );
}
