import { describe, expect, it } from 'vitest';
import {
  TAP_TURN,
  TURN_SPEED,
  createHeldTurn,
} from '../../src/ui/keyboard/held-turn';

function fakeClock() {
  let now = 0;
  const frames: ((t: number) => void)[] = [];
  return {
    clock: {
      schedule: (f: (t: number) => void) => frames.push(f),
      cancel: () => frames.splice(0),
      now: () => now,
    },
    run(seconds: number) {
      for (let t = 0; t < seconds; t += 1 / 60) {
        now += 1000 / 60;
        frames.splice(0).forEach((f) => f(now));
      }
    },
  };
}

function setup() {
  const spun: number[] = [];
  let settled = 0;
  const time = fakeClock();
  const turn = createHeldTurn(
    { spin: (a) => spun.push(a), settle: () => settled++ },
    time.clock,
  );
  const total = () => spun.reduce((a, b) => a + b, 0);
  return { turn, time, total, settled: () => settled };
}

describe('Flüssiges Drehen mit gehaltener Taste', () => {
  it('dreht gleichmäßig, solange die Taste gehalten wird', () => {
    const { turn, time, total, settled } = setup();
    turn.press('E', 1);
    time.run(1);
    expect(total()).toBeCloseTo(TURN_SPEED, 1);
    turn.release('E');
    time.run(0.5);
    expect(total()).toBeCloseTo(TURN_SPEED, 1);
    expect(settled()).toBe(1);
  });

  it('dreht bei kurzem Tippen weich bis zum Mindestwinkel weiter', () => {
    const { turn, time, total, settled } = setup();
    turn.press('Q', -1);
    turn.release('Q');
    time.run(1);
    expect(-total()).toBeGreaterThanOrEqual(TAP_TURN);
    expect(-total()).toBeLessThan(TAP_TURN + 0.05);
    expect(settled()).toBe(1);
  });

  it('hält beim Fokusverlust sofort an', () => {
    const { turn, time, total, settled } = setup();
    turn.press('E', 1);
    time.run(0.2);
    turn.clear();
    const at = total();
    time.run(1);
    expect(total()).toBe(at);
    expect(settled()).toBe(1);
  });
});
