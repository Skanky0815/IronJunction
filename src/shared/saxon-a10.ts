export const saxA10Styles = [
  {
    key: 'saxA10cab',
    model: 'Ommk(u) · Sachsen 47673',
    number: '47673',
    cab: true,
    since: 1913,
  },
  {
    key: 'saxA10',
    model: 'Ommk(u) · Sachsen 48083',
    number: '48083',
    cab: false,
    since: 1914,
  },
] as const;
export const saxA10Style = (model: string) =>
  saxA10Styles.find((s) => s.model === model);
export const saxA10Keys: string[] = saxA10Styles.map((s) => s.key);
export const a10Keys = ['ommk', ...saxA10Keys];
export const a10CabOffset = 0.35;
export const a10StepInset = 0.3;
export function saxA10Number(model: string, serial: number) {
  const style = saxA10Style(model);
  if (!style) return;
  const gap = Number(saxA10Styles[1].number) - Number(saxA10Styles[0].number);
  const index = serial - 1;
  const offset = style.cab ? index + Math.max(0, index - gap + 1) : index * 2;
  return 'Ommk(u) ' + (Number(style.number) + offset);
}
