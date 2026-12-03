import { point } from './modular/assembly';
import { signalPart } from './semaphore-model';
import { surface } from './platform-primitives';

export type LanternSide = -1 | 1;
type Symbol = 'bar' | 'arrow' | 'circle';
export function lanternSymbolParts(side: LanternSide) {
  return [
    symbolPart('front', 0, 'bar', side),
    symbolPart('back', Math.PI, 'bar', side),
    symbolPart('branch', (-side * Math.PI) / 2, 'arrow', side),
    symbolPart('trailing', (side * Math.PI) / 2, 'circle', side),
  ];
}
function symbolPart(
  id: string,
  yaw: number,
  symbol: Symbol,
  side: LanternSide,
) {
  return {
    ...signalPart(`lantern-face-${id}`, symbolShapes(symbol, side)),
    parent: 'lantern-head',
    yaw,
    anchors: { face: point(0, 0.146, 0.17) },
  };
}
function symbolShapes(symbol: Symbol, side: LanternSide) {
  return [
    surface(
      [
        point(-0.125, 0.144, 0.025),
        point(0.125, 0.144, 0.025),
        point(0.125, 0.144, 0.315),
        point(-0.125, 0.144, 0.315),
      ],
      0x202820,
      'stationPaint',
    ),
    surface(
      symbolPoints(symbol, side).map(([x, z]) => point(x, 0.146, 0.17 + z)),
      0xf0ead8,
      'stationPaint',
    ),
  ];
}

function symbolPoints(symbol: Symbol, side: LanternSide): number[][] {
  if (symbol === 'bar')
    return [
      [-0.032, -0.12],
      [0.032, -0.12],
      [0.032, 0.12],
      [-0.032, 0.12],
    ];
  if (symbol === 'circle')
    return Array.from({ length: 32 }, (_, i) => [
      0.1 * Math.cos((i * Math.PI) / 16),
      0.1 * Math.sin((i * Math.PI) / 16),
    ]);
  return [
    [-0.105, -0.07],
    [-0.075, -0.1],
    [0.055, 0.03],
    [0.055, -0.03],
    [0.105, -0.03],
    [0.105, 0.105],
    [-0.03, 0.105],
    [-0.03, 0.055],
    [0.03, 0.055],
  ].map(([x, z]) => [x * side, z]);
}
