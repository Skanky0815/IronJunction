export const schwerinKeys = ['mffec3', 'mffed3i', 'mffepw3'] as const;
export type SchwerinKey = (typeof schwerinKeys)[number];
export const schwerinModels = {
  mffec3: 'C3 · Mecklenburgischer Abteilwagen III. Klasse',
  mffed3i: 'D3i · Mecklenburgischer Durchgangswagen IV. Klasse',
  mffepw3: 'Pw3 · Mecklenburgischer Gepäckwagen',
};
export function schwerinNumber(key: string, serial = 1) {
  if (key === 'mffec3')
    return String([486, 484, 488][serial - 1] ?? 502 + 2 * serial);
  if (key === 'mffed3i')
    return String([508, 505][serial - 1] ?? 503 + 2 * serial);
  if (key === 'mffepw3') return 'P ' + (859 + serial);
}
export const compartmentX = (i: number) =>
  -4.46 + i * (9.25 / 6 - 0.1) + (i > 1 ? 0.54 : 0);
