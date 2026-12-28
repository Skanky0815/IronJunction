import { saxCoaches, isSaxCoach, type SaxCoach } from '../shared/sax-express';
import { wagonVehicle } from '../simulation/wagon-vehicles';
import { wagonClasses } from '../simulation/wagon-classes';
import type { Vehicle } from '../shared/types';
import type { LabAsset } from './asset-lab-state';
function preview(key: SaxCoach): Vehicle {
  const mixed = key === 'sax10';
  const base = wagonVehicle(
    wagonClasses.find((w) => w.key === key)!,
    {
      id: (mixed ? 'abccu-' : 'abbu-') + saxCoaches[key].number,
      number: saxCoaches[key].number,
      owner: 'K.Sächs.Sts.E.B.',
      administration: 'sachsen',
    },
  );
  return { ...base, facing: mixed ? -1 : 1 };
}
export const saxCoachPreview = () => preview('sax09');
export const mixedCoachPreview = () => preview('sax10');
export const earlyCoachPreview = () => preview('sax503');
export const clerestoryPreview = () => preview('sax250');
export function saxSetup() {
  const key =
    typeof location === 'undefined'
      ? ''
      : (new URLSearchParams(location.search).get('setup') ?? '');
  return isSaxCoach(key) ? key : undefined;
}
export function saxDefaults(): LabAsset[] {
  const key = saxSetup() ?? 'sax09';
  const view = (mode: string, x: number, y: number, angle = 0) => ({
    id: saxCoaches[key].number + '-' + mode,
    kind: 'express:' + key + ':' + mode,
    x,
    y,
    angle,
  });
  return [
    view('model', 0, -9, 0.22),
    view('side', 0, -2),
    view('opposite', 0, 4, Math.PI),
    view('front', -5, 10),
    view('rear', 5, 10),
  ];
}
