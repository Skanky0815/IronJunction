import { wagonLegends } from './goods-wagon-lettering';
import { wallSpec } from './lettering/lettering';
import { point } from './modular/assembly';
import { box } from './platform-primitives';
import { Container } from './scene';
import type { GciKey } from '../shared/el-gci';

export function gciSigns(
  car: Container,
  angle: number,
  flat: boolean,
  key: GciKey,
  number: string,
) {
  for (const side of [-1, 1]) {
    const y = key === 'elMan' ? 1.69 : 1.63;
    const panel = key === 'elMan' ? car.addChild(new Container()) : car;
    const labels = gciLegends(panel, angle, flat, y, side);
    labels.add(
      {
        text: 'Gci ' + number.replace(/^Gci\s*/, ''),
        fill: 0xf5ebca,
        anchor: [0.5, 0.5],
      },
      wallSpec(point(0, side * y, 1.55), angle, side, 0.126 / 32),
    );
    labels.mount();
    if (panel !== car) panels.set(panel, { side, angle });
  }
  fixedSigns(car, angle, flat, key);
}
function gciLegends(
  panel: Container,
  angle: number,
  flat: boolean,
  y: number,
  side: number,
) {
  return wagonLegends(
    panel,
    angle,
    flat,
    { mark: 'elsass', x: 0, y, z: 1.86, height: 0.215 },
    1,
    0,
    [side],
  );
}
function fixedSigns(car: Container, angle: number, flat: boolean, key: GciKey) {
  const labels = wagonLegends(car, angle, flat, []);
  for (const side of [-1, 1])
    for (const [text, x, z, h] of key === 'elMan' ? goodsSigns : classSigns)
      labels.add(
        { text, fill: 0xf5ebca, anchor: [0.5, 0.5] },
        wallSpec(point(side * x, side * 1.56, z), angle, side, h / 32),
      );
  labels.mount();
}
const panels = new WeakMap<object, { side: number; angle: number }>();
export const gciTravel = -1.69;
export function slideGci(car: Container, door: number, side: number) {
  if (car.label !== 'local:elMan') return;
  for (const child of car.children) {
    const sign = panels.get(child);
    if (!sign) continue;
    const x = side && side !== sign.side ? 0 : gciTravel * door;
    child.position.set(x * Math.cos(sign.angle), x * Math.sin(sign.angle));
  }
}
const goodsSigns: [string, number, number, number][] = [
  ['5 000 kg', -3.1, 1.7, 0.118],
  ['10 760 kg', 3.1, 1.7, 0.118],
];
const classSigns: [string, number, number, number][] = [
  ['3', -3.1, 1.73, 0.21],
  ['3', 3.1, 1.73, 0.21],
];
export function gciTrim(s: number, passenger: boolean) {
  return [
    ...[-3.65, -2.67, -1.81, -0.94, 0.94, 1.81, 2.67, 3.65].map((x) =>
      box(x - 0.024, s * 1.562 - 0.017, 1.14, 0.048, 0.034, 2, 0x382d24),
    ),
    ...[-1, 1].map((e) =>
      box(e * 2.28 - 1.42, s * 1.56 - 0.025, 2.11, 2.84, 0.05, 0.045, 0x332b23),
    ),
    ...(passenger ? [-3.1, 3.1] : []).map((x) =>
      box(x - 0.14, s * 1.552 - 0.006, 1.56, 0.28, 0.012, 0.34, 0x242322),
    ),
  ];
}
