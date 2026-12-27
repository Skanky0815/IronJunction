import type { Take, TakeMessage, TakeName } from './synth/takes';
import { SYNTH_RATE } from './synth/resonance';

export type SoundTarget = {
  ctx: BaseAudioContext;
  out: AudioNode;
  cents?: number;
};

const takes = new Map<TakeName, Take[]>();
const buffers = new WeakMap<Take, AudioBuffer>();
const turns = new Map<TakeName, number>();
let started = false;

export function prepareTakes() {
  if (started || typeof Worker === 'undefined') return;
  started = true;
  const worker = new Worker(new URL('./sound-worker.ts', import.meta.url), {
    type: 'module',
  });
  worker.onmessage = ({ data }: MessageEvent<TakeMessage>) =>
    takes.set(data.name, data.takes);
}

export function takeBuffer(ctx: BaseAudioContext, name: TakeName, index = 0) {
  const take = takes.get(name)?.[index];
  if (!take) return null;
  const known = buffers.get(take);
  if (known) return known;
  const buffer = ctx.createBuffer(1, take.length, SYNTH_RATE);
  buffer.copyToChannel(take, 0);
  buffers.set(take, buffer);
  return buffer;
}

export function playTake(
  { ctx, out, cents = 0 }: SoundTarget,
  name: TakeName,
  at: number,
  turn = turns.get(name) ?? 0,
) {
  const count = takes.get(name)?.length ?? 1;
  const buffer = takeBuffer(ctx, name, turn % count);
  if (!buffer) return;
  turns.set(name, turn + 1);
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  if (cents) source.detune.value = cents;
  source.connect(out);
  source.start(at);
}
