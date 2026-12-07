import { Container, Text, type Graphics } from 'pixi.js';
import type { MaterialPalette } from './coal-materials';
import { omkLayer, omkPalette, paintOmkLayer } from './omk-paint';
import { point, project, transform } from './modular/assembly';
import { g10SideProject } from './g10-side-view';
import { liveDecal, wallSpec } from './live-decals';
import { gpuActive } from './gpu/gpu-routing';
import { placedSsml } from './ssml-model';
import { SSML, stillSsml, type SsmlLoad, type SsmlMotion } from './ssml-spec';
type Drawing = {
  load: SsmlLoad;
  angle: number;
  side: boolean;
  detail: boolean;
  game: boolean;
  palette: MaterialPalette;
  body: Graphics;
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
) {
  const root = new Container({ label: 'vehicle:ssml' }),
    palette = omkPalette(materials);
  const body = omkLayer(
    ssmlDrawingParts(load, angle, motion, detail).filter(
      (p) => !game || !p.id.startsWith('ssml:bogie:'),
    ),
    palette,
    side,
  );
  body.cacheAsTexture(false);
  root.addChild(body);
  remember(root, { load, angle, side, detail, game, palette }, body, motion);
  if (!detail) addLettering(root, angle, side);
  return root;
}
function remember(
  root: Container,
  config: Omit<Drawing, 'body' | 'key'>,
  body: Graphics,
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
    ssmlDrawingParts(d.load, d.angle, motion, d.detail).filter(
      (p) => !d.game || !p.id.startsWith('ssml:bogie:'),
    ),
    d.palette,
    d.side,
  );
}
function addLettering(root: Container, angle: number, sideView: boolean) {
  for (const sign of [-1, 1])
    for (const [x, text] of [
      [-5.8, 'SSml   35000 kg'],
      [0, 'MAGDEBURG  88091'],
      [5.8, 'K.P.E.V.'],
    ] as const) {
      const at = point(x, sign * 1.395, 1.09);
      const label = new Text({
        text,
        resolution: 2,
        style: { fontFamily: 'Arial', fontSize: 32, fill: 0xe7e1d1 },
      });
      label.anchor.set(0.5);
      root.addChild(label);
      if (gpuActive() && !sideView)
        liveDecal(label, wallSpec(at, angle, sign, 0.1 / 32));
      else {
        label.visible = sign * Math.cos(angle) > 0;
        const p = (sideView ? g10SideProject : project)(
          transform(at, point(), angle),
        );
        label.position.set(p.x, p.y);
        label.scale.set(0.1 / 32, (sideView ? 0.1 : 0.07) / 32);
      }
    }
}

export function ssmlDrawingParts(
  load: SsmlLoad,
  angle: number,
  motion: SsmlMotion,
  detail: boolean,
) {
  const parts = placedSsml(load, angle, motion);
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
