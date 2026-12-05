import { expressStudyParts } from './express-coach-attachments';
import type { ExpressGangways } from './express-coach-gangway';
import { Container } from 'pixi.js';
import type { MaterialPalette } from './coal-materials';
import { coachLayer } from './compartment-coach-paint';
import { pwPostPalette } from './pwpost-drawing';
import { placedExpressCoach } from './express-coach-model';
import { expressLettering } from './express-coach-lettering';
import type { ExpressVariant } from './express-coach-spec';
export function createExpressCoach(
  variant: ExpressVariant,
  materials: MaterialPalette,
  angle = 0,
  side = false,
  bogies = [0, 0],
  door = 0,
  doorSide = 1,
  gangways: ExpressGangways = {},
  passengers = false,
) {
  const object = new Container({ label: `vehicle:express:${variant}` });
  object.addChild(
    coachLayer(
      [
        ...placedExpressCoach(variant, angle, bogies, door, doorSide, gangways),
        ...(passengers ? expressStudyParts(variant, 'passengers', angle) : []),
      ],
      pwPostPalette(materials),
      side,
    ),
  );
  expressLettering(object, variant, angle, side);
  return object;
}
