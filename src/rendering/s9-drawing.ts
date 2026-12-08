import { Container, Matrix } from 'pixi.js';
import type { MaterialPalette } from './coal-materials';
import { coachLayer } from './compartment-coach-paint';
import { g10SideProject } from './g10-side-view';
import { gpuActive } from './gpu/gpu-routing';
import { liveDecal, wallSpec } from './live-decals';
import { PLATE_SIZE, plateSign, type PlateKind } from './loco-plates';
import { point, project, transform } from './modular/assembly';
import { attachS9Animation, isS9MovingPart } from './s9-animation';
import { placedS9Parts, s9DisplayOffset, type S9Variant } from './s9-model';
import { S9 } from './s9-spec';
import { t3WheelPlanes } from './t3-wheel-planes';

export const S9_NUMBER = 'S 9 · 908';
export const S9_PLAQUES: [PlateKind, number, number, number][] = [
  ['front', 8.55, 0.74, 3.1],
  ['emblem', -1.1, 1.405, 2.25],
  ['cab', -1.1, 1.405, 1.85],
  ['emblem', -6.2, 1.435, 2.2],
];

export function createS9(
  materials: MaterialPalette,
  angle = 0,
  side = false,
  variant: S9Variant = 'model',
  number = S9_NUMBER,
) {
  const object = new Container({ label: 'vehicle:s9:modular-draft' }),
    parts = placedS9Parts(angle, variant),
    gpu = gpuActive() && !side;
  const body = coachLayer(
    gpu ? parts.filter((p) => !isS9MovingPart(p)) : parts,
    { ...materials, locomotivePaint: materials.iron },
    side,
    t3WheelPlanes(parts),
  );
  object.addChild(body);
  attachS9Animation(object, body, parts, materials, { angle, side, variant });
  if (variant === 'chassis') return object;
  if (gpu) addLiveLettering(object, angle, variant, number);
  else if (Math.abs(Math.cos(angle)) > 0.15)
    object.addChild(lettering(angle, side, variant, number));
  return object;
}

function plaques(variant: S9Variant) {
  return S9_PLAQUES.filter(([, x]) =>
    variant === 'engine'
      ? x > S9.joint
      : variant === 'tender'
        ? x < S9.joint
        : true,
  );
}

function addLiveLettering(
  object: Container,
  angle: number,
  variant: S9Variant,
  number: string,
) {
  for (const sign of [-1, 1])
    for (const [kind, x, y, z] of plaques(variant)) {
      const t = plateSign(kind, number);
      object.addChild(t);
      liveDecal(
        t,
        wallSpec(
          point(x + s9DisplayOffset(variant), sign * y, z),
          angle,
          sign,
          PLATE_SIZE[kind] / 32,
        ),
      );
    }
}

function lettering(
  angle: number,
  side: boolean,
  variant: S9Variant,
  number: string,
) {
  const group = new Container(),
    sign = Math.cos(angle) >= 0 ? 1 : -1;
  for (const [kind, x, y, z] of plaques(variant)) {
    const p = transform(
      point(x + s9DisplayOffset(variant), sign * y, z),
      point(),
      angle,
    );
    const t = plateSign(kind, number);
    t.setFromMatrix(plaqueMatrix(sign, angle, PLATE_SIZE[kind] / 32, side, p));
    group.addChild(t);
  }
  return group;
}

function plaqueMatrix(
  sign: number,
  angle: number,
  k: number,
  side: boolean,
  p: ReturnType<typeof point>,
) {
  const q = (side ? g10SideProject : project)(p);
  return new Matrix(
    sign * Math.cos(angle) * k,
    side ? 0 : sign * Math.sin(angle) * k,
    0,
    k * (side ? 1 : 0.55),
    q.x,
    q.y,
  );
}
