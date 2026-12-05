import { EXPRESS_NUMBER_PLATE as PLATE } from './express-coach-badges';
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
    for (const [value, x, z, height, color, anchor = 1] of labels(variant)) {
      const text = labelText(value, color);
      text.anchor.set(0.5, anchor);
      object.addChild(text);
      const local = point(
          x,
          side * (anchor === 0.5 ? PLATE.y + 0.015 : 1.59),
          z,
        ),
        k = height / 32;
      if (gpuActive() && !sideView)
        liveDecal(text, wallSpec(local, angle, side, k));
      else placeLabel(text, local, angle, side, k, sideView);
    }
  }
}
function labels(
  v: ExpressVariant,
): [string, number, number, number, number, number?][] {
  const number = { c4u: '02583', bc4u: '02857', ab4u: '04282', b4u: '04056' }[
    v
  ];
  return [
    [number, PLATE.x, PLATE.z, 0.16, 0xe2c77e, 0.5],
    [
      { c4u: '3', bc4u: '2', ab4u: '1', b4u: '2' }[v],
      -5.8,
      1.93,
      0.21,
      0xe1e1d4,
    ],
    [['ab4u', 'b4u'].includes(v) ? '2' : '3', 6.1, 1.93, 0.21, 0xe1e1d4],
    [
      `${v === 'ab4u' ? 'Stettin' : v === 'b4u' ? 'Hannover' : 'Halle'} ${number}`,
      0.65,
      1.18,
      0.08,
      0xd7c18e,
    ],
    [v === 'b4u' ? 'P.St.E.V.' : 'K.P.E.V.', -3.6, 1.62, 0.09, 0xd7c18e],
    [v === 'b4u' ? 'P.St.E.V.' : 'K.P.E.V.', 4.7, 1.62, 0.09, 0xd7c18e],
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
