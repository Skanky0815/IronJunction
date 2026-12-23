import { earlyVehicle } from '../../review/g10l-vehicle';
import { earlyKeys, earlyTypes } from '../../shared/g12-family';
import { railways } from '../../shared/railways';
import type { TestLevel } from '../kit';
import { locoComparison } from '../kit-loco-comparison';
export const level: TestLevel = {
  id: 'g121-vergleich',
  title: { name: 'G 12.1 · XIII H (1917)', kind: 'Preußen · Sachsen' },
  build() {
    const fleet = earlyKeys.map((k) => {
      const v = earlyVehicle(k);
      return { ...v, owner: railways[earlyTypes[k].administration] };
    });
    return locoComparison('G 12.1', fleet, 58, 25, 23);
  },
};
