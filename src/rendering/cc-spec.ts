import { COACH_TEMPLATES } from '../shared/coach-templates';
import { ab4Cells } from './ab4-layout';
import { point } from './modular/assembly';
import type { Part } from './modular/assembly';
import { COACH_LIVERIES } from './compartment-coach-spec';

export type SaxTwo = 'saxC95' | 'saxBC01';
export function saxTwo(v: CcVariant): v is SaxTwo {
  return v === 'saxC95' || v === 'saxBC01';
}
export type CcVariant =
  | SaxTwo
  | 'cc'
  | 'abcc'
  | 'ab4'
  | 'bb18'
  | 'cc18'
  | 'cc12'
  | 'cc12a'
  | 'cc04'
  | 'cc06'
  | 'bcc05'
  | 'bcc07'
  | 'sax3322'
  | 'saxOne'
  | 'saxBC'
  | 'saxAB'
  | 'saxC13'
  | 'saxBC97'
  | 'saxAB97';
export function saxonCc(
  v: CcVariant,
): v is
  | SaxTwo
  | 'sax3322'
  | 'saxOne'
  | 'saxBC'
  | 'saxAB'
  | 'saxC13'
  | 'saxBC97'
  | 'saxAB97' {
  return (
    saxTwo(v) ||
    v === 'sax3322' ||
    v === 'saxOne' ||
    v === 'saxBC' ||
    v === 'saxAB' ||
    v === 'saxC13' ||
    v === 'saxBC97' ||
    v === 'saxAB97'
  );
}
export const CC = {
  length: COACH_TEMPLATES.cc.length,
  halfBody: 8.525,
  pivot: COACH_TEMPLATES.cc.bogieBase / 2,
  axleBase: 2.5,
  cabShift: 3.275,
};
export function ccDimensions(variant: CcVariant) {
  const prototype = saxTwo(variant)
    ? {
        length: COACH_TEMPLATES[variant].length,
        bogieBase: COACH_TEMPLATES[variant].axleBase,
        axleBase: 0,
      }
    : COACH_TEMPLATES[
        variant === 'saxOne' ? 'sax3322' : variant === 'abcc' ? 'abc4' : variant
      ];
  const extension = (prototype.length - 18.6) / 2;
  return {
    ...CC,
    axleBase: prototype.axleBase,
    length: prototype.length,
    halfBody: 8.55 + extension,
    pivot: prototype.bogieBase / 2,
    cabShift: 3.3 + extension,
    extension,
  };
}
export const sax3322Green = 0x46533f;
const bccClasses = ['3', '3', '3', '3', '3', '3', '3', '3', '2', '2', '2', '2'];
export const CC_VARIANTS = {
  saxC95: {
    label: 'C Sa 95 · Sachsen 1785 · III. Klasse',
    classes: ['3', '3', '3', '3', '3'],
  },
  saxBC01: {
    label: 'BC · Sachsen 1189 · II./III. Klasse',
    classes: ['2', '2', '3', '3', '3'],
  },
  saxAB97: {
    label: 'B4 Sa 97 · Sachsen 101 · I./II. Klasse',
    classes: ['2', '2', '1', '2', '2', '2'],
  },
  saxBC97: {
    label: 'BC4 Sa 97 · Sachsen 1101 · II./III. Klasse',
    classes: ['3', '3', '3', '3', '3', '2', '2', '2'],
  },
  saxC13: {
    label: 'C4 Sa 13 · Sachsen 3501 · III. Klasse',
    classes: Array.from({ length: 9 }, () => '3'),
  },
  saxAB: {
    label: 'ABB · B4 Sa 11 · I./II. Klasse',
    classes: ['2', '2', '2', '1', '1', '2', '2', '2'],
  },
  saxBC: {
    label: 'BCC · BC4 Sa 13 · II./III. Klasse',
    classes: ['3', '3', '3', '3', '3', '2', '2', '2', '2'],
  },
  saxOne: {
    label: 'C4 Sa 11 · Sachsen 3323 · ein Zwischenabteil · III. Klasse',
    classes: Array.from({ length: 10 }, () => '3'),
  },
  sax3322: {
    label: 'C4 Sa 11 · Sachsen 3322 · III. Klasse',
    classes: Array.from({ length: 10 }, () => '3'),
  },
  cc: {
    label: 'CC · III. Klasse',
    classes: Array.from({ length: 11 }, () => '3'),
  },
  bb18: {
    label: 'BB · B4 Pr 18 · II. Klasse',
    classes: Array.from({ length: 10 }, () => '2'),
  },
  cc18: {
    label: 'CC · C4 Pr 18 · III. Klasse',
    classes: Array.from({ length: 13 }, () => '3'),
  },
  cc12: {
    label: 'CC pr 12 · Ib 4a II · III. Klasse',
    classes: Array.from({ length: 13 }, () => '3'),
  },
  cc12a: {
    label: 'CC pr 12a · Ib 4a III · III. Klasse',
    classes: Array.from({ length: 13 }, () => '3'),
  },
  cc04: {
    label: 'CC pr 04 · Ib 4 · III. Klasse',
    classes: Array.from({ length: 14 }, () => '3'),
  },
  cc06: {
    label: 'CC pr 06 · Ib 4a · III. Klasse',
    classes: Array.from({ length: 14 }, () => '3'),
  },
  bcc05: { label: 'BCC pr 05 · Ib 3 · II./III. Klasse', classes: bccClasses },
  bcc07: { label: 'BCC pr 07 · Ib 3a · II./III. Klasse', classes: bccClasses },
  ab4: {
    label: 'AB4 · I./II. Klasse',
    classes: ['2', '2', '2', '1', '1', '1', '2', '2', '2', '2'],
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
const pitch = (16.24 - 2 * 0.275 - 1.26) / 10;
const first = -CC.halfBody + 0.275 + 0.63;
function twoCells(v: SaxTwo) {
  const half = ccDimensions(v).halfBody;
  let edge = -half + 0.12;
  const third =
    (2 * half - 0.24 - (v === 'saxC95' ? 0 : 3.72)) / (v === 'saxC95' ? 5 : 3);
  return CC_VARIANTS[v].classes.map((klass, index) => {
    const start = edge,
      width = klass === '2' ? 1.86 : third;
    edge += width;
    return {
      index,
      abort: false,
      start,
      width,
      x: start + width / 2,
      class: klass,
      color: sax3322Green,
      separators: true,
      windowLeft: true,
      windowRight: true,
    };
  });
}
export function shortBogieCc(
  v: CcVariant,
): v is 'cc12' | 'cc12a' | 'bb18' | 'cc18' {
  return v === 'bb18' || v === 'cc18' || v === 'cc12' || v === 'cc12a';
}
export function ccCells(variant: CcVariant) {
  if (saxTwo(variant)) return twoCells(variant);
  if (variant === 'saxAB' || variant === 'saxBC97' || variant === 'saxAB97')
    return mixedSaxonCells(variant);
  if (saxonCc(variant))
    return saxonCells(
      variant === 'saxOne' ? 7 : 8,
      ccDimensions(variant).extension,
      variant,
    );
  if (
    shortBogieCc(variant) ||
    variant === 'bcc05' ||
    variant === 'bcc07' ||
    variant === 'cc04' ||
    variant === 'cc06'
  )
    return laterCells(variant);
  if (variant === 'ab4') return ab4Cells();
  return prussianCells(variant);
}
type LaterCc =
  'bb18' | 'cc18' | 'bcc05' | 'bcc07' | 'cc04' | 'cc06' | 'cc12' | 'cc12a';
function toiletPositions(variant: LaterCc) {
  if (variant === 'bb18') return [2, 5, 7];
  if (variant === 'bcc05' || variant === 'bcc07') return [2, 6, 9];
  return shortBogieCc(variant) ? [1, 4, 8, 11] : [1, 4, 7, 10, 12];
}
function laterCells(variant: LaterCc) {
  const mixed = variant === 'bcc05' || variant === 'bcc07';
  const toilets = toiletPositions(variant);
  const spec = ccDimensions(variant);
  let edge = -spec.halfBody + 0.275;
  const available = 16.29 + 2 * spec.extension - 0.55 - toilets.length * 0.76;
  const second = mixed ? 1.72 : available / 7;
  const third = mixed ? (available - 3 * second) / 6 : available / 9;
  return CC_VARIANTS[variant].classes.map((klass, index) => {
    const abort = toilets.includes(index);
    const width = abort ? 0.76 : klass === '2' ? second : third;
    const start = edge;
    edge += width;
    return {
      start,
      width,
      x: start + width / 2,
      class: klass,
      color: ccColor(klass),
      index,
      abort,
      separators: true,
      windowLeft: true,
      windowRight: true,
    };
  });
}
function prussianCells(variant: 'cc' | 'abcc') {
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

function saxonCells(second: number, extra: number, variant: CcVariant) {
  const mixed = variant === 'saxBC',
    short = variant === 'saxC13';
  let edge = -8.385 - extra;
  return Array.from({ length: mixed || short ? 11 : 12 }, (_, index) => {
    const abort = index === (short ? 4 : 5) || index === (short ? 6 : second);
    const secondClass = mixed && index > 5 && !abort;
    const compartmentWidth = mixed
      ? secondClass
        ? 1.965
        : 1.58
      : (14.25 + 2 * extra) / (short ? 9 : 10);
    const width = abort ? 0.86 : compartmentWidth,
      start = edge;
    edge += width;
    return {
      index,
      abort,
      start,
      width,
      x: start + width / 2,
      class: secondClass ? '2' : '3',
      color: sax3322Green,
      separators: true,
      windowLeft: !abort,
      windowRight: !abort,
    };
  });
}

function mixedWidth(klass: string, second: number, third: number) {
  return klass === '1' ? 2.26 : klass === '3' ? third : second;
}
type MixedSaxon = 'saxAB' | 'saxBC97' | 'saxAB97';
function mixedLayout(variant: MixedSaxon, length: number) {
  if (variant === 'saxBC97')
    return {
      toilets: [2, 6, 9],
      regular: 1.8,
      third: (length - 3 * 0.86 - 3 * 1.8) / 5,
    };
  const compact = variant === 'saxAB97';
  const toilets = compact ? [2, 4, 7] : [3, 6];
  const regular =
    (length - toilets.length * 0.86 - (compact ? 1 : 2) * 2.26) /
    (compact ? 5 : 6);
  return { regular, third: 0, toilets };
}
function mixedSaxonCells(variant: MixedSaxon) {
  const extra = ccDimensions(variant).extension;
  const { regular, third, toilets } = mixedLayout(variant, 15.97 + 2 * extra);
  let edge = -8.385 - extra;
  const classes = CC_VARIANTS[variant].classes;
  let door = 0;
  return Array.from({ length: classes.length + toilets.length }, (_, index) => {
    const abort = toilets.includes(index);
    const klass = abort ? '2' : classes[door++];
    const width = abort ? 0.86 : mixedWidth(klass, regular, third);
    const start = edge;
    edge += width;
    return {
      index,
      abort,
      start,
      width,
      x: start + width / 2,
      class: klass,
      color: sax3322Green,
      separators: true,
      windowLeft: !abort,
      windowRight: !abort,
    };
  });
}
