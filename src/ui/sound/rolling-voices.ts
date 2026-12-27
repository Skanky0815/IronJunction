import {
  locoBus,
  locoOutput,
  type LocoBus,
  type LocoOutput,
} from './loco-output';
import { JOINT_TAKES } from './recorded-running';
import { railKnocks } from './rolling-joints';
import type { RollingTrain } from './rolling-hearing';
import { runningContext } from './sound-context';
import { soundVolume } from './sound-level';
import { takeBuffer } from './sound-takes';

type Loop = { source: AudioBufferSourceNode; gain: GainNode };
type Voice = {
  output: LocoOutput;
  rumble: Loop;
  grind: Loop;
  squeal: Loop;
  curve: Loop;
  temper: number;
  heard: Map<string, number>;
};

const MAX_TRAINS = 4;
const SMOOTH = 0.15;
const LEAD = 0.02;
const FULL_SPEED = 14;
const LONG_TRAIN = 12;
const RUMBLE_LEVEL = 0.16;
const JOINT_LEVEL = 0.8;
const GRIND_LEVEL = 0.12;
const SQUEAL_LEVEL = 0.18;
const CURVE_LEVEL = 0.22;
const SQUEAL_BELOW = 5.5;
const CURVE_FULL_SPEED = 8;
const SQUEAL_PEAK = 2.5;

const voices = new Map<string, Voice>();

function temperOf(id: string) {
  let hash = 0;
  for (const letter of id) hash = (hash * 31 + letter.charCodeAt(0)) % 997;
  return hash / 997;
}

function loop(ctx: AudioContext, buffer: AudioBuffer, out: AudioNode): Loop {
  const source = ctx.createBufferSource();
  const gain = ctx.createGain();
  gain.gain.value = 0;
  source.buffer = buffer;
  source.loop = true;
  source.connect(gain).connect(out);
  source.start(0, Math.random() * buffer.duration);
  return { source, gain };
}

function startVoice(bus: LocoBus, id: string): Voice | null {
  const rumble = takeBuffer(bus.ctx, 'rumble');
  const grind = takeBuffer(bus.ctx, 'brakeGrind');
  const squeal = takeBuffer(bus.ctx, 'brakeSqueal');
  const curve = takeBuffer(bus.ctx, 'curveSqueal');
  if (!rumble || !grind || !squeal || !curve) return null;
  const output = locoOutput(bus);
  const heard = new Map<string, number>();
  const loops = {
    rumble: loop(bus.ctx, rumble, output.steam),
    grind: loop(bus.ctx, grind, output.steam),
    squeal: loop(bus.ctx, squeal, output.steam),
    curve: loop(bus.ctx, curve, output.steam),
  };
  const voice = { output, ...loops, temper: temperOf(id), heard };
  voices.set(id, voice);
  return voice;
}

function stopVoice(id: string, voice: Voice, now: number) {
  voice.output.release();
  for (const { source } of [
    voice.rumble,
    voice.grind,
    voice.squeal,
    voice.curve,
  ])
    source.stop(now + SMOOTH * 6);
  voices.delete(id);
}

export function squealAt(speed: number) {
  if (speed <= 0 || speed >= SQUEAL_BELOW) return 0;
  if (speed < SQUEAL_PEAK)
    return Math.min(1, speed / 0.22) * (0.65 + 0.35 * (speed / SQUEAL_PEAK));
  return ((SQUEAL_BELOW - speed) / (SQUEAL_BELOW - SQUEAL_PEAK)) ** 1.5;
}

function shapeLoops(ctx: AudioContext, v: Voice, train: RollingTrain) {
  const pace = Math.min(1.2, train.speed / FULL_SPEED);
  const size = 0.6 + 0.4 * Math.min(1, train.length / LONG_TRAIN);
  const set = ({ source, gain }: Loop, level: number, rate: number) => {
    gain.gain.setTargetAtTime(level, ctx.currentTime, SMOOTH);
    source.playbackRate.setTargetAtTime(rate, ctx.currentTime, SMOOTH);
  };
  const { braking } = train;
  const squeal = squealAt(train.speed) * (0.65 + 0.35 * v.temper);
  set(v.rumble, RUMBLE_LEVEL * size * pace ** 0.8, 0.75 + 0.45 * pace);
  set(v.grind, GRIND_LEVEL * size * braking, 0.7 + 0.5 * pace);
  const bend = Math.min(1, train.speed / CURVE_FULL_SPEED);
  const pitch = (0.92 + 0.16 * v.temper) * (0.985 + 0.025 * bend);
  set(v.squeal, SQUEAL_LEVEL * squeal * braking, pitch);
  set(v.curve, CURVE_LEVEL * train.curve, 0.9 + 0.2 * v.temper);
}

function knockJoints(
  ctx: AudioContext,
  v: Voice,
  train: RollingTrain,
  pace: number,
) {
  const force = Math.min(1, 0.25 + train.speed / FULL_SPEED);
  for (const vehicle of train.vehicles) {
    const last = v.heard.get(vehicle.id);
    const { knocks, until } = railKnocks(vehicle, train.speed * pace, last);
    v.heard.set(vehicle.id, until);
    for (const { delay, index } of knocks) {
      const buffer = takeBuffer(ctx, 'railJoint', index % JOINT_TAKES);
      if (!buffer) continue;
      const source = ctx.createBufferSource();
      const gain = ctx.createGain();
      gain.gain.value = JOINT_LEVEL * force * vehicle.share;
      source.buffer = buffer;
      source.connect(gain).connect(v.output.steam);
      source.start(ctx.currentTime + LEAD + delay);
    }
  }
}

export function soundTrains(trains: RollingTrain[], pace: number) {
  const ctx = runningContext();
  const bus = ctx && locoBus(ctx);
  if (!bus) return;
  const heard = soundVolume('loco')
    ? trains
        .toSorted((a, b) => b.placement.gain - a.placement.gain)
        .slice(0, MAX_TRAINS)
    : [];
  for (const [id, voice] of voices)
    if (!heard.some((t) => t.id === id)) stopVoice(id, voice, ctx.currentTime);
  for (const train of heard) {
    const voice = voices.get(train.id) ?? startVoice(bus, train.id);
    if (!voice) continue;
    voice.output.place(train.placement);
    shapeLoops(ctx, voice, train);
    knockJoints(ctx, voice, train, pace);
  }
}
