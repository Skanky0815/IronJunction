import type { Cab, GameState, Vehicle } from './types';

export type CabProfile = {
  id: string;
  model: string;
  label: string;
  cutoff: number;
  boilerBar: number;
  pressureDropBar: number;
  responseSeconds: number;
  drainLoss: number;
  drainDemand: number;
  brakeBar: number;
  gauges: { boilerBar: number; brakeBar: number; speedKmh: number };
};

export const t3Profile = {
  id: 't3',
  model: 'Preußische T 3',
  label: 'T 3',
  cutoff: 75,
  boilerBar: 12,
  pressureDropBar: 2,
  responseSeconds: 12,
  drainLoss: 0.15,
  drainDemand: 0.5,
  brakeBar: 3.8,
  gauges: { boilerBar: 16, brakeBar: 6, speedKmh: 50 },
} as const satisfies CabProfile;

export const t11Profile = {
  id: 't11',
  model: 'Preußische T 11',
  label: 'T 11',
  cutoff: 75,
  boilerBar: 12,
  pressureDropBar: 2,
  responseSeconds: 12,
  drainLoss: 0.15,
  drainDemand: 0.5,
  brakeBar: 3.8,
  gauges: { boilerBar: 16, brakeBar: 6, speedKmh: 100 },
} as const satisfies CabProfile;
export const t161Profile = {
  id: 't161',
  model: 'Preußische T 16.1',
  label: 'T 16.1',
  cutoff: 75,
  boilerBar: 12,
  pressureDropBar: 2,
  responseSeconds: 15,
  drainLoss: 0.15,
  drainDemand: 0.45,
  brakeBar: 3.8,
  gauges: { boilerBar: 16, brakeBar: 6, speedKmh: 60 },
} as const satisfies CabProfile;
const profiles = [t3Profile, t11Profile, t161Profile] as const;
export type CabId = (typeof profiles)[number]['id'];
export type RegisteredCab = CabProfile & { id: CabId };

export function cabProfile(
  v: Pick<Vehicle, 'model' | 'kind'> | undefined,
): RegisteredCab | undefined {
  if (v?.kind === 'locomotive')
    return profiles.find((p) => p.model === v.model);
}

export function activeProfile(s: GameState, cab: Cab) {
  const profile = cabProfile(s.vehicles[cab.locomotiveId]);
  if (!profile) throw Error('Für diese Lok ist kein Führerstand eingerichtet.');
  return profile;
}

export type CabReadings = Pick<
  Cab,
  'brake' | 'locoBrake' | 'direction' | 'throttle' | 'boilerBar' | 'drainsOpen'
> & { speed: number };
export function cylinderBar(
  profile: CabProfile,
  cab: Pick<Cab, 'brake' | 'locoBrake'>,
) {
  return (Math.max(cab.brake, cab.locoBrake) * profile.brakeBar) / 100;
}
