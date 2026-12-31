import type { Railway } from '../shared/railways';
import { goodsPlates, ownedPlate } from './goods-wagon-plates';
import { wagonLegends } from './goods-wagon-lettering';
import { wagonDepthY } from './wagon-depth-layout';
import type { Container } from './scene';
import { wallSpec } from './lettering/lettering';
import { point } from './modular/assembly';
import { OMK } from './omk-geometry';

const LETTERING = [
  ['15 000 kg', -2.72, 2.08, 0.09],
  ['Radst. 4,0 m', -2.72, 1.89, 0.08],
] as const;

export function addOmkLettering(
  object: Container,
  angle: number,
  sideView: boolean,
  depth: number,
  mark: Railway = 'preussen',
  number?: string,
) {
  const plate = omkPlate(mark, number);
  const legends = wagonLegends(object, angle, sideView, plate, depth, 0.25);
  for (const side of [-1, 1])
    for (const [text, x, z, size] of LETTERING)
      legends.add(
        {
          text,
          fill: 0xe3d6b8,
        },
        wallSpec(
          point(side * x - OMK.center, wagonDepthY(side * 1.38, depth), z),
          angle,
          side,
          size / 32,
        ),
      );
  legends.mount();
}

export function omkPlate(mark: Railway, number?: string) {
  const plate = ownedPlate(goodsPlates.omk, mark);
  const serial = number?.match(/(\d+)$/)?.[1];
  if (serial && mark === 'sachsen')
    plate.caption = { district: '', lines: [serial, 'Omk'], size: 0.1 };
  return plate;
}
