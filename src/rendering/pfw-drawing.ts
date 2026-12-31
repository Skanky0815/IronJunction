import { Container } from './scene';
import { pfwLettering } from './pfw-lettering';
import { pfwMovingPart } from './pfw-gear';
import { omkLayer, omkPalette, paintOmkLayer } from './omk-paint';
import { placedPfw } from './pfw-model';
import { stillPfw, type PfwMotion } from './pfw-spec';
import type { MaterialPalette } from './coal-materials';
type Drawing = {
  key: string;
  game: boolean;
  loaded: boolean;
  angle: number;
  side: boolean;
  palette: MaterialPalette;
  body: ReturnType<typeof omkLayer>;
};
const drawings = new WeakMap<Container, Drawing>();
export function createPfw(
  loaded: boolean,
  materials: MaterialPalette,
  angle = 0,
  side = false,
  motion = stillPfw(),
  game = false,
) {
  const root = new Container({ label: 'vehicle:pfw' }),
    palette = omkPalette(materials);
  const body = omkLayer(
    drawingParts(angle, motion, game, loaded),
    palette,
    side,
  );
  body.cacheAsTexture(false);
  root.addChild(body);
  pfwLettering(root, angle, side);
  drawings.set(root, {
    key: JSON.stringify(motion),
    game,
    loaded,
    angle,
    side,
    palette,
    body,
  });
  return root;
}
export function updatePfw(root: Container, motion: PfwMotion) {
  const d = drawings.get(root),
    key = JSON.stringify(motion);
  if (!d || d.key === key) return;
  d.key = key;
  paintOmkLayer(
    d.body,
    drawingParts(d.angle, motion, d.game, d.loaded),
    d.palette,
    d.side,
  );
}
function drawingParts(
  angle: number,
  motion: PfwMotion,
  game: boolean,
  loaded: boolean,
) {
  return placedPfw(angle, motion, loaded).filter(
    (p) =>
      !game ||
      (!pfwMovingPart(p.id) &&
        !(motion.door > 0 && /^pfw:(horse|trunk):0:/.test(p.id))),
  );
}
