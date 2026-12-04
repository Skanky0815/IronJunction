import type { Container } from 'pixi.js';
import { point, transform } from './modular/assembly';

export type Pw3Motion = { door: number; loaded: boolean };
type Moving = {
  angle: number;
  doors: Container[];
  loaded: Container;
  empty: Container;
};
const motions = new WeakMap<Container, Moving>();
export function registerPw3Motion(object: Container, moving: Moving) {
  motions.set(object, moving);
}
export function updatePw3Motion(object: Container, motion: Pw3Motion) {
  const moving = motions.get(object);
  if (!moving) return;
  const p = transform(
    point(Math.max(0, Math.min(1, motion.door)) * -1.87),
    point(),
    moving.angle,
  );
  for (const door of moving.doors) door.position.set(p.x, p.y);
  moving.loaded.visible = motion.loaded;
  moving.empty.visible = !motion.loaded;
}
