import { type Railway } from '../shared/railways';
import { gmlMovingPart } from './gml-moving';
import { Container } from 'pixi.js';
import { gmlLettering } from './gml-lettering';
import { omkLayer, omkPalette, paintOmkLayer } from './omk-paint';
import { placedGml, type GmlLoad } from './gml-model';
import { stillGml, type GmlMotion } from './gml-spec';
import type { MaterialPalette } from './coal-materials';
const drawings = new WeakMap<
  Container,
  {
    key: string;
    game: boolean;
    cab: boolean;
    loaded: GmlLoad;
    angle: number;
    side: boolean;
    palette: MaterialPalette;
    body: ReturnType<typeof omkLayer>;
  }
>();
export function createGml(
  cab: boolean,
  loaded: GmlLoad,
  materials: MaterialPalette,
  angle = 0,
  side = false,
  motion = stillGml(),
  game = false,
  mark: Railway = 'preussen',
) {
  const root = new Container({ label: 'vehicle:gml' }),
    palette = omkPalette(materials);
  const body = omkLayer(
    drawingParts(cab, loaded, angle, motion, game),
    palette,
    side,
  );
  body.cacheAsTexture(false);
  root.addChild(body);
  gmlLettering(root, cab, angle, side, mark);
  remember(root, body, { cab, game, loaded, angle, side, palette }, motion);
  return root;
}
export function updateGml(root: Container, motion: GmlMotion) {
  const d = drawings.get(root),
    key = JSON.stringify(motion);
  if (!d || d.key === key) return;
  d.key = key;
  paintOmkLayer(
    d.body,
    drawingParts(d.cab, d.loaded, d.angle, motion, d.game),
    d.palette,
    d.side,
  );
}

function drawingParts(
  cab: boolean,
  loaded: GmlLoad,
  angle: number,
  motion: GmlMotion,
  game: boolean,
) {
  return placedGml(cab, loaded, angle, motion).filter(
    (p) => !game || !gmlMovingPart(p.id),
  );
}

function remember(
  root: Container,
  body: ReturnType<typeof omkLayer>,
  config: {
    cab: boolean;
    game: boolean;
    loaded: GmlLoad;
    angle: number;
    side: boolean;
    palette: MaterialPalette;
  },
  motion: GmlMotion,
) {
  drawings.set(root, { ...config, body, key: JSON.stringify(motion) });
}
