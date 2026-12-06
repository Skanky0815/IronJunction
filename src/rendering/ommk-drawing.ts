import { Container, Text } from 'pixi.js';
import { addOmmkMotion } from './ommk-motion';
import { omkPalette } from './omk-paint';
import { liveDecal, wallSpec } from './live-decals';
import { gpuActive } from './gpu/gpu-routing';
import { point, project, transform } from './modular/assembly';
import { g10SideProject } from './g10-side-view';
import { ommkSpec, type OmmkVariant } from './ommk-spec';
import type { MaterialPalette } from './coal-materials';
export function createOmmk(
  v: OmmkVariant,
  materials: MaterialPalette,
  angle = 0,
  side = false,
  fill = 1,
) {
  const object = new Container({ label: `vehicle:ommk:${v}` });
  addOmmkMotion(object, v, omkPalette(materials), angle, side, fill);
  lettering(object, v, angle, side);
  return object;
}
function lettering(
  object: Container,
  v: OmmkVariant,
  angle: number,
  side: boolean,
) {
  const spec = ommkSpec(v),
    x = -2.68 - spec.center;
  for (const s of [-1, 1]) {
    const text = new Text({
      text: spec.high ? 'Kattowitz\n33231\nOtmmk[u]' : 'Essen\n349782\nOmmk[u]',
      resolution: 2,
      style: {
        fontFamily: 'Arial',
        fontSize: 32,
        fill: 0xe6e1d1,
        align: 'center',
      },
    });
    text.anchor.set(0.5);
    object.addChild(text);
    if (gpuActive() && !side)
      liveDecal(text, wallSpec(point(x, s * 1.5, 1.83), angle, s, 0.11 / 32));
    else placeSide(text, x, s, angle, side);
  }
}
function placeSide(
  text: Text,
  x: number,
  s: number,
  angle: number,
  side: boolean,
) {
  text.visible = s * Math.cos(angle) > 0;
  const p = transform(point(x, s * 1.5, 1.83), point(), angle);
  const q = side ? g10SideProject(p) : project(p);
  text.position.set(q.x, q.y);
  text.scale.set(0.11 / 32, ((side ? 1 : 0.7) * 0.11) / 32);
}
