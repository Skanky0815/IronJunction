import { attachT3Smoke } from './t3-smoke-animation';
import { attachT3Drive } from './t3-drive-animation';
import { T3 } from './t3-spec';
import { attachT3Hatches } from './t3-hatch-animation';
import { t3WheelPlanes } from './t3-wheel-planes';
import { Container, Text, Matrix } from 'pixi.js';
import type { MaterialPalette } from './coal-materials';
import { coachLayer } from './compartment-coach-paint';
import { placedT3Parts } from './t3-model';
import { point, project, transform } from './modular/assembly';
import { g10SideProject } from './g10-side-view';

export function createT3(
  materials: MaterialPalette,
  angle = 0,
  side = false,
  chassis = false,
) {
  const object = new Container(),
    parts = placedT3Parts(angle, chassis).filter(
      (p) => !p.id.startsWith('t3:hatch:'),
    );
  const body = coachLayer(
    parts,
    { ...materials, locomotivePaint: materials.iron },
    side,
    t3WheelPlanes(parts),
  );
  object.addChild(body);
  attachT3Drive(object, body, parts, materials, angle, side);
  if (!chassis) attachT3Hatches(object, materials, angle, side);
  if (!chassis && Math.abs(Math.cos(angle)) > 0.15)
    object.addChild(lettering(angle, side));
  if (!chassis) attachT3Smoke(object, angle, side);
  object.label = 'vehicle:t3:modular-draft';
  return object;
}
function lettering(angle: number, side: boolean) {
  const group = new Container(),
    sign = Math.cos(angle) >= 0 ? 1 : -1;
  for (const [text, x, y, z, size] of [
    ['6101', 2.42, 0.69, 2.25, 0.13],
    ['K.P.E.V.\nT 3', -0.98, 1.24, 1.93, 0.105],
  ] as const) {
    const p = transform(point(x + T3.center, sign * y, z), point(), angle),
      q = (side ? g10SideProject : project)(p);
    const t = plaqueText(text);
    const k = size / 32;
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
