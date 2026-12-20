import type { LabAsset } from './asset-lab-state';

const LOCOS: [string, string, number][] = [
  ['t3', 'T 3', -57],
  ['t11', 'T 11', -41],
  ['g81', 'G 8.1', -23],
  ['p8', 'P 8', 0],
  ['s9', 'S 9', 25],
  ['g3', 'G 3', 47],
  ['s1', 'S 1', 64],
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
    'Obere Reihe V01–V07 vorwärts, untere Reihe R01–R07 rückwärts: T 3, T 11, G 8.1, P 8, S 9, G 3, S 1. Dach und vordere Seitenwand sind zur Einsicht ausgeblendet. Rückwärts steht der Lokführer gespiegelt und je Lok etwas weiter vorn, damit er nicht in die Rückwand greift.';
}
