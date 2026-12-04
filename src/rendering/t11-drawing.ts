import { isT11MovingPart } from './t11-moving-parts';
import { gpuActive } from './gpu/gpu-routing';
import { liveDecal, wallSpec } from './live-decals';
import { attachT11Animation } from './t11-animation';
import { t3WheelPlanes } from './t3-wheel-planes';
import { Container, Text, Matrix } from 'pixi.js';
import type { MaterialPalette } from './coal-materials';
import { coachLayer } from './compartment-coach-paint';
import { T11 } from './t11-spec';
import { placedT11Parts } from './t11-model';
import { point, project, transform } from './modular/assembly';
import { g10SideProject } from './g10-side-view';

export function createT11(
  materials: MaterialPalette,
  angle = 0,
  side = false,
  chassis = false,
) {
  const object = new Container({ label: 'vehicle:t11:modular-draft' }),
    parts = placedT11Parts(angle, chassis);
  const gpu = gpuActive() && !side;
  const body = coachLayer(
    gpu ? parts.filter((p) => !isT11MovingPart(p)) : parts,
    { ...materials, locomotivePaint: materials.iron },
    side,
    t3WheelPlanes(parts),
  );
  object.addChild(body);
  attachT11Animation(object, body, parts, materials, angle, side, chassis);
  if (!chassis && gpu) addLiveLettering(object, angle);
  else if (!chassis && Math.abs(Math.cos(angle)) > 0.15)
    object.addChild(lettering(angle, side));
  return object;
}
function lettering(angle: number, side: boolean) {
  const group = new Container(),
    sign = Math.cos(angle) >= 0 ? 1 : -1;
  for (const [text, x, y, z, size] of PLAQUES) {
    const p = transform(point(x, sign * y, z), point(), angle),
      q = (side ? g10SideProject : project)(p),
      k = size / 32;
    const t = plaqueText(text);
    t.anchor.set(0.5);
    t.setFromMatrix(
      new Matrix(
        sign * Math.cos(angle) * k,
        side ? 0 : sign * Math.sin(angle) * k,
        0,
        k * (side ? 1 : 0.55),
        q.x,
        q.y,
      ),
    );
    group.addChild(t);
  }
  return group;
}

function plaqueText(text: string) {
  return new Text({
    text,
    resolution: 2,
    style: {
      fontFamily: 'Arial',
      fontSize: 32,
      fill: 0xd9c38b,
      align: 'center',
      fontWeight: 'bold',
    },
  });
}

const PLAQUES = [
  ['7502', 0.3, 1.3, 2.34, 0.12],
  ['K.P.E.V.\nT 11', T11.cabFront - 0.52, 1.3, 2, 0.085],
] as const;
function addLiveLettering(object: Container, angle: number) {
  for (const sign of [-1, 1])
    for (const [text, x, y, z, size] of PLAQUES) {
      const t = plaqueText(text);
      t.anchor.set(0.5);
      object.addChild(t);
      liveDecal(t, wallSpec(point(x, sign * y, z), angle, sign, size / 32));
    }
}
