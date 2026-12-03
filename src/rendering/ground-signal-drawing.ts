import { Container, Graphics, Text } from 'pixi.js';
import {
  groundSignalParts,
  groundSignalFace,
  groundSignalNumberAnchor,
} from './ground-signal-model';
import type { GroundSignalVariant } from './ground-signal-model';
import type { MaterialPalette } from './coal-materials';
import { paintAssemblyParts } from './modular/drawing';
export function createGroundSignal(
  variant: GroundSignalVariant,
  yaw = -Math.PI / 8,
  mirrored = false,
  materials: MaterialPalette = {},
  id = 'Hs',
) {
  const root = new Container({ eventMode: 'none' }),
    body = new Graphics(),
    face = new Graphics();
  const parts = groundSignalParts(variant, yaw);
  paintAssemblyParts(body, parts, true, materials, true);
  root.label = [
    'ground-signal',
    variant,
    mirrored ? 'mirrored' : 'normal',
  ].join(':');
  root.scale.x = mirrored ? -1 : 1;
  root.addChild(body, face, numberPlate(id, variant, yaw, mirrored));
  const paint = (angle: number) => {
    face.clear();
    for (const shape of groundSignalFace(variant, angle, yaw, mirrored))
      face.poly(shape.points).fill(shape.color);
  };
  paint(0);
  return { root, paint };
}

function numberPlate(
  id: string,
  variant: GroundSignalVariant,
  yaw: number,
  mirrored: boolean,
) {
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
  text.scale.set((mirrored ? -1 : 1) * 0.0038, 0.0038);
  return text;
}
