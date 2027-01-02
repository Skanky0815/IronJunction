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
  | 'wilhelm-becker'
  | 'august-reuter'
  | 'willi-boettcher'
  | 'emil-kroll'
  | 'paul-ebert'
  | 'frieda-noack'
  | 'maenne-schulze'
  | 'friedrich-lehmann'
  | 'leopold-brenner'
  | 'martha-riedel'
  | 'konrad-bergmann'
  | 'walter-neumann'
  | 'gertrud-albrecht'
  | 'hermann-seifert'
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
  'wilhelm-becker': { name: 'Wilhelm Becker', role: 'Lokführer' },
  'august-reuter': { name: 'August Reuter', role: 'Lokführer' },
  'willi-boettcher': { name: 'Willi Böttcher', role: 'Sägewerksmeister' },
  'emil-kroll': { name: 'Emil Kroll', role: 'Vorarbeiter Schotterwerk' },
  'fritz-kroll': { name: 'Fritz Kroll', role: 'Kohlenhändler' },
  'ida-lenz': { name: 'Ida Lenz', role: 'Rampenmeisterin' },
  'hannes-brink': { name: 'Hannes Brink', role: 'Holzverlader' },
  'paul-ebert': { name: 'Paul Ebert', role: 'Güterschuppenschreiber' },
  'frieda-noack': { name: 'Frieda Noack', role: 'Lademeisterin' },
  'maenne-schulze': { name: 'Männe Schulze', role: 'Bekohlungswärter' },
  'friedrich-lehmann': { name: 'Friedrich Lehmann', role: 'Fdl Lindenau' },
  'leopold-brenner': { name: 'Leopold Brenner', role: 'Fdl Großstadt' },
  'martha-riedel': { name: 'Martha Riedel', role: 'Fdl Eichenfeld' },
  'konrad-bergmann': { name: 'Konrad Bergmann', role: 'Fdl Rosenburg' },
  'walter-neumann': { name: 'Walter Neumann', role: 'Fdl Oststadt' },
  'gertrud-albrecht': { name: 'Gertrud Albrecht', role: 'Fdl Kleinwalde' },
  'hermann-seifert': { name: 'Hermann Seifert', role: 'Fdl Falkenried' },
  'gustav-martens': { name: 'Gustav Martens', role: 'Fdl Westhafen' },
  'albrecht-von-hagen': { name: 'Albrecht von Hagen', role: 'Bahnaufsicht' },
};

export const isCharacter = (id: unknown): id is CharacterId =>
  typeof id === 'string' && Object.hasOwn(CHARACTERS, id);

export function speakerLabel(id: CharacterId | undefined, fallback: string) {
  return id ? `${CHARACTERS[id].name} · ${fallback}` : fallback;
}
