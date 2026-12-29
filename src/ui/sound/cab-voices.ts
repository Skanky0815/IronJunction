import type { CabLook } from '../../rendering/world-view-types';
import type { GameState } from '../../shared/types';
import {
  cabFrame,
  cabChanges,
  cabMix,
  type ActionSound,
  type CabFrame,
} from './cab-hearing';
import type { CabTake } from './recorded-cab';
import { runningContext } from './sound-context';
import { soundVolume } from './sound-level';
import { takeBuffer } from './sound-takes';

const actions = {
  regulator: { gain: 0.23, gap: 0.24, pan: -0.08 },
  notch: { gain: 0.24, gap: 0.095, pan: 0.23 },
  brakeValve: { gain: 0.13, gap: 0.28, pan: 0.36 },
  stoke: { gain: 0.24, gap: 4, pan: -0.32 },
};
const loops = ['fire', 'wind', 'fittings'] as const;
type Voice = {
  source: AudioBufferSourceNode;
  level: GainNode;
  pan: StereoPannerNode;
  gain: number;
};
const playing = new Map<CabTake, Voice>();
const last = new Map<ActionSound, number>();
let previous: CabFrame | undefined;

function start(
  ctx: AudioContext,
  name: CabTake,
  loop: boolean,
  gain: number,
  pan: number,
) {
  const buffer = takeBuffer(ctx, name);
  if (!buffer) return;
  const source = ctx.createBufferSource();
  const level = ctx.createGain();
  const panner = ctx.createStereoPanner();
  source.buffer = buffer;
  source.loop = loop;
  level.gain.value = 0;
  panner.pan.value = pan;
  source.connect(level).connect(panner).connect(ctx.destination);
  const voice = { source, level, pan: panner, gain };
  playing.set(name, voice);
  source.onended = () => {
    if (playing.get(name) === voice) playing.delete(name);
  };
  source.start(ctx.currentTime + (loop ? 0 : 0.018));
  return voice;
}

function end(voice: Voice) {
  const now = voice.source.context.currentTime;
  voice.level.gain.setTargetAtTime(0, now, 0.025);
  voice.source.stop(now + 0.15);
}
export function silenceCab() {
  for (const voice of playing.values()) end(voice);
  playing.clear();
  last.clear();
  previous = undefined;
}

function act(ctx: AudioContext, name: ActionSound) {
  const { gain, gap, pan } = actions[name];
  const elapsed = ctx.currentTime - (last.get(name) ?? -Infinity);
  if (name !== 'notch') last.set(name, ctx.currentTime);
  if (elapsed < gap) return;
  const old = playing.get(name);
  if (old) end(old);
  start(ctx, name, false, gain, pan);
  last.set(name, ctx.currentTime);
}

function ambience(ctx: AudioContext, frame: CabFrame, look: CabLook) {
  const mix = cabMix(frame, look, playing.has('stoke'));
  for (const name of loops) {
    const { gain, rate } = mix[name];
    if (!gain && !playing.has(name)) continue;
    const voice = playing.get(name) ?? start(ctx, name, true, gain, 0);
    if (!voice) continue;
    voice.gain = gain;
    voice.source.playbackRate.setTargetAtTime(rate, ctx.currentTime, 0.14);
    const pan =
      name === 'wind' ? look.side * 0.42 : name === 'fire' ? -0.19 : 0.16;
    voice.pan.pan.setTargetAtTime(pan, ctx.currentTime, 0.12);
  }
}

export function soundCab(state: GameState, look: CabLook | null) {
  const ctx = runningContext();
  const volume = soundVolume('loco');
  const frame = look && ctx && volume ? cabFrame(state) : undefined;
  if (!frame || !ctx || !look) return silenceCab();
  if (previous && previous.locomotiveId !== frame.locomotiveId) silenceCab();
  for (const event of cabChanges(previous, frame)) act(ctx, event);
  previous = frame;
  ambience(ctx, frame, look);
  for (const { level, gain, source } of playing.values())
    level.gain.setTargetAtTime(
      gain * volume,
      ctx.currentTime,
      source.loop ? 0.12 : 0.006,
    );
}
