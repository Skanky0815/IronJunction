import { saxA7Keys } from './saxon-a7';
export const saxA6Styles = [
  {
    key: 'saxA6cab',
    model: 'Omk(u) · Sachsen 46954',
    number: '46954',
    cab: true,
  },
  {
    key: 'saxA6',
    model: 'Omk(u) · Sachsen 46770',
    number: '46770',
    cab: false,
  },
] as const;
export const saxA6Style = (model: string) =>
  saxA6Styles.find((s) => s.model === model);
export const saxA6Keys: string[] = saxA6Styles.map((s) => s.key);
export const shortWagonKeys = ['kr', 'omku', ...saxA6Keys, ...saxA7Keys];
export function saxA6Number(model: string, serial: number) {
  const style = saxA6Style(model);
  if (!style) return;
  const index = serial - 1;
  const lastPlain =
    Number(saxA6Styles[0].number) - Number(saxA6Styles[1].number) - 1;
  const offset = style.cab ? 2 * index : index + Math.max(0, index - lastPlain);
  return 'Omk(u) ' + (Number(style.number) + offset);
}
