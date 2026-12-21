import { beforeEach, expect, it, vi } from 'vitest';
import type { Container } from '../../src/rendering/scene';
import { compartmentCoachGameSetup } from '../../src/review/compartment-coach-game-setup';
import { vehiclePoses } from '../../src/simulation/track';
import type { DisplayPool } from '../../src/rendering/display-pool';

const calls: { door: number; side?: 1 | -1 }[] = [];
let door = 0;
vi.mock('../../src/rendering/pw3-animation', () => ({
  registerPw3Motion: () => {},
  updatePw3Motion: (_: Container, m: { door: number; side?: 1 | -1 }) =>
    calls.push({ door: m.door, side: m.side }),
}));
vi.mock('../../src/rendering/compartment-coach-platform', () => ({
  platformDoorSide: () => (door > 0 ? -1 : 0),
  platformDoorOpening: () => door,
}));
const { createWorldPw3 } = await import('../../src/rendering/world-view-pw3');

beforeEach(() => {
  calls.length = 0;
  door = 0;
});

const pool = {
  take: (_id: string, _key: string, create: () => Container) => create(),
} as unknown as DisplayPool<Container>;
const wheels = { phase: () => 0, moved: () => false };

it.each([false, true])(
  'keeps the platform door side once the Pw3 door is fully open (curve %s)',
  (curve) => {
    const s = compartmentCoachGameSetup(curve),
      v = s.vehicles['gepaeckwagen-1'],
      pose = vehiclePoses(s).find((p) => p.id === v.id)!;
    const view = createWorldPw3({}, wheels as never);
    const place = () => view.place(pool, v, false, pose as never);
    place();
    for (door of [0.4, 1, 1, 1]) {
      view.update(s);
      place();
    }
    const side = calls.find((c) => c.door > 0)!.side;
    expect(side).toBe(-1);
    expect(calls.filter((c) => c.door > 0).every((c) => c.side === side)).toBe(
      true,
    );
    for (door of [0.5, 0]) view.update(s);
    expect(calls.at(-2)!.side).toBe(side);
  },
);
