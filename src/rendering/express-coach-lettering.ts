import { expressModelX } from './express-coach-layout';
import { EXPRESS_IDENTITIES } from './express-coach-spec';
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
          expressModelX(variant, x),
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
type Legend = [string, number, number, number, number, number?];
function labels(v: ExpressVariant): Legend[] {
  const spec = EXPRESS_IDENTITIES[v];
  return [
    [spec.number, PLATE.x, PLATE.z, 0.16, 0xe2c77e, 0.5],
    [spec.leftClass, -5.8, 1.93, 0.21, 0xe1e1d4],
    [spec.rightClass, 6.1, 1.93, 0.21, 0xe1e1d4],
    [`${spec.city} ${spec.number}`, 0.65, 1.18, 0.08, 0xd7c18e],
    ...(v === 'b4u'
      ? [
          ['P.St.E.V.', -3.6, 1.62, 0.09, 0xd7c18e] as Legend,
          ['P.St.E.V.', 4.7, 1.62, 0.09, 0xd7c18e] as Legend,
        ]
      : []),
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
