import { ssmlStair } from '../shared/ssml-geometry';
import { wagonStepAnchor } from './goods-wagon-steps';
import { point, placeAssembly, transform, type Part } from './modular/assembly';
import { flatWagonFrame } from './flat-wagon-frame';
import { ssmlCab } from './ssml-cab';
import { flatWagonSockets } from './flat-wagon-sockets';
import { FLAT_RED, flatWagonPart as part } from './flat-wagon-spec';
import { ssmlBogies } from './ssml-bogies';
import { ssmlBody } from './ssml-body';
import { ssmlCargo } from './ssml-cargo';
import {
  SSML as S,
  ssmlFlatSpec as spec,
  stillSsml,
  type SsmlLoad,
  type SsmlMotion,
} from './ssml-spec';
import { box } from './platform-primitives';
export function ssmlParts(
  load: SsmlLoad,
  motion: SsmlMotion,
  style?: string,
): Part[] {
  return [
    { id: 'flat', origin: point(), shapes: [], anchors: ssmlAnchors() },
    ...flatWagonFrame(spec),
    ...ssmlBogies(motion.wheel),
    ...ssmlBody(style !== '35453' || load !== 'empty'),
    ...cabParts(style),
    part('cab-platform-extension', [
      box(7.835, -1.38, 1.24, 0.14, 2.76, 0.065, 0x30362f),
    ]),
    ...flatWagonSockets(spec),
    ...ssmlCargo(load),
  ];
}
function cabParts(style?: string): Part[] {
  const parts = ssmlCab(style ? 0.24 : 0);
  if (!style) return parts;
  const color = style === '35453' ? 0x4c3b32 : 0x61392d;
  return parts.map((p) => ({
    ...p,
    shapes: p.shapes.map((s) =>
      s.color === FLAT_RED
        ? { ...s, color, material: 'wagonCabWood' as const }
        : s,
    ),
  }));
}
export function placedSsml(
  load: SsmlLoad = 'empty',
  angle = 0,
  motion = stillSsml(),
  style?: string,
) {
  return placeAssembly(
    { id: 'ssml', parts: ssmlParts(load, motion, style) },
    {
      'bogie:1': motion.front,
      'bogie:-1': motion.rear,
      'cabDoor:1': (motion.door * Math.PI) / 2,
      'cabDoor:-1': (-motion.door * Math.PI) / 2,
    },
  ).map((p) => ({
    ...p,
    position: transform(p.position, point(), angle),
    angle: p.angle + angle,
  }));
}
export function ssmlAnchors() {
  return Object.fromEntries(
    [-1, 1].flatMap((end) => {
      const x = end * (S.length / 2 - 0.65);
      return [
        ['coupling:' + end, point(x + end * 0.45, 0, 1.04)],
        ['couplingTrigger:' + end, point((end * S.length) / 2, 0, 1.04)],
        ['tail:round:' + end, point(x + end * 0.53, -end * 0.875, 1.1)],
        ['shunter:' + end, end > 0 ? ssmlStair : wagonStepAnchor(end, x)],
        ['bogie:' + end, point(end * S.pivot, 0, 1.15)],
        ['load:' + end, point(end * 6.6, 0, 1.385)],
        ...[-1, 1].flatMap((side) => [
          [
            `buffer:${end}:${side}`,
            point((end * S.length) / 2, side * 0.875, 1.04),
          ],
          [`tail:${end}:${side}`, point(x - end * 0.08, side * 1.2, 1.41)],
        ]),
      ];
    }),
  );
}
