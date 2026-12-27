import { runningContext } from './sound-context';
import { soundVolume } from './sound-level';
import { playTake, takeBuffer } from './sound-takes';
import type { IndustrySound, Works } from './industry-hearing';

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
  const door = id === 'saw' ? 'woodDoor' : 'ironDoor';
  const shut = id === 'saw' ? 'latch' : 'slam';
  const out = ctx.createGain();
  out.gain.value = volume * (id === 'saw' ? 0.84 : 0.56) * (opening ? 1 : 0.58);
  out.connect(ctx.destination);
  const cents = [-65, 38, 0, -28][turn++ % 4];
  playTake({ ctx, out, cents }, opening && !closed ? door : shut, now);
}

function start(ctx: AudioContext, name: IndustrySound['name']) {
  const buffer = takeBuffer(ctx, name);
  if (!buffer) return;
  const source = ctx.createBufferSource();
  const level = ctx.createGain();
  const filter = ctx.createBiquadFilter();
  const pan = ctx.createStereoPanner();
  source.buffer = buffer;
  source.loop = true;
  filter.Q.value = -3;
  level.gain.value = 0;
  source.connect(filter).connect(pan).connect(level).connect(ctx.destination);
  source.start();
  const voice = { source, level, filter, pan };
  loops.set(name, voice);
  return voice;
}

export function soundIndustries(sounds: IndustrySound[]) {
  const ctx = runningContext();
  const volume = soundVolume('industry');
  for (const [name, voice] of loops) {
    if (ctx && volume && sounds.some((s) => s.name === name)) continue;
    const now = voice.source.context.currentTime;
    voice.level.gain.setTargetAtTime(0, now, 0.09);
    voice.source.stop(now + 0.6);
    loops.delete(name);
  }
  if (!ctx || !volume) return;
  const glide = (param: AudioParam, value: number) =>
    param.setTargetAtTime(value, ctx.currentTime, 0.09);
  for (const sound of sounds) {
    const voice = loops.get(sound.name) ?? start(ctx, sound.name);
    if (!voice) continue;
    glide(voice.pan.pan, sound.pan);
    glide(voice.filter.frequency, sound.cutoff);
    glide(voice.level.gain, sound.gain * volume);
  }
}
