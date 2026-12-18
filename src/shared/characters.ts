export type CharacterId =
  | 'grete-aalbers'
  | 'hein-timm'
  | 'lotte-wiese'
  | 'bruno-fast'
  | 'johann-bahr'
  | 'minna-seidel'
  | 'fritz-kroll'
  | 'ida-lenz'
  | 'hannes-brink'
  | 'otto-krueger'
  | 'fritz-mertens'
  | 'karl-wendt'
  | 'max-hoffmann'
  | 'ernst-vogel'
  | 'richard-busch'
  | 'willi-boettcher'
  | 'emil-kroll'
  | 'paul-ebert'
  | 'maenne-schulze'
  | 'friedrich-lehmann'
  | 'gustav-martens'
  | 'albrecht-von-hagen';

export type Character = { name: string; role: string };

export const CHARACTERS: Record<CharacterId, Character> = {
  'grete-aalbers': {
    name: 'Grete Aalbers',
    role: 'Vorarbeiterin am Fischschuppen',
  },
  'hein-timm': { name: 'Hein Timm', role: 'Holzplatzmeister' },
  'lotte-wiese': { name: 'Lotte Wiese', role: 'Lagerschreiberin' },
  'bruno-fast': { name: 'Bruno Fast', role: 'Brückenführer' },
  'johann-bahr': { name: 'Johann Bahr', role: 'Kaimeister' },
  'minna-seidel': { name: 'Minna Seidel', role: 'Ladehofmeisterin' },
  'otto-krueger': { name: 'Otto Krüger', role: 'Lokführer' },
  'fritz-mertens': { name: 'Fritz Mertens', role: 'Rangierer' },
  'karl-wendt': { name: 'Karl Wendt', role: 'Lokführer' },
  'max-hoffmann': { name: 'Max Hoffmann', role: 'Lokführer' },
  'ernst-vogel': { name: 'Ernst Vogel', role: 'Lokführer' },
  'richard-busch': { name: 'Richard Busch', role: 'Lokführer' },
  'willi-boettcher': { name: 'Willi Böttcher', role: 'Sägewerksmeister' },
  'emil-kroll': { name: 'Emil Kroll', role: 'Vorarbeiter Schotterwerk' },
  'fritz-kroll': { name: 'Fritz Kroll', role: 'Kohlenhändler' },
  'ida-lenz': { name: 'Ida Lenz', role: 'Rampenmeisterin' },
  'hannes-brink': { name: 'Hannes Brink', role: 'Holzverlader' },
  'paul-ebert': { name: 'Paul Ebert', role: 'Güterschuppenschreiber' },
  'maenne-schulze': { name: 'Männe Schulze', role: 'Bekohlungswärter' },
  'friedrich-lehmann': { name: 'Friedrich Lehmann', role: 'Fdl Lindenau' },
  'gustav-martens': { name: 'Gustav Martens', role: 'Fdl Westhafen' },
  'albrecht-von-hagen': { name: 'Albrecht von Hagen', role: 'Bahnaufsicht' },
};

export const isCharacter = (id: unknown): id is CharacterId =>
  typeof id === 'string' && Object.hasOwn(CHARACTERS, id);

const LOCOMOTIVE_DRIVERS: Record<string, CharacterId> = {
  'lok-01': 'otto-krueger',
  'g8-01': 'karl-wendt',
  't11-01': 'max-hoffmann',
  'p8-01': 'ernst-vogel',
};
const SPARE_DRIVERS: CharacterId[] = [
  'richard-busch',
  'karl-wendt',
  'max-hoffmann',
  'ernst-vogel',
];

export function driverOf(vehicleId: string): CharacterId {
  const known = LOCOMOTIVE_DRIVERS[vehicleId];
  if (known) return known;
  let hash = 0;
  for (const ch of vehicleId) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return SPARE_DRIVERS[hash % SPARE_DRIVERS.length];
}

export const HARBOUR_PEOPLE = {
  k1: 'grete-aalbers',
  f1: 'hein-timm',
  f2: 'lotte-wiese',
  k2: 'bruno-fast',
  l1: 'johann-bahr',
  g4: 'minna-seidel',
} as const satisfies Record<string, CharacterId>;

const SITE_PEOPLE: Record<string, CharacterId> = {
  ...HARBOUR_PEOPLE,
  k1a: HARBOUR_PEOPLE.k1,
  f1a: HARBOUR_PEOPLE.f1,
  k3: HARBOUR_PEOPLE.k2,
  kwCoal: 'fritz-kroll',
  kwRamp: 'ida-lenz',
  loading: 'hannes-brink',
  saw: 'willi-boettcher',
  sawLogs: 'willi-boettcher',
  mine: 'emil-kroll',
  goodsShed: 'paul-ebert',
  coal: 'maenne-schulze',
};

export const siteCharacter = (site: string): CharacterId | undefined =>
  SITE_PEOPLE[site];

const NEIGHBOUR_DISPATCHERS: Record<string, CharacterId> = {
  lindenau: 'friedrich-lehmann',
  westhafen: 'gustav-martens',
};

export const dispatcherOf = (neighbourId: string): CharacterId | undefined =>
  NEIGHBOUR_DISPATCHERS[neighbourId];

export function speakerLabel(id: CharacterId | undefined, fallback: string) {
  return id ? `${CHARACTERS[id].name} · ${fallback}` : fallback;
}
