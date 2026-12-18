import { point, placeAssembly, transform } from './modular/assembly';
import type { Part, PlacedPart } from './modular/assembly';
import {
  ENGINE_SHED,
  SINGLE_ENGINE_SHED,
  hx,
  hy,
  shed,
  shedRidge,
  withShed,
} from './engine-shed-layout';
import { shedGate, shedMasonry, shedWindows } from './engine-shed-walls';
import { shedGables, shedRoof } from './engine-shed-roof';
import { shedAnnex } from './engine-shed-annex';

export const ENGINE_SHED_VARIANTS = {
  complete: 'Lokschuppen · zweiständig',
  single: 'Lokschuppen · einständig',
  open: 'Lokschuppen · Dach ausgeblendet',
  roof: 'Modul · Pappdach mit Rauchlaterne',
} as const;
export type EngineShedVariant = keyof typeof ENGINE_SHED_VARIANTS;

export const shedSpecOf = (variant: EngineShedVariant) =>
  variant === 'single' ? SINGLE_ENGINE_SHED : ENGINE_SHED;

export function engineShedParts(variant: EngineShedVariant): Part[] {
  return withShed(shedSpecOf(variant), () => shedAssembly(variant));
}

function shedAssembly(variant: EngineShedVariant): Part[] {
  const body = [
    ...shedMasonry(),
    ...shedWindows(),
    ...shedGate(),
    ...(shed().annex ? shedAnnex() : []),
  ];
  return [
    shedRoot(),
    ...(variant === 'roof' ? [] : body),
    ...(variant === 'open' ? [] : [...shedGables(), ...shedRoof()]),
  ];
}

function shedRoot(): Part {
  return {
    id: 'engine-shed',
    origin: point(),
    shapes: [],
    anchors: {
      ground: point(),
      gate: point(hx(), 0, 0),
      trackEnd: point(-hx() + 3.5, 0, 0),
      ridge: point(0, 0, shedRidge()),
      eave: point(0, hy(), shed().eave),
      selection: point(0, 0, shed().eave / 2),
    },
  };
}

export const isShedRoof = (p: { id: string }) =>
  p.id.startsWith('engine-shed:roof');

export function placedEngineShedParts(
  variant: EngineShedVariant,
  angle = 0,
): PlacedPart[] {
  return placeAssembly(
    { id: `engine-shed:${variant}`, parts: engineShedParts(variant) },
    {},
  ).map((p) => ({
    ...p,
    position: transform(p.position, point(), angle),
    angle: p.angle + angle,
  }));
}
