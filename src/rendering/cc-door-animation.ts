import { Container, Graphics } from 'pixi.js';
import type { Text } from 'pixi.js';
import type { MaterialPalette } from './coal-materials';
import type { CoachMotion } from './compartment-coach-motion';
import type { CcVariant } from './cc-spec';
import { ccCells } from './cc-spec';
import { ccDoorDrives, ccDoorPart } from './cc-motion';
import { placedCcParts } from './cc-model';
import { paintCoachLayer } from './compartment-coach-paint';
import { coachText } from './compartment-coach-lettering';
import { gpuActive } from './gpu/gpu-routing';
import { updateGpuCoachDoorLabels } from './compartment-coach-gpu-door-labels';
import { Matrix } from 'pixi.js';
import { project, transform } from './modular/assembly';
import type { PlacedPart } from './modular/assembly';
import { g10SideProject } from './g10-side-view';
export function ccDoorAnimation(
  variant: CcVariant,
  palette: MaterialPalette,
  angle: number,
  side: boolean,
) {
  const far = new Graphics(),
    near = new Graphics(),
    labels = doorLabels(variant);
  let last = '';
  const update = (motion: CoachMotion) => {
    const key = `${Math.round(motion.door * 1000)}:${motion.doorSide}`;
    if (last === key) return false;
    last = key;
    paintDoorState(
      { variant, palette, angle, side, far, near, labels },
      motion,
    );
    return true;
  };
  return { far, near, labels, update };
}
function doorLabels(variant: CcVariant) {
  const layer = new Container();
  for (const side of [-1, 1])
    for (const c of ccCells(variant).filter((c) => !c.abort)) {
      const text = coachText(c.class);
      text.label = `cc:door:${side}:${c.index}`;
      text.anchor.set(0.5, 1);
      layer.addChild(text);
    }
  return layer;
}
function updateLabels(
  layer: Container,
  parts: PlacedPart[],
  sideView: boolean,
  nearSide: number,
) {
  for (const child of layer.children) {
    const text = child as Text,
      door = parts.find((p) => p.id === text.label)!;
    const side = Number(door.id.split(':')[2]),
      k = 0.16 / 32;
    const p = transform(door.anchors!.class, door.position, door.angle);
    const q = (sideView ? g10SideProject : project)(p);
    text.visible = side === nearSide && side * Math.cos(door.angle) > 0.12;
    text.setFromMatrix(
      new Matrix(
        side * Math.cos(door.angle) * k,
        side * Math.sin(door.angle) * k,
        0,
        k * (sideView ? 1 : 0.55),
        q.x,
        q.y,
      ),
    );
  }
}

type DoorState = {
  variant: CcVariant;
  palette: MaterialPalette;
  angle: number;
  side: boolean;
  far: Graphics;
  near: Graphics;
  labels: Container;
};
function paintDoorState(
  { variant, palette, angle, side, far, near, labels }: DoorState,
  motion: CoachMotion,
) {
  const parts = placedCcParts(
    variant,
    angle,
    ccDoorDrives(variant, motion),
  ).filter(ccDoorPart);
  const front = Math.cos(angle) >= 0 ? 1 : -1;
  far.clear();
  near.clear();
  paintCoachLayer(
    far,
    parts.filter((p) => Number(p.id.split(':')[2]) !== front),
    palette,
    side,
  );
  paintCoachLayer(
    near,
    parts.filter((p) => Number(p.id.split(':')[2]) === front),
    palette,
    side,
  );
  if (gpuActive() && !side) updateGpuCoachDoorLabels(labels, parts);
  else updateLabels(labels, parts, side, front);
}
