import {
  fromDecibel,
  seededRandom,
  signal,
  SYNTH_RATE,
  type Random,
  type Signal,
} from './resonance';
import { drift, hiss } from './steam-noise';

type Layer = readonly [
  frequency: number,
  q: number,
  level: number,
  depth: number,
  rate: number,
];

const SECONDS = 6;
const OVERLAP = 0.5;
const GAIN = 2.2;
const BUBBLE_SECONDS = 0.12;
const LAYERS: Layer[] = [
  [180, 0.7, -31, 0.3, 2],
  [420, 0.7, -34, 0.3, 3],
  [1100, 0.6, -30, 0.18, 1.2],
  [2600, 0.6, -31, 0.2, 2],
  [5200, 0.8, -36, 0.25, 5],
];

function addLayer(out: Signal, layer: Layer, random: Random) {
  const [frequency, q, level, depth, rate] = layer;
  const noise = hiss(out.length, { frequency, q }, random);
  const swell = drift(out.length, rate, random);
  const gain = fromDecibel(level);
  for (let i = 0; i < out.length; i++)
    out[i] += noise[i] * gain * Math.max(0.1, 1 + depth * swell[i]);
}

function addBubble(out: Signal, at: number, gain: number, random: Random) {
  const frequency = 180 + 420 * random();
  const decay = 0.012 + 0.03 * random();
  const start = Math.round(at * SYNTH_RATE);
  let phase = 0;
  for (let i = 0; i < BUBBLE_SECONDS * SYNTH_RATE; i++) {
    const t = i / SYNTH_RATE;
    phase += (frequency * (1 + 15 * t)) / SYNTH_RATE;
    const shape = Math.min(1, t / 0.003) * Math.exp(-t / decay);
    out[start + i] += Math.sin(6.2832 * phase) * shape * gain;
  }
}

function seamless(out: Signal) {
  const overlap = OVERLAP * SYNTH_RATE;
  const length = out.length - overlap;
  return Float32Array.from({ length }, (_, i) => {
    if (i >= overlap) return out[i] * GAIN;
    const turn = (Math.PI / 2) * (i / overlap);
    const end = out[length + i] * Math.cos(turn);
    return (out[i] * Math.sin(turn) + end) * GAIN;
  });
}

export function simmerTake() {
  const random = seededRandom(11);
  const out = signal(SECONDS * SYNTH_RATE);
  for (const layer of LAYERS) addLayer(out, layer, random);
  for (let t = 0.4; t < SECONDS - 0.4; t += 0.15 + 0.5 * random())
    addBubble(out, t, fromDecibel(-22 - 8 * random()), random);
  return seamless(out);
}
