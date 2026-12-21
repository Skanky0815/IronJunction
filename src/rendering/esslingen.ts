import { ESS } from '../shared/esslingen';
import { point, type Part } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { wagonDoorStep } from './goods-wagon-steps';
import type { WagonPlate } from './goods-wagon-plates';
import { beerBarrel } from './beer-barrel';

const black = 0x272929,
  white = 0xfff9e9,
  wood = 0xcda875;
type Shape = Part['shapes'][number];

const row = (
  x: number,
  z: number,
  size: number,
  ...lines: string[]
): WagonPlate => ({
  x,
  y: 1.415,
  z,
  height: 0,
  mark: null,
  ink: 0x20201e,
  caption: { district: '', lines, size },
});
export function esslingenPlates(number = ESS.number): WagonPlate[] {
  return [
    row(1.46, 2.1, 0.158, 'Württemberg', number + '  P'),
    row(
      1.46,
      1.71,
      0.098,
      'Ladegew. 15000 kg',
      'Tragf. 15700 kg',
      'Radst. 4,2 m',
    ),
    row(2.61, 2.09, 0.08, 'Spezialwagen', 'Stuttgart Hbf.'),
  ];
}
export function esslingenSteps(s: number) {
  const y = s * 1.41,
    x = -3.47;
  return [
    ...wagonDoorStep(1.44, s, 1.75).map((shape, i) =>
      i ? shape : { ...shape, color: wood },
    ),

    box(x - 0.18, y - 0.13, 0.75, 0.36, 0.26, 0.045, wood),
    tube(point(x, s * 1.18, 1.07), point(x, y, 0.77), 0.03, black),
    box(2.35, y - 0.012, 1.37, 0.44, 0.024, 0.49, black),
    box(-3.48, y - 0.012, 1.7, 0.34, 0.024, 0.26, black),
    ...[1.52, 1.7].map((z) =>
      box(2.38, y + s * 0.016 - 0.003, z, 0.38, 0.006, 0.012, white),
    ),
    tube(
      point(3.045, s * 0.81, 3.12),
      point(3.045, s * 1.29, 2.05),
      0.018,
      black,
    ),
  ];
}
function paint(id: string, shape: Shape): Shape {
  if (shape.material === 'wagonRoof' || id.endsWith(':roof'))
    return { ...shape, color: black, material: 'roofingFelt' };
  if (id.includes(':wall:') && shape.color === 0xb9b6a4)
    return { ...shape, color: white };
  if (id.includes(':cab-ladder:') && shape.kind === 'box')
    return { ...shape, color: wood };
  return shape;
}
function latch(s: number) {
  const grip = (h: number) => point(0.074, s * 0.203, h);
  return [
    tube(
      point(0.029, s * 0.125, 0.015),
      point(0.029, s * 0.125, 1.615),
      0.023,
      0xd3cdb6,
    ),
    box(0.006, s * 0.13 - 0.03, 0.59, 0.125, 0.06, 0.12, 0x535550),
    tube(grip(0.24), grip(0.63), 0.025, black),
    ...[0.24, 0.63].map((z) =>
      tube(point(0.05, s * 0.12, z), grip(z), 0.022, black),
    ),
  ];
}
function door(s: number, d: number) {
  const x = d < 0 ? -0.702 : 0.008;
  return [
    box(x, -0.09, 0, 0.694, 0.18, 1.63, white, 'wagonWhite'),
    ...[0.12, 0.81, 1.49].flatMap((h) => [
      box(d * 0.646 - 0.09, s * 0.115 - 0.024, h, 0.18, 0.048, 0.05, 0xdedbc8),
      tube(
        point(d * 0.724, s * 0.13, h - 0.068),
        point(d * 0.724, s * 0.13, h + 0.096),
        0.027,
        0xb7b5a6,
      ),
    ]),
    ...(d > 0 ? latch(s) : []),
  ];
}
export function esslingenParts(parts: Part[], count: number) {
  return parts.map((p): Part => {
    if (p.id.includes(':door:')) {
      const [, , s, d] = p.id.split(':').map(Number);
      return {
        ...p,
        shapes: door(s, d),
        anchors: d > 0 ? { handle: point(0.074, s * 0.203, 0.435) } : {},
      };
    }
    if (p.id === 'nm:floor' && count)
      return {
        ...p,
        shapes: [
          ...p.shapes,
          ...Array.from({ length: count }, (_, i) =>
            beerBarrel(
              i % 2 ? 0.37 : -0.37,
              [0.86, -0.86, 0][Math.floor(i / 2)],
              1.3,
            ),
          ).flat(),
        ],
      };
    return { ...p, shapes: p.shapes.map((shape) => paint(p.id, shape)) };
  });
}
