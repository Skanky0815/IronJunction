import { expect, it } from 'vitest';
import type { Container } from '../../src/rendering/scene';
import {
  orientPwMotion,
  registerPwMotion,
  updatePwMotion,
} from '../../src/rendering/pw-motion';

it.each([
  [0, 1.85, 0],
  [Math.PI, -1.85, 0],
  [Math.PI / 2, 0, 1.85],
])('dreht den bereits geöffneten Türweg mit dem Wagen um %s', (angle, x, y) => {
  const object = node(),
    doors = [node(), node()];
  registerPwMotion(object, {
    angle: 0,
    doors,
    cargo: node(),
    empty: node(),
    loaded: node(),
    gpu: true,
  });
  updatePwMotion(object, { door: 1, loaded: true });
  orientPwMotion(object, angle);
  updatePwMotion(object, { door: 1, loaded: true });
  for (const door of doors) {
    expect(door.position.x).toBeCloseTo(x);
    expect(door.position.y).toBeCloseTo(y);
  }
  expect(updatePwMotion(object, { door: 1, loaded: true })).toBe(false);
});
function node() {
  return {
    visible: true,
    position: {
      x: 0,
      y: 0,
      set(x: number, y: number) {
        this.x = x;
        this.y = y;
      },
    },
  } as unknown as Container;
}
