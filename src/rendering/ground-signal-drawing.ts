import { Container, Graphics, Text } from 'pixi.js';
import {
  groundSignalParts,
  groundSignalFace,
  groundSignalNumberAnchor,
} from './ground-signal-model';
import type { GroundSignalVariant } from './ground-signal-model';
import type { MaterialPalette } from './coal-materials';
import { paintAssemblyParts } from './modular/drawing';
import { signalYawLabel } from './semaphore-model';
export function createGroundSignal(
  variant: GroundSignalVariant,
  yaw = -Math.PI / 8,
  materials: MaterialPalette = {},
  id = 'Hs',
) {
  const root = new Container({ eventMode: 'none' }),
    body = new Graphics(),
    face = new Graphics();
  const parts = groundSignalParts(variant, yaw);
  paintAssemblyParts(body, parts, true, materials, true);
  root.label = ['ground-signal', variant, signalYawLabel(yaw)].join(':');
  root.addChild(body, face, numberPlate(id, variant, yaw));
  const paint = (angle: number) => {
    face.clear();
    for (const shape of groundSignalFace(variant, angle, yaw))
      face.poly(shape.points).fill(shape.color);
  };
  paint(0);
  return { root, paint };
}

function numberPlate(id: string, variant: GroundSignalVariant, yaw: number) {
  const text = new Text({
    text: id,
    style: {
      fontFamily: 'Arial, sans-serif',
      fontSize: 24,
      fill: 0x273128,
      fontWeight: '600',
    },
  });
  const p = groundSignalNumberAnchor(variant, yaw);
  text.anchor.set(0.5);
  text.position.set(p.x, p.y);
  text.scale.set(0.0038);
  return text;
}
