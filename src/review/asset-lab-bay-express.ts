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
        y: 6,
        angle: Math.PI / 18,
      },
      {
        id: 'S' + (i ? '08' : '01'),
        kind: 'express:' + v + ':side',
        x: -11.2 + 22.4 * i,
        y: 13,
        angle: 0,
      },
      {
        id: 'G' + (i ? '08' : '01'),
        kind: 'express:' + v + ':opposite',
        x: -11.2 + 22.4 * i,
        y: 18.5,
        angle: Math.PI,
      },
    ])
    .concat(baggageViews(), thirdClassViews());
}
function baggageViews() {
  return [
    {
      id: 'P06',
      kind: 'pw4:bay06:open',
      x: -11.2,
      y: -14,
      angle: Math.PI / 18,
    },
    {
      id: 'P07',
      kind: 'pw4:bay06:model',
      x: -33.6,
      y: -14,
      angle: Math.PI * 1.055,
    },
    { id: 'PS', kind: 'pw4:bay06:side', x: -11.2, y: -7, angle: 0 },
    { id: 'PG', kind: 'pw4:bay06:opposite', x: -11.2, y: -1.5, angle: Math.PI },
  ];
}
function thirdClassViews() {
  return [
    {
      id: 'B11',
      kind: 'express:bay11:model',
      x: 11.2,
      y: -14,
      angle: Math.PI / 18,
    },
    { id: 'S11', kind: 'express:bay11:side', x: 11.2, y: -7, angle: 0 },
    {
      id: 'G11',
      kind: 'express:bay11:opposite',
      x: 11.2,
      y: -1.5,
      angle: Math.PI,
    },
    { id: 'REF', kind: 'interlocking', x: 28, y: 6, angle: 0 },
  ];
}
export function bayDescription() {
  document.querySelector('.toolbar > span')!.textContent =
    'Bayerische Schnellzugwagen · Pw4ü Bay 06 · AB4ü Bay 01 / 08 · C4ü Bay 11';
  document.querySelector('footer')!.textContent =
    'Oben Pw4ü Bay 06 und C4ü Bay 11, unten Bay 01 und Bay 08 · B für Schrägansicht, S für Abteilseite, G für Gangseite. Einstiegstüren über Animationstest öffnen. Rechts steht das Stellwerk zum Größenvergleich.';
}
