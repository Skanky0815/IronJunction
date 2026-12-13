import { ink, marks } from './lettering/ownership/marks';
import type { Container } from './scene';
import { gpuActive } from './gpu/gpu-routing';
import { shiftedSpec, spriteQuad } from './lettering/letter-quads';
import type { Box } from './lettering/letter-quads';
import {
  createLettering,
  flatMatrix,
  setLetteringNumber,
  wallSpec,
} from './lettering/lettering';
import type { DecalSpec, Lettering } from './lettering/lettering';
import {
  CLASS_PLATE,
  classLayout,
  locoIdentity,
  PLATE_COLOR,
  PLATE_GROUND,
  PLATE_RIM,
  PLATE_SIZE,
  plateSign,
  plateText,
} from './loco-plates';
import type { PlateKind } from './loco-plates';
import { point } from './modular/assembly';

export type Plaque = [PlateKind, number, number, number];
const RIM = 2;
const centred = (half: number, tall = half): Box => ({
  left: -half,
  right: half,
  top: -tall,
  bottom: tall,
});

function plaque(lettering: Lettering, text: string, spec: DecalSpec) {
  const box = centred((text.length * 19 + 22) / 2 + RIM, 23.5 + RIM),
    cap = box.bottom,
    slices = [
      [box.left, box.left + cap, 0, 0.5],
      [box.left + cap, box.right - cap, 0.5, 0.5],
      [box.right - cap, box.right, 0.5, 1],
    ];
  for (const [sprite, color] of [
    ['plaqueGround', PLATE_GROUND],
    ['plaqueRim', PLATE_RIM],
  ] as const)
    for (const [left, right, from, to] of slices)
      lettering.quads.push(
        spriteQuad(sprite, spec, { ...box, left, right }, color, [from, to]),
      );
  lettering.add(
    { text, fill: PLATE_COLOR, anchor: [0.5, 0.5], slots: text.length },
    spec,
  );
}

function classPlate(lettering: Lettering, cls: string, spec: DecalSpec) {
  const { letters, figures, width, letterX, figureX } = classLayout(cls),
    box = centred(width / 2 + RIM, CLASS_PLATE / 2 + RIM);
  lettering.quads.push(
    spriteQuad('squareGround', spec, box, PLATE_GROUND),
    spriteQuad('squareRim', spec, box, PLATE_RIM),
  );
  lettering.add(
    {
      text: letters,
      size: 52,
      fill: PLATE_COLOR,
      anchor: [figures ? 1 : 0.5, 0.5],
    },
    shiftedSpec(spec, letterX, -2),
  );
  if (figures)
    lettering.add(
      { text: figures, size: 26, fill: PLATE_COLOR, anchor: [0, 0.5] },
      shiftedSpec(spec, figureX, 10),
    );
}

function emblem(lettering: Lettering, spec: DecalSpec) {
  for (const layer of marks.preussenLoco.layers)
    lettering.quads.push(spriteQuad(layer, spec, centred(55), ink(layer)));
}

export function addPlate(
  lettering: Lettering,
  kind: PlateKind,
  number: string,
  spec: DecalSpec,
) {
  const { cls } = locoIdentity(number);
  if (kind === 'emblem') emblem(lettering, spec);
  else if (kind === 'cab' && cls) classPlate(lettering, cls, spec);
  else plaque(lettering, plateText(kind, number), spec);
}

export function plateKey(number: string) {
  const { cls, serial } = locoIdentity(number);
  return gpuActive() ? `${cls}/${serial.length}` : number;
}

export function seatLoco(
  object: Container,
  pose: { x: number; y: number },
  number: string,
) {
  object.position.set(pose.x, pose.y);
  setLetteringNumber(object, locoIdentity(number).serial);
}

export function addLocoPlates(
  object: Container,
  plaques: Plaque[],
  number: string,
  view: { angle: number; side: boolean; offset?: number },
) {
  const lettering = gpuActive() && !view.side ? createLettering() : null;
  for (const sign of [-1, 1])
    for (const [kind, x, y, z] of plaques) {
      const local = point(x + (view.offset ?? 0), sign * y, z),
        spec = wallSpec(local, view.angle, sign, PLATE_SIZE[kind] / 32);
      if (lettering) addPlate(lettering, kind, number, spec);
      else if (Math.cos(spec.along) > 0.15) {
        const sign = plateSign(kind, number);
        sign.setFromMatrix(flatMatrix(spec, view.side));
        object.addChild(sign);
      }
    }
  lettering?.mount(object);
}
