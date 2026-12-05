import { Container, Graphics } from 'pixi.js';
import type { Vehicle } from '../shared/types';
import type { MaterialPalette } from './coal-materials';
import type { DisplayPool } from './display-pool';
import type { ArtworkPose } from './vehicle-art-layout';
import { gpuActive } from './gpu/gpu-routing';
import { turnObject } from './gpu/gpu-turn';
import { createPw } from './pw-drawing';
import { updatePwMotion, orientPwMotion } from './pw-motion';
import { pwBounds, pwVehicleMark } from './pw-vehicle';
import { VEHICLE_SELECTION_COLOR } from './vehicle-selection';

export function createWorldPw(materials: MaterialPalette) {
  return {
    place: (
      pool: DisplayPool<Container>,
      v: Vehicle,
      selected: boolean,
      pose: ArtworkPose,
    ) => placePw(materials, pool, v, selected, pose),
    update: () => false,
  };
}
function placePw(
  materials: MaterialPalette,
  pool: DisplayPool<Container>,
  v: Vehicle,
  selected: boolean,
  pose: ArtworkPose,
) {
  const gpu = gpuActive(),
    angle = gpu ? 0 : pose.angle;
  const object = pool.take(v.id, 'pw:' + v.model + ':' + angle, () =>
    build(materials, angle, pwVehicleMark(v)),
  );
  object.position.set(pose.x, pose.y);
  if (gpu)
    turnObject(object, pose.angle, { label: 'pw-selection', draw: selection });
  orientPwMotion(object, pose.angle);
  object.getChildByLabel('pw-selection')!.visible = selected;
  updatePwMotion(object, { door: 0, loaded: v.load > 0 });
}
function build(materials: MaterialPalette, angle: number, mark: string) {
  const object = createPw(materials, angle, false, 0, false, mark);
  object.addChild(selection(angle));
  return object;
}
function selection(angle: number) {
  const b = pwBounds(angle);
  return new Graphics({ label: 'pw-selection' })
    .roundRect(
      b.left - 0.1,
      b.top - 0.1,
      b.right - b.left + 0.2,
      b.bottom - b.top + 0.2,
      0.12,
    )
    .stroke({ color: VEHICLE_SELECTION_COLOR, width: 0.3 });
}
