import {
  threeAxle,
  isThreeAxle,
  type ThreeAxle,
} from '../shared/three-axle-coaches';
import { saxCoaches, isSaxCoach, type SaxCoach } from '../shared/sax-express';
import { wagonVehicle } from '../simulation/wagon-vehicles';
import { wagonClasses } from '../simulation/wagon-classes';
import type { Vehicle } from '../shared/types';
import type { LabAsset } from './asset-lab-state';
function preview(key: Exclude<SaxCoach, 'sax122'>): Vehicle {
  const mixed = key === 'sax10';
  const base = wagonVehicle(
    wagonClasses.find((w) => w.key === key)!,
    {
      id:
        (key === 'sax959'
          ? 'abc4u-'
          : key === 'sax24'
            ? 'a4u-'
            : key === 'sax1808'
              ? 'c4u-'
              : mixed || key === 'sax1047'
                ? 'abccu-'
                : 'abbu-') + saxCoaches[key].number,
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
export const thirdCoachPreview = () => preview('sax1808');
export const lateCoachPreview = () => preview('sax64');
export const sleeperPreview = () => preview('sax1047');
export const salonPreview = () => preview('sax24');
export const middlePreview = () => preview('sax959');
export const studies = ['sax122'] as const;
export function studyCoach(key: ThreeAxle | 'sax122'): Vehicle {
  const spec = isThreeAxle(key) ? threeAxle[key] : saxCoaches.sax122;
  if (isThreeAxle(key))
    return wagonVehicle(
      wagonClasses.find((w) => w.key === key)!,
      {
        id: key,
        number: spec.number,
        owner: key === 'pr1184' ? 'K.P.E.V.' : 'K.Bay.Sts.B.',
        administration: key === 'pr1184' ? 'preussen' : 'bayern',
      },
    );
  const base = saxCoachPreview();
  return {
    ...base,
    model: spec.model,
    length: spec.length,
    id: key,
    number: spec.number,
  };
}
export function saxSetup() {
  const key =
    typeof location === 'undefined'
      ? ''
      : (new URLSearchParams(location.search).get('setup') ?? '');
  return isThreeAxle(key) || isSaxCoach(key) ? key : undefined;
}
export function saxDefaults(): LabAsset[] {
  const key = saxSetup() ?? 'sax09';
  const view = (mode: string, x: number, y: number, angle = 0) => ({
    id:
      (isThreeAxle(key) ? threeAxle[key] : saxCoaches[key]).number + '-' + mode,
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
