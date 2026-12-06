import type { Container } from 'pixi.js';
import { point, transform } from './modular/assembly';
import type { Pw3Wheels } from './pw3-wheels';
import { paintPw3Wheels } from './pw3-wheels';

export type Pw3Motion = {
  door: number;
  loaded: boolean;
  side?: 1 | -1;
  wheelAngle?: number;
};
type Moving = {
  angle: number;
  doors: Container[];
  side: 1 | -1;
  loaded: Container;
  empty: Container;
  wheels: Pw3Wheels;
  wheelAngle: number;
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
  const side = motion.side ?? moving.side,
    open = moving.doors[side === -1 ? 0 : 1] ?? moving.doors[0];
  for (const door of moving.doors)
    if (door === open) door.position.set(p.x, p.y);
    else door.position.set(0, 0);
  moving.loaded.visible = motion.loaded;
  moving.empty.visible = !motion.loaded;
  const wheelAngle = motion.wheelAngle ?? moving.wheelAngle;
  if (wheelAngle !== moving.wheelAngle) {
    moving.wheelAngle = wheelAngle;
    paintPw3Wheels(moving.wheels, wheelAngle);
  }
}
