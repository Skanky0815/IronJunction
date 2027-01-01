import type { BayTank } from '../shared/bay-tanks';
import { bayTankAnchors, placedBayTank } from '../rendering/bay-tank-model';
import { hoseShapes } from '../rendering/wagon-service-layers';
import { placedStationPerson } from '../rendering/station-people-model';
import { point, transform } from '../rendering/modular/assembly';
import type { LabPreviewState } from './asset-lab-state';
import type { PreviewSpec } from './asset-lab-preview-model';

export const bayTankPreview: PreviewSpec = {
  kind: 'vehicle',
  title: 'Spirituswagen · Pumpenprobe',
  duration: 8,
  states: [
    { value: 'rolling', label: 'Fahrt' },
    { value: 'reverseRolling', label: 'Rückfahrt' },
    { value: 'doorLeft', label: 'Schlauch links' },
    { value: 'doorRight', label: 'Schlauch rechts' },
  ],
};
export function bayTankScene(
  t: BayTank,
  angle: number,
  { elapsed, value }: LabPreviewState,
) {
  const time = elapsed ?? 0;
  if (value === 'rolling' || value === 'reverseRolling')
    return placedBayTank(t, angle, time * (value === 'rolling' ? 5 : -5));
  if (time <= 0 || time >= 8) return placedBayTank(t, angle);
  const side = value === 'doorLeft' ? -1 : 1;
  const { outlet } = bayTankAnchors(t);
  const distance = Math.min(2, time, 8 - time);
  const hose = distance === 2 ? hoseShapes(outlet.x, side, false) : [];
  const origin = transform(
    point(outlet.x - 2.36 + distance, side * 2.15),
    point(),
    angle,
  );
  const yaw =
    angle + (time < 2 ? 0 : time > 6 ? Math.PI : (-side * Math.PI) / 2);
  const step = distance === 2 ? -1 : Math.floor(time * 16) % 16;
  return [
    ...placedBayTank(t, angle, 0, hose),
    ...placedStationPerson('worker', origin, yaw, false, 'original', step),
  ];
}
