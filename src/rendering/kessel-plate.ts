import {
  rostockTank,
  rostockByModel,
  rostockNumber,
} from '../shared/rostock-tank';
import { bayTank } from '../shared/bay-tanks';
import { bayTankPlates } from './bay-tank-body';
import { saxonTankTypes } from '../shared/saxon-tanks';
import type { WagonPlate } from './goods-wagon-plates';

export const kesselPaints = [
  {
    name: 'Cremeweiß',
    color: 0xffe6ba,
    city: 'Lübeck',
    owner: ['Lübecker Oelmühle', 'A.-G. · Lübeck'],
  },
  {
    name: 'Schwarz',
    color: 0x303036,
    city: 'Berlin',
    owner: ['H. Wertheim Söhne', 'Berlin-Weissensee'],
  },
  {
    name: 'Silbergrau',
    color: 0xc2c5c6,
    city: 'Nürnberg',
    owner: ['Spezialwagen', 'für Flüssigkeiten'],
  },
  {
    name: 'Oliv',
    color: 0x787748,
    city: 'Berlin',
    owner: ['Deutsche Erdöl-', 'Aktiengesellschaft'],
  },
  {
    name: 'Blaugrau',
    color: 0x647e85,
    city: 'Hamburg',
    owner: ['Mineralölwerke', 'Hamburg'],
  },
  {
    name: 'Steingrau',
    color: 0xa69b82,
    city: 'Berlin',
    owner: ['Deutsche Erdöl-', 'Aktiengesellschaft'],
  },
];
export const saxonTanks = [
  {
    ...saxonTankTypes[0],
    color: 0xb6b8ae,
    city: 'Sachsen',
    owner: ['Spiritus', 'Feuergefährlich'],
    frame: 0x787e7a,
    ink: 0xffdb63,
  },
  {
    ...saxonTankTypes[1],
    color: 0x7d817c,
    city: 'Dresden',
    owner: ['Löbtauer', 'Spritfabrik'],
    frame: 0x282925,
    ink: 0xeee9da,
  },
  {
    ...saxonTankTypes[2],
    color: 0x28282a,
    city: 'Sachsen',
    owner: ['Nicolae Feher'],
    frame: 0x242527,
    ink: 0xeee9da,
  },
  {
    ...saxonTankTypes[3],
    color: 0x989893,
    city: 'Sachsen',
    owner: ['Privatwagen', 'Ladegew. 15 000 kg'],
    frame: 0x292a29,
    ink: 0xeee9da,
  },
  {
    ...saxonTankTypes[4],
    color: 0x31383c,
    city: 'Sachsen',
    owner: ['Deutsche Erdöl-', 'Aktiengesellschaft'],
    frame: 0x222729,
    ink: 0xf0ebd9,
  },
  {
    ...saxonTankTypes[5],
    color: 0x4c433b,
    city: 'Sachsen',
    owner: ['Rositzer', 'Zuckerraffinerie'],
    frame: 0x292621,
    ink: 0xeee9da,
  },
  {
    ...saxonTankTypes[6],
    color: 0x273431,
    city: 'Sachsen',
    owner: ['Insp. Kfw.'],
    frame: 0x222525,
    ink: 0xefe9d9,
  },
  {
    ...saxonTankTypes[7],
    color: 0x36302d,
    city: 'Sachsen',
    owner: ['Jacques Paucker'],
    frame: 0x242322,
    ink: 0xefe9d9,
  },
];
export function saxonTank(number: string, cab: boolean, model?: string) {
  return saxonTanks.find(
    (t) => t.cab === cab && (model ? t.model === model : t.number === number),
  );
}
export const tankOffset = (cab: boolean) => (cab ? -0.35 : 0);
export const sampleNumber = (index: number) => 'P ' + (90101 + index);

export function kesselFinish(cab: boolean, number = '', model?: string) {
  const tank = rostockByModel(model);
  if (tank) return { ...rostockTank, name: tank.model };
  const saxon = saxonTank(number, cab, model);
  if (saxon) return { ...saxon, number, serial: parseInt(number, 10) };
  const serial = Number(number.replace(/^P\s*/, '')) || (cab ? 90102 : 90101);
  const index =
    (serial + kesselPaints.length - (90101 % kesselPaints.length)) %
    kesselPaints.length;
  return { ...kesselPaints[index], serial };
}

export function kesselPlates(
  cab: boolean,
  number = '',
  model?: string,
): WagonPlate[] {
  const t = bayTank(model);
  if (t) return bayTankPlates(t);
  const saxon = saxonTank(number, cab, model);
  if (saxon?.key === 'saxFeher') return shellLetters(saxon.ink, number);
  if (saxon) return saxonPlates(cab, { ...saxon, number });
  const { serial, city, owner } = kesselFinish(cab, number, model);
  const plate = tankPlate(cab);
  const rost = rostockByModel(model);
  if (rost) {
    const id = number.endsWith(' P') ? number : rostockNumber(rost.key)!;
    return [
      plate(2.04, 1.94, [city, id, 'Rostock'], 0.135),
      plate(-2.39, 1.8, owner, 0.125),
    ];
  }
  return [
    plate(2.04, 1.94, [city, serial + '  P', 'Ladegew. 15 000 kg'], 0.15),
    plate(-2.39, 1.8, owner, 0.135),
  ];
}

function saxonPlates(
  cab: boolean,
  tank: (typeof saxonTanks)[number],
): WagonPlate[] {
  const lines = ['K.Sächs.Sts.E.B.', tank.number, tank.city];
  const offset = tankOffset(cab),
    base = { y: 1.218, ink: tank.ink, height: 0, mark: null };
  return [
    {
      ...base,
      x: offset + 1.35,
      z: 1.6,
      mark: 'sachsen',
      height: 0.29,
      emblemTint: tank.ink,
    },
    {
      ...base,
      x: offset + 2.2,
      z: 1.91,
      caption: { district: '', lines, size: 0.127 },
    },
    {
      ...base,
      x: offset - 2.39,
      z: 1.76,
      caption: { district: '', lines: tank.owner, size: 0.131 },
    },
  ];
}

function shellLetters(ink: number, number: string): WagonPlate[] {
  const text = (x: number, line: string, size: number): WagonPlate => ({
    x,
    y: 1.045,
    z: 2.39 + size * 0.84,
    ink,
    mark: null,
    height: 0,
    caption: { district: '', lines: [line], size },
  });
  return [
    text(-1.66, 'Nicolae Feher', 0.114),
    text(1.67, number, 0.144),
    text(2.8, 'K.Sächs.Sts.E.B.', 0.091),
    {
      x: -2.8,
      y: 1.045,
      z: 2.39,
      height: 0.26,
      mark: 'sachsen',
      emblemTint: ink,
    },
  ];
}

function tankPlate(cab: boolean) {
  return (x: number, z: number, lines: string[], size: number): WagonPlate => ({
    x: x + tankOffset(cab),
    y: 1.215,
    z,
    height: 0,
    mark: null,
    caption: { district: '', lines, size },
  });
}
