import { hash } from './steam-noise';

export const BEATS_PER_TURN = 4;
export const MAX_BEAT_RATE = 8;
export const MAX_BEATS_PER_STEP = 16;
export const LOCO_BUDGET = 192;
export const STILL = 0.02;
export const COASTING = -0.02;
export const FULL_EFFORT = 0.25;
export const DRAIN_DISTANCE = 14;
export const DRAIN_STAND = 30;
export const VALVE_STAND = 300;
export const VALVE_PERIOD = 240;
export const VALVE_LENGTH = 8;
export const VALVE_CHANCE = 0.35;
export const MAX_TICKS = 8;
export const RATES = { drift: 3, idle: 2.5, firing: 4, valve: 14, drain: 9 };
export const MIN_LOD = 0.3;
export const FULL_DETAIL_SCALE = 10;

const QUARTER = (2 * Math.PI) / BEATS_PER_TURN;

export function beatsBetween(from: number, to: number) {
  return Math.abs(Math.floor(to / QUARTER) - Math.floor(from / QUARTER));
}

export function beatRate(from: number, to: number, seconds: number) {
  return Math.abs(to - from) / QUARTER / seconds;
}

export function beatStride(rate: number, lod: number) {
  return Math.max(1, Math.ceil(rate / (MAX_BEAT_RATE * lod)));
}

export function effortOf(acceleration: number) {
  return Math.min(1, Math.max(0, acceleration / FULL_EFFORT));
}

export function ticksBetween(from: number, to: number, rate: number) {
  const last = Math.floor(to * rate),
    first = Math.max(Math.floor(from * rate) + 1, last - MAX_TICKS + 1),
    times: number[] = [];
  for (let k = first; k <= last; k++) times.push(k / rate);
  return times;
}

export function valveOpen(seed: number, time: number) {
  const slot = Math.floor(time / VALVE_PERIOD);
  if (hash(seed, slot * 2) >= VALVE_CHANCE) return false;
  const start =
    slot * VALVE_PERIOD +
    hash(seed, slot * 2 + 1) * (VALVE_PERIOD - VALVE_LENGTH);
  return time >= start && time < start + VALVE_LENGTH;
}

export function detail(scale: number) {
  return Math.min(1, Math.max(MIN_LOD, scale / FULL_DETAIL_SCALE));
}
