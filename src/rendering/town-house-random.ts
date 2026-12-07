import { mixedTown, townKey, type TownOptions } from './town-house-layout';

export type TownForm = TownOptions['form'];
const FORMS: TownForm[] = ['row', 'corner', 'detached'];
const POOL_SIZE = 24;
const pick = <T>(values: readonly T[], n: number): T =>
  values[n % values.length];

function poolOptions(form: TownForm, index: number): TownOptions {
  const seed = (index * 2654435761 + 713) >>> 0,
    o = mixedTown(seed);
  return {
    ...o,
    form,
    windows: pick(['cross', 'arch'] as const, seed >>> 4),
    roof: pick(
      form === 'row'
        ? (['gable', 'mansard', 'flat'] as const)
        : (['hip', 'mansard', 'flat'] as const),
      seed >>> 8,
    ),
    bay: balcony(index),
    tower:
      form === 'corner' && index % 4 === 0
        ? pick(['pointed', 'curved'] as const, index >>> 2)
        : 'none',
    roofDetail:
      index % 3
        ? 'none'
        : pick(['five', 'central', 'scroll'] as const, index >>> 1),
    use: index % 6 === 0 ? 'shop' : 'home',
  };
}
const POOLS = Object.fromEntries(
  FORMS.map((form) => [
    form,
    Array.from({ length: POOL_SIZE }, (_, index) =>
      townKey(poolOptions(form, index)),
    ),
  ]),
) as Record<TownForm, string[]>;

export const townRandomKey = (form: TownForm, seed: number) =>
  POOLS[form][((seed >>> 0) * 13 + 7) % POOL_SIZE];
export const townRandomForm = (key: string) =>
  FORMS.find((form) => key === 'town-random:' + form);
export const townRandomEntries = () =>
  FORMS.map((form) => ({
    key: 'town-random:' + form,
    form,
    label:
      form === 'row'
        ? 'Reihenhaus'
        : form === 'corner'
          ? 'Eckhaus'
          : 'Einzelhaus',
    preview: POOLS[form][0],
  }));

function balcony(index: number): TownOptions['bay'] {
  return index % 4
    ? 'none'
    : pick(['balcony', 'balconyStone', 'balconySmall'] as const, index >>> 2);
}
