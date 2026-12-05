import { personnelPose } from './personnel-poses';
import { point } from './modular/assembly';
export const STATION_PEOPLE = {
  traveller: {
    label: 'Reisender · Anzug, Melone und Koffer',
    coat: 0x746657,
    trousers: 0x514b43,
    skin: 0xc49b7b,
    height: 1.8,
  },
  lady: {
    label: 'Reisende · Kostüm und großer Hut',
    coat: 0x718387,
    trousers: 0x56696f,
    skin: 0xd0ab8f,
    height: 1.67,
  },
  countrywoman: {
    label: 'Reisende · Schürze und Kopftuch',
    coat: 0x8c766b,
    trousers: 0x685363,
    skin: 0xb88d6c,
    height: 1.64,
  },
  worker: {
    label: 'Arbeiter · Weste und Schiebermütze',
    coat: 0x777663,
    trousers: 0x595c53,
    skin: 0xb88e70,
    height: 1.73,
  },
  child: {
    label: 'Kind · Matrosenanzug',
    coat: 0x526576,
    trousers: 0x465668,
    skin: 0xd0aa8a,
    height: 1.18,
  },
  stationmaster: {
    label: 'Stationsvorsteher · Dienstrock und Taschenuhr',
    coat: 0x394751,
    trousers: 0x39414b,
    skin: 0xc29b7a,
    height: 1.77,
  },
} as const;
export type StationPerson = keyof typeof STATION_PEOPLE;
export const isStationPerson = (kind: string): kind is StationPerson =>
  Object.hasOwn(STATION_PEOPLE, kind);
export const skirted = (kind: StationPerson) =>
  kind === 'lady' || kind === 'countrywoman';
export function stationPersonPose(kind: StationPerson) {
  const p = personnelPose('driver');
  p.shoulder = point(0.01, 0, 1.37);
  p.head = point(0.03, 0, 1.62);
  p.elbows = [point(0.03, -0.26, 1.12), point(0.05, 0.29, 1.1)];
  p.hands = [point(0.09, -0.28, 0.83), point(0.13, 0.33, 0.76)];
  if (kind === 'lady') p.hands[0] = point(0.26, -0.09, 1.05);
  if (kind === 'stationmaster') {
    p.elbows[1] = point(0.08, 0.28, 1.07);
    p.hands[1] = point(0.36, 0.2, 1.2);
  }
  return p;
}

export function stationPersonKind(variant: string) {
  const kind = variant.split('--')[0].replace(/-no-luggage$/, '');
  return isStationPerson(kind) ? kind : null;
}
