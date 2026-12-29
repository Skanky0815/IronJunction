import { mainzTrim } from './t92-trim';
import { t12Lining } from './t12-lining';
import { cityLayouts, type CityKey } from './t11-layout';
import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { T11, t11Part } from './t11-spec';

export function t11Details(key: CityKey = 't11') {
  return [
    ...[-1, 1].map((s) => t11Part(`steam-pipes:${s}`, pipes(s, key))),
    t11Part('air-pump', pump(key), point(0, 0, -0.06)),
    ...(key === 't91' || key === 't92' ? [] : [smokeboxSideBox()]),
    ...(key === 't93' || key === 't12' ? [bell(key)] : []),
    ...(key === 't92' ? mainzTrim() : []),
    ...(key === 't12' ? [topReservoir(), ...t12Lining()] : []),
  ];
}
function pipes(side: number, key: CityKey) {
  return [
    ...(key === 't12' ? [] : cylinderSupply(side, key)),
    ...(key === 't11' ? [] : smokeboxPipe(side, key)),
    ...sandPipes(side, key),
    ...[-1.85, -0.43, 1.1, 2.99].map((x) =>
      tube(
        point(
          x,
          side * 0.59,
          2.91 + T11.boilerLift - (key === 't11' ? 0 : 0.2025),
        ),
        point(
          x,
          side * 0.69,
          2.98 + T11.boilerLift - (key === 't11' ? 0 : 0.2025),
        ),
        0.022,
        T11.green,
      ),
    ),
  ];
}
function pump(key: CityKey) {
  const x = 4.02,
    y = 0.94;
  return [
    key === 't11'
      ? box(x - 0.1, 0.53, 1.845, 0.2, 0.41, 0.07, T11.black)
      : box(x - 0.15, 0.59, 1.78, 0.3, 0.53, 0.15, T11.black),
    tube(point(x, y, 1.92), point(x, y, 2.43), 0.145, T11.black),
    tube(point(x, y, 2.55), point(x, y, 3.07), 0.11, T11.black),
    tube(point(x, y, 2.43), point(x, y, 2.55), 0.035, T11.black),
    ...[1.92, 2.39].map((z) =>
      tube(point(x, y, z), point(x, y, z + 0.045), 0.16, T11.black),
    ),
    ...[2.55, 3.03].map((z) =>
      tube(point(x, y, z), point(x, y, z + 0.045), 0.125, T11.black),
    ),
    tube(point(x, y, 3.1), point(x - 0.23, y, 3.1), 0.024, T11.black),
    tube(point(x - 0.23, y, 3.1), point(x - 0.23, 0.5, 3.08), 0.024, T11.black),
  ];
}

function sandPipes(side: number, key: CityKey) {
  return cityLayouts[key].axles
    .slice(1)
    .map((x) =>
      tube(
        point(
          key === 't93' ? -0.94 : key === 't12' ? -1.33 : 0.24,
          side * 0.3,
          key === 't11' ? 3.54 + T11.boilerLift : 3.44,
        ),
        point(x + 0.13, side * 0.78, 1.05),
        0.018,
        T11.green,
      ),
    );
}

function cylinderSupply(side: number, key: CityKey) {
  const layout = cityLayouts[key];
  const start =
    ('leadingAxle' in layout ? layout.leadingAxle : layout.chimney) - 0.12;
  const end = 2.84 + (layout.axles[1] - T11.axles[1]);
  const path = [
    point(start, side * 0.48, 1.5),
    point(start, side * 1.12, 1.5),
    point(end, side * 1.12, 1.5),
  ];
  return [
    ...path.slice(1).map((p, i) => tube(path[i], p, 0.065, T11.red)),
    tube(
      point(end, side * 1.12, 1.5),
      point(end + 0.07, side * 1.12, 1.5),
      0.1,
      T11.darkRed,
    ),
  ];
}

function smokeboxSideBox() {
  const z = T11.deckZ + 0.09;
  return t11Part('smokebox-side-box:left', [
    box(3.3, -1.12, z, 0.94, 0.35, 0.24, T11.black),
    box(3.29, -1.13, z + 0.24, 0.96, 0.37, 0.025, T11.black),
  ]);
}

function smokeboxPipe(side: number, key: CityKey) {
  const hot = key === 't12',
    x = hot ? 3.87 : 3.34,
    z = hot ? 2.08 : 2.13,
    end = hot ? 2.25 : 2.16;
  const at = (a: number, y: number, h: number) => point(a, y * side, h);
  const path = [
    at(x, 0.45, z),
    at(x, 0.94, z),
    at(x - 0.14, 1.1, z),
    at(end + 0.13, 1.1, z),
    at(end, 1.1, z - 0.13),
    at(end, 1.1, hot ? 1.49 : 1.77),
  ];
  return [
    ...path
      .slice(1)
      .map((b, i) => tube(path[i], b, hot ? 0.097 : 0.074, T11.black)),
    tube(at(x, 0.59, z), at(x, 0.96, z), 0.165, T11.black),
    tube(at(x + 0.06, 0.96, z), at(x - 0.24, 1.1, z), 0.133, T11.black),
    tube(
      at(end, 1.1, hot ? 1.56 : 1.83),
      at(end, 1.1, hot ? 1.64 : 1.91),
      0.125,
      T11.black,
    ),
  ];
}
function topReservoir() {
  const axis = (x: number) => point(x, 0, 3.54);
  return t11Part('boiler-reservoir', [
    tube(axis(-0.74), axis(0.99), 0.226, T11.green),
    ...[-0.69, 0.9].map((x) => tube(axis(x), axis(x + 0.045), 0.24, T11.black)),
    ...[-0.5, 0.75].flatMap((x) => [
      box(x - 0.055, -0.15, 3.18, 0.11, 0.3, 0.17, T11.black),
      tube(axis(x - 0.025), axis(x + 0.025), 0.234, T11.greenLight),
    ]),
    tube(axis(0.99), axis(1.13), 0.04, T11.black),
    tube(axis(1.13), point(1.13, 0, 3.15), 0.035, T11.black),
  ]);
}
function bell(key: CityKey) {
  const x = key === 't93' ? 2.29 : 3.63,
    z = key === 't93' ? 3.19 : 3.345;
  const at = (h: number) => point(x, 0, z + h);
  return t11Part('bell', [
    tube(at(-0.12), at(0.23), 0.033, T11.black),
    tube(at(0.13), at(0.17), 0.148, T11.black),
    tube(at(0.17), at(0.32), 0.112, T11.black),
    tube(at(0.32), at(0.37), 0.074, T11.black),
    tube(at(0.37), at(0.44), 0.025, T11.brass),
  ]);
}
