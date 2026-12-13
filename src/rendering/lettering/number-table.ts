import { BufferImageSource } from '../scene';
import { layoutText } from './glyph-layout';
import type { GlyphFont } from './glyph-layout';

export const NUMBER_SLOTS = 16;
export const NUMBER_ROWS = 512;
const data = new Float32Array(NUMBER_ROWS * NUMBER_SLOTS * 4);
const free: number[] = [];
const counters = { writes: 0 };
let source: BufferImageSource | null = null,
  next = 1;

export const numberTable = () =>
  (source ??= new BufferImageSource({
    resource: data,
    width: NUMBER_SLOTS,
    height: NUMBER_ROWS,
    format: 'rgba32float',
    alphaMode: 'no-premultiply-alpha',
    scaleMode: 'nearest',
    autoGenerateMipmaps: false,
  }));

export const claimNumberRow = () =>
  free.pop() ?? (next < NUMBER_ROWS ? next++ : 0);

export function releaseNumberRow(row: number) {
  if (row) free.push(row);
}

export const numberRow = (row: number) =>
  data.subarray(row * NUMBER_SLOTS * 4, (row + 1) * NUMBER_SLOTS * 4);

export const numberWrites = () => counters.writes;

export function writeNumber(row: number, text: string, font: GlyphFont) {
  if (!row) return;
  const { glyphs, width } = layoutText(text.slice(0, NUMBER_SLOTS), { font }),
    slots = numberRow(row);
  slots.fill(0);
  glyphs.forEach(({ code, x }, i) => {
    slots[i * 4] = code;
    slots[i * 4 + 1] = x - width / 2;
  });
  counters.writes++;
  source?.update();
}
