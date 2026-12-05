import { isG81MovingPart } from './g81-moving-parts';
import { attachG81Animation } from './g81-animation';
import { gpuActive } from './gpu/gpu-routing';
import { liveDecal, wallSpec } from './live-decals';
import { t3WheelPlanes } from './t3-wheel-planes';
import { Container, Text, Matrix } from 'pixi.js';
import type { MaterialPalette } from './coal-materials';
import { coachLayer } from './compartment-coach-paint';
import type { G81Variant } from './g81-model';
import { g81DisplayOffset } from './g81-model';
import { placedG81Parts } from './g81-model';
import { point, project, transform } from './modular/assembly';
import { g10SideProject } from './g10-side-view';

export function createG81(
  materials: MaterialPalette,
  angle = 0,
  side = false,
  variant: G81Variant = 'model',
  number = '5174',
) {
  const object = new Container({ label: 'vehicle:g81:modular-draft' }),
    parts = placedG81Parts(angle, variant);
  const gpu = gpuActive() && !side;
  const body = coachLayer(
    gpu ? parts.filter((p) => !isG81MovingPart(p)) : parts,
    { ...materials, locomotivePaint: materials.iron },
    side,
    t3WheelPlanes(parts),
  );
  object.addChild(body);
  attachG81Animation(object, body, parts, materials, angle, side, variant);
  if (variant !== 'chassis' && gpu)
    addLiveLettering(object, angle, variant, number);
  else if (variant !== 'chassis' && Math.abs(Math.cos(angle)) > 0.15)
    object.addChild(lettering(angle, side, variant, number));
  return object;
}
function lettering(
  angle: number,
  side: boolean,
  variant: G81Variant,
  number: string,
) {
  const group = new Container(),
    sign = Math.cos(angle) >= 0 ? 1 : -1;
  for (const [text, x, y, z, size] of plaques(variant)) {
    const p = transform(
        point(x + g81DisplayOffset(variant), sign * y, z),
        point(),
        angle,
      ),
      q = (side ? g10SideProject : project)(p),
      k = size / 32;
    const t = centeredPlaque(text.replaceAll('5174', number));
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
  ['5174', 7.32, 0.86, 2.67, 0.13],
  ['K.P.E.V.\nG 8.1', -1.15, 1.315, 2.0, 0.1],
  ['K.P.E.V.\n5174', -5.8, 1.35, 1.7, 0.11],
] as const;
function addLiveLettering(
  object: Container,
  angle: number,
  variant: G81Variant,
  number: string,
) {
  for (const sign of [-1, 1])
    for (const [text, x, y, z, size] of plaques(variant)) {
      const t = plaqueText(text.replaceAll('5174', number));
      t.anchor.set(0.5);
      object.addChild(t);
      liveDecal(
        t,
        wallSpec(
          point(x + g81DisplayOffset(variant), sign * y, z),
          angle,
          sign,
          size / 32,
        ),
      );
    }
}

function plaques(variant: G81Variant) {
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
