import { SYNTH_RATE } from './synth/resonance';
import type { Take } from './synth/takes';

const RATE = SYNTH_RATE / 2;
const STEAM = 6 * RATE;
const ROLL = 8 * RATE;
const JOINT = 0.16 * RATE;
export const JOINT_TAKES = 6;
const GRIND_START = STEAM + ROLL + JOINT_TAKES * JOINT;
const SQUEAL_START = GRIND_START + 6 * RATE;
const PUMP_START = SQUEAL_START + 7 * RATE;
const LONG_PUMP_START = PUMP_START + 7 * RATE;
const COUPLE_START = LONG_PUMP_START + 9.4 * RATE;
const COUPLE_LENGTH = 2 * RATE;
const BUFFER_START = COUPLE_START + 2 * COUPLE_LENGTH;
const BUFFER_LENGTH = 0.32 * RATE;
const END = BUFFER_START + 3 * BUFFER_LENGTH;
const DRAIN_LENGTH = 2.8 * RATE;

export function read(data: DataView, start: number, frames: number): Take {
  const out = new Float32Array(frames * 2);
  for (let i = 0; i < frames; i++) {
    const next = (i + 1) % frames;
    const a = data.getInt16(2 * (start + i), true);
    const b = data.getInt16(2 * (start + next), true);
    out[2 * i] = a / 32768;
    out[2 * i + 1] = (a + b) / 65536;
  }
  return out;
}

function couplingClip(data: DataView, start: number, duration: number) {
  const clip = read(
    data,
    COUPLE_START + Math.round(start * RATE),
    Math.round(duration * RATE),
  );
  const fade = Math.round(0.012 * 2 * RATE);
  for (let i = 0; i < fade; i++) {
    clip[i] *= i / fade;
    clip[clip.length - 1 - i] *= i / fade;
  }
  clip[0] = clip[clip.length - 1] = 0;
  return clip;
}

export function runningTakes(data: DataView) {
  if (data.byteLength !== 2 * END) return null;
  return {
    brakeGrind: [read(data, GRIND_START, SQUEAL_START - GRIND_START)],
    brakeSqueal: [read(data, SQUEAL_START, PUMP_START - SQUEAL_START)],
    pump: [
      read(data, PUMP_START, LONG_PUMP_START - PUMP_START),
      read(data, LONG_PUMP_START, COUPLE_START - LONG_PUMP_START),
    ],
    buffer: Array.from({ length: 3 }, (_, i) =>
      read(data, BUFFER_START + i * BUFFER_LENGTH, BUFFER_LENGTH),
    ),
    impact: [couplingClip(data, 0.28, 0.68)],
    couple: [couplingClip(data, 1, 1)],
    uncouple: [read(data, COUPLE_START + COUPLE_LENGTH, COUPLE_LENGTH)],
    simmer: [read(data, 0, STEAM)],
    rumble: [read(data, STEAM, ROLL)],
    railJoint: Array.from({ length: JOINT_TAKES }, (_, i) =>
      read(data, STEAM + ROLL + i * JOINT, JOINT),
    ),
  };
}

export function drainTakes(data: DataView) {
  return data.byteLength === 2 * DRAIN_LENGTH
    ? [read(data, 0, DRAIN_LENGTH)]
    : null;
}

export async function load<T>(url: URL, decode: (data: DataView) => T) {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(5000) });
    if (!response.ok) return null;
    return decode(new DataView(await response.arrayBuffer()));
  } catch {
    return null;
  }
}

export const loadRunning = () =>
  load(new URL('./recordings/running.pcm', import.meta.url), runningTakes);
export const loadDrain = () =>
  load(new URL('./recordings/drain.pcm', import.meta.url), drainTakes);

export function depotTakes(data: DataView) {
  const water = 10 * RATE;
  const coal = 1.5 * RATE;
  if (data.byteLength !== 2 * (water + 2 * coal)) return null;
  return {
    water: [read(data, 0, water)],
    coal: [read(data, water, coal), read(data, water + coal, coal)],
  };
}

export const loadDepot = () =>
  load(new URL('./recordings/depot.pcm', import.meta.url), depotTakes);

export function decodeClips<T extends string>(
  data: DataView,
  entries: readonly (readonly [T, number])[],
) {
  const lengths = entries.map(([, seconds]) =>
    Math.round((seconds * SYNTH_RATE) / 2),
  );
  if (data.byteLength !== 2 * lengths.reduce((a, b) => a + b)) return null;
  let offset = 0;
  return entries.map(([name], i) => {
    const take = read(data, offset, lengths[i]);
    offset += lengths[i];
    return { name, takes: [take] };
  });
}
