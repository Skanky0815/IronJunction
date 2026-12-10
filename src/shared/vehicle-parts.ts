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
export const G81_TENDER_FRACTION = 0.356;
export type VehiclePart = { id: VehiclePartId; center: number; length: number };
export function vehicleParts(model: string, length: number): VehiclePart[] {
  if (model === 'Preußische S 9') return s9Parts(length / S9_LENGTH);
  if (model === 'Preußische G 3') return g3Parts(length / G3_LENGTH);
  if (!['Preußische G 8.1', 'Preußische P 8'].includes(model))
    return [{ id: 'body', center: 0, length }];
  const tender =
      length *
      (model === 'Preußische P 8'
        ? P8_TENDER_LENGTH / P8_LENGTH
        : G81_TENDER_FRACTION),
    engine = length - tender;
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
