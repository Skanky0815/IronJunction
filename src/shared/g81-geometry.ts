import { vehicleParts, G81_LENGTH } from './vehicle-parts';
export { G81_LENGTH };
const parts = vehicleParts('Preußische G 8.1', G81_LENGTH);
export const G81_ENGINE_CENTER = parts.find((p) => p.id === 'engine')!.center;
export const G81_TENDER_CENTER = parts.find((p) => p.id === 'tender')!.center;
export const G81_WATER_INLET = { x: -7.62, y: 0, z: 2.585 };
export const G81_COAL = { rear: -7.22, length: 4.02, width: 2.3 };
export function g81CoalHeight(u: number, v: number) {
  const x = G81_COAL.rear + u * G81_COAL.length;
  const slope = Math.max(0, Math.min(1, (x + 3.95) / 0.75));
  return (
    2.9 - 0.16 * slope + 0.33 * Math.sin(u * Math.PI) * Math.sin(v * Math.PI)
  );
}
export const G81_COAL_INLET = {
  x: G81_COAL.rear + G81_COAL.length / 2,
  y: 0,
  z: g81CoalHeight(0.5, 0.5) + 0.03,
};
export function g81ServicePoints(kind: 'water' | 'coal', lift = 0) {
  const inlet = kind === 'water' ? G81_WATER_INLET : G81_COAL_INLET;
  return [
    {
      id: `tender-${kind}`,
      part: 'tender' as const,
      evidence: 'provisional' as const,
      position: { ...inlet, z: inlet.z + lift, x: inlet.x - G81_TENDER_CENTER },
    },
  ];
}

export const G81_SAND_BOXES = [2.05, 4.7];
export const g81SandFill = (index: number) => ({
  x: G81_SAND_BOXES[index],
  y: 0,
  z: 3.765,
});
