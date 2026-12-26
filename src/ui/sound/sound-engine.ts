import { playTake, type SoundTarget } from './sound-takes';
import { soundVolume } from './sound-level';

const RING_GAP = 1.5;

const leverSound = (target: SoundTarget, at: number) =>
  playTake(target, 'lever', at);
const crankSound = (target: SoundTarget, at: number) =>
  playTake(target, 'crank', at);
const ringOnce = (target: SoundTarget, at: number) =>
  playTake(target, 'bell', at);
const ringTwice = (target: SoundTarget, at: number) => {
  ringOnce(target, at);
  ringOnce(target, at + RING_GAP);
};

const SOUNDS = {
  lever: { play: leverSound, gap: 60 },
  crank: { play: crankSound, gap: 1400 },
  notice: { play: ringOnce, gap: 1100 },
  offer: { play: ringTwice, gap: 3000 },
};
export type SoundName = keyof typeof SOUNDS;

const MASTER_GAIN = 0.7;
const LEAD = 0.01;
const lastPlayed = new Map<SoundName, number>();
let context: AudioContext | null = null;

function audioContext() {
  if (typeof AudioContext === 'undefined') return null;
  context ??= new AudioContext();
  return context;
}

export async function unlockSound() {
  if (!soundVolume()) return;
  const ctx = audioContext();
  if (ctx && ctx.state !== 'running') await ctx.resume().catch(() => {});
}

function recently(name: SoundName) {
  const now = performance.now();
  if (now - (lastPlayed.get(name) ?? -Infinity) < SOUNDS[name].gap) return true;
  lastPlayed.set(name, now);
  return false;
}

export function playSound(name: SoundName) {
  const volume = soundVolume();
  if (!volume || context?.state !== 'running' || recently(name)) return;
  const out = context.createGain();
  out.gain.value = volume * MASTER_GAIN;
  out.connect(context.destination);
  SOUNDS[name].play({ ctx: context, out }, context.currentTime + LEAD);
}
