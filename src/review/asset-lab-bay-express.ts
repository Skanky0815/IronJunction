import type { LabAsset } from './asset-lab-state';
export const baySetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'bay-ab';
export function bayDefaults(): LabAsset[] {
  return ['bay01', 'bay08']
    .flatMap((v, i) => [
      {
        id: 'B' + (i ? '08' : '01'),
        kind: 'express:' + v + ':model',
        x: -11.2 + 22.4 * i,
        y: -5,
        angle: Math.PI / 18,
      },
      {
        id: 'S' + (i ? '08' : '01'),
        kind: 'express:' + v + ':side',
        x: -11.2 + 22.4 * i,
        y: 3,
        angle: 0,
      },
      {
        id: 'G' + (i ? '08' : '01'),
        kind: 'express:' + v + ':opposite',
        x: -11.2 + 22.4 * i,
        y: 8.5,
        angle: Math.PI,
      },
    ])
    .concat([{ id: 'REF', kind: 'interlocking', x: 28, y: -5, angle: 0 }]);
}
export function bayDescription() {
  document.querySelector('.toolbar > span')!.textContent =
    'Bayerische Schnellzugwagen · AB4ü Bay 01 und Bay 08';
  document.querySelector('footer')!.textContent =
    'Links Bay 01, rechts Bay 08 · B für Schrägansicht, S für Abteilseite, G für Gangseite. Einstiegstüren über Animationstest öffnen. Rechts steht das Stellwerk zum Größenvergleich.';
}
