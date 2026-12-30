import { isPrussianCc } from '../shared/coach-templates';
import { saxTwo, saxonCc } from './cc-spec';
import { wagonLegends } from './goods-wagon-lettering';
import { ccCells } from './cc-spec';
import type { Container } from './scene';
import { COACH_TEXT } from './compartment-coach-lettering';
import { point } from './modular/assembly';
import { createLegends, wallSpec } from './lettering/lettering';
import type { CcVariant } from './cc-spec';

const NUMBERS: Record<CcVariant, string> = {
  saxC95: '1785',
  saxBC01: '1189',
  sax3322: '3322',
  saxOne: '3323',
  saxBC: '1201',
  saxAB: '201',
  saxBC97: '1101',
  saxAB97: '101',
  saxC13: '3501',
  bcc05: 'Erfurt 305',
  bcc07: 'Erfurt 307',
  bb18: 'Erfurt 218',
  cc18: 'Erfurt 418',
  cc12: 'Erfurt 412',
  cc12a: 'Erfurt 413',
  cc04: 'Erfurt 404',
  cc06: 'Erfurt 406',
  cc: 'Erfurt 252',
  ab4: 'Essen 411',
  abcc: 'Erfurt 126',
};

export function ccNumber(variant: CcVariant, number?: string) {
  const serial = number?.match(/\d+$/)?.[0];
  if (!serial) return NUMBERS[variant];
  if (
    variant === 'bcc05' ||
    variant === 'bcc07' ||
    variant === 'bb18' ||
    isPrussianCc(variant)
  )
    return 'Erfurt ' + serial;
  return saxonCc(variant) ? serial : NUMBERS[variant];
}
export function addCcLettering(
  car: Container,
  variant: CcVariant,
  angle: number,
  sideView: boolean,
  number?: string,
) {
  const sax = saxonCc(variant) ? ccCells(variant) : null;
  const x = saxTwo(variant)
    ? sax![2].start
    : (sax?.find((c) => c.abort)?.x ?? 0);
  const legends = sax
    ? wagonLegends(car, angle, sideView, saxMarks(sax))
    : createLegends(car, sideView);
  for (const side of [-1, 1])
    legends.add(
      {
        ...COACH_TEXT,
        text: ccNumber(variant, number),
      },
      wallSpec(point(x, side * 1.52, 3.22), angle, side, 0.12 / 32),
    );
  legends.mount();
}

export function saxMarks(sax: ReturnType<typeof ccCells>) {
  return [1, sax.length - 1].map((i) => ({
    x: sax[i].start,
    y: 1.48,
    z: 1.745,
    height: 0.31,
    mark: 'sachsen' as const,
  }));
}
