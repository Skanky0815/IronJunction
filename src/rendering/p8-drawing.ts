import { P8_TENDER_GAP } from '../shared/p8-geometry';
import { isP8MovingPart } from './p8-moving-parts';
import { attachP8Animation } from './p8-animation';
import { P8 } from './p8-spec';
import { gpuActive } from './gpu/gpu-routing';
import { liveDecal, wallSpec } from './live-decals';
import { t3WheelPlanes } from './t3-wheel-planes';
import { Container, Text, Matrix } from 'pixi.js';
import type { MaterialPalette } from './coal-materials';
import { coachLayer } from './compartment-coach-paint';
import type { P8Variant } from './p8-model';
import { p8DisplayOffset } from './p8-model';
import { placedP8Parts } from './p8-model';
import { point, project, transform } from './modular/assembly';
import { g10SideProject } from './g10-side-view';

export function createP8(
  materials: MaterialPalette,
  angle = 0,
  side = false,
  variant: P8Variant = 'model',
  number = '2424',
) {
  const object = new Container({ label: 'vehicle:p8:modular-draft' }),
    parts = placedP8Parts(angle, variant);
  const gpu = gpuActive() && !side;
  const body = coachLayer(
    gpu ? parts.filter((p) => !isP8MovingPart(p)) : parts,
    { ...materials, locomotivePaint: materials.iron },
    side,
    t3WheelPlanes(parts),
  );
  object.addChild(body);
  attachP8Animation(object, body, parts, materials, angle, side, variant);
  if (variant !== 'chassis' && gpu)
    addLiveLettering(object, angle, variant, number);
  else if (variant !== 'chassis' && Math.abs(Math.cos(angle)) > 0.15)
    object.addChild(lettering(angle, side, variant, number));
  return object;
}
function lettering(
  angle: number,
  side: boolean,
  variant: P8Variant,
  number: string,
) {
  const group = new Container(),
    sign = Math.cos(angle) >= 0 ? 1 : -1;
  for (const [text, x, y, z, size] of plaques(variant)) {
    const p = transform(
        point(x + p8DisplayOffset(variant), sign * y, z),
        point(),
        angle,
      ),
      q = (side ? g10SideProject : project)(p),
      k = size / 32;
    const t = centeredPlaque(text.replaceAll('2424', number));
    t.setFromMatrix(plaqueMatrix(sign, angle, k, side, q));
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
  ['2424', 7.3, 0.851, 2.91, 0.13],
  ['P 8', -1.105 - P8.cabShortening, 1.33, 2.015, 0.09],
  ['K.P.E.V.\n2424', -5.8 - P8_TENDER_GAP, 1.335, 1.93, 0.105],
] as const;
function addLiveLettering(
  object: Container,
  angle: number,
  variant: P8Variant,
  number: string,
) {
  for (const sign of [-1, 1])
    for (const [text, x, y, z, size] of plaques(variant)) {
      const t = plaqueText(text.replaceAll('2424', number));
      t.anchor.set(0.5);
      object.addChild(t);
      liveDecal(
        t,
        wallSpec(
          point(x + p8DisplayOffset(variant), sign * y, z),
          angle,
          sign,
          size / 32,
        ),
      );
    }
}

function plaques(variant: P8Variant) {
  return PLAQUES.filter((p) =>
    variant === 'engine'
      ? p[1] > -2.63
      : variant === 'tender'
        ? p[1] < -2.63
        : true,
  );
}

function centeredPlaque(text: string) {
  const t = plaqueText(text);
  t.anchor.set(0.5);
  return t;
}

function plaqueMatrix(
  sign: number,
  angle: number,
  k: number,
  side: boolean,
  q: { x: number; y: number },
) {
  return new Matrix(
    sign * Math.cos(angle) * k,
    side ? 0 : sign * Math.sin(angle) * k,
    0,
    k * (side ? 1 : 0.55),
    q.x,
    q.y,
  );
}
