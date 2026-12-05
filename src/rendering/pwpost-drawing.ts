import { Container } from 'pixi.js';
import type { MaterialPalette } from './coal-materials';
import { coachLayer } from './compartment-coach-paint';
import { omkPalette } from './omk-paint';
import { placedPwPostParts } from './pwpost-model';
import { addPwPostLettering } from './pwpost-lettering';
export function createPwPost(
  materials: MaterialPalette,
  angle = 0,
  side = false,
  open = 0,
  loaded = false,
  cabOpen = 0,
) {
  const object = new Container({ label: 'vehicle:pwpost:model' });
  const palette = pwPostPalette(materials);
  object.addChild(
    coachLayer(placedPwPostParts(angle, open, loaded, cabOpen), palette, side),
  );
  addPwPostLettering(object, angle, side);
  return object;
}

export const pwPostPalette = (materials: MaterialPalette) => ({
  ...omkPalette(materials),
  coachPaint: materials.timber ?? materials.sawmillBoard,
  coachRoof: materials.roofingFelt ?? materials.stone,
});
