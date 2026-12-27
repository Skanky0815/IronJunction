import {
  BEATS_PER_TEMPO,
  BEAT_GAPS,
  type ExhaustKind,
} from './synth/exhaust-take';
import { SYNTH_RATE } from './synth/resonance';
import type { TakeMessage } from './synth/takes';

const FRAMES = Math.round(SYNTH_RATE * 0.3);
const RATE = { goods: 0.91, express: 1, tank: 1.14 } satisfies Record<
  ExhaustKind,
  number
>;

export async function loadExhaust() {
  try {
    const url = new URL('./recordings/exhaust.pcm', import.meta.url);
    const response = await fetch(url, { signal: AbortSignal.timeout(5000) });
    if (!response.ok) return null;
    const data = await response.arrayBuffer();
    return data.byteLength === FRAMES * BEATS_PER_TEMPO * 2
      ? new DataView(data)
      : null;
  } catch {
    return null;
  }
}

function sample(data: DataView, start: number, position: number) {
  const frame = Math.floor(position);
  const a = data.getInt16((start + frame) * 2, true);
  const b = data.getInt16((start + frame + 1) * 2, true);
  return (a + (b - a) * (position - frame)) / 32768;
}

export function recordedExhaust(
  name: ExhaustKind,
  data: DataView,
): TakeMessage {
  const rate = RATE[name];
  const takes = BEAT_GAPS.flatMap((gap) => {
    const length = Math.min(
      Math.floor((FRAMES - 1) / rate),
      Math.round(gap * 0.75 * SYNTH_RATE),
    );
    const fade = Math.round(length * 0.35);
    return Array.from({ length: BEATS_PER_TEMPO }, (_, index) => {
      const start = index * FRAMES;
      const take = new Float32Array(length);
      for (let i = 0; i < length; i++) {
        const tail = Math.min(1, (length - 1 - i) / fade);
        take[i] = sample(data, start, i * rate) * tail;
      }
      return take;
    });
  });
  return { name, takes };
}
