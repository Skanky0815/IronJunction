import type { Placement } from './sound-ears';
import { soundVolume } from './sound-level';
import { takeBuffer } from './sound-takes';

export type LocoBus = { ctx: AudioContext; dry: GainNode; wet: GainNode };
export type LocoOutput = {
  steam: AudioNode;
  whistle: AudioNode;
  place: (placement: Placement) => void;
  release: () => void;
};

const ROOM = 0.18;
const MASTER_GAIN = 1.3;
const GLIDE = 0.06;
const FADE = 0.15;

let bus: LocoBus | null = null;

export function locoBus(ctx: AudioContext): LocoBus | null {
  if (bus) return bus;
  const echo = takeBuffer(ctx, 'outdoors');
  if (!echo) return null;
  const dry = ctx.createGain();
  const wet = ctx.createGain();
  const room = ctx.createConvolver();
  dry.gain.value = 0;
  wet.gain.value = 0;
  room.normalize = false;
  room.buffer = echo;
  dry.connect(ctx.destination);
  room.connect(ctx.destination);
  wet.connect(room);
  bus = { ctx, dry, wet };
  return bus;
}

export function setBusVolume({ ctx, dry, wet }: LocoBus) {
  const volume = soundVolume('loco') * MASTER_GAIN;
  dry.gain.setTargetAtTime(volume * (1 - ROOM * 0.3), ctx.currentTime, GLIDE);
  wet.gain.setTargetAtTime(volume * ROOM, ctx.currentTime, GLIDE);
}

function outputNodes(ctx: AudioContext) {
  const nodes = {
    steam: ctx.createGain(),
    whistle: ctx.createBiquadFilter(),
    level: ctx.createGain(),
    panner: ctx.createStereoPanner(),
    tone: ctx.createBiquadFilter(),
    send: ctx.createGain(),
  };
  for (const filter of [nodes.whistle, nodes.tone]) {
    filter.type = 'lowpass';
    filter.Q.value = -3;
  }
  nodes.level.gain.value = 0;
  nodes.send.gain.value = 0;
  return nodes;
}

export function locoOutput({ ctx, dry, wet }: LocoBus): LocoOutput {
  const { steam, whistle, level, panner, tone, send } = outputNodes(ctx);
  steam.connect(whistle).connect(level).connect(panner).connect(dry);
  steam.connect(tone).connect(send).connect(wet);
  const glide = (param: AudioParam, value: number) =>
    param.setTargetAtTime(value, ctx.currentTime, GLIDE);
  const place = ({ gain, cutoff, pan, echo }: Placement) => {
    glide(whistle.frequency, cutoff);
    glide(tone.frequency, cutoff);
    glide(panner.pan, pan);
    glide(level.gain, gain);
    glide(send.gain, gain * echo);
  };
  const release = () => {
    level.gain.setTargetAtTime(0, ctx.currentTime, FADE);
    send.gain.setTargetAtTime(0, ctx.currentTime, FADE);
    window.setTimeout(() => {
      panner.disconnect();
      send.disconnect();
    }, 1000);
  };
  return { steam, whistle, place, release };
}
