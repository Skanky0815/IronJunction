export const rostockTank = {
  owner: ['Dieckmann & Betcke', 'Rostock'],
  city: 'Meckl.-Schwerin',
  color: 0x999b94,
  serial: 502056,
};
export const rostockTanks = [false, true].map((cab) => ({
  key: cab ? 'mffepcab' : 'mffep',
  model:
    'P · Dieckmann & Betcke · Rostock ' +
    (cab ? 'mit Bremserhaus' : 'ohne Bremse'),
  cab,
}));
export const rostockKeys = rostockTanks.map((t) => t.key);
export const rostockByModel = (model?: string) =>
  rostockTanks.find((t) => t.model === model);

export function rostockNumber(key: string, serial = 1) {
  const offset = rostockKeys.indexOf(key);
  if (offset < 0) return;
  const n = rostockTank.serial + offset + 2 * (serial - 1);
  return String(n).replace(/(\d{3})$/, ' $1') + ' P';
}
