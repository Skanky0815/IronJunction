import { runningContext } from './sound-context';
import { soundVolume } from './sound-level';
import { playTake, takeBuffer } from './sound-takes';
import type { IndustrySound } from './industry-hearing';
import { profile, type Activity, type Works } from './industry-profiles';

type Voice = {
  source: AudioBufferSourceNode;
  level: GainNode;
  filter: BiquadFilterNode;
  pan: StereoPannerNode;
};

const loops = new Map<string, Voice>();
const lastVisit = new Map<Works, number>();
let turn = 0;
let lastDoor = -Infinity;

const entryOffset: Partial<Record<Activity, number>> = {
  horse: 4.65,
  cart: 0.1,
  timber: 0.1,
  crates: 0.1,
  sacks: 2.85,
  coalwork: 0.38,
  winch: 0.6,
};

function entry(ctx: AudioContext, id: Works, out: GainNode) {
  const { work } = profile(id);
  const offset = entryOffset[work];
  if (offset === undefined) return;
  const buffer = takeBuffer(ctx, work);
  if (!buffer) return;
  const sound = ctx.createBufferSource();
  const envelope = ctx.createGain();
  const at = ctx.currentTime + 0.32;
  envelope.gain.setValueAtTime(0, at);
  envelope.gain.linearRampToValueAtTime(0.38, at + 0.16);
  envelope.gain.linearRampToValueAtTime(0, at + 1.65);
  sound.buffer = buffer;
  sound.connect(envelope).connect(out);
  sound.start(at, offset, 1.65);
}

export function officeDoor(id: Works, opening: boolean, closed: boolean) {
  const ctx = runningContext();
  const volume = soundVolume('industry');
  if (!ctx || !volume) return;
  const now = ctx.currentTime;
  if (now - lastDoor < (opening ? 0.3 : 0.85)) return;
  const repeated = now - (lastVisit.get(id) ?? -Infinity) < 4;
  if (opening && repeated) return;
  if (opening) lastVisit.set(id, now);
  lastDoor = now;
  const { door, pitch } = profile(id);
  const shut = door === 'ironDoor' ? 'slam' : 'latch';
  const out = ctx.createGain();
  out.gain.value =
    volume * (door === 'ironDoor' ? 0.56 : 0.84) * (opening ? 1 : 0.58);
  out.connect(ctx.destination);
  const cents = pitch + [-65, 38, 0, -28][turn++ % 4];
  playTake({ ctx, out, cents }, opening && !closed ? door : shut, now);
  if (opening && !closed) entry(ctx, id, out);
}

const channel = (s: IndustrySound) => (s.cue ? 'crane:' + s.name : s.name);
function start(ctx: AudioContext, sound: IndustrySound) {
  const { name, cue } = sound;
  const buffer = takeBuffer(ctx, name);
  if (!buffer) return;
  const source = ctx.createBufferSource();
  const level = ctx.createGain();
  const filter = ctx.createBiquadFilter();
  const pan = ctx.createStereoPanner();
  source.buffer = buffer;
  source.loop = cue?.offset === undefined;
  source.playbackRate.value = cue?.rate ?? 1;
  filter.Q.value = -3;
  level.gain.value = 0;
  source.connect(filter).connect(pan).connect(level).connect(ctx.destination);
  source.start(0, cue?.offset ?? 0);
  const voice = { source, level, filter, pan };
  loops.set(channel(sound), voice);
  return voice;
}

export function soundIndustries(sounds: IndustrySound[]) {
  const ctx = runningContext();
  const volume = soundVolume('industry');
  for (const [name, voice] of loops) {
    if (ctx && volume && sounds.some((s) => channel(s) === name)) continue;
    const now = voice.source.context.currentTime;
    voice.level.gain.setTargetAtTime(0, now, 0.09);
    voice.source.stop(now + 0.6);
    loops.delete(name);
  }
  if (!ctx || !volume) return;
  const glide = (param: AudioParam, value: number) =>
    param.setTargetAtTime(value, ctx.currentTime, 0.09);
  for (const sound of sounds) {
    const voice = loops.get(channel(sound)) ?? start(ctx, sound);
    if (!voice) continue;
    if (sound.cue) glide(voice.source.playbackRate, sound.cue.rate);
    glide(voice.pan.pan, sound.pan);
    glide(voice.filter.frequency, sound.cutoff);
    glide(voice.level.gain, sound.gain * volume);
  }
}
