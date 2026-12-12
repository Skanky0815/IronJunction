import { point, placeAssembly, transform, type Part } from './modular/assembly';
import { flatWagonFrame } from './flat-wagon-frame';
import { flatWagonSockets } from './flat-wagon-sockets';
import { wagonRunningGear } from './goods-wagon-running-gear';
import { coveredCargo, type CoveredLoad } from './covered-cargo';
import { wagonDoorStep } from './goods-wagon-steps';
import { ssmlCab } from './ssml-cab';
import { SSML } from './ssml-spec';
import { tube } from './platform-primitives';
import { gmlBody } from './gml-body';
import { gmlDoors } from './gml-doors';
import { gmlSpec, stillGml, type GmlMotion } from './gml-spec';
export type GmlLoad = CoveredLoad | boolean;
export function gmlParts(
  cab: boolean,
  loaded: GmlLoad = false,
  motion = stillGml(),
): Part[] {
  const s = gmlSpec(cab);
  return [
    { id: 'flat', origin: point(), shapes: [], anchors: gmlAnchors(cab) },
    ...flatWagonFrame(s),
    ...runningGear(cab),
    ...gmlBody(s.shift),
    ...gmlDoors(s.shift, motion.door, motion.doorSide),
    ...[-1, 1].map((side) => ({
      id: `flat:gml-door-step:${side}`,
      parent: 'flat',
      origin: point(-s.shift),
      shapes: wagonDoorStep(1.49, side, 2.22),
    })),
    ...flatWagonSockets(s),
    ...(cab ? cabin() : []),
    ...cargo(s.shift, loaded),
  ];
}
function runningGear(cab: boolean): Part[] {
  return wagonRunningGear(7, cab).map((p) => ({
    ...p,
    id: p.id.replace('g10:', 'flat:'),
    parent: 'flat',
    origin: point(p.origin.x - gmlSpec(cab).shift),
    shapes: p.id.includes('wheel-spokes:')
      ? [
          tube(
            point(0, Number(p.id.split(':').at(-1)) * 0.75 - 0.05, 0.5),
            point(0, Number(p.id.split(':').at(-1)) * 0.75 + 0.05, 0.5),
            0.41,
            0x393e36,
          ),
        ]
      : p.shapes,
  }));
}
function cabin() {
  const front = 5.4 - gmlSpec(true).shift;
  return ssmlCab().map((p) => ({
    ...p,
    origin:
      p.parent === 'flat'
        ? point(p.origin.x + front - SSML.front, p.origin.y, p.origin.z)
        : p.origin,
  }));
}
function cargo(shift: number, loaded: GmlLoad): Part[] {
  const load =
    typeof loaded === 'boolean' ? (loaded ? 'crates' : 'empty') : loaded;
  return coveredCargo(load, 10).map((p) => ({
    ...p,
    id: p.id.replace('g10:', 'flat:gml-'),
    parent: 'flat',
    origin: point(p.origin.x - shift, p.origin.y, p.origin.z - 0.02),
  }));
}
export function placedGml(
  cab: boolean,
  loaded: GmlLoad = false,
  angle = 0,
  motion: GmlMotion = stillGml(),
) {
  return placeAssembly(
    { id: 'gml', parts: gmlParts(cab, loaded, motion) },
    {
      'cabDoor:1': (motion.cabDoor * Math.PI) / 2,
      'cabDoor:-1': (-motion.cabDoor * Math.PI) / 2,
    },
  ).map((p) => ({
    ...p,
    position: transform(p.position, point(), angle),
    angle: p.angle + angle,
  }));
}
export function gmlAnchors(cab: boolean) {
  return Object.fromEntries([
    ['cargo', point(-gmlSpec(cab).shift, 0, 1.3)],
    ...[-1, 1].flatMap((end) => endAnchors(cab, end)),
  ]);
}
function endAnchors(cab: boolean, end: number) {
  const s = gmlSpec(cab),
    x = end * (s.length / 2 - 0.65);
  return [
    ['coupling:' + end, point(x + end * 0.45, 0, 1.04)],
    ['couplingTrigger:' + end, point((end * s.length) / 2, 0, 1.04)],
    ['tail:round:' + end, point(x + end * 0.53, -end * 0.875, 1.1)],
    [
      'shunter:' + end,
      cab && end > 0
        ? point(5.375, 1.3, 0.725)
        : point(x - end * 0.2, end * 1.27, 0.8),
    ],
    ['load:' + end, point(end * 4.5 - s.shift, 0, 1.3)],
    ['axle:' + end, point(end * 3.5 - s.shift, 0, 0.5)],
    ...[-1, 1].map((side) => [
      'wheel:' + end + ':' + side,
      point(end * 3.5 - s.shift, side * 0.75),
    ]),
    ...[-1, 1].flatMap((side) => [
      [
        'buffer:' + end + ':' + side,
        point((end * s.length) / 2, side * 0.875, 1.04),
      ],
      ['tail:' + end + ':' + side, point(x - end * 0.08, side * 1.2, 1.41)],
      ['door:' + side, point(-s.shift, side * 1.49, 1.3)],
    ]),
  ];
}
