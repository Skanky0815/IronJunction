import { PW } from './pw-spec';
import type { Container } from 'pixi.js';
import { point, transform } from './modular/assembly';

export type PwMotion = { door: number; loaded: boolean };
type Moving = {
  angle: number;
  doors: Container[];
  cargo: Container;
  empty: Container;
  loaded: Container;
  gpu: boolean;
  door: number;
  hasCargo: boolean;
  lastAngle: number;
};
const motions = new WeakMap<Container, Moving>();
export function registerPwMotion(
  object: Container,
  moving: Omit<Moving, 'door' | 'hasCargo' | 'lastAngle'>,
) {
  motions.set(object, {
    ...moving,
    door: NaN,
    hasCargo: false,
    lastAngle: NaN,
  });
}
export function orientPwMotion(object: Container, angle: number) {
  const moving = motions.get(object);
  if (moving) moving.angle = angle;
}
export function updatePwMotion(object: Container, motion: PwMotion) {
  const m = motions.get(object);
  if (!m) return false;
  const door = Math.max(0, Math.min(1, motion.door));
  if (
    m.door === door &&
    m.hasCargo === motion.loaded &&
    m.lastAngle === m.angle
  )
    return false;
  const p = transform(point(door * PW.doorTravel), point(), m.angle);
  for (const door of m.doors) door.position.set(p.x, p.y);
  m.cargo.visible = motion.loaded;
  m.loaded.visible = motion.loaded;
  m.empty.visible = m.gpu || !motion.loaded;
  m.door = door;
  m.lastAngle = m.angle;
  m.hasCargo = motion.loaded;
  return true;
}
