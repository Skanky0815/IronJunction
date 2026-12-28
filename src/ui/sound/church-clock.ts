import type { Point } from '../../shared/types';
import { nearest } from './nature-sites';
import type { Ears } from './sound-ears';
import { takeBuffer } from './sound-takes';

const INTERVAL = 2.15;
type Peal = {
  gain: GainNode;
  pan: StereoPannerNode;
  filter: BiquadFilterNode;
  strikes: AudioBufferSourceNode[];
  end: number;
};
let last: number | undefined;
let peal: Peal | undefined;

export function hourStrikes(before: number | undefined, time: number) {
  if (before === undefined || time <= before || time - before > 5) return 0;
  const hour = Math.floor(time / 3600);
  return Math.floor(before / 3600) === hour ? 0 : hour % 12 || 12;
}

export function silenceChurch() {
  last = undefined;
  if (!peal) return;
  const now = peal.gain.context.currentTime;
  peal.gain.gain.setTargetAtTime(0, now, 0.06);
  for (const strike of peal.strikes) strike.stop(now + 0.32);
  peal = undefined;
}

function begin(ctx: AudioContext, count: number) {
  const buffer = takeBuffer(ctx, 'churchBell');
  if (!buffer) return;
  const gain = ctx.createGain();
  const pan = ctx.createStereoPanner();
  const filter = ctx.createBiquadFilter();
  gain.gain.value = 0;
  filter.Q.value = -3;
  filter.connect(pan).connect(gain).connect(ctx.destination);
  const start = ctx.currentTime + 0.06;
  const strikes = Array.from({ length: count }, (_, i) => {
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(filter);
    source.start(start + i * INTERVAL);
    return source;
  });
  const end = start + (count - 1) * INTERVAL + buffer.duration;
  return { gain, pan, filter, strikes, end };
}

export function churchClock(
  ctx: AudioContext,
  time: number,
  ears: Ears,
  towers: Point[],
  volume: number,
) {
  if (last !== undefined && (time < last || time - last > 5)) silenceChurch();
  const count = hourStrikes(last, time);
  last = time;
  if (count && towers.length) peal = begin(ctx, count);
  if (!peal) return;
  const now = ctx.currentTime;
  if (now >= peal.end) {
    peal = undefined;
    return;
  }
  const { point, weight } = nearest(ears.at, towers, 750);
  const pan = point ? 0.68 * Math.tanh(ears.side(point)) : 0;
  const distance = point
    ? Math.hypot(point.x - ears.at.x, point.y - ears.at.y, ears.height)
    : 750;
  const gain = (0.36 * volume * weight) / (1 + distance / 180);
  peal.gain.gain.setTargetAtTime(gain, now, 0.05);
  peal.pan.pan.setTargetAtTime(pan, now, 0.1);
  peal.filter.frequency.setTargetAtTime(9500 / (1 + distance / 120), now, 0.08);
}
