export const saxA8Styles = [
  {
    key: 'saxV86',
    number: '7086',
    model: 'Vemgz · Sächsischer Verschlagwagen 7086',
  },
  {
    key: 'saxV87',
    number: '7087',
    model: 'Vemgz · Sächsischer Verschlagwagen 7087',
  },
] as const;
export const saxA8Style = (model: string) =>
  saxA8Styles.find((s) => s.model === model);
export const saxA8Keys = saxA8Styles.map((s) => s.key);
