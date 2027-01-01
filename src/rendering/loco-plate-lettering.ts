import { layoutText } from './lettering/glyph-layout';
import { ink, marks } from './lettering/ownership/marks';
import type { Container } from './scene';
import { gpuActive } from './gpu/gpu-routing';
import { shiftedSpec, spriteQuad } from './lettering/letter-quads';
import type { Box } from './lettering/letter-quads';
import {
  createLettering,
  flatMatrix,
  flatText,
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
  plaqueText,
  plateSign,
  plateText,
} from './loco-plates';
import type { PlateKind } from './loco-plates';
import { point } from './modular/assembly';

type Inscription = {
  text: string;
  height: number;
  serial?: boolean;
  facingFront?: boolean;
  paint?: number;
};
export type Plaque = [
  PlateKind,
  number,
  number,
  number,
  ('rear' | Inscription | number)?,
];
const RIM = 2;
const centred = (half: number, tall = half): Box => ({
  left: -half,
  right: half,
  top: -tall,
  bottom: tall,
});

function plaquePanel(lettering: Lettering, length: number, spec: DecalSpec) {
  const box = centred((length * 19 + 22) / 2 + RIM, 23.5 + RIM),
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
}
function plaque(lettering: Lettering, text: string, spec: DecalSpec) {
  plaquePanel(lettering, text.length, spec);
  serialText(lettering, text, spec);
}
function serialText(lettering: Lettering, text: string, spec: DecalSpec) {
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

function emblem(lettering: Lettering, spec: DecalSpec, imperial: boolean) {
  for (const layer of marks[imperial ? 'elsassLoco' : 'preussenLoco'].layers)
    lettering.quads.push(spriteQuad(layer, spec, centred(55), ink(layer)));
}

export function addPlate(
  lettering: Lettering,
  kind: PlateKind,
  number: string,
  spec: DecalSpec,
) {
  const { cls } = locoIdentity(number);
  if (kind === 'emblem' || kind === 'imperial')
    emblem(lettering, spec, kind === 'imperial');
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

function paintedText(
  lettering: Lettering,
  prefix: string,
  serial: string,
  fill: number,
  spec: DecalSpec,
) {
  const anchor: [number, number] = [0.5, 0.5];
  lettering.add(
    { text: prefix, fill, anchor },
    shiftedSpec(spec, -layoutText(serial).width * 16, 0),
  );
  if (serial)
    lettering.add(
      { text: serial, fill, anchor, slots: serial.length },
      shiftedSpec(spec, layoutText(prefix).width * 16, 0),
    );
}
function flatInscription(
  object: Container,
  label: Inscription,
  text: string,
  spec: DecalSpec,
  side: boolean,
) {
  if (Math.cos(spec.along) <= 0.15) return;
  const sign =
    label.paint === undefined
      ? plaqueText(text)
      : flatText({ text, fill: label.paint, anchor: [0.5, 0.5] });
  sign.setFromMatrix(flatMatrix(spec, side));
  object.addChild(sign);
}
function inscription(
  object: Container,
  lettering: Lettering | null,
  label: Inscription,
  number: string,
  spec: DecalSpec,
  side: boolean,
) {
  const serial = label.serial ? locoIdentity(number).serial : '';
  const text = label.text + serial;
  if (!lettering) return flatInscription(object, label, text, spec, side);
  if (label.paint !== undefined)
    return paintedText(lettering, label.text, serial, label.paint, spec);
  if (!label.text) return plaque(lettering, serial, spec);
  plaquePanel(lettering, text.length, spec);
  lettering.add(
    { text: label.text, fill: PLATE_COLOR, anchor: [0.5, 0.5] },
    shiftedSpec(spec, -serial.length * 9.5, 0),
  );
  if (serial)
    serialText(
      lettering,
      serial,
      shiftedSpec(spec, label.text.length * 9.5, 0),
    );
}

export function addLocoPlates(
  object: Container,
  plaques: Plaque[],
  number: string,
  view: { angle: number; side: boolean; offset?: number },
) {
  const lettering = gpuActive() && !view.side ? createLettering() : null;
  for (const sign of [-1, 1])
    for (const [kind, x, y, z, end] of plaques) {
      const label = typeof end === 'object' ? end : undefined;
      if ((end === 'rear' || label?.facingFront) && sign < 0) continue;
      const height =
        typeof end === 'number' ? end : (label?.height ?? PLATE_SIZE[kind]);
      const local = point(x + (view.offset ?? 0), sign * y, z),
        spec = wallSpec(local, view.angle, sign, height / 32);
      if (label?.facingFront) spec.along -= Math.PI / 2;
      if (end === 'rear') spec.along += Math.PI / 2;
      if (label) inscription(object, lettering, label, number, spec, view.side);
      else if (lettering) addPlate(lettering, kind, number, spec);
      else if (Math.cos(spec.along) > 0.15) {
        const sign = plateSign(kind, number);
        sign.setFromMatrix(flatMatrix(spec, view.side));
        object.addChild(sign);
      }
    }
  lettering?.mount(object);
}
