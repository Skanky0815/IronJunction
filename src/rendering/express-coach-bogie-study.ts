import { Container } from './scene';
import { ModelLayer } from './model-layer';
import type { MaterialPalette } from './coal-materials';
import type { ExpressModel } from './express-coach-spec';
import { expressPivot } from './express-coach-layout';
import { placedExpressCoach } from './express-coach-model';
import { paintExpressLayer } from './express-coach-paint';
import { pwPostPalette } from './pwpost-drawing';
export function placedExpressBogie(variant: ExpressModel, angle = 0) {
  return placedExpressCoach(variant, angle)
    .filter((p) => p.id.startsWith('express:bogie:-1'))
    .map((p) => ({
      ...p,
      position: {
        x: p.position.x + expressPivot(variant) * Math.cos(angle),
        y: p.position.y + expressPivot(variant) * Math.sin(angle),
        z: p.position.z,
      },
    }));
}
export function createExpressBogie(
  variant: ExpressModel,
  materials: MaterialPalette,
  angle: number,
  side: boolean,
) {
  const object = new Container({ label: `vehicle:express:${variant}:bogie` });
  const drawing = new ModelLayer();
  paintExpressLayer(
    drawing,
    placedExpressBogie(variant, angle),
    pwPostPalette(materials),
    side,
  );
  object.addChild(drawing);
  return object;
}
