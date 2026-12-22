import { Container } from './scene';
import { iic13Lettering } from './iic13-lettering';
import { iic13MovingPart } from './iic13-gear';
import { omkLayer, omkPalette, paintOmkLayer } from './omk-paint';
import { placedIic13, type Iic13Load } from './iic13-model';
import { stillIic13, type Iic13Motion } from './iic13-spec';
import type { MaterialPalette } from './coal-materials';
type Drawing = {
  key: string;
  game: boolean;
  loaded: Iic13Load;
  angle: number;
  side: boolean;
  palette: MaterialPalette;
  body: ReturnType<typeof omkLayer>;
};
const drawings = new WeakMap<Container, Drawing>();
export function createIic13(
  loaded: Iic13Load,
  materials: MaterialPalette,
  angle = 0,
  side = false,
  motion = stillIic13(),
  game = false,
) {
  const root = new Container({ label: 'vehicle:iic13' }),
    palette = omkPalette(materials);
  const body = omkLayer(
    drawingParts(loaded, angle, motion, game),
    palette,
    side,
  );
  body.cacheAsTexture(false);
  root.addChild(body);
  iic13Lettering(root, angle, side);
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
export function updateIic13(root: Container, motion: Iic13Motion) {
  const d = drawings.get(root),
    key = JSON.stringify(motion);
  if (!d || d.key === key) return;
  d.key = key;
  paintOmkLayer(
    d.body,
    drawingParts(d.loaded, d.angle, motion, d.game),
    d.palette,
    d.side,
  );
}
function drawingParts(
  loaded: Iic13Load,
  angle: number,
  motion: Iic13Motion,
  game: boolean,
) {
  return placedIic13(loaded, angle, motion).filter(
    (p) => !game || !iic13MovingPart(p.id),
  );
}
