import { point, placeAssembly, transform } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { tiltT3Hatch } from './t3-hatch-geometry';
import { T3, t3Part } from './t3-spec';
import { T3_SAND_INLET, T3_WATER_INLET } from '../shared/t3-geometry';

const COAL_LID = 1.45;
export type T3HatchMotion = { coal: number; water: number; sand?: number };
const clamp = (v: number) => Math.max(0, Math.min(1, v));
export function t3HatchParts(motion: T3HatchMotion = { coal: 0, water: 0 }) {
  return [sandLid(motion.sand ?? 0), ...sideLids(motion)];
}
function sideLids(motion: T3HatchMotion) {
  return [-1, 1].flatMap((side) => [
    tiltT3Hatch(coalLid(side), -side * clamp(motion.coal) * Math.PI * 0.48),
    tiltT3Hatch(waterLid(side), -side * clamp(motion.water) * Math.PI * 0.56),
    ...(motion.coal > 0.025
      ? [
          t3Part(`hatch:coal-fill:${side}`, [
            box(
              -1.75,
              side * 0.92 - 0.19,
              2.306,
              COAL_LID - 0.13,
              0.38,
              0.035,
              0x30352b,
              'coal',
            ),
          ]),
        ]
      : []),
  ]);
}
function coalLid(side: number) {
  return t3Part(
    `hatch:coal:${side}`,
    [
      box(0, Math.min(0, -side * 0.62), 0, COAL_LID, 0.62, 0.045, T3.green),
      ...[0.3, COAL_LID - 0.3].map((x) =>
        tube(point(x, -0.035, 0.025), point(x, 0.035, 0.025), 0.034, T3.black),
      ),
      tube(
        point(0.6, -side * 0.43, 0.085),
        point(0.83, -side * 0.43, 0.085),
        0.018,
        T3.black,
      ),
      ...[0.6, 0.83].map((x) =>
        tube(
          point(x, -side * 0.43, 0.045),
          point(x, -side * 0.43, 0.085),
          0.014,
          T3.black,
        ),
      ),
    ],
    point(-1.8, side * 1.23, 2.32),
  );
}
function waterLid(side: number) {
  return t3Part(
    `hatch:water:${side}`,
    [
      tube(
        point(0, -side * 0.17, 0),
        point(0, -side * 0.17, 0.045),
        0.174,
        T3.black,
      ),
      tube(point(-0.07, 0, 0.02), point(0.07, 0, 0.02), 0.026, T3.black),
      tube(
        point(0, -side * 0.21, 0.046),
        point(0, -side * 0.21, 0.085),
        0.021,
        T3.brass,
      ),
    ],
    point(T3_WATER_INLET.x, side * 1.09, 2.32),
  );
}
export function placedT3Hatches(angle: number, motion: T3HatchMotion) {
  return placeAssembly(
    {
      id: 't3',
      parts: [
        { id: 't3', origin: point(T3.center), shapes: [] },
        ...t3HatchParts(motion),
      ],
    },
    {},
  )
    .slice(1)
    .map((p) => ({
      ...p,
      position: transform(p.position, point(), angle),
      angle: p.angle + angle,
    }));
}
function sandLid(open: number) {
  const { x, z } = T3_SAND_INLET;
  const lid = t3Part(
    'hatch:sand:1',
    [
      tube(point(0, -0.15, 0), point(0, -0.15, 0.027), 0.15, T3.greenLight),
      tube(point(0, -0.15, 0.027), point(0, -0.15, 0.085), 0.035, T3.black),
    ],
    point(x, 0.15, z),
  );
  return tiltT3Hatch(lid, -clamp(open) * 1.75);
}
