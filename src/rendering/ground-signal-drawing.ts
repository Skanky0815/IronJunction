import { Container } from './scene';
import { ModelLayer } from './model-layer';
import {
  groundFacePart,
  groundSignalParts,
  groundSignalFace,
  groundSignalNumberPoint,
} from './ground-signal-model';
import type { GroundSignalVariant } from './ground-signal-model';
import type { MaterialPalette } from './coal-materials';
import { paintAssemblyParts } from './modular/drawing';
import { signalYawLabel } from './semaphore-model';
import { gpuActive } from './gpu/gpu-routing';
import { paintDetails } from './gpu/gpu-details';
import { plateLegend } from './signal-plates';
import { createLegends, wallSpec } from './lettering/lettering';
import { HEIGHT_SLANT } from './modular/assembly';

const PLATE_SCALE = 0.0038;

function paintFace(
  face: ModelLayer,
  variant: GroundSignalVariant,
  angle: number,
  yaw: number,
) {
  if (gpuActive())
    return paintDetails(face, [groundFacePart(variant, angle)], yaw, 0.01);
  face.clear();
  for (const shape of groundSignalFace(variant, angle, yaw))
    face.ink.poly(shape.points).fill(shape.color);
}

function paintBody(
  body: ModelLayer,
  variant: GroundSignalVariant,
  yaw: number,
  materials: MaterialPalette,
) {
  paintAssemblyParts(
    body,
    groundSignalParts(variant, yaw),
    true,
    materials,
    true,
  );
}

export function createGroundSignal(
  variant: GroundSignalVariant,
  yaw = -Math.PI / 8,
  materials: MaterialPalette = {},
  id = 'Hs',
) {
  const root = new Container(),
    body = new ModelLayer(),
    face = new ModelLayer(),
    legends = createLegends(root, false, 0.15);
  paintBody(body, variant, yaw, materials);
  root.label = ['ground-signal', variant, signalYawLabel(yaw)].join(':');
  root.addChild(body, face);
  legends.add(
    plateLegend(id, 0x273128),
    wallSpec(
      groundSignalNumberPoint(variant),
      yaw,
      1,
      PLATE_SCALE,
      PLATE_SCALE / HEIGHT_SLANT,
    ),
  );
  legends.mount();
  const paint = (angle: number) => paintFace(face, variant, angle, yaw);
  paint(0);
  return { root, paint };
}
