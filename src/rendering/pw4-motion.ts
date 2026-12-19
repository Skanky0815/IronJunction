import type { Container } from './scene';
import { point, transform } from './modular/assembly';
import { PW4 } from './pw4-spec';
export type Pw4Motion = {
  door: number;
  side: number;
  loaded: boolean;
  wheelAngle?: number;
};
type Moving = {
  hinged?: (open: number, side: number) => void;
  doors: { object: Container; side: number }[];
  cargo: Container;
  angle: number;
  wheels: (phase: number) => boolean;
  last: string;
};
const motions = new WeakMap<Container, Moving>();
export function registerPw4Motion(
  root: Container,
  moving: Omit<Moving, 'last'>,
) {
  motions.set(root, { ...moving, last: '' });
}
export function updatePw4Motion(root: Container, motion: Pw4Motion) {
  const moving = motions.get(root);
  if (!moving) return false;
  const open = Math.max(0, Math.min(1, motion.door));
  const key = `${open}:${motion.side}:${motion.loaded}`;
  const wheelsChanged = moving.wheels(motion.wheelAngle ?? 0);
  if (key === moving.last) return wheelsChanged;
  moving.last = key;
  moving.hinged?.(open, motion.side);
  for (const d of moving.doors) {
    const shift =
      motion.side === 0 || motion.side === d.side ? open * PW4.doorTravel : 0;
    const p = transform(point(shift), point(), moving.angle);
    d.object.position.set(p.x, p.y);
  }
  moving.cargo.visible = motion.loaded;
  return true;
}
