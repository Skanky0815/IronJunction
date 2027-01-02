import { schwerinVehicle } from './schwerin';
import { isPrussianPlatform } from '../shared/prussian-three-axle';
import {
  threeAxle,
  isThreeAxle,
  type ThreeAxle,
} from '../shared/three-axle-coaches';
import { saxCoaches, isSaxCoach, type SaxCoach } from '../shared/sax-express';
import { salonPreview as oldSalonPreview } from './oldenburg-coaches';
import { wagonVehicle } from '../simulation/wagon-vehicles';
import { wagonClasses } from '../simulation/wagon-classes';
import type { Vehicle } from '../shared/types';
import type { LabAsset } from './asset-lab-state';
function preview(key: SaxCoach): Vehicle {
  const mixed = key === 'sax10';
  const base = wagonVehicle(
    wagonClasses.find((w) => w.key === key)!,
    {
      id:
        (key === 'sax959' || key === 'sax961'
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
export const electricPreview = () => preview('sax961');
export const middlePreview = () => preview('sax959');
export function studyCoach(key: ThreeAxle | 'sax122'): Vehicle {
  if (key === 'mffed3i') return schwerinVehicle(key);
  if (key === 'sax122') return preview(key);
  if (key === 'old90' || key === 'old91') return oldSalonPreview(key);
  const spec = threeAxle[key];
  return wagonVehicle(
    wagonClasses.find((w) => w.key === key)!,
    {
      id: key,
      number: spec.number,
      owner: isPrussianPlatform(key) ? 'K.P.E.V.' : 'K.Bay.Sts.B.',
      administration: isPrussianPlatform(key) ? 'preussen' : 'bayern',
    },
  );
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
