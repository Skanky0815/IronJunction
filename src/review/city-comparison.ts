import { locomotiveClass } from '../simulation/locomotive-classes';
import { locomotiveVehicle } from '../simulation/locomotive-vehicle';
import {
  cityVariants,
  cityLayouts,
  type CityVariant,
} from '../rendering/t11-layout';
export const cityKeys: CityVariant[] = ['t93', 't11', 't12'];
export function previewCity(key: CityVariant) {
  const { model, number } = cityLayouts[key];
  return locomotiveVehicle(locomotiveClass(model)!, 'probe-' + key, number);
}
export const t92Keys: CityVariant[] = ['t92', 't93'];
export const compareT92 = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 't92-vergleich';
export const compareT9 = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 't9-vergleich';
export const t9Keys: CityVariant[] = ['t93', 't9w'];
export const compareCity = () =>
  compareT92() ||
  compareT9() ||
  (typeof location !== 'undefined' &&
    new URLSearchParams(location.search).get('setup') === 't12-vergleich');
export function comparisonCity() {
  const keys = compareT92() ? t92Keys : compareT9() ? t9Keys : cityKeys;
  return keys.flatMap((key, i) => {
    const n = i + 1;
    const x = (i - (keys.length - 1) / 2) * 14,
      kind = key + '-model:';
    return [
      { id: 'A0' + n, kind: kind + 'model', x, y: -8, angle: Math.PI / 9 },
      { id: 'B0' + n, kind: kind + 'side', x, y: 1, angle: Math.PI },
      { id: 'C0' + n, kind: kind + 'chassis', x, y: 8, angle: 0 },
      {
        id: 'D0' + n,
        kind: kind + 'front',
        x: x - 3,
        y: 15,
        angle: Math.PI / 2,
      },
      {
        id: 'E0' + n,
        kind: kind + 'rear',
        x: x + 3,
        y: 15,
        angle: -Math.PI / 2,
      },
    ];
  });
}
export function cityAsset(kind: string): CityVariant {
  return (
    cityVariants.find(
      (k) => kind.startsWith(k + '-model:') || kind === 'loco:' + k,
    ) ?? 't11'
  );
}
