import { releaseHrmzResources as releaseModelResources } from './hrmz-resources';
import { addFlatWagonMotion } from './flat-wagon-motion';
import { Container, Text } from 'pixi.js';
import { omkPalette } from './omk-paint';
import {
  flatWagonSpec,
  type FlatWagonLoad,
  type FlatWagonVariant,
} from './flat-wagon-spec';
import { point, project, transform } from './modular/assembly';
import { g10SideProject } from './g10-side-view';
import { liveDecal, wallSpec } from './live-decals';
import { gpuActive } from './gpu/gpu-routing';
import type { MaterialPalette } from './coal-materials';
export function createFlatWagon(
  v: FlatWagonVariant,
  load: FlatWagonLoad,
  materials: MaterialPalette,
  angle = 0,
  side = false,
) {
  const object = new Container({ label: 'vehicle:flat:' + v });
  addFlatWagonMotion(object, v, load, omkPalette(materials), angle, side);
  addLettering(object, v, angle, side);
  return releaseModelResources(object);
}
function addLettering(
  object: Container,
  v: FlatWagonVariant,
  angle: number,
  side: boolean,
) {
  const s = flatWagonSpec(v);
  const labels = [
    {
      text: s.rail ? 'COELN  34821' : 'COELN  34711',
      x: 0,
      height: s.rail ? 0.1 : 0.14,
    },
    { text: 'Sml   15000 kg', x: -3, height: 0.075 },
    { text: 'K.P.E.V.', x: 3, height: 0.085 },
  ];
  for (const sign of [-1, 1])
    for (const label of labels)
      addLabel(
        object,
        label.text,
        letteringPoint(s, label.x, sign),
        sign,
        angle,
        side,
        label.height,
      );
}

function addLabel(
  object: Container,
  label: string,
  p: ReturnType<typeof point>,
  sign: number,
  angle: number,
  side: boolean,
  height: number,
) {
  const text = new Text({
    text: label,
    resolution: 2,
    style: { fontFamily: 'Arial', fontSize: 32, fill: 0xe7e1d1 },
  });
  text.anchor.set(0.5);
  object.addChild(text);
  if (gpuActive() && !side)
    return liveDecal(text, wallSpec(p, angle, sign, height / 32));
  text.visible = sign * Math.cos(angle) > 0;
  const q = (side ? g10SideProject : project)(transform(p, point(), angle));
  text.position.set(q.x, q.y);
  text.scale.set(height / 32, ((side ? 1 : 0.7) * height) / 32);
}

function letteringPoint(
  s: ReturnType<typeof flatWagonSpec>,
  x: number,
  sign: number,
) {
  return point(x - s.shift, sign * (s.halfWidth + 0.045), s.rail ? 1.1 : 1.48);
}
