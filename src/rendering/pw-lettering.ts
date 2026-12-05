import { PW } from './pw-spec';
import { Text, Matrix } from 'pixi.js';
import type { Container } from 'pixi.js';
import { gpuActive } from './gpu/gpu-routing';
import { liveDecal, wallSpec } from './live-decals';
import { point, transform, project } from './modular/assembly';
import { g10SideProject } from './g10-side-view';
import { wagonDepthY } from './wagon-depth-layout';

export function addPwLettering(
  object: Container,
  angle: number,
  sideView: boolean,
  face: number,
) {
  const side = face;
  if (!gpuActive() && side !== (Math.cos(angle) >= 0 ? 1 : -1)) return;
  const text = pwText();
  text.anchor.set(0.5, 1);
  object.addChild(text);
  const local = point(0.1, wagonDepthY(side * 1.52, PW.artDepth), 1.95),
    k = 0.11 / 32;
  if (gpuActive() && !sideView)
    liveDecal(text, wallSpec(local, angle, side, k));
  else {
    const p = transform(local, point(), angle),
      q = (sideView ? g10SideProject : project)(p);
    text.setFromMatrix(
      new Matrix(
        side * Math.cos(angle) * k,
        side * Math.sin(angle) * k,
        0,
        k * (sideView ? 1 : 0.55),
        q.x,
        q.y,
      ),
    );
  }
}

function pwText() {
  return new Text({
    text: 'K.P.E.V.\nHalle 4095\nPw',
    resolution: 2,
    style: {
      fontFamily: 'Arial',
      fontSize: 32,
      fill: 0xd9cfaf,
      align: 'center',
      fontWeight: 'bold',
    },
  });
}
