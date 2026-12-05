import { point, placeAssembly, transform } from './modular/assembly';
import type { Part, PlacedPart } from './modular/assembly';
import {
  ENGINE_SHED,
  SHED_HALF_LENGTH,
  SHED_HALF_WIDTH,
  shedRidge,
} from './engine-shed-layout';
import { shedGate, shedMasonry, shedWindows } from './engine-shed-walls';
import { shedGables, shedRoof } from './engine-shed-roof';
import { shedAnnex } from './engine-shed-annex';

export const ENGINE_SHED_VARIANTS = {
  complete: 'Lokschuppen · zweiständig',
  open: 'Lokschuppen · Dach ausgeblendet',
  roof: 'Modul · Pappdach mit Rauchlaterne',
} as const;
export type EngineShedVariant = keyof typeof ENGINE_SHED_VARIANTS;

export function engineShedParts(variant: EngineShedVariant): Part[] {
  const body = [
    ...shedMasonry(),
    ...shedWindows(),
    ...shedGate(),
    ...shedAnnex(),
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
      gate: point(SHED_HALF_LENGTH, 0, 0),
      trackEnd: point(-SHED_HALF_LENGTH + 3.5, 0, 0),
      ridge: point(0, 0, shedRidge()),
      eave: point(0, SHED_HALF_WIDTH, ENGINE_SHED.eave),
      selection: point(0, 0, ENGINE_SHED.eave / 2),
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
