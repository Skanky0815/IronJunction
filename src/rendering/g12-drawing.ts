import type { G3Variant } from './g3-model';
import { g12Numbers, regions } from '../shared/g12-family';
import type { Railway } from '../shared/railways';
import { regionalModel, type Region } from './g12-liveries';
import { tenderDrawing } from './g10l-drawing';
import { g12 } from './g12-spec';
import {
  placedG12Parts,
  placedG12MovingParts,
  isG12MovingPart,
  g12DisplayOffset,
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

function cabSigns(region: Region, x: number): Plaque[] {
  const sign = (
    text: string,
    z: number,
    height: number,
    serial = false,
  ): Plaque => ['cab', x, 1.33, z, { text, height, serial }];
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
    sign('Hartmann', 1.985, 0.095),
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
  baden: regionalDrawing('baden'),
  wuerttemberg: regionalDrawing('wuerttemberg'),
  sachsen: regionalDrawing('sachsen'),
};

const regionalGames = Object.fromEntries(
  regions.map((mark) => [mark, regionalDrawing(mark, true)]),
);
export function gameG12Drawing(railway?: Railway) {
  return railway ? (regionalGames[railway] ?? createGameG12) : createGameG12;
}

export function regionalSigns(
  mark: Region,
  shift: (x: number) => number,
): Plaque[] {
  return [
    [
      'front',
      shift(6.75),
      1.072,
      2.98,
      { text: '', serial: true, height: 0.1495 },
    ],
    ['front', shift(-8.61), 0, 1.942, 'rear'],
    ...cabSigns(mark, shift(-1.6)),
  ];
}
