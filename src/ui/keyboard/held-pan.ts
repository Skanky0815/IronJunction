export const PAN_SPEED = 900;
const MAX_FRAME = 0.05;
export const TAP_DISTANCE = 60;

export type PanDirection = { x: number; y: number };
export type Clock = {
  schedule: (frame: (time: number) => void) => number;
  cancel: (id: number) => void;
  now: () => number;
};
type Move = (dx: number, dy: number) => void;
type Held = { direction: PanDirection; moved: number };
type State = {
  held: Map<string, Held>;
  frame: number | null;
  last: number;
};

export const browserClock: Clock = {
  schedule: (frame) => requestAnimationFrame(frame),
  cancel: (id) => cancelAnimationFrame(id),
  now: () => performance.now(),
};

function step(state: State, move: Move, seconds: number) {
  let x = 0,
    y = 0;
  for (const h of state.held.values()) {
    x += h.direction.x;
    y += h.direction.y;
    h.moved += PAN_SPEED * seconds;
  }
  if (x || y) move(x * PAN_SPEED * seconds, y * PAN_SPEED * seconds);
}

function start(state: State, move: Move, clock: Clock) {
  const tick = (time: number) => {
    step(
      state,
      move,
      Math.min(MAX_FRAME, Math.max(0, time - state.last) / 1000),
    );
    state.last = time;
    state.frame = state.held.size ? clock.schedule(tick) : null;
  };
  state.last = clock.now();
  step(state, move, 1 / 60);
  state.frame = clock.schedule(tick);
}

function stop(state: State, clock: Clock) {
  if (state.frame !== null) clock.cancel(state.frame);
  state.frame = null;
}

export function createHeldPan(move: Move, clock: Clock = browserClock) {
  const state: State = { held: new Map(), frame: null, last: 0 };
  return {
    press(key: string, direction: PanDirection) {
      if (state.held.has(key)) return;
      state.held.set(key, { direction, moved: 0 });
      if (state.frame === null) start(state, move, clock);
    },
    release(key: string) {
      const h = state.held.get(key);
      if (!h) return;
      state.held.delete(key);
      const rest = TAP_DISTANCE - h.moved;
      if (rest > 0) move(h.direction.x * rest, h.direction.y * rest);
      if (!state.held.size) stop(state, clock);
    },
    clear() {
      state.held.clear();
      stop(state, clock);
    },
  };
}

export type HeldPan = ReturnType<typeof createHeldPan>;
