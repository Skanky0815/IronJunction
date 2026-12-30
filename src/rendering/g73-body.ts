import { CAB_FLOOR } from './cab-interior';
import { panelContour } from './prussian-panel';
import { G73 } from '../shared/g9-geometry';
import { G81 as c, g81Part } from './g81-spec';
import { point as p, type Part } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { sandLine } from './goods-fittings';
import { sidePrism } from './g3-shapes';

const drop = G73.bodyDrop;
function pipes(s: number) {
  const at = (x: number, y: number, z: number) => p(x, y * s, z - drop);
  return [
    ...sandLine(s, G73.sand, 5.27 - G73.setback, 2.43 - drop, 0.85),
    tube(at(1, 0.89, 1.77), at(5.83, 0.89, 1.77), 0.025, c.greenLight),
    tube(at(5.83, 0.89, 1.77), at(5.96, 0.89, 1.88), 0.025, c.greenLight),
    tube(at(5.96, 0.89, 1.88), at(5.96, 0.89, 2.47), 0.025, c.greenLight),
    tube(at(5.96, 0.73, 2.47), at(5.96, 0.97, 2.47), 0.09, c.black),
    tube(at(1, 0.91, 2.09), at(5.96, 0.91, 1.77), 0.022, c.black),
    tube(
      at(1.05, 0.63, 1.46 + drop),
      at(6.6, 0.63, 1.46 + drop),
      0.032,
      c.greenLight,
    ),
    ...[2.34, 3.8, 5.27].map((x) =>
      tube(
        at(x - G73.setback, 0.63, 1.46 + drop),
        at(x - G73.setback, 0.34, 1.68),
        0.024,
        c.black,
      ),
    ),
  ];
}

function entrance(s: number) {
  const at = (x: number, z: number) => p(x, s * 1.325, z - drop);
  return [
    ...sidePrism(
      [
        [-1.16, 3.51 - drop],
        [-0.65, 3.51 - drop],
        [-0.65, 3.08 - drop],
        [-0.72, 3.26 - drop],
        [-0.87, 3.4 - drop],
      ],
      s * 1.23,
      s * 1.27,
      c.green,
    ),
    tube(at(-0.77, 1.34 + drop), at(-0.77, 2.43), 0.022, c.black),
    tube(at(-0.77, 2.43), at(-0.69, 2.52), 0.022, c.black),
    ...underCab(s),
  ];
}

function underCab(s: number) {
  const at = (x: number, z: number) => p(x, s * 1.04, z);
  return [
    tube(at(-0.57, 1.1), at(-0.57, 0.84), 0.03, c.black),
    tube(at(-0.57, 0.84), at(0.39, 0.84), 0.03, c.black),
    tube(at(0.39, 0.84), at(0.47, 0.91), 0.03, c.black),
    tube(at(0.47, 0.91), p(0.47, s * 0.84, 1.14), 0.03, c.black),
    tube(at(0.08, 0.62), at(0.08, 1.14), 0.042, c.black),
    tube(at(0.08, 0.62), p(0.13, s * 0.61, 0.64), 0.039, c.black),
    tube(at(0.08, 0.76), at(0.08, 0.91), 0.088, c.darkRed),
    tube(at(-0.08, 0.84), at(-0.08, 1.12), 0.02, c.black),
  ];
}

function front(s: number) {
  const at = (x: number, y: number, z: number) => p(x, y * s, z);
  return [
    box(7.285, s * 0.88 - 0.014, 2.62, 0.68, 0.028, 0.27, c.black),
    box(7.22, s * 0.86 - 0.15, 2.93, 0.72, 0.3, 0.038, c.black),
    ...[7.34, 7.87].map((x) =>
      tube(at(x, 0.65, 2.75), at(x, 0.88, 2.75), 0.032, c.black),
    ),
    tube(at(6.32, 0.85, 2.78), at(6.64, 0.85, 2.78), 0.026, c.black),
    tube(at(6.64, 0.85, 2.78), at(7.05, 0.64, 3.11), 0.026, c.black),
    tube(at(7.05, 0.64, 3.11), at(7.9, 0.64, 3.11), 0.026, c.black),
  ];
}

export function g73Body(id: string, part: Part): Part {
  const side = id.endsWith(':-1') ? -1 : 1;
  if (id === 'cab-floor')
    return g81Part(id, [
      box(-0.71, -1.23, 1.325, 1.75, 2.46, 0.035, CAB_FLOOR, 'platformWood'),
    ]);
  if (id === 'cab-sill')
    return g81Part(id, [
      box(-0.71, -1.23, 1.195, 1.45, 2.46, 0.13, c.red),
      box(0.74, -1.23, 1.27, 0.3, 2.46, 0.055, c.red),
      ...[-1, 1].map((s) =>
        box(-0.71, s * 1.27 - 0.04, 1.24, 1.75, 0.08, 0.075, c.red),
      ),
    ]);
  if (id === 'cab-lining') return g81Part(id, [-1, 1].flatMap(cabLining));
  if (id === 'cab-vent') return g81Part(id, [-1, 1].flatMap(entrance));
  if (id === 'boiler-lines') return g81Part(id, [-1, 1].flatMap(pipes));
  if (id.startsWith('nameplate:'))
    return g81Part(id, front(side), 'engine', p(0, 0, -drop));
  if (id === 'smokebox')
    return g81Part(id, [
      tube(p(6.39, 0, 2.43 - drop), p(7.98, 0, 2.43 - drop), 0.866, c.black),
      box(6.52, -0.47, 1.19, 1.45, 0.94, 0.76 - drop, c.black),
      tube(p(7.93, 0, 2.43 - drop), p(7.99, 0, 2.43 - drop), 0.881, c.black),
    ]);
  return part;
}

function cabLining(s: number) {
  return panelContour(
    [
      [-0.52, 1.46],
      [0.84, 1.46],
      [0.94, 1.56],
      [0.94, 2.24 - drop],
      [0.84, 2.34 - drop],
      [-0.52, 2.34 - drop],
      [-0.62, 2.24 - drop],
      [-0.62, 1.56],
    ],
    s * 1.307,
  );
}
