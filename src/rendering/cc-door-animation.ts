import { saxonCc } from './cc-spec';
import { Container } from './scene';
import { ModelLayer } from './model-layer';
import type { MaterialPalette } from './coal-materials';
import type { CoachMotion } from './compartment-coach-motion';
import type { CcVariant } from './cc-spec';
import { coachPlates } from './coach-plates';
import { ccCells } from './cc-spec';
import { ccDoorDrives, ccDoorPart } from './cc-motion';
import { placedCcParts } from './cc-model';
import { paintCoachLayer } from './compartment-coach-paint';
import {
  doorLabelLayer,
  updateDoorLabels,
} from './compartment-coach-door-labels';
import type { DoorLabel } from './compartment-coach-door-labels';
export function ccDoorAnimation(
  variant: CcVariant,
  palette: MaterialPalette,
  angle: number,
  side: boolean,
) {
  const far = new ModelLayer(),
    near = new ModelLayer(),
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
  const plates = coachPlates.cc(variant);
  return doorLabelLayer(
    [-1, 1].flatMap((side) =>
      ccCells(variant)
        .filter((c) => !c.abort)
        .map((c): DoorLabel => [
          `cc:door:${side}:${c.index}`,
          c.class,
          plates.find((p) => p.index === c.index),
          saxonCc(variant),
        ]),
    ),
  );
}

type DoorState = {
  variant: CcVariant;
  palette: MaterialPalette;
  angle: number;
  side: boolean;
  far: ModelLayer;
  near: ModelLayer;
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
  updateDoorLabels(labels, parts, side, front);
}
