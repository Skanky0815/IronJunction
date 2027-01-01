import type { Commodity } from '../../shared/types';

export const sources = {
  saw: [200, 0.41],
  mine: [300, 0.69],
  timber: [80, 0.78],
  gravel: [150, 0.75],
  cart: [55, 0.48],
  crates: [45, 0.66],
  sacks: [35, 0.86],
  coalwork: [65, 0.88],
  waterfront: [100, 0.36],
  water: [45, 0.52],
  winch: [85, 0.76],
  horse: [65, 0.85],
  cow: [67, 0.48],
  sheep: [54, 0.54],
} as const;

export type Activity = keyof typeof sources;
type Door = 'woodDoor' | 'ironDoor' | 'bellshop';
type Profile = {
  door: Door;
  work: Activity;
  pitch: number;
  quay?: boolean;
};

const profiles = {
  saw: { door: 'woodDoor', work: 'saw', pitch: 0 },
  mine: { door: 'ironDoor', work: 'mine', pitch: 0 },
  goodsShed: { door: 'bellshop', work: 'cart', pitch: 0 },
  freeRamp: { door: 'ironDoor', work: 'cart', pitch: 60 },
  bw: { door: 'ironDoor', work: 'coalwork', pitch: -210 },
  kwLogs: { door: 'woodDoor', work: 'horse', pitch: -165 },
  kwCoal: { door: 'ironDoor', work: 'cart', pitch: 130 },
  kwRamp: { door: 'woodDoor', work: 'sacks', pitch: 150 },
  k1: { door: 'bellshop', work: 'crates', pitch: 180, quay: true },
  f1: { door: 'woodDoor', work: 'timber', pitch: -110, quay: true },
  f2: { door: 'bellshop', work: 'sacks', pitch: -140, quay: true },
  k2: { door: 'ironDoor', work: 'coalwork', pitch: -90, quay: true },
  l1: { door: 'ironDoor', work: 'winch', pitch: 115, quay: true },
  g4: { door: 'woodDoor', work: 'cart', pitch: 85 },
  holzplatz: { door: 'woodDoor', work: 'horse', pitch: -155 },
  kohle: { door: 'ironDoor', work: 'coalwork', pitch: -140 },
  rampe: { door: 'woodDoor', work: 'cart', pitch: 120 },
} satisfies Record<string, Profile>;

export type Works = keyof typeof profiles;

export function works(id: string | null): Works | null {
  return id && Object.hasOwn(profiles, id) ? (id as Works) : null;
}

export function profile(id: Works): Profile {
  return profiles[id];
}

const freightSounds: Partial<Record<Commodity, Activity>> = {
  Petroleum: 'water',
  Teer: 'water',
  Schienen: 'winch',
  Stahlprofile: 'winch',
  Maschinen: 'winch',
  'Größere Fahrzeuge': 'winch',
  Pferde: 'horse',
  Vieh: 'sheep',
  Rübenschnitzel: 'sacks',
  'Gebrannter Kalk': 'sacks',
  Ton: 'gravel',
  Schotter: 'gravel',
  Kalkstein: 'gravel',
  Kohle: 'coalwork',
  Rundholz: 'timber',
  Schnittholz: 'timber',
  Kartoffeln: 'sacks',
  Getreidesäcke: 'sacks',
  Post: 'cart',
  Expressgut: 'cart',
};
export function cargoSound(goods: Commodity): Activity {
  return freightSounds[goods] ?? 'crates';
}
