import { SYNTH_RATE, type Signal } from './resonance';

export function darken(out: Signal, frequency: number) {
  const follow = 1 - Math.exp((-2 * Math.PI * frequency) / SYNTH_RATE);
  let first = 0;
  let second = 0;
  for (let i = 0; i < out.length; i++) {
    first += follow * (out[i] - first);
    second += follow * (first - second);
    out[i] = second;
  }
  return out;
}

export function seamless(out: Signal, seconds: number, gain: number) {
  const overlap = seconds * SYNTH_RATE;
  const length = out.length - overlap;
  return Float32Array.from({ length }, (_, i) => {
    if (i >= overlap) return out[i] * gain;
    const turn = (Math.PI / 2) * (i / overlap);
    const end = out[length + i] * Math.cos(turn);
    return (out[i] * Math.sin(turn) + end) * gain;
  });
}
