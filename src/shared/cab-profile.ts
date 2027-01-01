import type { Cab, GameState, Vehicle } from './types';
import { locomotiveName, type Railway } from './railways';

export type BrakeTiming = { applySeconds: number; releaseSeconds: number };
export type AirBrake = {
  release: 'graduated' | 'single';
  pipeBar: number;
  serviceDropBar: number;
  cylinderBar: number;
  pipe: BrakeTiming;
  train: BrakeTiming;
  direct: BrakeTiming;
};

export const standardAirBrake: AirBrake = {
  release: 'graduated',
  pipeBar: 5,
  serviceDropBar: 1.5,
  cylinderBar: 3.8,
  pipe: { applySeconds: 1.5, releaseSeconds: 2 },
  train: { applySeconds: 2, releaseSeconds: 3 },
  direct: { applySeconds: 1, releaseSeconds: 1.5 },
};

type CabSettings = {
  cutoff: number;
  boilerBar: number;
  pressureDropBar: number;
  responseSeconds: number;
  drainLoss: number;
  drainDemand: number;
  brakes: AirBrake;
  gauges: {
    boilerBar: number;
    brakeBar: number;
    pipeBar: number;
    speedKmh: number;
  };
};
export type CabProfile = CabSettings & {
  id: string;
  model: string;
  label: string;
  maxSpeed: number;
};

const tankEngine = {
  cutoff: 75,
  boilerBar: 12,
  pressureDropBar: 2,
  responseSeconds: 12,
  drainLoss: 0.15,
  drainDemand: 0.5,
  brakes: standardAirBrake,
  gauges: { boilerBar: 16, brakeBar: 6, pipeBar: 10, speedKmh: 50 },
} satisfies CabSettings;

function engine<Id extends string>(
  key: Id,
  administration: Railway,
  short: string,
  maxSpeed: number,
  settings: CabSettings,
) {
  const model = locomotiveName(administration, short);
  const cab = { ...settings, id: key, label: short, model, maxSpeed };
  return { key, short, maxSpeed, cab };
}

const heavyTank = {
  ...tankEngine,
  responseSeconds: 15,
  drainDemand: 0.45,
  gauges: { ...tankEngine.gauges, speedKmh: 60 },
};
const engines = [
  engine('t3', 'preussen', 'T 3', 40, tankEngine),
  engine('t11', 'preussen', 'T 11', 80, {
    ...tankEngine,
    gauges: { ...tankEngine.gauges, speedKmh: 100 },
  }),
  engine('t161', 'preussen', 'T 16.1', 40, heavyTank),
  engine('t161el', 'elsass', 'T 16.1', 40, heavyTank),
] as const;
type CabEngine = (typeof engines)[number];
export type CabId = CabEngine['key'];
export type RegisteredCab = CabProfile & { id: CabId };

export function cabEngine<Id extends CabId>(key: Id) {
  return engines.find(
    (entry): entry is Extract<CabEngine, { key: Id }> => entry.key === key,
  )!;
}
export const t3Profile = cabEngine('t3').cab;
export const t11Profile = cabEngine('t11').cab;
export const t161Profile = cabEngine('t161').cab;

const byModel = new Map(engines.map(({ cab }) => [cab.model, cab] as const));
export function cabProfile(
  v: Pick<Vehicle, 'model' | 'kind'> | undefined,
): RegisteredCab | undefined {
  if (v?.kind === 'locomotive') return byModel.get(v.model);
}

export function activeProfile(s: GameState, cab: Cab) {
  const profile = cabProfile(s.vehicles[cab.locomotiveId]);
  if (!profile) throw Error('Für diese Lok ist kein Führerstand eingerichtet.');
  return profile;
}

export type CabReadings = Pick<
  Cab,
  | 'pipeBar'
  | 'trainBar'
  | 'directBar'
  | 'brake'
  | 'locoBrake'
  | 'direction'
  | 'throttle'
  | 'boilerBar'
  | 'drainsOpen'
> & { speed: number };
export function cylinderBar(cab: Pick<Cab, 'trainBar' | 'directBar'>) {
  return Math.max(cab.trainBar, cab.directBar);
}
