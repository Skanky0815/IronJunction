import { officeLevels } from './office-sounds';
import type { OfficeTake } from './recorded-office';
import { guardBlows } from './guard-voice';
import { whistleOutput } from './loco-voices';
import { runningContext } from './sound-context';
import { soundVolume, type SoundGroup } from './sound-level';
import { playTake, type SoundTarget } from './sound-takes';
import type { TakeName } from './synth/takes';

type Play = (target: SoundTarget, at: number) => void;
type Sound = { play: Play; gap: number; group: SoundGroup; gain?: number };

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

function office(name: OfficeTake, gap: number): Sound {
  return { group: 'office', gap, play: take(name), gain: officeLevels[name] };
}

const SOUNDS = {
  ledger: office('ledger', 600),
  page: office('page', 320),
  stamp: office('stamp', 180),
  pen: office('pen', 1250),
  telegraph: office('telegraph', 1300),
  boxClock: office('boxClock', 4000),
  pigeon: { play: take('pigeon'), gap: 3800, group: 'nature' },
  woodDoor: { play: take('woodDoor'), gap: 350, group: 'industry' },
  lever: { play: take('lever'), gap: 60, group: 'interlocking' },
  routeSwitch: { play: take('routeSwitch'), gap: 60, group: 'interlocking' },
  crank: { play: take('crank'), gap: 1400, group: 'interlocking' },
  notice: { play: ringOnce, gap: 1100, group: 'interlocking' },
  offer: { play: ringTwice, gap: 3000, group: 'interlocking' },
  shuntingWhistle: { play: take('shuntingWhistle'), gap: 250, group: 'loco' },
  trainWhistle: { play: take('trainWhistle'), gap: 1600, group: 'loco' },
} satisfies Record<string, Sound>;
export type SoundName = keyof typeof SOUNDS;

const lastPlayed = new Map<SoundName, number>();
const whistles = new WeakMap<AudioNode, Map<SoundName, number>>();

function recently(name: SoundName, history = lastPlayed) {
  const now = performance.now();
  if (now - (history.get(name) ?? -Infinity) < SOUNDS[name].gap) return true;
  history.set(name, now);
  return false;
}

export function playSound(name: SoundName) {
  const ctx = runningContext();
  const sound: Sound = SOUNDS[name];
  const volume = soundVolume(sound.group);
  if (!volume || !ctx || recently(name)) return;
  const out = ctx.createGain();
  out.gain.value = volume * (sound.gain ?? MASTER_GAIN);
  out.connect(ctx.destination);
  sound.play({ ctx, out }, ctx.currentTime + LEAD);
}

export type Whistle = 'shuntingWhistle' | 'trainWhistle';

export function whistleCents(id: string) {
  let hash = 0;
  for (const letter of id) hash = (hash * 31 + letter.charCodeAt(0)) % 151;
  return ((hash * 59) % 151) - 75;
}

export function playWhistle(name: Whistle, locoId: string, afterGuard = false) {
  const ctx = runningContext();
  const out = whistleOutput(locoId);
  if (!ctx || !out) return;
  const history = whistles.get(out) ?? new Map<SoundName, number>();
  if (recently(name, history)) return;
  whistles.set(out, history);
  const wait = afterGuard ? guardBlows(ctx) : 0;
  const cents = whistleCents(locoId);
  SOUNDS[name].play({ ctx, out, cents }, ctx.currentTime + LEAD + wait);
}
