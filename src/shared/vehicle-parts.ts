import { isP8 } from './p8-geometry';
import { hasG12Chassis } from './g12-family';
import { g12, engineExtension } from './g12-geometry';
import { S36 } from './s36-geometry';
import { S1 } from './s1-geometry';
import {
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
export const G10L_LENGTH = 18.912;
export const G81_LENGTH = 18.29;
export const G81_TENDER_FRACTION = 0.356;
export type VehiclePart = { id: VehiclePartId; center: number; length: number };
export function vehicleParts(model: string, length: number): VehiclePart[] {
  if (model === 'Bayerische S 3/6')
    return [
      { id: 'engine', center: S36.engineCenter, length: S36.half - S36.joint },
      {
        id: 'tender',
        center: S36.tenderCenter,
        length: S36.half + S36.tenderFront,
      },
    ];
  if (model === 'Preußische S 1')
    return [
      { id: 'engine', center: S1.engineCenter, length: S1.half - S1.joint },
      {
        id: 'tender',
        center: S1.tenderCenter,
        length: S1.half + S1.tenderFront,
      },
    ];
  if (model === 'Preußische S 9') return s9Parts(length / S9_LENGTH);
  if (model === 'Preußische G 3') return g3Parts(length / G3_LENGTH);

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
  if (model === 'Preußische G 10')
    return (G81_LENGTH * G81_TENDER_FRACTION) / G10L_LENGTH;
  if (isP8(model)) return P8_TENDER_LENGTH / P8_LENGTH;
  return model === 'Preußische G 8.1' ? G81_TENDER_FRACTION : 0;
}
