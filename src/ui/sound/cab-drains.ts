import { takeBuffer } from './sound-takes';

export type CabDrain = { source: AudioBufferSourceNode; gain: GainNode };

const LOOP_START = 0.463;
const LOOP_END = 1.66;
const RELEASE = 0.04;

export function openDrain(
  ctx: AudioContext,
  out: AudioNode,
): CabDrain | undefined {
  const buffer = takeBuffer(ctx, 'drain');
  if (!buffer) return;
  const source = ctx.createBufferSource();
  const gain = ctx.createGain();
  gain.gain.value = 0;
  source.buffer = buffer;
  source.loop = true;
  source.loopStart = LOOP_START;
  source.loopEnd = LOOP_END;
  source.connect(gain).connect(out);
  source.start();
  return { source, gain };
}

export function closeDrain(drain: CabDrain, now: number) {
  drain.gain.gain.setTargetAtTime(0, now, RELEASE);
  drain.source.stop(now + 6 * RELEASE);
}
