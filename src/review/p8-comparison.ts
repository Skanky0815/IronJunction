import { locomotiveClass } from '../simulation/locomotive-classes';
import { locomotiveVehicle } from '../simulation/locomotive-vehicle';
import { railways } from '../shared/railways';
import { p8Numbers, p8Models } from '../shared/p8-geometry';
export function previewP8(administration: keyof typeof p8Numbers) {
  const spec = locomotiveClass(p8Models[administration])!;
  return {
    ...locomotiveVehicle(
      spec,
      'p8-' + administration,
      p8Numbers[administration],
    ),
    owner: railways[administration],
  };
}
export const compareP8 = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'p8-vergleich';
export function comparisonP8() {
  return ['p8-model', 'p8-baden'].flatMap((key, i) => {
    const x = i * 22 - 11;
    return [
      {
        id: 'A0' + (i + 1),
        kind: key + ':model',
        x,
        y: -6,
        angle: Math.PI / 9,
      },
      { id: 'B0' + (i + 1), kind: key + ':side', x, y: 7, angle: Math.PI },
    ];
  });
}
