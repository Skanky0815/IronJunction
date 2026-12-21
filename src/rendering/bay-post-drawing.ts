import { Container } from './scene';
import { mountLocal, updateLocal } from './bay-local-motion';
import { coachPalette } from './compartment-coach-drawing';
import { placedPost, postLabels } from './bay-post';
import type { MaterialPalette } from './coal-materials';
import type { CoachMotion } from './compartment-coach-motion';
import { CLOSED_CARGO_DOORS, type CargoDoors } from '../simulation/cargo-doors';
export function createPost(
  materials: MaterialPalette,
  angle: number,
  flat: boolean,
  inside: boolean,
  number?: string,
) {
  const car = new Container({ label: 'local:pwpostl' });
  const parts = placedPost(angle, inside, true).filter(
    (p) => number === undefined || !p.id.startsWith('local:hook:'),
  );
  mountLocal(car, parts, coachPalette(materials), flat);
  for (const s of [-1, 1]) {
    const label = new Container({ label: 'post-label:' + s });
    postLabels(label, angle, flat, s, number);
    car.addChild(label);
  }
  return car;
}
export function updatePost(
  car: Container,
  motion: CoachMotion,
  loaded: boolean,
  cargo: CargoDoors = CLOSED_CARGO_DOORS,
) {
  for (const s of [-1, 1])
    car.getChildByLabel('post-label:' + s)!.visible =
      cargo.doorSide !== s || cargo.door < 0.51;
  return updateLocal(car, {
    ...motion,
    loaded,
    cargo,
    serviceDoor: Math.max(cargo.door, motion.door),
  });
}
