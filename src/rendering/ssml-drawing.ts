import { railwayCodes, type Railway } from '../shared/railways';
import { goodsPlates, ownedPlate } from './goods-wagon-plates';
import { wagonLegends } from './goods-wagon-lettering';
import { Container } from './scene';
import type { ModelLayer } from './model-layer';
import type { MaterialPalette } from './coal-materials';
import { omkLayer, omkPalette, paintOmkLayer } from './omk-paint';
import { point } from './modular/assembly';
import { wallSpec } from './lettering/lettering';
import { placedSsml } from './ssml-model';
import { SSML, stillSsml, type SsmlLoad, type SsmlMotion } from './ssml-spec';
type Drawing = {
  style?: string;
  load: SsmlLoad;
  angle: number;
  side: boolean;
  detail: boolean;
  game: boolean;
  palette: MaterialPalette;
  body: ModelLayer;
  key: string;
};
const drawings = new WeakMap<Container, Drawing>();
export function createSsml(
  load: SsmlLoad,
  materials: MaterialPalette,
  angle = 0,
  side = false,
  motion = stillSsml(),
  detail = false,
  game = false,
  mark: Railway = 'preussen',
  style?: string,
  number = style,
) {
  const root = new Container({ label: 'vehicle:ssml' }),
    palette = omkPalette(materials);
  const body = omkLayer(
    ssmlDrawingParts(load, angle, motion, detail, style).filter(
      (p) => !game || !p.id.startsWith('ssml:bogie:'),
    ),
    palette,
    side,
  );
  body.cacheAsTexture(false);
  root.addChild(body);
  const config = { load, angle, side, detail, game, palette, style };
  remember(root, config, body, motion);
  if (!detail)
    addLettering(root, angle, side, mark, style ? number : undefined);
  return root;
}
function remember(
  root: Container,
  config: Omit<Drawing, 'body' | 'key'>,
  body: ModelLayer,
  motion: SsmlMotion,
) {
  drawings.set(root, { ...config, body, key: JSON.stringify(motion) });
}
export function updateSsmlDrawing(root: Container, motion: SsmlMotion) {
  const d = drawings.get(root),
    key = JSON.stringify(motion);
  if (!d || d.key === key) return;
  d.key = key;
  paintOmkLayer(
    d.body,
    ssmlDrawingParts(d.load, d.angle, motion, d.detail, d.style).filter(
      (p) => !d.game || !p.id.startsWith('ssml:bogie:'),
    ),
    d.palette,
    d.side,
  );
}
function addLettering(
  root: Container,
  angle: number,
  sideView: boolean,
  mark: Railway,
  number?: string,
) {
  const legends = wagonLegends(
    root,
    angle,
    sideView,
    ownedPlate(goodsPlates.ssml, mark),
  );
  for (const sign of [-1, 1])
    for (const [x, text] of [
      [-5.8, 'SSml   35000 kg'],
      [0, mark === 'preussen' ? 'MAGDEBURG  88091' : (number ?? '88091')],
      [number ? 4.8 : 5.8, railwayCodes[mark]],
    ] as const)
      legends.add(
        { text, font: 'plain', fill: 0xe7e1d1, anchor: [0.5, 0.5] },
        wallSpec(point(x, sign * 1.395, 1.09), angle, sign, 0.1 / 32),
      );
  legends.mount();
}

export function ssmlDrawingParts(
  load: SsmlLoad,
  angle: number,
  motion: SsmlMotion,
  detail: boolean,
  style?: string,
) {
  const parts = placedSsml(load, angle, motion, style);
  if (!detail) return parts;
  return parts
    .filter((p) => p.id.startsWith('ssml:bogie:1'))
    .map((p) => ({
      ...p,
      position: point(
        p.position.x - SSML.pivot * Math.cos(angle),
        p.position.y - SSML.pivot * Math.sin(angle),
        p.position.z,
      ),
    }));
}
