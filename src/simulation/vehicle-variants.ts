import type { Vehicle } from '../shared/types';
import type { WagonClass } from './wagon-classes';

export type Livery = { key: string; name: string };

export const liveries: Record<string, Livery> = {
  standard: { key: 'standard', name: 'Anstrich der Bauart' },
};

export const STANDARD_LIVERY = 'standard';
export const MAX_WEATHERING = 100;

export type VehicleVariant = Pick<
  Vehicle,
  'brakeCab' | 'livery' | 'weathering'
>;

export type VariantOptions = {
  brakeCab: boolean[];
  liveries: string[];
  weathering: [number, number];
};

export const standardVariant: VehicleVariant = {
  brakeCab: false,
  livery: STANDARD_LIVERY,
  weathering: 0,
};

export function wagonVariantOptions(c: WagonClass): VariantOptions {
  return {
    brakeCab: c.cab === 'optional' ? [false, true] : [c.cab === 'always'],
    liveries: c.liveries ?? [STANDARD_LIVERY],
    weathering: [0, 0],
  };
}

export function variantHash(key: string, seed: number, salt: string) {
  let hash = (seed ^ 0x9e3779b9) >>> 0;
  for (const character of `${salt}:${key}`)
    hash = Math.imul(hash ^ character.charCodeAt(0), 16777619) >>> 0;
  hash ^= hash >>> 15;
  hash = Math.imul(hash, 0x2c1b3c6d);
  hash ^= hash >>> 12;
  return (hash >>> 0) / 0x100000000;
}

function pick<T>(values: T[], roll: number) {
  return values[Math.min(values.length - 1, Math.floor(roll * values.length))];
}

export function rollVariant(
  options: VariantOptions,
  key: string,
  seed: number,
): VehicleVariant {
  const [low, high] = options.weathering;
  return {
    brakeCab: pick(options.brakeCab, variantHash(key, seed, 'cab')),
    livery: pick(options.liveries, variantHash(key, seed, 'livery')),
    weathering: Math.round(
      low + (high - low) * variantHash(key, seed, 'weathering'),
    ),
  };
}

export function allowedVariant(options: VariantOptions, v: VehicleVariant) {
  const [low, high] = options.weathering;
  return (
    options.brakeCab.includes(v.brakeCab) &&
    options.liveries.includes(v.livery) &&
    Number.isInteger(v.weathering) &&
    v.weathering >= low &&
    v.weathering <= high
  );
}
