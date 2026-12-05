import type { PwMotion } from './pw-motion';

const smooth = (value: number) => {
  const t = Math.max(0, Math.min(1, value));
  return t * t * (3 - 2 * t);
};
export function pwDemoMotion(seconds: number): PwMotion {
  const time = Math.max(0, Math.min(6, seconds));
  return {
    door: time < 3 ? smooth(time / 3) : 1 - smooth((time - 3) / 3),
    loaded: true,
  };
}
