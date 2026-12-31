export const saxA1Styles = [
  { key: 'saxA1cab', model: 'Omk · Sachsen 47771', number: '47771', cab: true },
  { key: 'saxA1', model: 'Omk · Sachsen 47772', number: '47772', cab: false },
] as const;
export const saxA1Style = (model: string) =>
  saxA1Styles.find((s) => s.model === model);
export const saxA1Keys: string[] = saxA1Styles.map((s) => s.key);
export const a1Keys = ['omk', ...saxA1Keys];
export const a1Center = 0.35;
export const a1StandX = 3.8;
