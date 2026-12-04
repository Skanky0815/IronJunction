import { point, placeAssembly, transform } from './modular/assembly';
import type { Part } from './modular/assembly';
import { quarryCrusherParts, quarryWorkshopParts } from './quarry-buildings';
import { quarryPlantParts } from './quarry-plant-model';
import { quarryConveyorParts } from './quarry-conveyors';
import { overheadSiloParts } from './quarry-overhead-model';
import { quarryLoading } from './quarry-loading';
export const QUARRY_VARIANTS = {
  overheadPlant: 'Entwurf · Gesamtwerk mit Gleisverladung',
  conveyors: 'Modul · Förderbänder und Rohmaterialaufgabe',
  overhead: 'Versuch · Verladung über dem Gleis',
  complete: 'Gesamtanlage',
  crusher: 'Modul · Brecherhaus',
  workshop: 'Modul · Maschinenhalle',
  loading: 'Modul · Verladebunker',
};
export type QuarryVariant = keyof typeof QUARRY_VARIANTS;
export const quarryPart = (
  id: string,
  shapes: Part['shapes'],
  origin = point(),
): Part => ({
  id: `quarry:${id}`,
  parent: 'quarry',
  origin,
  shapes,
});
export function quarryParts(variant: QuarryVariant): Part[] {
  const root = quarryRoot(variant);
  if (variant === 'overheadPlant')
    return [root, ...overheadSiloParts(), ...quarryPlantParts()];
  if (variant === 'conveyors') return [root, ...quarryConveyorParts()];
  if (variant === 'overhead') return [root, ...overheadSiloParts()];
  const crusher = quarryCrusherParts();
  const workshop = quarryWorkshopParts();
  const loading = quarryLoading();
  return [
    root,
    ...(variant === 'complete'
      ? [...crusher, ...workshop, ...loading]
      : variant === 'crusher'
        ? crusher
        : variant === 'workshop'
          ? workshop
          : loading),
  ];
}
export function placedQuarryParts(variant: QuarryVariant, angle = 0) {
  return placeAssembly(
    { id: `quarry:${variant}`, parts: quarryParts(variant) },
    {},
  ).map((p) => ({
    ...p,
    position: transform(p.position, point(), angle),
    angle: p.angle + angle,
  }));
}

function quarryRoot(variant: QuarryVariant): Part {
  return {
    id: 'quarry',
    origin: point(),
    shapes: [],
    anchors: {
      ground: point(),
      crusher: point(-12, -1),
      loading: variant.startsWith('overhead')
        ? point(0, 0, 6.5)
        : point(13, 6.6, 2.4),
      entrance: point(-2, 3.2, 0.3),
      selection: point(-5, 0, 4),
    },
  };
}
