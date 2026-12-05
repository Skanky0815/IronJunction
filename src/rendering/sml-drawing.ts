import { Container } from 'pixi.js';
import type { MaterialPalette } from './coal-materials';
import { registerSmlMotion } from './sml-motion';
import { smlStaticLayer } from './sml-static';
import type { SmlLoad } from './sml-model';

export function createSml(
  cab: boolean,
  load: SmlLoad,
  materials: MaterialPalette,
  angle = 0,
  side = false,
) {
  const object = new Container({ label: 'vehicle:sml:model' });
  registerSmlMotion(object, angle, side);
  object.addChild(smlStaticLayer(cab, load, materials, angle, side));
  return object;
}
