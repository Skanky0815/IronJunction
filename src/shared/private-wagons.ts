import { bayTanks } from './bay-tanks';
import { topfTypes } from './topf';

const spirit = bayTanks.map((t) => ({
  ...t,
  key: 'bayP' + t.sheet,
  since: t.cab ? 1897 : 1889,
  capacity: t.cab ? 10 : 10.5,
  cargo: 'Spiritus',
  active: true,
  stand: t.cab ? 'cab' : 'none',
}));
const jars = topfTypes
  .filter((t) => !t.labOnly)
  .map((t) => ({
    ...t,
    key: 'topf' + t.id,
    since: 'year' in t ? t.year : 1888,
    capacity: t.sheet === '409 I' ? 14.4 : t.sheet === '409 II' ? 15 : 10,
    cargo: 'Säure',
    cab: t.stand === 'cab',
    active: t.stand !== 'none',
  }));
export const privateWagons = [...spirit, ...jars];
export const privateKeys = privateWagons.map((t) => t.key);
const byModel = new Map(privateWagons.map((t) => [t.model, t]));
export const privateWagon = (model: string) => byModel.get(model);
export const bayTankStep = (end: number, side: number) => ({
  x: end * 3.13,
  y: side * 1.325,
  z: 0.55,
});
