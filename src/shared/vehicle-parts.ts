import { G9, G71, G72, G73, G82, G83 } from './g9-geometry';
import { G80 } from './g80-geometry';
import { XVIIIH } from './xviiih-geometry';
import { BAY55 } from './bay55-geometry';
import { G34H } from './g34h-geometry';
import { P35N } from './p35n-geometry';
import { p42Entries } from './p42-family';
import { isP8 } from './p8-geometry';
import { hasG12Chassis } from './g12-family';
import { g12, engineExtension } from './g12-geometry';
import { S36 } from './s36-geometry';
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
import {
  isG3Model,
  G3_ENGINE_CENTER,
  G3_ENGINE_LENGTH,
  G3_LENGTH,
  G3_TENDER_CENTER,
  G3_TENDER_LENGTH,
} from './g3-geometry';
import { P8_LENGTH, P8_TENDER_LENGTH } from './p8-geometry';
import {
  S9_ENGINE_CENTER,
  S9_ENGINE_LENGTH,
  S9_LENGTH,
  S9_TENDER_CENTER,
  S9_TENDER_LENGTH,
} from './s9-geometry';
export type VehiclePartId = 'body' | 'engine' | 'tender';
export const isG10 = (model: string) =>
  model === 'Preußische G 10' || model === 'Elsaß-Lothringische G 10';
export const G10L_LENGTH = 18.912;
export const G81_LENGTH = 18.29;
export const G81_TENDER_FRACTION = 0.356;
export type VehiclePart = { id: VehiclePartId; center: number; length: number };
const expressParts = new Map<
  string,
  Pick<
    typeof S3,
    'engineCenter' | 'tenderCenter' | 'half' | 'joint' | 'tenderFront'
  >
>([
  [XVIIIH.model, XVIIIH],
  [BAY55.model, BAY55],
  [G34H.model, G34H],
  [P35N.model, P35N],
  ['Bayerische S 3/6', S36],
  ['Preußische P 3.1', S1],
  ['Mecklenburgische P 3.1', S1],
  ['Preußische G 1', G1],
  ['Preußische G 2', G2],
  ['Preußische G 4.1', G41],
  ['Preußische G 4.2', G42],
  ['Preußische G 4.3', G43],
  ['Preußische G 5.1', G51],
  ['Preußische G 5.4', G54],
  ['Preußische P 1', P1],
  ['Preußische P 2', P2],
  ['Mecklenburgische P 2', P2M],
  ['Preußische P 3.2', P32],
  ['Preußische S 1', S1],
  ['Preußische S 3', S3],
  ['Elsaß-Lothringische S 3', S3],
  ['Elsaß-Lothringische S 4', S3],
  ['Preußische S 4', S4],
  ['Preußische S 6', S6],
  ['Preußische S 10', S10],
  ['Preußische S 10.2', S102],
  ['Preußische S 10.1', S101],
  ['Elsaß-Lothringische S 10.1', S101],
  ['Elsaß-Lothringische S 10.1 von Borries', S101],
  ...Object.entries(p42Entries(P42)),
  ['Sächsische VIII V1', VIIIV1],
  ['Preußische S 2', S2],
  ['Preußische S 7', S7],
  ['Preußische P 7', P7],
  ['Preußische P 10', P10],
  ['Preußische P 6', P6],
  ['Sächsische XII H2', XIIH2],
  ['Preußische P 4.1', P41],
  ['Oldenburgische P 4.1', P41O],
  ['Oldenburgische S 5.2', S52O],
  ['Oldenburgische S 3', S3O],
  ['Preußische S 5.2', S52],
  ['Preußische S 5.1', S51],
  ['Elsaß-Lothringische S 5', S51],
]);
export function vehicleParts(model: string, length: number): VehiclePart[] {
  const g = expressParts.get(model);
  if (g)
    return [
      { id: 'engine', center: g.engineCenter, length: g.half - g.joint },
      { id: 'tender', center: g.tenderCenter, length: g.half + g.tenderFront },
    ];
  if (model === 'Preußische S 9') return s9Parts(length / S9_LENGTH);
  if (isG3Model(model)) return g3Parts(length / G3_LENGTH);

  return articulatedParts(model, length);
}
function articulatedParts(model: string, length: number): VehiclePart[] {
  const tender = hasG12Chassis(model)
    ? length -
      (g12.length / 2 - g12.joint + engineExtension(length - g12.length))
    : length * tenderFraction(model);
  if (!tender) return [{ id: 'body', center: 0, length }];
  const engine = length - tender;
  return [
    { id: 'engine', center: tender / 2, length: engine },
    { id: 'tender', center: -engine / 2, length: tender },
  ];
}

const s9Parts = (k: number): VehiclePart[] => [
  { id: 'engine', center: S9_ENGINE_CENTER * k, length: S9_ENGINE_LENGTH * k },
  { id: 'tender', center: S9_TENDER_CENTER * k, length: S9_TENDER_LENGTH * k },
];

const g3Parts = (k: number): VehiclePart[] => [
  { id: 'engine', center: G3_ENGINE_CENTER * k, length: G3_ENGINE_LENGTH * k },
  { id: 'tender', center: G3_TENDER_CENTER * k, length: G3_TENDER_LENGTH * k },
];

function tenderFraction(model: string) {
  if (model === G72.model) return G80.tenderLength / G72.length;
  if (model === G83.model) return G83.tenderLength / G83.length;
  if (model === G82.model) return G82.tenderLength / G82.length;
  if (model === G73.model) return G80.tenderLength / G73.length;
  if (model === G71.model) return G80.tenderLength / G71.length;
  if (model === G9.model) return G80.tenderLength / G9.length;
  if (model === G80.model) return G80.tenderLength / G80.length;
  if (isG10(model)) return (G81_LENGTH * G81_TENDER_FRACTION) / G10L_LENGTH;
  if (isP8(model)) return P8_TENDER_LENGTH / P8_LENGTH;
  return model === 'Preußische G 8.1' ||
    model === 'Elsaß-Lothringische G 8.1' ||
    model === 'Mecklenburgische G 8.1'
    ? G81_TENDER_FRACTION
    : 0;
}
