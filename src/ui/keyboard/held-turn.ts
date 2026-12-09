import { browserClock } from './held-pan';
import type { Clock } from './held-pan';

export const TURN_SPEED = Math.PI / 2;
export const TAP_TURN = Math.PI / 8;
const MAX_FRAME = 0.05;

type Held = { direction: number; turned: number; released: boolean };
type State = { held: Map<string, Held>; frame: number | null; last: number };
type Turn = { spin: (angle: number) => void; settle: () => void };

function step(state: State, turn: Turn, seconds: number) {
  let angle = 0;
  for (const [key, h] of state.held) {
    angle += h.direction * TURN_SPEED * seconds;
    h.turned += TURN_SPEED * seconds;
    if (h.released && h.turned >= TAP_TURN) state.held.delete(key);
  }
  if (angle) turn.spin(angle);
}

function run(state: State, turn: Turn, clock: Clock) {
  const tick = (time: number) => {
    const seconds = Math.min(MAX_FRAME, Math.max(0, time - state.last) / 1000);
    state.last = time;
    step(state, turn, seconds);
    if (state.held.size) state.frame = clock.schedule(tick);
    else finish(state, turn, clock);
  };
  state.last = clock.now();
  state.frame = clock.schedule(tick);
}

function finish(state: State, turn: Turn, clock: Clock) {
  if (state.frame !== null) clock.cancel(state.frame);
  state.frame = null;
  turn.settle();
}

export function createHeldTurn(turn: Turn, clock: Clock = browserClock) {
  const state: State = { held: new Map(), frame: null, last: 0 };
  return {
    press(key: string, direction: number) {
      const h = state.held.get(key);
      if (h && !h.released) return;
      state.held.set(key, {
        direction,
        turned: h?.turned ?? 0,
        released: false,
      });
      if (state.frame === null) run(state, turn, clock);
    },
    release(key: string) {
      const h = state.held.get(key);
      if (h) h.released = true;
    },
    clear() {
      if (!state.held.size) return;
      state.held.clear();
      finish(state, turn, clock);
    },
  };
}

export type HeldTurn = ReturnType<typeof createHeldTurn>;
