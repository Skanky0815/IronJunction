import { takeBuffer } from './sound-takes';

export type Pump = {
  source: AudioBufferSourceNode | null;
  gain: GainNode;
  next: number;
};

const LEVEL = 0.2;
const FADE = 0.12;
const AFTER_STOP = 1.5;
const SHORTEST_PAUSE = 15;
const LONGEST_PAUSE = 40;
const FIRST_PAUSE = 10;

export function createPump(ctx: AudioContext, out: AudioNode): Pump {
  const gain = ctx.createGain();
  gain.connect(out);
  const next = ctx.currentTime + 2 + Math.random() * FIRST_PAUSE;
  return { source: null, gain, next };
}

function restPump(ctx: AudioContext, pump: Pump) {
  pump.gain.gain.setTargetAtTime(0, ctx.currentTime, FADE);
  pump.source?.stop(ctx.currentTime + FADE * 6);
  pump.source = null;
  pump.next = 0;
}

function startPump(ctx: AudioContext, pump: Pump) {
  const now = ctx.currentTime;
  const buffer = takeBuffer(ctx, 'pump', Math.random() < 0.5 ? 0 : 1);
  if (!buffer) return;
  const source = ctx.createBufferSource();
  const pause = Math.random() * (LONGEST_PAUSE - SHORTEST_PAUSE);
  pump.gain.gain.cancelScheduledValues(now);
  pump.gain.gain.setValueAtTime(LEVEL, now);
  source.buffer = buffer;
  source.connect(pump.gain);
  source.start(now);
  pump.source = source;
  pump.next = now + buffer.duration + SHORTEST_PAUSE + pause;
}

export function runPump(ctx: AudioContext, pump: Pump, standing: boolean) {
  const now = ctx.currentTime;
  if (!standing) {
    if (pump.next) restPump(ctx, pump);
  } else if (!pump.next) pump.next = now + AFTER_STOP;
  else if (now >= pump.next) startPump(ctx, pump);
}
