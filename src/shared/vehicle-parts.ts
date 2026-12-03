export type VehiclePartId = 'body' | 'engine' | 'tender';
export const G81_TENDER_FRACTION = 0.356;
export type VehiclePart = { id: VehiclePartId; center: number; length: number };
export function vehicleParts(model: string, length: number): VehiclePart[] {
  if (model !== 'Preußische G 8.1') return [{ id: 'body', center: 0, length }];
  const tender = length * G81_TENDER_FRACTION,
    engine = length - tender;
  return [
    { id: 'engine', center: tender / 2, length: engine },
    { id: 'tender', center: -engine / 2, length: tender },
  ];
}
