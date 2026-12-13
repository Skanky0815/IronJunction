import { CAB_FLOOR, fireboxBackhead } from './cab-interior';
import { box } from './platform-primitives';
import { part, T161 } from './t161-gear';
import { T11 } from './t11-spec';

export function t161Interior() {
  return part('cab-interior', [
    box(-4.17, -1.375, 1.56, 1.83, 2.75, 0.035, CAB_FLOOR, 'platformWood'),
    box(-2.6, -0.75, 1.595, 0.26, 1.5, T161.boilerZ - 1.595, T11.black),
    fireboxBackhead({
      x: -2.606,
      half: 0.78,
      bottom: 1.595,
      shoulder: T161.boilerZ,
      top: T161.boilerZ + 0.815,
    }),
    box(-2.65, -0.27, 1.78, 0.05, 0.54, 0.39, T11.black),
  ]);
}
