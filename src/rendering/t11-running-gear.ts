import { t10Truck } from './t10-gear';
import { t8AxleBoxes } from './t8-gear';
import { t7Suspension, t7Guides } from './t7-frame-side';
import { wannseeTruck } from './t52-model';
import { cityRunners, cityLayouts, type CityKey } from './t11-layout';
import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { t11Wheel } from './t11-wheel';
import { T11, t11Part } from './t11-spec';

export function t11RunningGear(rotation = 0, key: CityKey = 't11') {
  const layout = cityLayouts[key];
  return [
    ...t11WheelParts(rotation, false, key),
    ...layout.axles.map((x) =>
      t11Part(`axle:${x}`, [
        tube(
          point(x, -0.86, layout.radius),
          point(x, 0.86, layout.radius),
          0.085,
          T11.darkRed,
        ),
      ]),
    ),
    ...springsAndGuides(key, layout.axles),
    ...runningTrucks(key),
  ];
}
function runningTrucks(key: CityKey) {
  const layout = cityLayouts[key];
  if (!('leadingAxle' in layout)) return [];
  if (key === 't10') return [t10Truck()];
  if (key === 't52') return [wannseeTruck()];
  const front = ['sivt', 't141', 't14', 't6', 't51', 't91', 't92'].includes(key)
    ? adamsAxle(layout.leadingAxle, 'adams-axle', key)
    : leadingTruck(layout.leadingAxle);
  return 'trailingAxle' in layout
    ? [adamsAxle(layout.trailingAxle, 'rear-adams-axle', key), front]
    : [front];
}
function adamsAxle(x: number, id: string, key: CityKey) {
  const z = key === 'sivt' ? cityLayouts.sivt.leadingRadius : 0.5;
  return t11Part(id, [
    tube(point(x, -0.86, z), point(x, 0.86, z), 0.075, T11.darkRed),
    ...[-1, 1].flatMap((s) => [
      box(x - 0.18, s * 0.55 - 0.07, 0.39, 0.36, 0.14, 0.38, T11.red),
      box(x - 0.34, s * 0.55 - 0.08, 0.75, 0.68, 0.16, 0.1, T11.darkRed),
    ]),
  ]);
}
function leadingTruck(x: number) {
  return t11Part('leading-truck', [
    box(2.5, -0.43, 0.61, 1.4, 0.86, 0.16, T11.darkRed),
    tube(point(2.3, 0, 0.64), point(x, 0, 0.5), 0.07, T11.red),
  ]);
}
function suspension(side: number, axles: number[]) {
  return axles.flatMap((x) => [
    box(x - 0.19, side * 0.62 - 0.12, 0.66, 0.38, 0.24, 0.31, T11.darkRed),
    ...Array.from({ length: 4 }, (_, i) =>
      box(
        x - 0.45 + i * 0.07,
        side * 0.62 - 0.07,
        1.13 + i * 0.045,
        0.9 - i * 0.14,
        0.14,
        0.035,
        T11.black,
      ),
    ),
    ...[-0.42, 0.42].map((dx) =>
      tube(
        point(x + dx, side * 0.62, 0.79),
        point(x + dx, side * 0.62, 1.29),
        0.025,
        T11.red,
      ),
    ),
    box(x - 0.53, side * 0.79 - 0.07, 0.54, 0.1, 0.14, 0.3, T11.black),
  ]);
}

function axleGuides(side: number, axles: number[]) {
  return axles.flatMap((x) => [
    ...[-0.24, 0.24].map((dx) =>
      box(x + dx - 0.035, side * 0.6 - 0.07, 0.7, 0.07, 0.14, 0.87, T11.red),
    ),
    ...[-0.33, 0.33].map((dx) =>
      tube(
        point(x + dx, side * 0.62, 1.29),
        point(x + dx, side * 0.62, 1.6),
        0.022,
        T11.red,
      ),
    ),
  ]);
}

export function t11WheelParts(
  rotation: number,
  movingOnly = false,
  key: CityKey = 't11',
) {
  const layout = cityLayouts[key];
  const { axles, radius } = layout;
  const runnerRadius =
    'leadingRadius' in layout ? layout.leadingRadius : T11.leadingRadius;
  return [
    ...axles.flatMap((x) =>
      [-1, 1].flatMap((s) =>
        t11Wheel(x, radius, s, true, rotation, !movingOnly, x === axles[1]),
      ),
    ),
    ...cityRunners(key).flatMap((x) =>
      [-1, 1].flatMap((s) =>
        t11Wheel(
          x,
          runnerRadius,
          s,
          false,
          (rotation * radius) / runnerRadius,
          !movingOnly,
        ),
      ),
    ),
  ];
}

function springsAndGuides(key: CityKey, axles: number[]) {
  const sides = [-1, 1];
  if (key === 't8') return sides.flatMap(t8AxleBoxes);
  return [
    ...sides.map((s) =>
      t11Part(
        'suspension:' + s,
        key === 't7' ? t7Suspension(s) : suspension(s, axles),
      ),
    ),
    ...sides.map((s) =>
      t11Part(
        'axle-guides:' + s,
        key === 't7' ? t7Guides(s) : axleGuides(s, axles),
      ),
    ),
  ];
}
