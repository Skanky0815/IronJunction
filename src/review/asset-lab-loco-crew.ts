import type { LabAsset } from './asset-lab-state';

const LOCOS: [string, string, number][] = [
  ['t3', 'T 3', -32],
  ['t11', 'T 11', -16],
  ['g81', 'G 8.1', 2],
  ['p8', 'P 8', 25],
];

export const locoCrewSetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'loco-crew';

export function locoCrewDefaults(): LabAsset[] {
  return LOCOS.flatMap(([kind, , x], i) => [
    {
      id: `V0${i + 1}`,
      kind: `personnel:${kind}-open`,
      x,
      y: -11,
      angle: 0,
    },
    {
      id: `R0${i + 1}`,
      kind: `personnel:${kind}-open-reverse`,
      x,
      y: -1,
      angle: 0,
    },
  ]);
}

export const locoCrewLabels = Object.fromEntries(
  LOCOS.flatMap(([kind, name]) => [
    [`${kind}-open`, `E · ${name} · Lokführer vorwärts`],
    [`${kind}-open-reverse`, `E · ${name} · Lokführer rückwärts`],
  ]),
);

export function describeLocoCrew() {
  document.querySelector('.toolbar > span')!.textContent =
    'Lokpersonal · Blickrichtung des Lokführers';
  document.querySelector('footer')!.textContent =
    'Obere Reihe V01–V04 vorwärts, untere Reihe R01–R04 rückwärts: T 3, T 11, G 8.1, P 8. Dach und vordere Seitenwand sind zur Einsicht ausgeblendet. Rückwärts steht der Lokführer gespiegelt und je Lok etwas weiter vorn, damit er nicht in die Rückwand greift.';
}
