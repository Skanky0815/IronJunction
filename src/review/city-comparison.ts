import { wetKeys } from '../shared/t13-layout';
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
export const compareT16el = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 't16el';
export const compareT9el = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 't9el';
export const compareT4m = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 't4m';
export const compareSivt = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'sivt';
export const compareSvt = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'svt';
export const compareXiht = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'xiht';
export const compareT43 = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 't43';
export const compareT42 = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 't42';
export const compareT41 = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 't41';
export const compareT2 = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 't2';
export const compareT1 = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 't1';
export const compareT0 = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 't0';
export const compareT20 = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 't20';
export const compareT16 = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 't16';
export const compareT15 = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 't15';
export const compareT141 = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 't141';
export const compareT14 = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 't14';
export const compareT10 = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 't10';
export const compareT8 = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 't8';
export const compareT7 = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 't7';
export const compareT6 = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 't6';
export const compareT52 = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 't52';
export const compareT51O = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 't51o';
export const compareT51 = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 't51';
export const compareT91 = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 't91';
export const compareT92 = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 't92-vergleich';
export const compareT9 = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 't9-vergleich';
export const t9Keys: CityVariant[] = ['t93', 't9w'];
export const compareT131P = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 't131p';
export const compareT131 = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 't131';
export const compareT13 = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 't13-vergleich';
export const compareCity = () =>
  compareT131P() ||
  compareT131() ||
  compareT13() ||
  compareT16el() ||
  compareT9el() ||
  compareT4m() ||
  compareSivt() ||
  compareSvt() ||
  compareXiht() ||
  comparePrussianCity();
const comparePrussianCity = () =>
  compareT43() ||
  compareT42() ||
  compareT41() ||
  compareT2() ||
  compareT1() ||
  compareT0() ||
  compareT20() ||
  compareT16() ||
  compareT15() ||
  compareT141() ||
  compareT14() ||
  compareT10() ||
  compareT8() ||
  compareT7() ||
  compareT6() ||
  compareT52() ||
  compareT51O() ||
  compareT51() ||
  compareT91() ||
  compareT92() ||
  compareT9() ||
  (typeof location !== 'undefined' &&
    new URLSearchParams(location.search).get('setup') === 't12-vergleich');
function comparisonKeys(): CityVariant[] {
  if (compareT16el()) return ['t16el'];
  if (compareT9el()) return ['t9el', 't12el'];
  if (compareT4m()) return ['t4m'];
  if (compareSivt()) return ['sivt'];
  if (compareSvt()) return ['svt'];
  if (compareXiht()) return ['xiht'];
  if (compareT43()) return ['t43'];
  if (compareT42()) return ['t42'];
  if (compareT41()) return ['t41'];
  if (compareT2()) return ['t2'];
  if (compareT1()) return ['t1'];
  if (compareT0()) return ['t0'];
  if (compareT20()) return ['t20'];
  if (compareT16()) return ['t16'];
  if (compareT15()) return ['t15'];
  if (compareT141()) return ['t141', 't14'];
  if (compareT14()) return ['t14', 't14el'];
  if (compareT10()) return ['t10'];
  if (compareT8()) return ['t8'];
  if (compareT7()) return ['t7'];
  if (compareT6()) return ['t6'];
  if (compareT52()) return ['t52'];
  if (compareT51O()) return ['t51o', 't51'];
  if (compareT51()) return ['t51'];
  if (compareT91()) return ['t91', 't92'];
  return comparisonGroups();
}
function comparisonGroups(): CityVariant[] {
  if (compareT131P()) return ['t131', 't131p'];
  if (compareT131()) return ['t13o', 't131'];
  return compareT13()
    ? [...wetKeys]
    : compareT92()
      ? t92Keys
      : compareT9()
        ? t9Keys
        : cityKeys;
}
const withSignalBox = [
  't16el',
  't12el',
  't4m',
  'sivt',
  'svt',
  'xiht',
  't43',
  't42',
  't41',
  't2',
  't1',
  't0',
];
export function comparisonCity() {
  const keys = comparisonKeys();
  return keys.flatMap((key, i) => {
    const n = i + 1;
    const x = (i - (keys.length - 1) / 2) * (compareT141() ? 15 : 14),
      kind = key + '-model:';
    return [
      ...(withSignalBox.includes(key)
        ? [
            {
              id: 'S01',
              kind: 'interlocking',
              x: key === 't12el' ? 20 : key === 't16el' ? 14 : 10,
              y: 12,
              angle: 0,
            },
          ]
        : []),
      { id: 'A0' + n, kind: kind + 'model', x, y: -8, angle: Math.PI / 9 },
      { id: 'B0' + n, kind: kind + 'side', x, y: 1, angle: Math.PI },
      { id: 'C0' + n, kind: kind + 'chassis', x, y: 8, angle: 0 },
      ...endViews(n, kind, x),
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

export const cityStorage = () =>
  (compareT16el() ? 'ironjunction.assetLab.t16el.v2' : null) ??
  (compareT9el() ? 'ironjunction.assetLab.t9el.v3' : null) ??
  (compareT4m() ? 'ironjunction.assetLab.t4m.v1' : null) ??
  (compareSivt() ? 'ironjunction.assetLab.sivt.v1' : null) ??
  (compareSvt() ? 'ironjunction.assetLab.svt.v1' : null) ??
  (compareXiht() ? 'ironjunction.assetLab.xiht.v1' : null) ??
  prussianStorage();
const prussianStorage = () =>
  (compareT43() ? 'ironjunction.assetLab.t43.v1' : null) ??
  (compareT42() ? 'ironjunction.assetLab.t42.v1' : null) ??
  (compareT41() ? 'ironjunction.assetLab.t41.v1' : null) ??
  (compareT2() ? 'ironjunction.assetLab.t2.v1' : null) ??
  (compareT1() ? 'ironjunction.assetLab.t1.v1' : null) ??
  (compareT0() ? 'ironjunction.assetLab.t0.v1' : null) ??
  (compareT20() ? 'ironjunction.assetLab.t20.v1' : null) ??
  (compareT16() ? 'ironjunction.assetLab.t16.v1' : null) ??
  (compareT15() ? 'ironjunction.assetLab.t15.v1' : null) ??
  (compareT141() ? 'ironjunction.assetLab.t141.v1' : null) ??
  (compareT14() ? 'ironjunction.assetLab.t14.v1' : null) ??
  (compareT10() ? 'ironjunction.assetLab.t10.v1' : null) ??
  (compareT8() ? 'ironjunction.assetLab.t8.v1' : null) ??
  (compareT7() ? 'ironjunction.assetLab.t7.v1' : null) ??
  (compareT6() ? 'ironjunction.assetLab.t6.v1' : null) ??
  (compareT52() ? 'ironjunction.assetLab.t52.v1' : null) ??
  (compareT51O() ? 'ironjunction.assetLab.t51o.v1' : null) ??
  (compareT51() ? 'ironjunction.assetLab.t51.v1' : null) ??
  (compareT131P() ? 'ironjunction.assetLab.t131p.v1' : null) ??
  (compareT131() ? 'ironjunction.assetLab.t131.v1' : null) ??
  (compareT13() ? 'ironjunction.assetLab.t13.v1' : null) ??
  (compareT91() ? 'ironjunction.assetLab.t91.v1' : null) ??
  (compareT92() ? 'ironjunction.assetLab.t92.v1' : null) ??
  (compareT9() ? 'ironjunction.assetLab.t9.v1' : null) ??
  (compareCity() ? 'ironjunction.assetLab.city.v1' : null);
function endViews(n: number, kind: string, x: number) {
  return [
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
}
