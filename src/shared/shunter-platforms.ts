import { cabStairStand } from './wagon-stairs';
import { t161Entries } from './t161-geometry';
import { t3Entries } from './t3-regional';
import { G9, G71, G72, G73, G82, G83 } from './g9-geometry';
import { G80 } from './g80-geometry';
import { prCompartment } from './pr-local';
import { DII } from './dii-geometry';
import { XVIIIH } from './xviiih-geometry';
import { BAY55 } from './bay55-geometry';
import { G34H } from './g34h-geometry';
import { P35N } from './p35n-geometry';
import { p42Entries } from './p42-family';
import { t13Entries, t13Ladder } from './t13-layout';
import { t12Entries, t9Entries } from './t11-geometry';
import {
  cityOffsets,
  T15_DROP,
  T10_LIFT,
  T8_CAB,
  T7_CAB,
  T7_LOWER,
} from './t11-geometry';
import { p8Entries } from './p8-geometry';
import { earlyEntries, g12Entries } from './g12-family';
import { g12 } from './g12-geometry';
import { VIB } from './vib-geometry';
import { WT5 } from './wt5-geometry';
import { VIC } from './vic-geometry';
import { GT44 } from './gt44-geometry';
import { ITV } from './itv-geometry';
import { R33 } from './r33-geometry';
import { DXI } from './dxi-geometry';
import { gwl, bayPost, localModels, type LocalKey } from './bay-local-spec';
import { ptlEntries, PTL } from './ptl-geometry';
import { S36 } from './s36-geometry';
import { t18Entries, T18 } from './t18-geometry';
import {
  S1,
  G1,
  G2,
  G41,
  G42,
  G43,
  G51,
  G54,
  P1,
  P2,
  P2M,
  P32,
} from './s1-geometry';
import {
  S3,
  S4,
  S51,
  P41,
  VIIIV1,
  S2,
  S7,
  P7,
  P10,
  P6,
  XIIH2,
  P41O,
  S52O,
  S3O,
  S52,
  P42,
  S6,
  S10,
  S102,
  S101,
} from './s3-geometry';
import { T3_GEOMETRY } from './t3-geometry';
import { G3_FRONT, G3_TENDER_FRONT } from './g3-geometry';
import { S9_FRONT, S9_TENDER_FRONT } from './s9-geometry';
export { SHUNTER_PLATFORMS } from './shunter-platform-keys';
export const FRONT_STEP = { reach: 0.32, y: 1.22, top: 0.6, grip: 0.13 };
export function gwlStand(end: number) {
  return { x: end * (gwl.half + 0.4), y: end * 0.92, z: 1.205 };
}
export function postStand(end: number) {
  return end > 0
    ? { x: bayPost.deck + 0.4, y: 0.92, z: 1.205 }
    : {
        x: -bayPost.beam - FRONT_STEP.reach,
        y: -FRONT_STEP.y,
        z: FRONT_STEP.top,
      };
}
export type LocoSlot = { x: number; y: number; z: number; beam: number | null };
export type LocoSlots = { front: LocoSlot; rear: LocoSlot };
function cabLadder(x: number, y: number, z: number): LocoSlots {
  const stand = { x, y, z, beam: null };
  return { front: stand, rear: stand };
}
function slots(x: number, y: number, z: number, rear: number): LocoSlots {
  const slot = (beam: number) => ({
    beam,
    x: beam + Math.sign(beam) * FRONT_STEP.reach,
    y: FRONT_STEP.y,
    z: FRONT_STEP.top,
  });
  return { front: { x, y, z, beam: null }, rear: slot(rear) };
}
export const SHUNTER_LOCO_SLOTS: Record<string, LocoSlots> = {
  ...t3Entries(() =>
    cabLadder(T3_GEOMETRY.frameRear + T3_GEOMETRY.center + 1.035, 1.49, 0.915),
  ),
  [VIB.model]: {
    front: { ...VIB.step, beam: null },
    rear: { ...VIB.step, beam: null },
  },
  [WT5.model]: {
    front: { ...WT5.step, beam: null },
    rear: { ...WT5.step, beam: null },
  },
  [VIC.model]: {
    front: { ...VIC.step, beam: null },
    rear: { ...VIC.step, beam: null },
  },
  [GT44.model]: {
    front: { ...GT44.step, beam: null },
    rear: { ...GT44.step, beam: null },
  },
  [ITV.model]: {
    front: { ...ITV.step, beam: null },
    rear: { ...ITV.step, beam: null },
  },
  [DII.model]: {
    front: { ...DII.step(1), beam: null },
    rear: { ...DII.step(1), beam: null },
  },
  'Bayerische R 3/3': {
    front: { ...R33.step(1), beam: null },
    rear: { ...R33.step(1), beam: null },
  },
  'Bayerische D XI': {
    front: { ...DXI.step(1), beam: null },
    rear: { ...DXI.step(-1), beam: null },
  },
  ...ptlEntries({
    front: { ...PTL.platform(1), beam: null },
    rear: { ...PTL.platform(-1), beam: null },
  }),
  ...t18Entries(cabLadder(T18.shunter.x, T18.shunter.y, T18.shunter.z)),
  ...t161Entries(cabLadder(-3.835, 1.6, 0.773)),
  'Preußische T 0': cabLadder(-2.04, 1.34, 0.82),
  'Preußische T 1': cabLadder(-2.27, 1.34, 0.84),
  'Preußische T 2': cabLadder(-2.69, 1.34, 0.784),
  'Preußische T 4.2': cabLadder(-3.115, 1.45, 0.875),
  'Mecklenburgische T 4': cabLadder(-3.42, 1.38, 0.778),
  'Sächsische IV T': cabLadder(-3.93, 1.37, 0.71),
  'Sächsische V T': cabLadder(-3.71, 1.37, 0.761),
  'Sächsische XI HT': cabLadder(-4.065, 1.45, 0.875),
  'Preußische T 4.3': cabLadder(-3.115, 1.45, 0.875),
  'Preußische T 4.1': cabLadder(-3.115, 1.45, 0.875),
  'Preußische T 11': cabLadder(-2.97, 1.5, 0.955),
  'Preußische T 20': cabLadder(-2.97 - cityOffsets.t20.cab, 1.5, 0.955),
  'Preußische T 16': cabLadder(-2.97 - cityOffsets.t16.cab, 1.5, 0.955),
  'Elsaß-Lothringische T 16': cabLadder(
    -2.97 - cityOffsets.t16.cab,
    1.5,
    0.955,
  ),
  'Preußische T 15': cabLadder(
    -2.97 - cityOffsets.t15.cab,
    1.5,
    0.955 - T15_DROP,
  ),
  'Preußische T 14.1': cabLadder(-2.97 - cityOffsets.t141.cab, 1.5, 0.955),
  'Preußische T 14': cabLadder(-2.97 - cityOffsets.t14.cab, 1.5, 0.955),
  'Elsaß-Lothringische T 14': cabLadder(
    -2.97 - cityOffsets.t14.cab,
    1.5,
    0.955,
  ),
  'Preußische T 10': cabLadder(
    -2.97 - cityOffsets.t10.cab,
    1.5,
    0.955 + T10_LIFT,
  ),
  'Preußische T 8': cabLadder(T8_CAB.door, 1.5, 0.955),
  'Preußische T 7': cabLadder(T7_CAB.door, 1.5, 0.855 - T7_LOWER),
  'Preußische T 6': cabLadder(-2.97 - cityOffsets.t6.cab, 1.5, 0.955),
  'Preußische T 5.2': cabLadder(-2.97 - cityOffsets.t52.cab, 1.5, 0.955),
  'Oldenburgische T 5.1': cabLadder(-2.97 - cityOffsets.t51.cab, 1.5, 0.955),
  'Preußische T 5.1': cabLadder(-2.97 - cityOffsets.t51.cab, 1.5, 0.955),
  'Preußische T 9.1': cabLadder(-2.97 - cityOffsets.t91.cab, 1.5, 0.955),
  'Preußische T 9.2': cabLadder(-2.97 - cityOffsets.t92.cab, 1.5, 0.955),
  ...t13Entries(cabLadder(t13Ladder.x, t13Ladder.y, t13Ladder.z)),
  ...t9Entries(cabLadder(-2.97 - cityOffsets.t93.cab, 1.5, 0.955)),
  ...t12Entries(cabLadder(-2.97 - cityOffsets.t12.cab, 1.5, 0.955)),
  ...earlyEntries(() => slots(-2.83, 1.41, 0.838, -g12.beam)),
  ...g12Entries(() => slots(-2.83, 1.41, 0.838, -g12.beam)),
  'Preußische G 10': slots(-3.211, 1.49, 0.905, -8.806),
  'Elsaß-Lothringische G 10': slots(-3.211, 1.49, 0.905, -8.806),
  [G71.model]: goodsSlots(G71.shift),
  [G72.model]: goodsSlots(G72.shift),
  [G82.model]: slots(-2.9 + G82.endShift, 1.49, 0.905, -8.495 + G82.endShift),
  [G83.model]: slots(-2.9 + G83.endShift, 1.49, 0.905, -8.495 + G83.endShift),
  [G73.model]: goodsSlots(G73.shift),
  [G9.model]: goodsSlots(G9.shift),
  [G80.model]: goodsSlots(0),
  'Preußische G 8.1': slots(-2.9, 1.49, 0.905, -8.495),
  'Elsaß-Lothringische G 8.1': slots(-2.9, 1.49, 0.905, -8.495),
  'Mecklenburgische G 8.1': slots(-2.9, 1.49, 0.905, -8.495),
  ...p8Entries(slots(-2.465, 1.56, 0.92, -8.6425)),
  [XVIIIH.model]: {
    front: { ...XVIIIH.frontStep, beam: null },
    rear: { ...XVIIIH.rearStep, beam: null },
  },
  [BAY55.model]: {
    front: { ...BAY55.frontStep, beam: null },
    rear: { ...BAY55.rearStep, beam: null },
  },
  [G34H.model]: {
    front: { ...G34H.frontStep, beam: null },
    rear: { ...G34H.rearStep, beam: null },
  },
  [P35N.model]: {
    front: { ...P35N.frontStep, beam: null },
    rear: { ...P35N.rearStep, beam: null },
  },
  'Bayerische S 3/6': {
    front: { ...S36.frontStep, beam: null },
    rear: { ...S36.rearStep, beam: null },
  },
  'Preußische S 9': slots(S9_TENDER_FRONT - 0.22, 1.65, 0.94, 0.65 - S9_FRONT),
  'Preußische P 3.1': slots(-1.54, 1.36, 0.88, S1.rear),
  'Mecklenburgische P 3.1': slots(-1.54, 1.36, 0.88, S1.rear),
  'Preußische G 1': slots(G1.tenderFront - 0.341, 1.36, 0.88, G1.rear),
  'Preußische G 2': slots(G2.tenderFront - 0.341, 1.36, 0.88, G2.rear),
  'Preußische G 4.1': slots(G41.tenderFront - 0.341, 1.36, 0.88, G41.rear),
  'Preußische G 4.2': slots(G42.tenderFront - 0.341, 1.36, 0.88, G42.rear),
  'Preußische G 4.3': slots(G43.tenderFront - 0.341, 1.36, 0.88, G43.rear),
  'Preußische G 5.1': slots(G51.tenderFront - 0.341, 1.36, 0.88, G51.rear),
  'Preußische G 5.4': slots(G54.tenderFront - 0.341, 1.36, 0.88, G54.rear),
  'Preußische P 1': slots(P1.tenderFront - 0.341, 1.36, 0.88, P1.rear),
  'Preußische P 2': slots(P2.tenderFront - 0.341, 1.36, 0.88, P2.rear),
  'Mecklenburgische P 2': slots(P2M.tenderFront - 0.341, 1.36, 0.88, P2M.rear),
  'Preußische P 3.2': slots(-1.7, 1.36, 0.88, P32.rear),
  'Preußische S 1': slots(-1.54, 1.36, 0.88, S1.rear),
  'Preußische S 2': slots(-2.415 + S2.shift, 1.344, 0.798, S2.rear + S2.shift),
  'Preußische S 7': slots(-2.415 + S7.shift, 1.344, 0.798, S7.rear + S7.shift),
  'Preußische P 7': slots(-2.415 + P7.shift, 1.344, 0.798, P7.rear + P7.shift),
  'Preußische P 10': slots(
    -2.385 + P10.shift,
    1.35,
    0.715,
    P10.rear + P10.shift,
  ),
  'Preußische P 6': slots(-2.415 + P6.shift, 1.344, 0.798, P6.rear + P6.shift),
  'Preußische S 4': slots(-2.415 + S4.shift, 1.344, 0.798, S4.rear + S4.shift),
  'Elsaß-Lothringische S 5': slots(
    -2.415 + S51.shift,
    1.344,
    0.798,
    S51.rear + S51.shift,
  ),
  'Preußische S 5.1': slots(
    -2.415 + S51.shift,
    1.344,
    0.798,
    S51.rear + S51.shift,
  ),
  ...p42Entries(slots(-2.415 + P42.shift, 1.344, 0.798, P42.rear + P42.shift)),
  'Sächsische VIII V1': slots(
    -2.415 + VIIIV1.shift,
    1.344,
    0.798,
    VIIIV1.rear + VIIIV1.shift,
  ),
  'Sächsische XII H2': slots(
    -2.585 + XIIH2.shift,
    1.344,
    0.798,
    XIIH2.rear + XIIH2.shift,
  ),
  'Preußische P 4.1': slots(
    -2.415 + P41.shift,
    1.344,
    0.798,
    P41.rear + P41.shift,
  ),
  'Oldenburgische P 4.1': slots(
    -2.415 + P41O.shift,
    1.344,
    0.798,
    P41O.rear + P41O.shift,
  ),
  'Oldenburgische S 5.2': slots(
    -2.415 + S52O.shift,
    1.344,
    0.798,
    S52O.rear + S52O.shift,
  ),
  'Oldenburgische S 3': slots(
    -2.415 + S3O.shift,
    1.344,
    0.798,
    S3O.rear + S3O.shift,
  ),
  'Preußische S 5.2': slots(
    -2.415 + S52.shift,
    1.344,
    0.798,
    S52.rear + S52.shift,
  ),
  'Preußische S 6': slots(-2.415 + S6.shift, 1.344, 0.798, S6.rear + S6.shift),
  'Preußische S 10': slots(
    -2.385 + S10.shift,
    1.35,
    0.715,
    S10.rear + S10.shift,
  ),
  'Preußische S 10.2': slots(
    -2.385 + S102.shift,
    1.35,
    0.715,
    S102.rear + S102.shift,
  ),
  'Preußische S 10.1': slots(
    -2.385 + S101.shift,
    1.35,
    0.715,
    S101.rear + S101.shift,
  ),
  'Elsaß-Lothringische S 10.1': slots(
    -2.385 + S101.shift,
    1.35,
    0.715,
    S101.rear + S101.shift,
  ),
  'Elsaß-Lothringische S 10.1 von Borries': slots(
    -2.385 + S101.shift,
    1.35,
    0.715,
    S101.rear + S101.shift,
  ),
  'Preußische S 3': slots(-2.415, 1.344, 0.798, S3.rear),
  'Elsaß-Lothringische S 3': slots(-2.415, 1.344, 0.798, S3.rear),
  'Elsaß-Lothringische S 4': slots(-2.415, 1.344, 0.798, S3.rear),
  'Preußische G 3': slots(G3_TENDER_FRONT - 0.35, 1.45, 0.88, -G3_FRONT + 0.62),
  'Elsaß-Lothringische G 3': slots(
    G3_TENDER_FRONT - 0.35,
    1.45,
    0.88,
    -G3_FRONT + 0.62,
  ),
  'Mecklenburgische G 3': slots(
    G3_TENDER_FRONT - 0.35,
    1.45,
    0.88,
    -G3_FRONT + 0.62,
  ),
};
export const locoSlot = (model: string, end: 1 | -1) =>
  SHUNTER_LOCO_SLOTS[model]?.[end > 0 ? 'front' : 'rear'] ?? null;
export function localDeck(key: LocalKey, end: number) {
  if (key === 'oldPost')
    return {
      x: end * (localModels[key].half + FRONT_STEP.reach),
      y: end * FRONT_STEP.y,
      z: FRONT_STEP.top,
    };
  if (prCompartment(key))
    return { x: end * (localModels[key].half - 0.21), y: end * 1.72, z: 0.715 };
  if (key === 'bayNwl' && end > 0) return cabStairStand(1, 5.15);
  if (end < 0 && (key === 'bayNwl' || key === 'prPwi99' || key === 'prPPost86'))
    return {
      x: -localModels[key].length / 2 + 0.65 - FRONT_STEP.reach,
      y: -FRONT_STEP.y,
      z: FRONT_STEP.top,
    };
  return { x: end * (localModels[key].half + 0.4), y: end * 0.92, z: 1.205 };
}
function goodsSlots(shift: number) {
  return slots(
    -2.9 + G80.jointOffset + G80.shift + shift,
    1.49,
    0.905,
    -8.495 - G80.shift + shift,
  );
}
