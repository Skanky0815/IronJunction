import { expect, it, vi } from 'vitest';
import { recordedExhaust } from '../../src/ui/sound/recorded-exhaust';
import {
  BEATS_PER_TEMPO,
  BEAT_GAPS,
} from '../../src/ui/sound/synth/exhaust-take';

const { readFileSync } = await vi.importActual<{
  readFileSync: (path: string) => Uint8Array;
}>('node:fs');
const file = readFileSync('src/ui/sound/recordings/exhaust.pcm');
const recording = new DataView(file.buffer, file.byteOffset, file.byteLength);

it.each(['express', 'goods', 'tank'] as const)(
  'spielt für %s nur die Aufnahme und blendet jeden Schlag aus',
  (kind) => {
    const { takes } = recordedExhaust(kind, recording);
    expect(takes).toHaveLength(BEATS_PER_TEMPO * BEAT_GAPS.length);
    for (const take of takes) {
      expect(Math.abs(take[0])).toBe(0);
      expect(Math.abs(take[take.length - 1])).toBe(0);
      expect(take.every((v) => Math.abs(v) <= 1)).toBe(true);
      expect(take.some((v) => Math.abs(v) > 0.2)).toBe(true);
    }
    const silent = new DataView(new ArrayBuffer(file.byteLength));
    const blank = recordedExhaust(kind, silent);
    expect(blank.takes.every((take) => take.every((v) => v === 0))).toBe(true);
  },
);
