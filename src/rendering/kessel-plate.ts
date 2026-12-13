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
export const tankOffset = (cab: boolean) => (cab ? -0.35 : 0);
export const sampleNumber = (index: number) => 'P ' + (90101 + index);

export function kesselFinish(cab: boolean, number = '') {
  const serial = Number(number.replace(/^P\s*/, '')) || (cab ? 90102 : 90101);
  const index =
    (serial + kesselPaints.length - (90101 % kesselPaints.length)) %
    kesselPaints.length;
  return { ...kesselPaints[index], serial };
}

export function kesselPlates(cab: boolean, number = ''): WagonPlate[] {
  const { serial, city, owner } = kesselFinish(cab, number);
  const plate = (
    x: number,
    z: number,
    lines: string[],
    size: number,
  ): WagonPlate => ({
    x: x + tankOffset(cab),
    y: 1.215,
    z,
    height: 0,
    mark: null,
    caption: { district: '', lines, size },
  });
  return [
    plate(2.04, 1.94, [city, serial + '  P', 'Ladegew. 15 000 kg'], 0.15),
    plate(-2.39, 1.8, owner, 0.135),
  ];
}
