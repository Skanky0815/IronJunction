import { churchClock, silenceChurch } from './church-clock';
import type { GameState } from '../../shared/types';
import { natureSounds, type NatureSound } from './nature-hearing';
import { natureSites } from './nature-sites';
import type { NatureTake } from './recorded-nature';
import { runningContext } from './sound-context';
import type { Ears } from './sound-ears';
import { soundVolume } from './sound-level';
import { takeBuffer } from './sound-takes';

type Voice = {
  since: number;
  source: AudioBufferSourceNode;
  pan: StereoPannerNode;
  level: GainNode;
};
let motorMinute: number | undefined;
const playing = new Map<NatureTake, Voice>();
const next = new Map<NatureTake, number>();
const turns = new Map<NatureTake, number>();

function stop(name: NatureTake, voice: Voice) {
  const now = voice.source.context.currentTime;
  voice.level.gain.setTargetAtTime(0, now, 0.12);
  voice.source.stop(now + 0.8);
  playing.delete(name);
}

export function silenceNature() {
  silenceChurch();
  for (const [name, voice] of playing) stop(name, voice);
  next.clear();
  turns.clear();
}

function start(ctx: AudioContext, sound: NatureSound, minute: number) {
  const { name, gap, delay } = sound;
  if (name === 'motorcar' && motorMinute === minute) return;
  if (!next.has(name)) next.set(name, ctx.currentTime + delay);
  if (ctx.currentTime < next.get(name)!) return;
  const buffer = takeBuffer(ctx, name);
  if (!buffer) return;
  const source = ctx.createBufferSource();
  const level = ctx.createGain();
  const pan = ctx.createStereoPanner();
  const turn = turns.get(name) ?? 0;
  source.buffer = buffer;
  source.loop = !gap;
  source.detune.value = [0, -49, 36, -22, 58][turn % 5];
  level.gain.value = 0;
  source.connect(pan).connect(level).connect(ctx.destination);
  const voice = { source, level, pan, since: ctx.currentTime };
  playing.set(name, voice);
  source.onended = () => {
    if (playing.get(name) === voice) playing.delete(name);
  };
  source.start();
  if (name === 'motorcar') motorMinute = minute;
  turns.set(name, turn + 1);
  next.set(
    name,
    ctx.currentTime + gap * (1 + 0.22 * Math.sin(1.7 * turn + delay)),
  );
  return voice;
}

function passing(name: NatureTake, age: number) {
  if (name === 'carriage') return 0.39 * Math.tanh((age - 8) / 2.5);
  if (name === 'motorcar') return -0.5 * Math.tanh((age - 2.7) / 1.45);
  if (name === 'bicycle') return 0.26 * Math.tanh((age - 0.65) / 0.55);
  return 0;
}

function mix(
  ctx: AudioContext,
  sounds: NatureSound[],
  volume: number,
  minute: number,
) {
  for (const [name, voice] of playing) {
    if (!sounds.some((s) => s.name === name)) stop(name, voice);
  }
  for (const sound of sounds) {
    const voice = playing.get(sound.name) ?? start(ctx, sound, minute);
    if (!voice) continue;
    const gain = sound.gain * volume;
    const pass = passing(sound.name, ctx.currentTime - voice.since);
    voice.pan.pan.setTargetAtTime(
      Math.max(-1, Math.min(1, sound.pan + pass)),
      ctx.currentTime,
      0.35,
    );
    voice.level.gain.setTargetAtTime(
      gain,
      ctx.currentTime,
      sound.gap ? 0.065 : 0.6,
    );
  }
}

export function soundNature(state: GameState, ears: Ears | null) {
  const ctx = runningContext();
  const sites = ears && natureSites(state.network);
  const volume = soundVolume('nature') * (ears?.exterior ?? 1);
  if (!ctx || !ears || !sites || !volume || state.paused)
    return silenceNature();
  churchClock(ctx, state.time, ears, sites.towers, volume);
  const minute = Math.floor(state.time / 60);
  if (minute !== motorMinute) motorMinute = undefined;
  mix(ctx, natureSounds(sites, ears, state.time), volume, minute);
}
