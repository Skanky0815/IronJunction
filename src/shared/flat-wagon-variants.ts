const saxonDimensions = { length: 12, axleBase: 6 };
export const saxonStyles = [
  { key: 'sax15', variant: 'sax15', name: 'Rotbraun' },
  { key: 'sax15grau', variant: 'sax15-grey', name: 'Grau' },
] as const;
export const saxonStyle = (key: string) =>
  saxonStyles.find((s) => s.key === key);

export const FLAT_WAGON_VARIANTS = {
  iid5: {
    model: 'Sml · Rungenwagen (II d 5)',
    length: 11.5,
    axleBase: 6,
  },
  'iid5-cab': {
    model: 'Sml · Rungenwagen (II d 5 mit Bremserhaus)',
    length: 12.2,
    axleBase: 6,
  },
  sax15: {
    model: 'Sächsischer Rungenwagen · 15 t · Rotbraun',
    ...saxonDimensions,
  },
  'sax15-grey': {
    model: 'Sächsischer Rungenwagen · 15 t · Grau',
    ...saxonDimensions,
  },
  a11: {
    model: 'Sml · Schienenwagen, zweiachsig',
    length: 14.4,
    axleBase: 8,
  },
};
export type FlatWagonVariant = keyof typeof FLAT_WAGON_VARIANTS;
