import { panelContour } from './prussian-panel';
import { lining } from './prussian-tank-lining';
import { T11, t11Part } from './t11-spec';
import { cityExtension, type CityKey } from './t11-layout';

const floor = T11.cylinderDeckZ + 0.065;
const step = T11.tankLowerStepX - 0.125;
const t11 = [
  [-1.41, 1.8],
  [-1.32, 1.71],
  [step - 0.09, 1.71],
  [step, 1.8],
  [step, floor + 0.06],
  [step + 0.09, floor + 0.15],
  [2.74, floor + 0.15],
  [2.74, 2.29],
  [1.05, 2.475],
  [-1.32, 2.475],
  [-1.41, 2.385],
];
const t93 = [
  [-1.76, 2.085],
  [1.91, 2.085],
  [1.91, 2.52],
  [1.03, 2.68],
  [-1.76, 2.68],
];
export function cityLining(key: CityKey) {
  if (key !== 't11' && key !== 't93') return [];
  const d = cityExtension(key);
  return [-1, 1].map((s) =>
    t11Part('lining:' + s, [
      ...panelContour(key === 't11' ? t11 : t93, s * 1.246),
      ...lining(
        T11.frameRear - d + 0.1,
        T11.cabRear - d - 0.1,
        s * 1.297,
        1.67,
        2.58,
      ),
      ...(key === 't11'
        ? lining(-2.51, -1.61, s * 1.278, 1.67, 2.55)
        : lining(-2.89, -1.99, s * 1.278, 1.67, 2.67)),
    ]),
  );
}
