import { P8_LENGTH, P8_TENDER_LENGTH } from './p8-geometry';
export type VehiclePartId = 'body' | 'engine' | 'tender';
export const G81_TENDER_FRACTION = 0.356;
export type VehiclePart = { id: VehiclePartId; center: number; length: number };
export function vehicleParts(model: string, length: number): VehiclePart[] {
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
