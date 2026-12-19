import { Container } from './scene';
import type { MaterialPalette } from './coal-materials';
import { coachLayer } from './compartment-coach-paint';
import { omkPalette } from './omk-paint';
import { placedPwPostParts } from './pwpost-model';
import { placedPostParts } from './post-model';
import { addPwPostLettering } from './pwpost-lettering';
export function createPwPost(
  materials: MaterialPalette,
  angle = 0,
  side = false,
  open = 0,
  loaded = false,
  cabOpen = 0,
  post = false,
) {
  const object = new Container({
    label: post ? 'vehicle:post:model' : 'vehicle:pwpost:model',
  });
  const palette = pwPostPalette(materials);
  object.addChild(
    coachLayer(
      post
        ? placedPostParts(angle, open, loaded, 0, cabOpen)
        : placedPwPostParts(angle, open, loaded, cabOpen),
      palette,
      side,
    ),
  );
  addPwPostLettering(object, angle, side, post);
  return object;
}

export const pwPostPalette = (materials: MaterialPalette) => ({
  ...omkPalette(materials),
  coachPaint: materials.timber ?? materials.sawmillBoard,
  coachRoof: materials.roofingFelt ?? materials.stone,
});
