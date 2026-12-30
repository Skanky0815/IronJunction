import { openDrain, closeDrain, type CabDrain } from './cab-drains';
import type { AudibleLoco } from './loco-hearing';
import { createPump, runPump, type Pump } from './loco-pump';
import {
  locoBus,
  locoOutput,
  setBusVolume,
  type LocoBus,
  type LocoOutput,
} from './loco-output';
import { runningContext } from './sound-context';
import { soundVolume } from './sound-level';
import { playTake, takeBuffer } from './sound-takes';
import { exhaustTakeIndex } from './synth/exhaust-take';

type Voice = {
  output: LocoOutput;
  simmer: GainNode;
  source: AudioBufferSourceNode;
  pump: Pump;
  standing: boolean;
  nextDrain: number;
  drain?: CabDrain;
  beat: number;
};

const MAX_LOCOS = 6;
const MAX_BEATS_PER_SECOND = 14;
const LOOKAHEAD = 0.3;
const LEAD = 0.02;
const SMOOTH = 0.15;
const SIMMER_STANDING = 0.05;
const STARTING_STEAM = 0.07;
const FULL_SPEED = 14;
const STALE_BEATS = 3;

const voices = new Map<string, Voice>();

function startVoice(bus: LocoBus, loco: AudibleLoco): Voice | null {
  const { ctx } = bus;
  const buffer = takeBuffer(ctx, 'simmer');
  if (!buffer) return null;
  const output = locoOutput(bus);
  const simmer = ctx.createGain();
  const source = ctx.createBufferSource();
  simmer.gain.value = 0;
  source.buffer = buffer;
  source.loop = true;
  source.connect(simmer).connect(output.steam);
  source.start(0, Math.random() * buffer.duration);
  const pump = createPump(ctx, output.steam);
  const voice = {
    output,
    simmer,
    source,
    pump,
    standing: loco.speed === 0,
    nextDrain: 0,
    beat: beatsDone(loco),
  };
  voices.set(loco.id, voice);
  return voice;
}

function stopVoice(id: string, voice: Voice, now: number) {
  const { output, source, pump, drain } = voice;
  if (drain) closeDrain(drain, now);
  pump.source?.stop(now + SMOOTH * 6);
  output.release();
  source.stop(now + SMOOTH * 6);
  voices.delete(id);
}

const beatsDone = (loco: AudibleLoco) =>
  Math.floor(loco.travelled / loco.beatMeters);

function playBeat(
  ctx: AudioContext,
  { output }: Voice,
  loco: AudibleLoco,
  beat: { index: number; delay: number; gap: number },
) {
  const take = exhaustTakeIndex(beat.index, beat.gap);
  const buffer = takeBuffer(ctx, loco.kind, take);
  if (!buffer) return;
  const source = ctx.createBufferSource();
  const gain = ctx.createGain();
  const pace = 1 - 0.45 * Math.min(1, loco.speed / FULL_SPEED);
  gain.gain.value = loco.effort * pace;
  source.buffer = buffer;
  source.connect(gain).connect(output.whistle);
  source.start(ctx.currentTime + LEAD + beat.delay);
}

function scheduleBeats(
  ctx: AudioContext,
  v: Voice,
  loco: AudibleLoco,
  pace: number,
) {
  const done = beatsDone(loco);
  const rate = (loco.speed * pace) / loco.beatMeters;
  if (!loco.effort || rate <= 0) return;
  const limit = loco.beatsPerTurn === 6 ? 26 : MAX_BEATS_PER_SECOND;
  const stride = Math.max(1, Math.ceil(rate / limit));
  const position = loco.travelled / loco.beatMeters;
  const last = position + rate * LOOKAHEAD;
  if (v.beat > last + STALE_BEATS) v.beat = done;
  for (let k = Math.max(done, v.beat) + 1; k <= last; k++) {
    v.beat = k;
    if (k % stride) continue;
    const delay = (k - position) / rate;
    playBeat(ctx, v, loco, { index: k / stride, delay, gap: stride / rate });
  }
}

function drainCylinders(ctx: AudioContext, voice: Voice, loco: AudibleLoco) {
  const started = voice.standing && loco.speed > 0;
  voice.standing = loco.speed === 0;
  if (loco.drainThrottle) {
    voice.drain ??= openDrain(ctx, voice.output.steam);
    voice.drain?.gain.gain.setTargetAtTime(
      0.36 * Math.sqrt(loco.drainThrottle),
      ctx.currentTime,
      0.06,
    );
    return;
  }
  if (voice.drain) {
    closeDrain(voice.drain, ctx.currentTime);
    delete voice.drain;
  }
  if (loco.drainThrottle !== undefined) return;
  if (!started || !loco.effort || ctx.currentTime < voice.nextDrain) return;
  const gain = ctx.createGain();
  gain.gain.value = 0.36 * Math.sqrt(loco.effort);
  gain.connect(voice.output.steam);
  playTake({ ctx, out: gain }, 'drain', ctx.currentTime + LEAD);
  voice.nextDrain = ctx.currentTime + 12;
}

function soundLoco(bus: LocoBus, loco: AudibleLoco, pace: number) {
  const voice = voices.get(loco.id) ?? startVoice(bus, loco);
  if (!voice) return;
  const starting = Math.max(0, 1 - loco.speed / 7);
  const level = SIMMER_STANDING + STARTING_STEAM * starting * loco.effort;
  voice.output.place(loco.placement);
  voice.simmer.gain.setTargetAtTime(level, bus.ctx.currentTime, SMOOTH);
  drainCylinders(bus.ctx, voice, loco);
  runPump(bus.ctx, voice.pump, loco.speed === 0);
  scheduleBeats(bus.ctx, voice, loco, pace);
}

export function soundLocos(
  locos: AudibleLoco[],
  pace: number,
  chosen?: string,
) {
  const ctx = runningContext();
  const bus = ctx && locoBus(ctx);
  if (!bus) return;
  setBusVolume(bus);
  const loudest = locos.toSorted(byPresence);
  const heard = loudest.filter((l, i) => i < MAX_LOCOS || l.id === chosen);
  const ids = new Set(soundVolume('loco') ? heard.map((l) => l.id) : []);
  for (const [id, voice] of voices)
    if (!ids.has(id)) stopVoice(id, voice, ctx.currentTime);
  for (const loco of heard) if (ids.has(loco.id)) soundLoco(bus, loco, pace);
}

const byPresence = (a: AudibleLoco, b: AudibleLoco) =>
  b.placement.gain - a.placement.gain || a.id.localeCompare(b.id);

export const whistleOutput = (id: string) =>
  voices.get(id)?.output.whistle ?? null;
