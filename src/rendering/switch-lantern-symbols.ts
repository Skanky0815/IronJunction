import { point } from './modular/assembly';
import { signalPart } from './semaphore-model';
import { surface } from './platform-primitives';

export type LanternSide = -1 | 1;
export type LanternForm = 'turnout' | 'wye' | 'slip';
type Symbol = 'bar' | 'arrow' | 'circle' | 'diagonal' | 'arc';
export function lanternSymbolParts(
  side: LanternSide,
  form: LanternForm = 'turnout',
) {
  if (form === 'slip') return slipLanternSymbolParts();
  const wye = form === 'wye';
  return [
    symbolPart('front', 0, wye ? 'arrow' : 'bar', side === 1 ? -1 : 1),
    symbolPart('back', Math.PI, wye ? 'circle' : 'bar', side),
    symbolPart('branch', (-side * Math.PI) / 2, 'arrow', side),
    symbolPart('trailing', (side * Math.PI) / 2, 'circle', side),
  ];
}
export function slipLanternSymbolParts() {
  return [
    symbolPart('front', 0, 'diagonal', 1),
    symbolPart('back', Math.PI, 'diagonal', -1),
    symbolPart('branch', -Math.PI / 2, 'arc', 1),
    symbolPart('trailing', Math.PI / 2, 'arc', -1),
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
      'lampGlass',
    ),
  ];
}

function symbolPoints(symbol: Symbol, side: LanternSide): number[][] {
  if (symbol === 'diagonal') return diagonalPoints(side);
  if (symbol === 'arc') return arcPoints(side);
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

function diagonalPoints(side: LanternSide) {
  return [
    [-0.1, -0.12],
    [-0.045, -0.12],
    [0.1, 0.12],
    [0.045, 0.12],
  ].map(([x, z]) => [x * side, z]);
}

function arcPoints(side: LanternSide) {
  const ring = (radius: number) =>
    Array.from({ length: 13 }, (_, i) => {
      const a = -Math.PI / 2 + (i * Math.PI) / 12;
      return [side * (radius * Math.cos(a) - 0.06), radius * Math.sin(a)];
    });
  return [...ring(0.12), ...ring(0.07).reverse()];
}
