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
  a11: {
    model: 'Sml · Schienenwagen, zweiachsig',
    length: 14.4,
    axleBase: 8,
  },
};
export type FlatWagonVariant = keyof typeof FLAT_WAGON_VARIANTS;
