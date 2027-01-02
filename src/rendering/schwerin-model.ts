import { doorSill } from './compartment-coach-doors';
import { compartmentX } from '../shared/schwerin';
import { prussianStudies } from '../shared/prussian-three-axle';
import { coachWindow } from './compartment-coach-windows';
import { EXPRESS } from './express-coach-spec';
import { point, type Part } from './modular/assembly';
import { box } from './platform-primitives';
import { PW3 } from './pw3-spec';
import { coachPart } from './compartment-coach-spec';
const sides = [-1, 1];
const nut = 0x976456,
  grey = 0xbbb9b0,
  light = 0xdededa,
  iron = 0x302d2b;
function bayWindows(
  left: number,
  right: number,
  side: number,
  wc: boolean,
  panel: (a: number, b: number, z: number, h: number) => ReturnType<typeof box>,
) {
  const width = right - left;
  return wc
    ? [
        ...coachWindow(left + 0.4, side, width - 0.8, true),
        panel(left + 0.25, left + 0.4, 2.09, 0.94),
        panel(right - 0.4, right - 0.25, 2.09, 0.94),
        ...[left, right - 0.25].flatMap((a) =>
          coachWindow(a, side, 0.25, false),
        ),
      ]
    : [
        ...coachWindow(left, side, 0.25, false),
        panel(left + 0.25, right - 0.25, 2.09, 0.94),
        ...coachWindow(right - 0.25, side, 0.25, false),
      ];
}
function bay(side: number, i: number) {
  const x = compartmentX(i),
    right = i === 5 ? 4.38 : compartmentX(i + 1) - 0.41;
  const panel = (a: number, b: number, z: number, h: number) =>
    box(a, side * 1.4 - 0.045, z, b - a, 0.09, h, nut, 'coachPaint');
  const left = x + 0.41,
    wc = i === 1;
  const glazed = bayWindows(left, right, side, wc, panel);
  return [
    panel(x - 0.41, right, 3.03, 0.33),
    panel(x - 0.41, x - 0.34, 1.3, 1.73),
    doorSill(x, side, nut),
    panel(x + 0.34, right, 1.3, 0.79),
    panel(x + 0.34, left, 2.09, 0.94),
    ...glazed,
    ...sides.map((d) =>
      box(
        x + d * 0.38 - 0.018,
        side * 1.47 - 0.015,
        1.33,
        0.036,
        0.03,
        1.77,
        iron,
      ),
    ),
    box(x - 0.4, side * 1.47 - 0.015, 3.08, 0.8, 0.03, 0.04, iron),
  ];
}

export function schwerinSide(side: number) {
  return [
    ...Array.from({ length: 6 }, (_, i) =>
      coachPart('compartment:' + side + ':' + i, bay(side, i)),
    ),
    coachPart('number:' + side, [
      box(-0.69, side * 1.46 - 0.012, 3.11, 0.56, 0.024, 0.24, 0x514b40),
    ]),
  ];
}
export function boardingAnchors() {
  return Object.fromEntries(
    sides.flatMap((s) =>
      Array.from({ length: 6 }, (_, i) => [
        'boarding:' + i + ':' + s,
        point(compartmentX(i), s * 1.45, 1.3),
      ]),
    ),
  );
}
function paint(color: number, material?: string) {
  if (
    material === 'coachRoof' ||
    material === 'pw3Roof' ||
    color === EXPRESS.roof
  )
    return light;
  if (color === PW3.paint) return nut;
  if (color === prussianStudies.d.colors[0]) return grey;
  return color;
}
export function schwerinFinish(raw: Part[]): Part[] {
  return raw.map((part) => ({
    ...part,
    shapes: part.shapes.map((s) => ({
      ...s,
      material:
        s.material === 'coachRoof' || s.material === 'pw3Roof'
          ? ('wagonRoof' as const)
          : s.material,
      color:
        part.id === 'express:roof-vents' ? iron : paint(s.color, s.material),
    })),
  }));
}
