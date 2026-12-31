export const saxA7Styles = [
  {
    key: 'saxKm13',
    model: 'Km · Sachsen 26971',
    number: '26971',
    cab: true,
    letteringYear: 1913,
  },
  {
    key: 'saxKm22',
    model: 'Km · Sachsen 36978',
    number: '36978',
    cab: false,
    letteringYear: 1922,
  },
] as const;
export const saxA7Style = (model: string) =>
  saxA7Styles.find((s) => s.model === model);
export const saxA7Keys: string[] = saxA7Styles.map((s) => s.key);
