import { guardBlows } from './guard-voice';
import { whistleOutput } from './loco-voices';
import { runningContext } from './sound-context';
import { soundVolume, type SoundGroup } from './sound-level';
import { playTake, type SoundTarget } from './sound-takes';
import type { TakeName } from './synth/takes';

type Play = (target: SoundTarget, at: number) => void;
type Sound = { play: Play; gap: number; group: SoundGroup };

const RING_GAP = 1.5;
const MASTER_GAIN = 0.7;
const LEAD = 0.01;

const take =
  (name: TakeName): Play =>
  (target, at) =>
    playTake(target, name, at);
const ringOnce = take('bell');
const ringTwice: Play = (target, at) => {
  ringOnce(target, at);
  ringOnce(target, at + RING_GAP);
};

const SOUNDS = {
  lever: { play: take('lever'), gap: 60, group: 'interlocking' },
  crank: { play: take('crank'), gap: 1400, group: 'interlocking' },
  notice: { play: ringOnce, gap: 1100, group: 'interlocking' },
  offer: { play: ringTwice, gap: 3000, group: 'interlocking' },
  shuntingWhistle: { play: take('shuntingWhistle'), gap: 250, group: 'loco' },
  trainWhistle: { play: take('trainWhistle'), gap: 1600, group: 'loco' },
} satisfies Record<string, Sound>;
export type SoundName = keyof typeof SOUNDS;

const lastPlayed = new Map<SoundName, number>();

function recently(name: SoundName) {
  const now = performance.now();
  if (now - (lastPlayed.get(name) ?? -Infinity) < SOUNDS[name].gap) return true;
  lastPlayed.set(name, now);
  return false;
}

export function playSound(name: SoundName) {
  const ctx = runningContext();
  const volume = soundVolume(SOUNDS[name].group);
  if (!volume || !ctx || recently(name)) return;
  const out = ctx.createGain();
  out.gain.value = volume * MASTER_GAIN;
  out.connect(ctx.destination);
  SOUNDS[name].play({ ctx, out }, ctx.currentTime + LEAD);
}

export type Whistle = 'shuntingWhistle' | 'trainWhistle';

export function playWhistle(name: Whistle, locoId: string, afterGuard = false) {
  const ctx = runningContext();
  const out = whistleOutput(locoId);
  if (!ctx || !out || recently(name)) return;
  const wait = afterGuard ? guardBlows(ctx) : 0;
  SOUNDS[name].play({ ctx, out }, ctx.currentTime + LEAD + wait);
}
