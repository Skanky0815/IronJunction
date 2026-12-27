import { afterEach, expect, it, vi } from 'vitest';
import { soundLocos } from '../../src/ui/sound/loco-voices';
import { playTake } from '../../src/ui/sound/sound-takes';

const start = vi.fn();
const stop = vi.fn();
const ctx = {
  currentTime: 0,
  createBufferSource: () => ({
    start,
    stop,
    connect: (node: AudioNode) => node,
  }),
  createGain: () => ({
    gain: {
      setTargetAtTime: vi.fn(),
      setValueAtTime: vi.fn(),
      cancelScheduledValues: vi.fn(),
    },
    connect: vi.fn(),
  }),
};

vi.mock('../../src/ui/sound/sound-context', () => ({
  runningContext: () => ctx,
}));
vi.mock('../../src/ui/sound/loco-output', () => ({
  locoBus: () => ({ ctx }),
  setBusVolume: vi.fn(),
  locoOutput: () => ({ steam: {}, place: vi.fn(), release: vi.fn() }),
}));
vi.mock('../../src/ui/sound/sound-takes', () => ({
  takeBuffer: () => ({ duration: 7 }),
  playTake: vi.fn(),
}));

function update(
  time: number,
  speed: number,
  effort: number,
  drainThrottle?: number,
) {
  ctx.currentTime = time;
  soundLocos(
    [
      {
        id: 'neue-lok',
        kind: 'goods',
        speed,
        effort,
        drainThrottle,
        travelled: 0,
        beatMeters: 1,
        placement: { gain: 1, pan: 0, echo: 1, cutoff: 12000 },
      },
    ],
    1,
  );
}

afterEach(() => {
  soundLocos([], 1);
  vi.clearAllMocks();
});

it('entwässert beim Anfahren unter Last und pausiert bei kurzen Rangierstopps', () => {
  update(0, 0, 0);
  update(1, 0.1, 1);
  update(2, 0.2, 1);
  update(3, 0, 0);
  update(4, 0.1, 1);
  expect(playTake).toHaveBeenCalledTimes(1);
  expect(vi.mocked(playTake).mock.calls[0][1]).toBe('drain');
  update(15, 0, 0);
  update(16, 0.1, 1);
  expect(playTake).toHaveBeenCalledTimes(2);
});

it('entwässert weder beim Kameraschwenk zur fahrenden Lok noch beim Rollen ohne Last', () => {
  update(0, 0.1, 1);
  soundLocos([], 1);
  update(1, 0.2, 1);
  update(2, 0, 0);
  update(3, 0.1, 0);
  expect(playTake).not.toHaveBeenCalled();
});

it('lässt die Luftpumpe im Stand anlaufen und beim Losfahren ausklingen', () => {
  update(0, 0, 0);
  expect(start).toHaveBeenCalledTimes(1);
  update(13, 0, 0);
  expect(start).toHaveBeenCalledTimes(2);
  update(14, 0.1, 1);
  expect(stop).toHaveBeenCalledTimes(1);
});

it('folgt im Führerstand den Zylinderhähnen und dem Regler auch im Stand', () => {
  update(0, 0, 0, 0);
  update(1, 0, 0, 0.3);
  update(5, 0.1, 1, 1);
  expect(start).toHaveBeenCalledTimes(2);
  expect(stop).not.toHaveBeenCalled();
  update(6, 0.1, 1, 0);
  expect(stop).toHaveBeenCalledTimes(1);
  update(7, 0, 0, 0);
  update(8, 0.1, 1, 0);
  expect(playTake).not.toHaveBeenCalled();
  update(9, 0.1, 1, 1);
  expect(start).toHaveBeenCalledTimes(3);
  soundLocos([], 1);
  expect(stop).toHaveBeenCalledTimes(3);
});
