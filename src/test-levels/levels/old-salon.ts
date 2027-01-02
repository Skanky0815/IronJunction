import { regionalPassenger } from '../../review/s3-vehicle';
import {
  salonKeys,
  salonPreview,
  oldPostPreview,
  oldPreview,
} from '../../review/oldenburg-coaches';
import type { TestLevel } from '../kit';
import { scene } from './wue08';
export const level: TestLevel = {
  id: 'old-salon',
  title: { name: 'Oldenburg', kind: 'Salon3 · 1 und 26' },
  build: () =>
    scene(
      salonKeys.toReversed().map(salonPreview),
      'Oldenburg · Salonwagen',
      'oldenburg',
    ),
};

export function levels(): TestLevel[] {
  return [
    {
      id: 'old-post',
      title: { name: 'Oldenburg', kind: 'PwPost · vor 1897' },
      build: () =>
        scene(
          [regionalPassenger('p42o'), oldPostPreview(), oldPreview('oldC')],
          'Gepäck und Post',
          'old-post',
        ),
    },
    {
      id: 'old-sonderzug',
      title: { name: 'Oldenburg', kind: 'Sonderzug · P 4.2 und Salonwagen' },
      build: () =>
        scene(
          [
            regionalPassenger('p42o'),
            salonPreview('old90'),
            { ...salonPreview('old91'), facing: -1 as const },
          ],
          'Oldenburgischer Sonderzug',
          'old-sonderzug',
        ),
    },
  ];
}
