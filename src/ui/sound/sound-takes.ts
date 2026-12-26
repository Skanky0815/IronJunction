import type { TakeMessage, TakeName } from './synth/takes';
import { SYNTH_RATE } from './synth/resonance';

export type SoundTarget = { ctx: BaseAudioContext; out: AudioNode };

const takes = new Map<TakeName, TakeMessage['takes']>();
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

export function playTake(
  { ctx, out }: SoundTarget,
  name: TakeName,
  at: number,
) {
  const ready = takes.get(name);
  if (!ready) return;
  const turn = turns.get(name) ?? 0;
  turns.set(name, turn + 1);
  const take = ready[turn % ready.length];
  const source = ctx.createBufferSource();
  source.buffer = ctx.createBuffer(1, take.length, SYNTH_RATE);
  source.buffer.copyToChannel(take, 0);
  source.connect(out);
  source.start(at);
}
