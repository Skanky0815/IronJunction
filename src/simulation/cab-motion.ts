import type { Cab, Consist, GameState } from '../shared/types';
import { activeProfile, type CabProfile } from '../shared/cab-profile';
import { SERVICE_BRAKE, RESISTANCE } from './motion-constants';

export function cabAcceleration(s: GameState, c: Consist, maximum: number) {
  const cab = c.cab;
  if (!cab) return maximum;
  if (cab.locoBrake) {
    const mass = c.vehicleIds.reduce(
      (sum, id) => sum + s.vehicles[id].weight + s.vehicles[id].load,
      0,
    );
    const loco = s.vehicles[cab.locomotiveId];
    const share = (loco.weight + loco.load) / mass;
    return (
      (-SERVICE_BRAKE *
        (cab.brake + share * Math.max(0, cab.locoBrake - cab.brake))) /
      100
    );
  }
  if (cab.brake) return (-SERVICE_BRAKE * cab.brake) / 100;
  const profile = activeProfile(s, cab);
  return cab.throttle
    ? maximum *
        (cab.throttle / 100) *
        (Math.abs(cab.direction) / profile.cutoff) *
        (cab.boilerBar / profile.boilerBar) *
        (cab.drainsOpen ? 1 - profile.drainLoss : 1)
    : -RESISTANCE;
}
export function tickBoiler(s: GameState, c: Consist, dt: number) {
  const cab = c.cab;
  if (!cab) return;
  const profile = activeProfile(s, cab);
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
