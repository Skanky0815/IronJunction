export const saxonN = [
  {
    key: 'saxN20',
    model: 'N · Sachsen 600623 P',
    number: '600623 P',
    owner: 'Privatwagen',
    inscription: 'Sächs.Sts.E.B.',
    photoYear: 1920,
  },
  {
    key: 'saxN22',
    model: 'N · HAFLAG 600704 P',
    number: '600704 P',
    owner: 'HAFLAG',
    inscription: 'Sachsen',
    photoYear: 1922,
  },
] as const;
export type SaxonN = (typeof saxonN)[number];

export const saxNKeys: string[] = saxonN.map((s) => s.key);
export const saxNStyle = (model: string) =>
  saxonN.find((s) => s.model === model);
export function saxNNumber(model: string, serial: number) {
  const style = saxNStyle(model);
  if (style) return parseInt(style.number, 10) + 2 * (serial - 1) + ' P';
}

export const nmKeys = ['nm', ...saxNKeys];
