import { placedFlatWagon } from './flat-wagon-model';
import { hrmzUnitParts } from './hrmz-unit';
import { placedG10Parts } from './g10-model';
import { placedOmkParts } from './omk-model';
import { placedOmmkParts } from './ommk-model';
import { placedSmlParts } from './sml-model';
import { placedPwParts } from './pw-model';
import { brakeCabPersonnel } from './brake-cab-personnel';
import type { PlacedPart } from './modular/assembly';

export const BRAKE_CAB_MODELS = {
  smlpr: () => placedFlatWagon('iid5-cab', 'empty'),
  g10: () => placedG10Parts('closed'),
  omk: () => placedOmkParts('cab'),
  ommk: () => placedOmmkParts('normalCab'),
  otmmk: () => placedOmmkParts('highCab'),
  sml: () => placedSmlParts(true, 'empty'),
  pwg: () => placedPwParts(),
  hh: () => hrmzUnitParts(true),
};
export type BrakeCabKind = keyof typeof BRAKE_CAB_MODELS;
const studies = new Map<string, PlacedPart[]>();
const SHELTERS = {
  sml: () => placedSmlParts(true, 'empty', 0, 'shelter'),
};

export function brakeCabStudy(variant: string) {
  if (!variant.startsWith('brake-cab-')) return undefined;
  const kind = variant.replace('brake-cab-', '').split('-')[0] as BrakeCabKind;
  const shelter = variant.includes('-shelter');
  const build = shelter
    ? SHELTERS[kind as keyof typeof SHELTERS]
    : BRAKE_CAB_MODELS[kind];
  if (!build) return undefined;
  let study = studies.get(variant);
  if (!study) {
    const parts = build();
    const body = variant.includes('-cutaway')
      ? parts.filter((part) => !cabRoof(part, kind))
      : parts;
    study = [
      ...body,
      ...brakeCabPersonnel(
        parts,
        variant.includes('-loco-left') ? -1 : 1,
        shelter,
      ),
    ];
    studies.set(variant, study);
  }
  return study;
}

function cabRoof(part: PlacedPart, kind: BrakeCabKind) {
  return (
    ['brake-cab-roof', 'brake-roof', 'brake-shelter-roof'].some((suffix) =>
      part.id.endsWith(suffix),
    ) ||
    (kind === 'pwg' && part.id === 'pw:cab-roof') ||
    (kind === 'smlpr' && part.id.startsWith('flat:cab-roof'))
  );
}
