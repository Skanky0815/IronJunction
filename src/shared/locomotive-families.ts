import { isG3Model } from '../shared/g3-geometry';
import { isT161 } from './t161-geometry';
import { regionalKeys, regionOf } from './t3-regional';
import { p42Keys, isP42 } from './p42-family';
import { t13Keys, t13Model } from './t13-layout';
import { isT9, t9Keys, t12Models } from './t11-geometry';
import { isP8, p8Keys } from './p8-geometry';
import { isPtl, ptlKeys } from './ptl-geometry';
import { earlyModels, earlyKey, isG12, g12Keys } from './g12-family';
import { isT18, t18Keys } from './t18-geometry';
import { isG10 } from './vehicle-parts';
const families = [
  {
    id: 'p31',
    keys: ['p31', 'p31m'],
    matches: (model: string) =>
      model === 'Preußische P 3.1' || model === 'Mecklenburgische P 3.1',
    title: 'P 3.1 · Schlepptenderlok',
  },
  {
    id: 'p2',
    keys: ['p2', 'p2m'],
    matches: (model: string) =>
      model === 'Preußische P 2' || model === 'Mecklenburgische P 2',
    title: 'P 2 · Schlepptenderlok',
  },
  {
    id: 'g3',
    keys: ['g3', 'g3-elsass', 'g3-mecklenburg'],
    matches: isG3Model,
    title: 'G 3 · Schlepptenderlok',
  },
  {
    id: 'g8',
    keys: ['g8', 'g81-elsass', 'g81-mecklenburg'],
    matches: (model: string) =>
      model === 'Preußische G 8.1' ||
      model === 'Elsaß-Lothringische G 8.1' ||
      model === 'Mecklenburgische G 8.1',
    title: 'G 8.1 · Schlepptenderlok',
  },
  {
    id: 'g10',
    keys: ['g10', 'g10-elsass'],
    matches: isG10,
    title: 'G 10 · Schlepptenderlok',
  },
  {
    id: 't161',
    keys: ['t161', 't161el'],
    matches: isT161,
    title: 'T 16.1 · Tenderlok',
  },
  {
    id: 't3',
    keys: ['t3', ...regionalKeys],
    matches: (model: string) => model === 'Preußische T 3' || !!regionOf(model),
    title: 'T 3 · Tenderlok',
  },
  {
    id: 's51',
    keys: ['s51', 's5el'],
    matches: (model: string) =>
      model === 'Preußische S 5.1' || model === 'Elsaß-Lothringische S 5',
    title: 'S 5.1 und S 5 · Schlepptenderlok',
  },
  {
    id: 's52',
    keys: ['s52', 's52o'],
    matches: (model: string) =>
      model === 'Preußische S 5.2' || model === 'Oldenburgische S 5.2',
    title: 'S 5.2 · Schlepptenderlok',
  },
  {
    id: 'p41',
    keys: ['p41', 'p41o'],
    matches: (model: string) =>
      model === 'Preußische P 4.1' || model === 'Oldenburgische P 4.1',
    title: 'P 4.1 · Schlepptenderlok',
  },
  {
    id: 's101',
    keys: ['s101', 's101el', 's101b'],
    matches: (model: string) =>
      model === 'Preußische S 10.1' ||
      model === 'Elsaß-Lothringische S 10.1' ||
      model === 'Elsaß-Lothringische S 10.1 von Borries',
    title: 'S 10.1 · Schlepptenderlok',
  },
  {
    id: 's4',
    keys: ['s4', 's4el'],
    matches: (model: string) =>
      model === 'Preußische S 4' || model === 'Elsaß-Lothringische S 4',
    title: 'S 4 · Schlepptenderlok',
  },
  {
    id: 's3',
    keys: ['s3', 's3o', 's3el'],
    matches: (model: string) =>
      model === 'Preußische S 3' ||
      model === 'Oldenburgische S 3' ||
      model === 'Elsaß-Lothringische S 3',
    title: 'S 3 · Schlepptenderlok',
  },
  {
    id: 't12',
    keys: Object.keys(t12Models),
    matches: (model: string) => Object.values(t12Models).includes(model),
    title: 'T 12 · Tenderlok',
  },
  {
    id: 't16',
    keys: ['t16', 't16el'],
    matches: (model: string) =>
      model === 'Preußische T 16' || model === 'Elsaß-Lothringische T 16',
    title: 'T 16 · Tenderlok',
  },
  {
    id: 't14',
    keys: ['t14', 't14el'],
    matches: (model: string) =>
      model === 'Preußische T 14' || model === 'Elsaß-Lothringische T 14',
    title: 'T 14 · Tenderlok',
  },
  {
    id: 't51',
    keys: ['t51', 't51o'],
    matches: (model: string) =>
      model === 'Preußische T 5.1' || model === 'Oldenburgische T 5.1',
    title: 'T 5.1 · Tenderlok',
  },
  {
    id: 'p42',
    keys: [...p42Keys],
    matches: isP42,
    title: 'P 4.2 · VII · Schlepptenderlok',
  },
  {
    id: 't13',
    keys: [...t13Keys],
    matches: (model: string) => !!t13Model(model),
    title: 'T 13 · T 13.1 · Tenderlok',
  },
  {
    id: 't93',
    keys: [...t9Keys],
    matches: isT9,
    title: 'T 9.3 · T 9 · Tenderlok',
  },
  { id: 'p8', keys: p8Keys, matches: isP8, title: 'P 8 · Schlepptenderlok' },
  {
    id: 'ptl',
    keys: ptlKeys,
    matches: isPtl,
    title: 'PtL 2/2 · Tenderlok „Glaskasten“ · T 2',
  },
  {
    id: 'g121',
    keys: [...earlyModels],
    matches: (model: string) => !!earlyKey(model),
    title: 'G 12.1 · Schlepptenderlok',
  },
  {
    id: 'g12',
    keys: g12Keys,
    matches: isG12,
    title: 'G 12 · Schlepptenderlok',
  },
  { id: 't18', keys: t18Keys, matches: isT18, title: 'T 18 · Tenderlok' },
];
export const locomotiveFamily = (model: string) =>
  families.find((f) => f.matches(model));
