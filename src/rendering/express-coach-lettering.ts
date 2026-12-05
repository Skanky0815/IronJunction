import { Text, Matrix } from 'pixi.js';
import type { Container } from 'pixi.js';
import { point, project, transform } from './modular/assembly';
import { g10SideProject } from './g10-side-view';
import { gpuActive } from './gpu/gpu-routing';
import { liveDecal, wallSpec } from './live-decals';
import type { ExpressVariant } from './express-coach-spec';
export function expressLettering(
  object: Container,
  variant: ExpressVariant,
  angle: number,
  sideView: boolean,
) {
  for (const side of [-1, 1]) {
    if (!gpuActive() && side !== (Math.cos(angle) >= 0 ? 1 : -1)) continue;
    for (const [value, x, z, height, color] of labels(variant)) {
      const text = labelText(value, color);
      text.anchor.set(0.5, 1);
      object.addChild(text);
      const local = point(x, side * 1.59, z),
        k = height / 32;
      if (gpuActive() && !sideView)
        liveDecal(text, wallSpec(local, angle, side, k));
      else placeLabel(text, local, angle, side, k, sideView);
    }
  }
}
function labels(v: ExpressVariant): [string, number, number, number, number][] {
  const number = v === 'c4u' ? '02583' : '02857';
  return [
    [number, 0.65, 3.34, 0.18, 0xe2c77e],
    [v === 'c4u' ? '3' : '2', -5.8, 1.93, 0.21, 0xe1e1d4],
    ['3', 6.1, 1.93, 0.21, 0xe1e1d4],
    [`Halle ${number}`, 0.65, 1.18, 0.08, 0xd7c18e],
    ['K.P.E.V.', -3.6, 1.62, 0.09, 0xd7c18e],
    ['K.P.E.V.', 4.7, 1.62, 0.09, 0xd7c18e],
  ];
}

function labelText(value: string, color: number) {
  return new Text({
    text: value,
    resolution: 2,
    style: {
      fontFamily: 'Arial',
      fontSize: 32,
      fill: color,
      fontWeight: 'bold',
      align: 'center',
    },
  });
}
function placeLabel(
  text: Text,
  local: ReturnType<typeof point>,
  angle: number,
  side: number,
  k: number,
  sideView: boolean,
) {
  const p = (sideView ? g10SideProject : project)(
    transform(local, point(), angle),
  );
  text.setFromMatrix(
    new Matrix(
      side * Math.cos(angle) * k,
      side * Math.sin(angle) * k,
      0,
      k * (sideView ? 1 : 0.55),
      p.x,
      p.y,
    ),
  );
}
