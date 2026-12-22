export const BAY339_MODEL = 'Hrz · Bayern Blatt 339';
export const BAY339_LENGTH = 8.824;
export const BAY339_AXLE_BASE = 4;
export const BAY339_EXTENSION = 0.4;
export const BAY339_CAB_MODEL = BAY339_MODEL + ' mit Bremserhaus';
export const isBay339 = (model: string) =>
  model === BAY339_MODEL || model === BAY339_CAB_MODEL;
export const BAY339_STEP = { x: 3.925, y: 1.298, z: 0.685 };

export function bay339Number(serial: number, cab: boolean) {
  const format = (n: number) =>
    'Re ' + n.toLocaleString('de-DE').replaceAll('.', ' ');
  const first =
    serial <= 50 ? 72000 + serial + (cab ? 50 : 0) : 72401 + (serial - 51) * 2;
  const second = serial <= 50 ? 72100 + serial : first + 1;
  return format(first) + ' / ' + format(second);
}
