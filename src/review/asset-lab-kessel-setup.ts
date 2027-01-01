import { bayTankStudies } from '../shared/bay-tanks';
import { topfSetup, topfDefaults, describeTopf } from './asset-lab-topf';
import { saxonTanks } from '../rendering/kessel-plate';
import type { LabAsset } from './asset-lab-state';

const pair = () =>
  typeof location === 'undefined'
    ? -1
    : ['saxp', 'saxp2', 'saxp3', 'saxp4'].indexOf(
        new URLSearchParams(location.search).get('setup') ?? '',
      );
export const saxonTankSetup = () => pair() >= 0;
export const bayTankSetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'bayp';
export const rostockSetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'mffep';
export const kesselSetup = () =>
  rostockSetup() ||
  bayTankSetup() ||
  topfSetup() ||
  saxonTankSetup() ||
  (typeof location !== 'undefined' &&
    new URLSearchParams(location.search).get('setup') === 'kessel');

export function kesselDefaults(): LabAsset[] {
  if (topfSetup()) return topfDefaults();
  const keys = bayTankSetup()
    ? bayTankStudies.map((t) => t.id)
    : ['plain', 'cab'];
  const kind = (key: string, i: number, j: number) => {
    if (rostockSetup())
      return key === 'cab' ? 'wagon:mffepcab:cab' : 'wagon:mffep:plain';
    if (bayTankSetup()) return 'wagon:bayp:' + key;
    if (saxonTankSetup()) return 'wagon:saxp:' + (i + 2 * pair());
    return 'wagon:kessel:' + key + ':' + (j * 2 + i);
  };
  return [
    ...keys.flatMap((key, i) =>
      [Math.PI / 12, 0, Math.PI + Math.PI / 12].map((angle, j) => ({
        id: 'ABC'[i] + (j + 1),
        kind: kind(key, i, j) + (j === 1 ? ':side' : ''),
        x: bayTankSetup() ? (i - 1) * 11 : i ? 7 : -7,
        y: -12 + j * 8,
        angle,
      })),
    ),
    { id: 'REF', kind: 'interlocking', x: 0, y: 14, angle: 0 },
  ];
}

export function describeKessel() {
  if (topfSetup()) return describeTopf();
  if (rostockSetup()) {
    document.querySelector('.toolbar > span')!.textContent =
      'Meckl.-Schwerin · Petroleum · Dieckmann & Betcke, Rostock';
    document.querySelector('footer')!.textContent =
      'A · 502 056 ohne Bremserhaus · B · 502 057 mit Bremserhaus (Spielnummer) · 15 t Petroleum · REF Stellwerk';
    return;
  }
  if (bayTankSetup()) {
    document.querySelector('.toolbar > span')!.textContent =
      'Bayern · Spirituswagen · Blatt 401 / 402';
    document.querySelector('footer')!.textContent =
      'A · 502070 · G. C. Krausser   |   B · 502041 · Gebr. Macholl   |   C · 502041 · Spiritus-Zentrale Berlin (Modellstudie)   |   REF Stellwerk';
    return;
  }
  document.querySelector('.toolbar > span')!.textContent = saxonTankSetup()
    ? 'Sachsen · ' +
      saxonTanks
        .slice(pair() * 2, pair() * 2 + 2)
        .map((t) => t.name + ' ' + t.number)
        .join(' und ')
    : 'P · Privatkesselwagen · sechs Lackierungen';
  document.querySelector('footer')!.textContent =
    'A ohne Bremserhaus · 9,20 m · 10,1 t   |   B mit Bremserhaus · 9,90 m · 10,9 t   |   1 Kartenansicht · 2 Seitenporträt · 3 Gegenseite · REF Stellwerk';
}
