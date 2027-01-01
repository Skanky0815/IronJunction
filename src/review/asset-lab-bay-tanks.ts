import type { BayTank } from '../shared/bay-tanks';
import type { Vehicle } from '../shared/types';
import { kesselAnchors, placedKessel } from '../rendering/kessel-model';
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
export const petroleumPreview: PreviewSpec = {
  ...bayTankPreview,
  title: 'Petroleumwagen · Pumpenprobe',
};
export function tankScene(
  { brakeCab, number, model }: Pick<Vehicle, 'brakeCab' | 'number' | 'model'>,
  angle: number,
  { elapsed, value }: LabPreviewState,
) {
  const time = elapsed ?? 0;
  if (value === 'rolling' || value === 'reverseRolling') {
    const travel = time * (value === 'rolling' ? 5 : -5);
    return placedKessel(brakeCab, angle, number, model, travel);
  }
  if (time <= 0 || time >= 8)
    return placedKessel(brakeCab, angle, number, model);
  const side = value === 'doorLeft' ? -1 : 1;
  const { outlet } = kesselAnchors(brakeCab, model);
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
    ...placedKessel(brakeCab, angle, number, model, 0, hose),
    ...placedStationPerson('worker', origin, yaw, false, 'original', step),
  ];
}

export function bayTankScene(
  t: BayTank,
  angle: number,
  preview: LabPreviewState,
) {
  return tankScene(
    { brakeCab: t.cab, number: t.number, model: t.model },
    angle,
    preview,
  );
}
