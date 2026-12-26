export const SYNTH_RATE = 48000;

export type Random = () => number;
export type Signal = Float64Array<ArrayBuffer>;
type Mode = readonly [frequency: number, ring: number, gain: number];
type Bands = readonly number[];
export type Window = readonly [from: number, to: number];
export type Corpus = {
  counts: Bands;
  rings: Bands;
  levels: Bands;
  window: Window;
};
type Impact = { at: number; force: number; ms: number; rough?: number };

const BAND_EDGES = [60, 125, 250, 500, 1000, 2000, 4000, 8000, 15500];
const DECAY_60_DB = 6.9078;

export const signal = (length: number) => new Float64Array(Math.floor(length));
export const fromDecibel = (level: number) => 10 ** (level / 20);

export function seededRandom(seed: number): Random {
  let state = seed | 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function gauss(random: Random) {
  return (
    Math.sqrt(-2 * Math.log(random() + 1e-9)) * Math.cos(6.2832 * random())
  );
}

export function strike(force: Signal, impact: Impact, random: Random) {
  const { at, ms, rough = 0.5 } = impact;
  const count = Math.max(4, Math.round((ms / 1000) * SYNTH_RATE));
  const start = Math.round(at * SYNTH_RATE);
  for (let i = 0; i < count && start + i < force.length; i++)
    force[start + i] +=
      (impact.force *
        Math.sin((Math.PI * i) / count) *
        (1 + rough * gauss(random))) /
      Math.sqrt(count);
}

export function mix(out: Signal, part: Signal, at: number) {
  const start = Math.round(at * SYNTH_RATE);
  const count = Math.min(part.length, out.length - start);
  for (let i = 0; i < count; i++) out[start + i] += part[i];
}

function loudness(y: Signal, [from, to]: Window) {
  const start = Math.round(from * SYNTH_RATE);
  const end = Math.min(y.length, Math.round(to * SYNTH_RATE));
  let sum = 0;
  for (let i = start; i < end; i++) sum += y[i] * y[i];
  return Math.sqrt(sum / (end - start)) + 1e-12;
}

export function resonate(force: Signal, modes: readonly Mode[]) {
  const y = signal(force.length);
  for (const [frequency, ring, gain] of modes) {
    const pole = Math.exp(-DECAY_60_DB / (ring * SYNTH_RATE));
    const turn = 2 * pole * Math.cos((2 * Math.PI * frequency) / SYNTH_RATE);
    const damp = pole * pole;
    let last = 0;
    let before = 0;
    for (let i = 0; i < force.length; i++) {
      const value = turn * last - damp * before + gain * force[i];
      before = last;
      last = value;
      y[i] += value;
    }
  }
  return y;
}

export function mixLevelled(
  out: Signal,
  part: Signal,
  level: number,
  window: Window,
) {
  const gain = fromDecibel(level) / loudness(part, window);
  for (let i = 0; i < part.length; i++) out[i] += part[i] * gain;
}

function bandModes(corpus: Corpus, band: number, random: Random) {
  const count = corpus.counts[band];
  const low = BAND_EDGES[band];
  const span = BAND_EDGES[band + 1] / low;
  return Array.from({ length: count }, (_, k): Mode => {
    const frequency = low * span ** ((k + random()) / count);
    const ring = corpus.rings[band] * (0.55 + 0.9 * random());
    const sign = random() < 0.5 ? -1 : 1;
    const shape = Math.sin((2 * Math.PI * frequency) / SYNTH_RATE);
    return [frequency, ring, sign * (0.35 + random()) * shape];
  });
}

export function vibrate(force: Signal, corpus: Corpus, random: Random) {
  const out = signal(force.length);
  for (let band = 0; band < BAND_EDGES.length - 1; band++) {
    const part = resonate(force, bandModes(corpus, band, random));
    mixLevelled(out, part, corpus.levels[band], corpus.window);
  }
  return out;
}
