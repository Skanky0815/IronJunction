import { point } from './modular/assembly';
import type { Part } from './modular/assembly';
import { COACH_LIVERIES } from './compartment-coach-spec';

export type CcVariant = 'cc' | 'abcc';
export const CC = {
  length: 18.6,
  halfBody: 8.55,
  pivot: 6.15,
  axleBase: 2.5,
  cabShift: 3.3,
};
export const CC_VARIANTS = {
  cc: {
    label: 'CC · III. Klasse',
    classes: Array.from({ length: 11 }, () => '3'),
  },
  abcc: {
    label: 'ABC4 · I./II./III. Klasse',
    classes: ['3', '3', '3', '2', '2', '1', '2', '2', '2', '3', '3', '3'],
  },
};
export const ccColor = (c: string) =>
  c === '1' || c === '2' ? COACH_LIVERIES.b3.color : COACH_LIVERIES.c3.color;
const CC_LAYOUT = Array.from({ length: 11 }, (_, i) => ({
  klass: '3',
  weight: 1,
  abort: i === 2 || i === 8,
}));
const ABC4_LAYOUT = CC_VARIANTS.abcc.classes.map((klass, index) => ({
  klass,
  weight: 1,
  abort: [1, 4, 7, 10].includes(index),
}));
const pitch = (16.29 - 2 * 0.275 - 1.26) / 10;
const first = -8.55 + 0.275 + 0.63;
export function ccCells(variant: CcVariant) {
  const layout = variant === 'cc' ? CC_LAYOUT : ABC4_LAYOUT;
  const centers = layout.map((_, i) =>
    variant === 'cc' ? first + i * pitch : abc4Center(i, first, pitch),
  );
  return layout.map((c, index) => {
    const x = centers[index];
    const start =
      index === 0 ? first - pitch / 2 : (centers[index - 1] + x) / 2;
    const end =
      index === layout.length - 1
        ? x + pitch / 2
        : (x + centers[index + 1]) / 2;
    return {
      start,
      width: end - start,
      x,
      class: c.klass,
      color: ccColor(c.klass),
      index,
      abort: c.abort,
      separators: variant === 'cc',
      windowLeft:
        variant === 'cc' || c.klass !== '3' || !layout[index - 1]?.abort,
      windowRight:
        variant === 'cc' || c.klass !== '3' || !layout[index + 1]?.abort,
    };
  });
}
function abc4Center(index: number, first: number, pitch: number) {
  const last = first + 10 * pitch;
  const spacing = 0.34 + 0.22 + 0.24;
  if (index <= 2) return first + index * spacing;
  if (index >= 9) return last - (11 - index) * spacing;
  const left = first + 2 * spacing,
    right = last - 2 * spacing;
  return left + ((index - 2) * (right - left)) / 7;
}
export const ccPart = (
  id: string,
  shapes: Part['shapes'],
  origin = point(),
): Part => ({ id: 'cc:' + id, parent: 'cc', origin, shapes });
export type CcCell = ReturnType<typeof ccCells>[number];
