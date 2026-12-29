import { brakeGrindTake, brakeSquealTake, curveSquealTake } from './brake-take';
import { jointTakes, rumbleTake } from './rolling-take';
import { bellTake } from './bell-take';
import { crankTake } from './crank-take';
import { crossingBellTake } from './crossing-bell-take';
import { exhaustTakes } from './exhaust-take';
import { guardTake } from './guard-take';
import { leverTake, routeSwitchTake } from './lever-take';
import { pumpTake } from './pump-take';
import { shuntingWhistleTake, trainWhistleTake } from './whistle-take';
import { simmerTake } from './simmer-take';
import { outdoorEcho } from './room';
import { SYNTH_RATE, type Signal } from './resonance';

const PEAK = 0.8;
const FADE_SAMPLES = 0.03 * SYNTH_RATE;

function fadeOut(take: Signal) {
  for (let i = 0; i < FADE_SAMPLES; i++)
    take[take.length - 1 - i] *= i / FADE_SAMPLES;
  return take;
}

function levelled(make: (seed: number) => Signal, seeds: number[]) {
  const raw = seeds.map((seed) => fadeOut(make(seed)));
  let peak = 0;
  for (const take of raw)
    for (const value of take) peak = Math.max(peak, Math.abs(value));
  return raw.map((take) =>
    Float32Array.from(take, (value) => (value * PEAK) / peak),
  );
}

const MAKERS = {
  lever: () => levelled(leverTake, [11, 29]),
  routeSwitch: () => levelled(routeSwitchTake, [11, 29]),
  crank: () => levelled(crankTake, [11, 29]),
  bell: () => levelled(bellTake, [11, 29]),
  shuntingWhistle: () => levelled(shuntingWhistleTake, [11]),
  trainWhistle: () => levelled(trainWhistleTake, [11]),
  outdoors: () => [Float32Array.from(outdoorEcho())],
  simmer: () => [simmerTake()],
  pump: () => [11, 29].map((seed) => Float32Array.from(pumpTake(seed))),
  crossingBell: () => [
    ...levelled((seed) => crossingBellTake('back', seed), [11]),
    ...levelled((seed) => crossingBellTake('forth', seed), [29]),
  ],
  guard: () => levelled((seed) => guardTake(seed), [11, 29]),
  rumble: () => [rumbleTake()],
  railJoint: jointTakes,
  brakeGrind: () => [brakeGrindTake()],
  brakeSqueal: () => [brakeSquealTake()],
  curveSqueal: () => [curveSquealTake()],
  goods: () => exhaustTakes('goods'),
  express: () => exhaustTakes('express'),
  tank: () => exhaustTakes('tank'),
};

type GeneratedName = keyof typeof MAKERS;
export type TakeName =
  | import('../recorded-office').OfficeTake
  | import('../recorded-cab').CabTake
  | import('../recorded-workshop').WorkshopTake
  | import('../recorded-line').LineTake
  | import('../recorded-nature').NatureTake
  | import('../recorded-industry').IndustryTake
  | import('../recorded-industry').PlatformTake
  | GeneratedName
  | 'couple'
  | 'uncouple'
  | 'impact'
  | 'buffer'
  | 'drain'
  | 'water'
  | 'coal';
export type Take = Float32Array<ArrayBuffer>;
export type TakeMessage = { name: TakeName; takes: Take[] };
export const TAKE_NAMES = Object.keys(MAKERS) as GeneratedName[];

export const renderTakes = (name: GeneratedName): TakeMessage => ({
  name,
  takes: MAKERS[name](),
});
