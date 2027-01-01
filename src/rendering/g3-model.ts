import { type G3Region } from './g3-spec';
import { locoShuntingSteps } from './loco-shunting-steps';
import { G3_ENGINE_CENTER, G3_TENDER_CENTER } from '../shared/g3-geometry';
import { optimizeG81Parts } from './g81-render-detail';
import { point, placeAssembly, transform } from './modular/assembly';
import type { Part } from './modular/assembly';
import { g3Boiler } from './g3-boiler';
import { g3Cab } from './g3-cab';
import { g3Frame } from './g3-frame';
import { g3Gear } from './g3-gear';
import { G3_REST, type G3Motion } from './g3-motion';
import { g3Tender } from './g3-tender';

export type G3Variant =
  'model' | 'side' | 'front' | 'rear' | 'engine' | 'tender' | 'chassis';

export const G3_ROOTS: Part[] = [
  { id: 'g3', origin: point(), shapes: [] },
  { id: 'g3:engine', parent: 'g3', origin: point(), shapes: [] },
  { id: 'g3:tender', parent: 'g3', origin: point(), shapes: [] },
];

export function g3Parts(
  variant: G3Variant = 'model',
  rotation = 0,
  region: G3Region = 'preussen',
) {
  const parts = [
    ...G3_ROOTS,
    ...g3Frame(rotation, region),
    ...locoShuntingSteps('Preußische G 3', 'g3', true),
    ...g3Gear(rotation, region),
    ...(variant === 'chassis' ? [] : body()),
  ];
  return g3VariantFilter(optimizeG81Parts(parts, 'g3:engine'), variant);
}

const body = () => [...g3Boiler(), ...g3Cab(), ...g3Tender()];

export function g3VariantFilter(parts: Part[], variant: G3Variant) {
  return parts.filter((p) =>
    variant === 'engine'
      ? !p.parent?.startsWith('g3:tender')
      : variant === 'tender'
        ? !p.parent?.startsWith('g3:engine')
        : true,
  );
}

export const g3DisplayOffset = (variant: G3Variant) =>
  variant === 'engine'
    ? -G3_ENGINE_CENTER
    : variant === 'tender'
      ? -G3_TENDER_CENTER
      : 0;

export function placeG3(parts: Part[], angle: number, variant: G3Variant) {
  const offset = g3DisplayOffset(variant);
  return placeAssembly({ id: 'g3', parts }, {}).map((p) => ({
    ...p,
    position: transform(
      point(p.position.x + offset, p.position.y, p.position.z),
      point(),
      angle,
    ),
    angle: p.angle + angle,
  }));
}

export function placedG3Parts(
  angle = 0,
  variant: G3Variant = 'model',
  motion: G3Motion = G3_REST,
  region: G3Region = 'preussen',
) {
  return placeG3(g3Parts(variant, motion.rotation, region), angle, variant);
}
