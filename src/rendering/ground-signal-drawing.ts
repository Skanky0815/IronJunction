import { Container, Graphics } from 'pixi.js';
import {
  groundFacePart,
  groundSignalParts,
  groundSignalFace,
  groundSignalNumberPoint,
} from './ground-signal-model';
import type { GroundSignalVariant } from './ground-signal-model';
import type { MaterialPalette } from './coal-materials';
import { paintAssemblyFaces, paintAssemblyParts } from './modular/drawing';
import { signalYawLabel } from './semaphore-model';
import { gpuActive } from './gpu/gpu-routing';
import { detailFaces } from './gpu/gpu-details';
import { placePlate, signalPlate } from './signal-plates';

const PLATE_SCALE = 0.0038;

function paintFace(
  face: Graphics,
  variant: GroundSignalVariant,
  angle: number,
  yaw: number,
) {
  if (gpuActive())
    return paintAssemblyFaces(
      face,
      detailFaces([groundFacePart(variant, angle)], yaw, 0.01),
      {},
    );
  face.clear();
  for (const shape of groundSignalFace(variant, angle, yaw))
    face.poly(shape.points).fill(shape.color);
}

function paintBody(
  body: Graphics,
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
  const root = new Container({ eventMode: 'none' }),
    body = new Graphics(),
    face = new Graphics(),
    plate = signalPlate(id, PLATE_SCALE, 0x273128);
  paintBody(body, variant, yaw, materials);
  root.label = ['ground-signal', variant, signalYawLabel(yaw)].join(':');
  root.addChild(body, face, plate);
  const paint = (angle: number) => paintFace(face, variant, angle, yaw);
  const view = (rotation: number) =>
    placePlate(
      plate,
      groundSignalNumberPoint(variant),
      yaw,
      rotation,
      PLATE_SCALE,
    );
  paint(0);
  view(0);
  return { root, paint, view };
}
