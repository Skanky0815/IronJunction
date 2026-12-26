import {
  gauss,
  seededRandom,
  signal,
  SYNTH_RATE,
  type Random,
  type Signal,
} from './resonance';

const REFLECTIONS_MS = [3.1, 4.7, 7.3, 9.8, 12.9, 17.2, 22.5];

function reorder(re: Signal, im: Signal) {
  for (let i = 1, j = 0; i < re.length; i++) {
    let bit = re.length >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i >= j) continue;
    [re[i], re[j]] = [re[j], re[i]];
    [im[i], im[j]] = [im[j], im[i]];
  }
}

function transform(re: Signal, im: Signal) {
  reorder(re, im);
  for (let size = 2; size <= re.length; size <<= 1)
    for (let k = 0; k < size / 2; k++) {
      const angle = (-2 * Math.PI * k) / size;
      const c = Math.cos(angle);
      const s = Math.sin(angle);
      for (let i = k; i < re.length; i += size) {
        const q = i + size / 2;
        const x = re[q] * c - im[q] * s;
        const y = re[q] * s + im[q] * c;
        re[q] = re[i] - x;
        im[q] = im[i] - y;
        re[i] += x;
        im[i] += y;
      }
    }
}

function echo(seconds: number, random: Random) {
  const out = signal(Math.round(seconds * 1.2 * SYNTH_RATE));
  for (const ms of REFLECTIONS_MS) {
    const at = Math.round(((ms * (0.9 + 0.2 * random())) / 1000) * SYNTH_RATE);
    out[at] += (random() < 0.5 ? -1 : 1) * 0.55 * Math.exp(-ms / 14);
  }
  let soft = 0;
  for (let i = Math.round(0.006 * SYNTH_RATE); i < out.length; i++) {
    soft += (0.75 - (0.6 * i) / out.length) * (gauss(random) - soft);
    out[i] += soft * 0.06 * Math.exp((-6.9 * i) / (seconds * SYNTH_RATE));
  }
  return out;
}

function convolve(x: Signal, response: Signal) {
  const length = x.length + response.length;
  const size = 2 ** Math.ceil(Math.log2(length));
  const [re, im, hr, hi] = Array.from({ length: 4 }, () => signal(size));
  re.set(x);
  hr.set(response);
  transform(re, im);
  transform(hr, hi);
  for (let i = 0; i < size; i++) {
    const real = re[i] * hr[i] - im[i] * hi[i];
    im[i] = -(re[i] * hi[i] + im[i] * hr[i]);
    re[i] = real;
  }
  transform(re, im);
  return re.slice(0, length).map((value) => value / size);
}

export function inRoom(
  x: Signal,
  { wet, seconds }: { wet: number; seconds: number },
  random: Random,
) {
  const y = convolve(x, echo(seconds, random));
  for (let i = 0; i < y.length; i++)
    y[i] = (x[i] ?? 0) * (1 - wet * 0.3) + wet * y[i];
  return y;
}

export const outdoorEcho = () => echo(1.2, seededRandom(11));
