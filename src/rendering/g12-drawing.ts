import { cassel, engineExtension } from '../shared/g12-geometry';
import type { G3Variant } from './g3-model';
import {
  earlyKey,
  earlyTypes,
  type EarlyKey,
  g12Numbers,
} from '../shared/g12-family';
import type { Railway } from '../shared/railways';
import { modelRegions, regionalModel, type Region } from './g12-liveries';
import { tenderDrawing } from './g10l-drawing';
import { g12, earlyDrop } from './g12-spec';
import {
  placedG12Parts,
  placedG12MovingParts,
  isG12MovingPart,
  g12DisplayOffset,
  g12LayoutOffset,
} from './g12-model';
import type { Plaque } from './loco-plate-lettering';
export const G12_PLAQUES: Plaque[] = [
  ['front', 6.75, 1.072, 2.98],
  ['emblem', -1.6, 1.33, 2.52],
  ['cab', -1.6, 1.33, 2.12],
  ['front', -8.61, 0, 1.942, 'rear'],
  ['emblem', -5.58, 1.348, 1.99],
];
export const G12_NUMBER = g12Numbers.preussen;
const spec = {
  id: 'g12',
  number: G12_NUMBER,
  joint: g12.joint,
  signs: G12_PLAQUES,
  placed: placedG12Parts,
  moving: placedG12MovingParts,
  animated: isG12MovingPart,
  offset: g12DisplayOffset,
};
export const createG12 = tenderDrawing(spec);
function gameParts(placed: typeof placedG12Parts) {
  return (angle = 0, variant: G3Variant = 'model') =>
    placed(angle, variant).filter((p) => !p.id.startsWith('g12:coupling:'));
}
export const createGameG12 = tenderDrawing({
  ...spec,
  placed: gameParts(placedG12Parts),
});

function cabSigns(region: Region, x: number, early: boolean): Plaque[] {
  const sign = (
    text: string,
    z: number,
    height: number,
    serial = false,
  ): Plaque => ['cab', x, 1.33, z, { text, height, serial }];
  if (region === 'elsass')
    return [
      ['imperial', x, 1.33, 2.52],
      sign(early ? 'G 12.1' : 'G 12', 2.12, 0.12),
    ];
  if (region === 'baden')
    return [sign('BADEN', 2.52, 0.1458), sign('G 12 · ', 2.12, 0.1224, true)];
  if (region === 'wuerttemberg')
    return [
      sign('G 12', 2.61, 0.14),
      sign('Württemberg', 2.305, 0.10965),
      ['tender', x, 1.33, 2.005],
    ];
  return [
    sign('K.Sächs.Sts.E.B.', 2.6, 0.0856),
    sign('XIII H', 2.3, 0.141),
    early ? sign('', 1.985, 0.128, true) : sign('Hartmann', 1.985, 0.095),
  ];
}

function regionalDrawing(mark: Region, game = false) {
  const { shift, offset, placed, moving, number } = regionalModel(mark);
  return tenderDrawing({
    ...spec,
    placed: game ? gameParts(placed) : placed,
    moving,
    offset,
    number,
    signs: regionalSigns(mark, shift),
  });
}
export const regionalDrawings = {
  elsass: regionalDrawing('elsass'),
  baden: regionalDrawing('baden'),
  wuerttemberg: regionalDrawing('wuerttemberg'),
  sachsen: regionalDrawing('sachsen'),
};

const regionalGames = Object.fromEntries(
  modelRegions.map((mark) => [mark, regionalDrawing(mark, true)]),
);
export function earlyParts(key: EarlyKey): typeof placedG12Parts {
  const extra = earlyTypes[key].length - g12.length;
  if (key === 'g121-elsass') return regionalModel('elsass', extra).placed;
  return key === 'g121-sachsen'
    ? regionalModel('sachsen', extra).placed
    : (a, v, m, moving) => placedG12Parts(a, v, m, moving, extra);
}
export function earlyPlaques(key: EarlyKey): Plaque[] {
  const extra = earlyTypes[key].length - g12.length,
    extension = engineExtension(extra);
  return earlySigns(key, extra, extension).map(([kind, x, y, z, label]) => [
    kind,
    x,
    y,
    x > g12.joint + extra / 2 - extension ? z - earlyDrop : z,
    label,
  ]);
}
export function earlyDrawing(key: EarlyKey, game = false) {
  const { number, length } = earlyTypes[key],
    extra = length - g12.length,
    placed = earlyParts(key);
  const extension = engineExtension(extra);
  return tenderDrawing({
    ...spec,
    number,
    signs: earlyPlaques(key),
    joint: g12.joint + extra / 2 - extension,
    offset: (v) => g12LayoutOffset(v, 0, extra),
    placed: game ? gameParts(placed) : placed,
    moving: (a, m, v) => placed(a, v, m, true).filter(isG12MovingPart),
  });
}
export function gameG12Drawing(railway?: Railway, model = '') {
  const key = earlyKey(model);
  if (key) return earlyDrawing(key, true);
  return railway ? (regionalGames[railway] ?? createGameG12) : createGameG12;
}

export function regionalSigns(
  mark: Region,
  shift: (x: number) => number,
  early = false,
): Plaque[] {
  return [
    [
      'front',
      shift(6.75) + (early ? cassel.coverShift : 0),
      1.072,
      2.98,
      { text: '', serial: true, height: 0.1495 },
    ],
    ['front', shift(-8.61), 0, 1.942, 'rear'],
    ...cabSigns(mark, shift(-1.6), early),
    ...(mark === 'elsass'
      ? [
          [
            'tender',
            shift(-5.58),
            1.348,
            1.99,
            { text: 'E.L.', height: 0.18 },
          ] as Plaque,
        ]
      : []),
  ];
}

function earlySigns(key: EarlyKey, extra: number, extension: number) {
  const shift = (x: number) =>
    x + (x > g12.joint ? extra / 2 - extension : -extra / 2);
  if (key === 'g121-elsass') return regionalSigns('elsass', shift, true);
  const signs: Plaque[] =
    key === 'g121-sachsen'
      ? regionalSigns('sachsen', shift, true)
      : G12_PLAQUES.map(([type, x, y, z, detail]) => [
          type,
          x === 6.75 ? shift(x) + cassel.coverShift : shift(x),
          y,
          z,
          detail,
        ]);
  return signs;
}
