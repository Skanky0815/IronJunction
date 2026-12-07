import { isT11MovingPart } from './t11-moving-parts';
import { gpuActive } from './gpu/gpu-routing';
import { liveDecal, wallSpec } from './live-decals';
import { attachT11Animation } from './t11-animation';
import { t3WheelPlanes } from './t3-wheel-planes';
import { Container, Matrix } from 'pixi.js';
import { PLATE_SIZE, plaqueText, plateText } from './loco-plates';
import type { PlateKind } from './loco-plates';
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
  number = 'T 11 · 7510',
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
  if (!chassis && gpu) addLiveLettering(object, angle, number);
  else if (!chassis && Math.abs(Math.cos(angle)) > 0.15)
    object.addChild(lettering(angle, side, number));
  return object;
}
function lettering(angle: number, side: boolean, number: string) {
  const group = new Container(),
    sign = Math.cos(angle) >= 0 ? 1 : -1;
  for (const [kind, x, y, z] of PLAQUES) {
    const p = transform(point(x, sign * y, z), point(), angle),
      q = (side ? g10SideProject : project)(p),
      k = PLATE_SIZE[kind] / 32;
    const t = plaqueText(plateText(kind, number));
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

const PLAQUES: [PlateKind, number, number, number][] = [
  ['front', 0.3, 1.3, 2.34],
  ['cab', T11.cabFront - 0.52, 1.3, 2],
];
function addLiveLettering(object: Container, angle: number, number: string) {
  for (const sign of [-1, 1])
    for (const [kind, x, y, z] of PLAQUES) {
      const t = plaqueText(plateText(kind, number)),
        size = PLATE_SIZE[kind];
      t.anchor.set(0.5);
      object.addChild(t);
      liveDecal(t, wallSpec(point(x, sign * y, z), angle, sign, size / 32));
    }
}
