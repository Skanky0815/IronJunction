import { anySound } from './sound-level';
import { SYNTH_RATE } from './synth/resonance';

let context: AudioContext | null = null;

export async function unlockSound() {
  if (!anySound() || typeof AudioContext === 'undefined') return;
  context ??= new AudioContext({ sampleRate: SYNTH_RATE });
  if (context.state !== 'running') await context.resume().catch(() => {});
}

export const runningContext = () =>
  context?.state === 'running' ? context : null;
