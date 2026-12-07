export const TOWN_CHOICES = {
  floors: { '2': '2 Geschosse', '3': '3 Geschosse' },
  windows: {
    cross: 'Kreuzstock',
    arch: 'Segmentbogen',
    narrow: 'Schmale Fenster',
  },
  bay: {
    none: 'Ohne Erker',
    square: 'Kastenerker',
    polygon: 'Polygonaler Erker',
    balcony: 'Balkone · Eisen',
    balconyStone: 'Balkone · Steinbrüstung',
    balconySmall: 'Kleine Austritte',
  },
  roof: {
    gable: 'Satteldach',
    hip: 'Walmdach',
    mansard: 'Mansarddach',
    flat: 'Mansarddach · oben flach',
  },
  palette: {
    cream: 'Sandputz',
    ivory: 'Weißcreme',
    rose: 'Altrosa',
    sage: 'Graugrün',
    brick: 'Putzfront · Ziegelseiten',
  },
  decor: {
    plain: 'Schlicht',
    bands: 'Gesimse',
    ornate: 'Stuck und Verdachungen',
  },
  form: { detached: 'Freistehend', row: 'Reihenhaus', corner: 'Eckhaus' },
  tower: {
    none: 'Ohne Turm',
    pointed: 'Spitze Haube',
    curved: 'Geschwungene Haube',
  },
  roofDetail: {
    none: 'Ohne Dachaufbau',
    five: 'Fünf Dachfenster',
    central: 'Zwerchhaus · zwei Fenster',
    scroll: 'Geschweifter Ziergiebel',
  },
  doorColor: {
    green: 'Grüne Tür',
    oak: 'Eichenbraune Tür',
    blue: 'Blaugraue Tür',
    red: 'Rotbraune Tür',
    dark: 'Dunkle Tür',
  },
  use: { home: 'Wohnhaus', shop: 'Ladengeschäft' },
  entrance: { single: 'Einfache Haustür', double: 'Doppeltür im Erdgeschoss' },
  cellar: { windows: 'Kellerfenster', coal: 'Kohleluken' },
} as const;
export type TownOptions = {
  [K in keyof typeof TOWN_CHOICES]: keyof (typeof TOWN_CHOICES)[K];
};
export const TOWN_FIELDS = Object.keys(TOWN_CHOICES) as (keyof TownOptions)[];
export const TOWN_PALETTES = {
  ivory: { wall: 0xf2eddc, trim: 0xe9dfca, base: 0xa39c8b },
  cream: { wall: 0xe0d0ae, trim: 0xe9dfc7, base: 0x918576 },
  rose: { wall: 0xc39c88, trim: 0xe5d6bc, base: 0x8c8076 },
  sage: { wall: 0xa8b5a5, trim: 0xe4ddca, base: 0x838579 },
  brick: { wall: 0xa46e52, trim: 0xd8c6a5, base: 0x7f7268 },
};
export function townKey(o: TownOptions) {
  const n = normalizedTown(o),
    values = TOWN_FIELDS.map((k) => n[k]);
  while (
    values.length > 7 &&
    values.at(-1) ===
      Object.keys(TOWN_CHOICES[TOWN_FIELDS[values.length - 1]])[0]
  )
    values.pop();
  return 'town:' + values.join(':');
}
export function townOptions(key: string): TownOptions {
  const values = key.replace(/^town:/, '').split(':');
  return normalizedTown(
    Object.fromEntries(
      TOWN_FIELDS.map((k, i) => [
        k,
        values[i] in TOWN_CHOICES[k]
          ? values[i]
          : Object.keys(TOWN_CHOICES[k])[0],
      ]),
    ) as TownOptions,
  );
}
export const TOWN_BASE_HEIGHT = 1.4;
export const TOWN_GROUND_HEIGHT = 4;
export const townFloor = (floor: number) => floor * 3.15;
export const townLevel = (floor: number) => TOWN_BASE_HEIGHT + townFloor(floor);
export const townHeight = (o: TownOptions) => townLevel(Number(o.floors));
export const townWidth = (o: TownOptions) =>
  o.windows === 'narrow' ? 10 : 11.6;
export const townBays = (o: TownOptions) =>
  Array.from({ length: 5 }, (_, i) => (i - 2) * (townWidth(o) / 5));
export const townPart = (
  id: string,
  shapes: import('./modular/assembly').Part['shapes'],
): import('./modular/assembly').Part => ({
  id: 'town:' + id,
  parent: 'town',
  origin: { x: 0, y: 0, z: 0 },
  shapes,
});

function normalizedTown(o: TownOptions): TownOptions {
  const roof =
    o.form === 'row' && o.roof === 'hip'
      ? 'gable'
      : o.form === 'corner' && o.roof === 'gable'
        ? 'hip'
        : o.roof;
  return {
    ...o,
    roof,
    roofDetail: o.roofDetail ?? 'none',
    doorColor: o.doorColor ?? 'green',
    use: o.use ?? 'home',
    entrance: o.entrance ?? 'single',
    cellar: o.cellar ?? 'windows',
    bay: o.form === 'corner' && !o.bay.startsWith('balcony') ? 'none' : o.bay,
    tower: o.form === 'corner' ? (o.tower ?? 'none') : 'none',
  };
}

export function townRoofRise(o: TownOptions, t: number) {
  if (o.roof === 'flat') return 2.15 * Math.min(t / 0.3, 1);
  if (o.roof === 'mansard')
    return 3.4 * (t < 0.3 ? t * 2.25 : 0.675 + ((t - 0.3) * 0.325) / 0.7);
  return 2.8 * t;
}

export const townStreetPaint = (o: TownOptions): TownOptions =>
  o.palette === 'brick' ? { ...o, palette: 'cream' } : o;
export function mixedTown(seed: number): TownOptions {
  const result = {} as TownOptions;
  for (const field of TOWN_FIELDS) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const values = Object.keys(TOWN_CHOICES[field]);
    Object.assign(result, { [field]: values[seed % values.length] });
  }
  return normalizedTown(result);
}

export const TOWN_DOOR_COLORS = {
  green: 0x354f41,
  oak: 0x75543a,
  blue: 0x4c6672,
  red: 0x794b40,
  dark: 0x353c39,
};
