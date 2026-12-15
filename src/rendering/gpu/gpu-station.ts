import { assemblyFaces } from '../modular/mesh';
import { point } from '../modular/assembly';
import type { MaterialPalette } from '../coal-materials';
import { placedStationParts } from '../station-model';
import { addStationNames } from '../station-drawing';
import type { StationOptions, StationVariant } from '../station-model';
import { createGpuModel } from './gpu-model';

const OPENING_BIAS = 0.03;

export function createGpuStation(
  variant: StationVariant,
  materials: MaterialPalette,
  options: StationOptions = {},
  name?: string,
) {
  const model = createGpuModel(materials),
    parts = placedStationParts(variant, point(), 0, options);
  model.setFaces(
    parts.flatMap((part) =>
      assemblyFaces([part]).map((face) => ({
        ...face,
        bias: part.id.includes(':opening:') ? OPENING_BIAS : 0,
      })),
    ),
  );
  addStationNames(model.root, variant, point(), 0, name);
  model.root.label = `scenery:station:${variant}:gpu`;
  return model;
}
