import { expect, it, vi } from 'vitest';
import { playWhistle } from '../../src/ui/sound/sound-engine';
import { soundTrains } from '../../src/ui/sound/rolling-voices';
import { playTake, takeBuffer } from '../../src/ui/sound/sound-takes';

const start = vi.fn();
const stop = vi.fn();
const param = { setTargetAtTime: vi.fn() };
const ctx = {
  currentTime: 0,
  createBufferSource: () => ({
    start,
    stop,
    playbackRate: param,
    connect: (node: AudioNode) => node,
  }),
  createGain: () => ({ gain: param, connect: vi.fn() }),
};

vi.mock('../../src/ui/sound/sound-context', () => ({
  runningContext: () => ctx,
}));
vi.mock('../../src/ui/sound/loco-output', () => ({
  locoBus: () => ({ ctx }),
  locoOutput: () => ({ steam: {}, place: vi.fn(), release: vi.fn() }),
}));
vi.mock('../../src/ui/sound/loco-voices', () => {
  const outputs = new Map([
    ['a', {}],
    ['b', {}],
  ]);
  return { whistleOutput: (id: string) => outputs.get(id) };
});
vi.mock('../../src/ui/sound/sound-takes', () => ({
  playTake: vi.fn(),
  takeBuffer: vi.fn(),
}));

it('startet erst mit vollständigen Puffern und beendet alle Schleifen', () => {
  const train = {
    id: 'zug',
    speed: 5,
    braking: 0,
    curve: 0,
    length: 1,
    placement: { gain: 1, cutoff: 1000, pan: 0, echo: 1 },
    vehicles: [],
  };
  const buffer = { duration: 1 } as AudioBuffer;
  vi.mocked(takeBuffer).mockImplementation((_, name) =>
    name === 'curveSqueal' ? null : buffer,
  );
  soundTrains([train], 1);
  expect(start).not.toHaveBeenCalled();
  vi.mocked(takeBuffer).mockReturnValue(buffer);
  soundTrains([train], 1);
  soundTrains([train], 1);
  expect(start).toHaveBeenCalledTimes(4);
  soundTrains([], 1);
  expect(stop).toHaveBeenCalledTimes(4);
});

it('begrenzt wiederholte Pfiffe nur an derselben Lok', () => {
  playWhistle('trainWhistle', 'a', true);
  playWhistle('trainWhistle', 'b');
  playWhistle('trainWhistle', 'b');
  expect(playTake).toHaveBeenCalledTimes(2);
  const [first, second] = vi.mocked(playTake).mock.calls;
  expect(first[0].cents).not.toBe(second[0].cents);
});
