import { assemblyFaces } from '../modular/mesh';
import { point } from '../modular/assembly';
import type { MaterialPalette } from '../coal-materials';
import {
  placedStationParts,
  stationModules,
  STATION_MODULES,
} from '../station-model';
import { stationName } from '../station-drawing';
import { liveDecal, wallSpec } from '../live-decals';
import type { Container } from 'pixi.js';
import type { StationOptions, StationVariant } from '../station-model';
import { createGpuModel } from './gpu-model';

const OPENING_BIAS = 0.03;

export function createGpuStation(
  variant: StationVariant,
  materials: MaterialPalette,
  options: StationOptions = {},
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
  addLiveNames(model.root, variant);
  model.root.label = `scenery:station:${variant}:gpu`;
  return model;
}

function addLiveNames(root: Container, variant: StationVariant) {
  for (const m of stationModules(variant).filter((m) =>
    ['hall', 'tower'].includes(m.kind),
  ))
    for (const side of [-1, 1]) {
      const depth = STATION_MODULES[m.kind].depth;
      const name = stationName();
      const local = point(m.x, side * (depth / 2 + 0.2), 3.31);
      liveDecal(name, wallSpec(local, 0, side, 0.0135, 0.0075 / 0.55));
      root.addChild(name);
    }
}
