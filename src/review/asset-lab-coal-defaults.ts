import { T3_GEOMETRY, T3_COAL_INLET } from '../shared/t3-geometry';
import type { LabAsset } from './asset-lab-state';
export function coalDefaults(): LabAsset[] {
  return [
    { id: 'B01', kind: 'coal', x: 0, y: -5.12, angle: 0 },
    {
      id: 'T01',
      kind: 't3',
      x: -T3_COAL_INLET.x - T3_GEOMETRY.center,
      y: 0,
      angle: 0,
    },
    { id: 'A01', kind: 'coal-track', x: -3, y: -13.6, angle: 0 },
    { id: 'O01', kind: 'coal-wagon', x: -3, y: -13.6, angle: 0 },
  ];
}
